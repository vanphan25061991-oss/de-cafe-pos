// Multi-device Sync Engine
// Supports:
// 1. Local/Self-hosted Python SQLite server (/api/sync) - automatic when hosted on Mac Wi-Fi / Render / Railway
// 2. Supabase Cloud (PostgREST /rest/v1/soly_records) - free cloud sync across unlimited iPhones on 4G/5G
// 3. Offline-first fallback with automatic retry when back online

export class SyncEngine {
  constructor(store) {
    this.store = store;
    this.status = {
      mode: 'offline', // 'local-server' | 'supabase' | 'offline'
      state: 'idle',   // 'idle' | 'syncing' | 'synced' | 'error' | 'offline'
      lastSyncAt: null,
      message: 'Lưu trên máy'
    };
    this.listeners = new Set();
    this.localServerAvailable = false;
    this.remoteDbType = 'sqlite';
    this.pollTimer = null;
    this.pushTimer = null;
    this.isSyncing = false;

    this.store.onLocalMutation(() => {
      this.schedulePush();
    });

    window.addEventListener('online', () => {
      this.syncNow();
    });
    window.addEventListener('offline', () => {
      this._setStatus({ state: 'offline', message: 'Mất mạng · Đang lưu tạm' });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.syncNow();
    });
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.status);
    return () => this.listeners.delete(fn);
  }

  _setStatus(patch) {
    this.status = { ...this.status, ...patch };
    for (const fn of this.listeners) fn(this.status);
  }

  async init() {
    await this.detectLocalServer();
    await this.syncNow();
    this.startPolling();
  }

  async detectLocalServer() {
    const isHostedOrigin = location.protocol === 'https:' || location.hostname.endsWith('.onrender.com');
    try {
      const ctrl = new AbortController();
      // Give Render free tier generous time to wake up if hosted over HTTPS
      const timeoutMs = isHostedOrigin ? 45000 : 3500;
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      if (isHostedOrigin) {
        this._setStatus({ mode: 'local-server', state: 'syncing', message: 'Đang kết nối máy chủ...' });
      }
      const res = await fetch('/api/health', { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(t);
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok) {
          this.localServerAvailable = true;
          this.remoteDbType = data.mode || 'sqlite';
          return true;
        }
      }
    } catch (_) {
      // If hosted on Render and still waking up, keep trying on next sync cycle
      if (location.hostname.endsWith('.onrender.com')) {
        this.localServerAvailable = true;
        return true;
      }
    }
    this.localServerAvailable = false;
    return false;
  }

  resolveMode() {
    const s = this.store.getSettings();
    const hasSupabase = Boolean(s.supabaseUrl && s.supabaseKey && s.shopCode);
    if (s.syncMode === 'offline') return 'offline';
    if (s.syncMode === 'supabase') return hasSupabase ? 'supabase' : 'offline';
    if (s.syncMode === 'local-server') return this.localServerAvailable ? 'local-server' : 'offline';
    // auto
    if (hasSupabase) return 'supabase';
    if (this.localServerAvailable) return 'local-server';
    return 'offline';
  }

  schedulePush() {
    clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => this.syncNow(), 400);
  }

  startPolling() {
    clearInterval(this.pollTimer);
    this.pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        this.syncNow({ silent: true });
      }
    }, 7000);
  }

  async syncNow({ silent = false } = {}) {
    const mode = this.resolveMode();
    if (mode === 'offline') {
      this._setStatus({ mode: 'offline', state: 'idle', message: 'Lưu trên máy' });
      return { ok: true, mode: 'offline' };
    }

    if (mode === 'supabase' && !navigator.onLine) {
      this._setStatus({ mode, state: 'offline', message: 'Offline · Chờ có mạng' });
      return { ok: false, offline: true };
    }

    if (this.isSyncing) return { ok: true, skipped: true };
    this.isSyncing = true;
    if (!silent) {
      this._setStatus({ mode, state: 'syncing', message: 'Đang đồng bộ...' });
    }

    try {
      if (mode === 'local-server') {
        await this._syncLocalServer();
      } else if (mode === 'supabase') {
        await this._syncSupabase();
      }
      const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      const labelPrefix = mode === 'supabase'
        ? 'Cloud'
        : (this.remoteDbType === 'postgresql' ? 'Cloud' : 'Đồng bộ');
      this._setStatus({
        mode,
        state: 'synced',
        lastSyncAt: new Date().toISOString(),
        message: `${labelPrefix} · ${nowStr}`
      });
      return { ok: true, mode };
    } catch (err) {
      console.warn('Sync failed:', err);
      this._setStatus({
        mode,
        state: 'error',
        message: 'Lỗi đồng bộ (đã lưu máy)'
      });
      return { ok: false, error: err.message };
    } finally {
      this.isSyncing = false;
    }
  }

  async _syncLocalServer() {
    const shopCode = (this.store.getSettings().shopCode || 'de-cafe').trim();
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shopId: shopCode,
        collections: this.store.getSyncPayload()
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.db) this.remoteDbType = data.db;
    if (data && data.collections) {
      this.store.mergeRemoteCollections(data.collections);
    }
  }

  async _syncSupabase() {
    const s = this.store.getSettings();
    const baseUrl = s.supabaseUrl.replace(/\/+$/, '');
    const headers = {
      apikey: s.supabaseKey.trim(),
      Authorization: `Bearer ${s.supabaseKey.trim()}`,
      'Content-Type': 'application/json'
    };
    const shopId = encodeURIComponent((s.shopCode || 'quan-cua-toi').trim());

    // 1. Pull remote records for this shop
    const pullRes = await fetch(
      `${baseUrl}/rest/v1/soly_records?shop_id=eq.${shopId}&select=collection,record_id,payload,updated_at,deleted_at&limit=5000`,
      { headers }
    );
    if (!pullRes.ok) {
      const txt = await pullRes.text();
      throw new Error(`Supabase pull lỗi (${pullRes.status}): ${txt.slice(0, 120)}`);
    }
    const remoteRows = await pullRes.json();
    const remoteCollections = { ingredients: [], toppings: [], staff: [], drinks: [], orders: [], expenses: [] };
    const remoteTimeMap = new Map();

    for (const row of remoteRows) {
      if (remoteCollections[row.collection] && row.payload) {
        const rec = { ...row.payload, updatedAt: row.updated_at, deletedAt: row.deleted_at };
        remoteCollections[row.collection].push(rec);
        remoteTimeMap.set(`${row.collection}:${row.record_id}`, new Date(row.updated_at || 0).getTime());
      }
    }

    // Merge remote into local first
    this.store.mergeRemoteCollections(remoteCollections);

    // 2. Push any local records newer than remote (or missing from remote)
    const localPayload = this.store.getSyncPayload();
    const toUpsert = [];
    for (const col of ['ingredients', 'toppings', 'staff', 'drinks', 'orders', 'expenses']) {
      for (const rec of localPayload[col]) {
        const localMs = new Date(rec.updatedAt || 0).getTime();
        const remMs = remoteTimeMap.get(`${col}:${rec.id}`) ?? -1;
        if (localMs > remMs) {
          toUpsert.push({
            shop_id: (s.shopCode || 'quan-cua-toi').trim(),
            collection: col,
            record_id: rec.id,
            payload: rec,
            updated_at: rec.updatedAt || new Date().toISOString(),
            deleted_at: rec.deletedAt || null
          });
        }
      }
    }

    if (toUpsert.length > 0) {
      // Chunk upserts by 200 rows
      for (let i = 0; i < toUpsert.length; i += 200) {
        const chunk = toUpsert.slice(i, i + 200);
        const pushRes = await fetch(
          `${baseUrl}/rest/v1/soly_records?on_conflict=shop_id,collection,record_id`,
          {
            method: 'POST',
            headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify(chunk)
          }
        );
        if (!pushRes.ok) {
          const txt = await pushRes.text();
          throw new Error(`Supabase push lỗi (${pushRes.status}): ${txt.slice(0, 120)}`);
        }
      }
    }
  }

  async testSupabaseConnection(url, key, shopCode) {
    const cleanUrl = (url || '').trim().replace(/\/+$/, '');
    const cleanKey = (key || '').trim();
    if (!cleanUrl || !cleanKey) throw new Error('Vui lòng nhập đủ Supabase URL và Anon Key.');
    const res = await fetch(
      `${cleanUrl}/rest/v1/soly_records?shop_id=eq.${encodeURIComponent(shopCode || 'test')}&select=record_id&limit=1`,
      {
        headers: {
          apikey: cleanKey,
          Authorization: `Bearer ${cleanKey}`
        }
      }
    );
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Kết nối thất bại (${res.status}): ${txt.includes('soly_records') ? 'Chưa chạy file SQL tạo bảng soly_records trên Supabase.' : txt.slice(0, 120)}`);
    }
    return true;
  }
}
