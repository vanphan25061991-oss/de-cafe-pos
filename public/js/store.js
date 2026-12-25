import { createSeedData, SIZE_SPECS } from './seed.js';

const STORAGE_KEY = 'soly_pos_state_v3';

export { SIZE_SPECS };

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatVND(amount) {
  const num = Math.round(Number(amount) || 0);
  const sign = num < 0 ? '-' : '';
  return `${sign}${Math.abs(num).toLocaleString('vi-VN')}đ`;
}

export function formatShortVND(amount) {
  const num = Math.round(Number(amount) || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1000000) return `${sign}${(abs / 1000000).toFixed(abs >= 10000000 ? 1 : 2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}tr`;
  if (abs >= 1000) return `${sign}${Math.round(abs / 1000)}k`;
  return `${sign}${abs}đ`;
}

export function toDateKey(date) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export class PosStore {
  constructor() {
    this.listeners = new Set();
    this.changeCallbacks = new Set();
    this.state = this._loadInitial();
    this._migrateSplitChanhTac();
    this._migrateCleanIngredientNames();
    this._migrateCleanDrinkNames();
    this._migrateRemoveCupAndIceFromRecipes();
    this._migrateClearDefaultSteps();
  }

  _migrateClearDefaultSteps() {
    if (localStorage.getItem('soly_mig_clear_steps_v1') === '1') return;
    const now = new Date().toISOString();
    let changed = false;
    for (const d of this.state.drinks || []) {
      if (d.deletedAt) continue;
      if (Array.isArray(d.steps) && d.steps.length > 0) {
        d.steps = [];
        d.updatedAt = now;
        changed = true;
      }
    }
    if (changed) this._persist();
    try { localStorage.setItem('soly_mig_clear_steps_v1', '1'); } catch (_) {}
  }

  _migrateRemoveCupAndIceFromRecipes() {
    if (localStorage.getItem('soly_mig_no_cup_ice_v1') === '1') return;
    const removeIds = new Set(['ing_ly_s', 'ing_ly_m', 'ing_ly_l', 'ing_ly_xl', 'ing_da']);
    const now = new Date().toISOString();
    let changed = false;

    for (const d of this.state.drinks || []) {
      if (d.deletedAt) continue;
      let drinkChanged = false;
      for (const s of this.getDrinkSizes(d)) {
        if (!Array.isArray(s.recipe)) continue;
        const before = s.recipe.length;
        s.recipe = s.recipe.filter((r) => !removeIds.has(r.ingredientId));
        if (s.recipe.length !== before) drinkChanged = true;
      }
      if (drinkChanged) {
        d.updatedAt = now;
        changed = true;
      }
    }

    if (changed) this._persist();
    try { localStorage.setItem('soly_mig_no_cup_ice_v1', '1'); } catch (_) {}
  }

  _migrateCleanDrinkNames() {
    if (localStorage.getItem('soly_mig_drink_titlecase_v1') === '1') return;
    const toTitleCaseVN = (str) => String(str || '')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .map((w) => w.split('/').map((p) => (p ? p[0].toLocaleUpperCase('vi-VN') + p.slice(1) : '')).join('/'))
      .join(' ');

    const now = new Date().toISOString();
    let changed = false;
    for (const d of this.state.drinks || []) {
      if (d.deletedAt) continue;
      const target = toTitleCaseVN(d.name);
      if (target && d.name !== target) {
        d.name = target;
        d.updatedAt = now;
        changed = true;
      }
    }
    if (changed) this._persist();
    try { localStorage.setItem('soly_mig_drink_titlecase_v1', '1'); } catch (_) {}
  }

  _migrateCleanIngredientNames() {
    if (localStorage.getItem('soly_mig_titlecase_v1') === '1') return;
    const cleanIngMap = {
      ing_cafe: 'Cốt Cà Phê Phin',
      ing_cacao: 'Bột Cacao Nguyên Chất',
      ing_matcha: 'Bột Matcha',
      ing_hongtra: 'Cốt Hồng Trà',
      ing_tralai: 'Cốt Trà Lài',
      ing_olong: 'Cốt Trà Ô Long',
      ing_thaixanh: 'Cốt Trà Thái Xanh',
      ing_thaido: 'Cốt Trà Thái Đỏ',
      ing_bidao: 'Cốt Trà Bí Đao',
      ing_suadac: 'Sữa Đặc Có Đường',
      ing_suatuoi: 'Sữa Tươi Không Đường',
      ing_oatside: 'Sữa Yến Mạch Oatside',
      ing_botsua: 'Bột Kem Béo',
      ing_kembuonme: 'Kem Buôn Mê',
      ing_kemcheese: 'Kem Cheese',
      ing_duongnuoc: 'Nước Đường',
      ing_matong: 'Mật Ong',
      ing_duongden: 'Siro Đường Đen',
      ing_sirophin: 'Siro Caramel / Hazelnut / Hạnh Nhân',
      ing_bacha: 'Siro Bạc Hà',
      ing_mutdau: 'Mứt Dâu Tây',
      ing_mutxoai: 'Mứt / Xoài Dầm',
      ing_chanhday: 'Cốt Chanh Dây',
      ing_sirovai: 'Siro Vải',
      ing_siroluu: 'Siro Lựu Đỏ',
      ing_mutoi: 'Mứt Ổi Hồng',
      ing_mutbuoi: 'Mứt Bưởi Mật Ong',
      ing_chanh: 'Chanh Tươi',
      ing_tac: 'Tắc Tươi',
      ing_tctrang: 'Trân Châu Trắng',
      ing_tcbanhbo: 'Trân Châu Bánh Bò',
      ing_thachdua: 'Thạch Dừa',
      ing_thachxoai: 'Thạch Xoài',
      ing_thachcaphe: 'Thạch Cà Phê',
      ing_thachcunang: 'Thạch Củ Năng',
      ing_suongsao: 'Sương Sáo Đen',
      ing_vaingam: 'Trái Vải Ngâm',
      ing_dacthom: 'Đác Rim Thơm',
      ing_dacduongden: 'Đác Rim Đường Đen',
      ing_phomaituoi: 'Phô Mai Tươi',
      ing_flan: 'Bánh Flan',
      ing_oreo: 'Bánh Oreo Vụn',
      ing_hatchia: 'Hạt Chia',
      ing_ly_s: 'Bộ Ly Size S',
      ing_ly_m: 'Bộ Ly Size M',
      ing_ly_l: 'Bộ Ly Size L',
      ing_ly_xl: 'Bộ Ly Size XL',
      ing_da: 'Đá Viên Sạch'
    };

    const cleanTopMap = {
      top_tctrang: 'Trân Châu Trắng',
      top_tcbanhbo: 'Trân Châu Bánh Bò',
      top_thachdua: 'Thạch Dừa',
      top_thachxoai: 'Thạch Xoài',
      top_thachcaphe: 'Thạch Cà Phê',
      top_thachcunang: 'Thạch Củ Năng',
      top_suongsao: 'Sương Sáo',
      top_traivai: 'Trái Vải',
      top_dacthom: 'Đác Rim Thơm',
      top_dacduongden: 'Đác Rim Đường Đen',
      top_phomaituoi: 'Phô Mai Tươi',
      top_flan: 'Bánh Flan',
      top_kemcheese: 'Kem Cheese',
      top_kembuonme: 'Kem Buôn Mê'
    };

    const toTitleCaseVN = (str) => String(str || '')
      .replace(/\s*\((đã ủ|đã nấu|đánh sẵn|đã ngâm|viên)\)\s*/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .map((w) => (w ? w[0].toLocaleUpperCase('vi-VN') + w.slice(1) : ''))
      .join(' ');

    const now = new Date().toISOString();
    let changed = false;

    for (const ing of this.state.ingredients || []) {
      if (ing.deletedAt) continue;
      const target = cleanIngMap[ing.id] || toTitleCaseVN(ing.name);
      if (target && ing.name !== target) {
        ing.name = target;
        ing.updatedAt = now;
        changed = true;
      }
    }

    for (const tp of this.state.toppings || []) {
      if (tp.deletedAt) continue;
      const target = cleanTopMap[tp.id] || toTitleCaseVN(tp.name);
      if (target && tp.name !== target) {
        tp.name = target;
        tp.updatedAt = now;
        changed = true;
      }
    }

    if (changed) this._persist();
    try { localStorage.setItem('soly_mig_titlecase_v1', '1'); } catch (_) {}
  }

  _migrateSplitChanhTac() {
    const oldIng = this.state.ingredients.find((i) => i.id === 'ing_chanhtac');
    const hasChanh = this.state.ingredients.some((i) => i.id === 'ing_chanh');
    const hasTac = this.state.ingredients.some((i) => i.id === 'ing_tac');
    if ((!oldIng || oldIng.deletedAt) && hasChanh && hasTac) return;

    const now = new Date().toISOString();
    let changed = false;

    if (!hasChanh) {
      this.state.ingredients.push({
        id: 'ing_chanh',
        name: 'Chanh tươi',
        category: 'Siro & Đường',
        unit: 'trái',
        packQty: 50,
        packPrice: 30000,
        note: 'Tính theo trái',
        updatedAt: now,
        deletedAt: null
      });
      changed = true;
    }
    if (!hasTac) {
      this.state.ingredients.push({
        id: 'ing_tac',
        name: 'Tắc tươi',
        category: 'Siro & Đường',
        unit: 'trái',
        packQty: 50,
        packPrice: 25000,
        note: 'Tính theo trái',
        updatedAt: now,
        deletedAt: null
      });
      changed = true;
    }
    if (oldIng && !oldIng.deletedAt) {
      oldIng.deletedAt = now;
      oldIng.updatedAt = now;
      changed = true;
    }

    for (const d of this.state.drinks) {
      if (d.deletedAt) continue;
      let drinkModified = false;
      const preferTac = d.id === 'drk_tra_tac_tx' || (d.name.toLowerCase().includes('tắc') && !d.name.toLowerCase().includes('chanh'));
      const replacementId = preferTac ? 'ing_tac' : 'ing_chanh';
      for (const s of this.getDrinkSizes(d)) {
        for (const r of s.recipe || []) {
          if (r.ingredientId === 'ing_chanhtac') {
            r.ingredientId = replacementId;
            drinkModified = true;
          }
        }
      }
      if (drinkModified) {
        d.updatedAt = now;
        changed = true;
      }
    }

    if (changed) this._persist();
    try { localStorage.setItem('soly_mig_titlecase_v1', '1'); } catch (_) {}
  }

  _loadInitial() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.ingredients) && Array.isArray(parsed.drinks)) {
          const seed = createSeedData();
          return {
            ingredients: parsed.ingredients || [],
            toppings: Array.isArray(parsed.toppings) ? parsed.toppings : seed.toppings,
            staff: Array.isArray(parsed.staff) ? parsed.staff : seed.staff,
            drinks: parsed.drinks || [],
            orders: parsed.orders || [],
            expenses: parsed.expenses || [],
            settings: { ...seed.settings, ...(parsed.settings || {}) }
          };
        }
      }
    } catch (e) {
      console.warn('Failed to load saved state, using seed:', e);
    }
    const seed = createSeedData();
    this._persist(seed);
    return seed;
  }

  _persist(state = this.state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('localStorage persist error:', e);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onLocalMutation(fn) {
    this.changeCallbacks.add(fn);
    return () => this.changeCallbacks.delete(fn);
  }

  _emit(mutatedCollections = []) {
    this._persist();
    for (const fn of this.listeners) fn(this.state);
    if (mutatedCollections.length > 0) {
      for (const cb of this.changeCallbacks) cb(mutatedCollections);
    }
  }

  // Active getters
  getIngredients() {
    return this.state.ingredients.filter((i) => !i.deletedAt).sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }

  getIngredientById(id) {
    return this.state.ingredients.find((i) => i.id === id);
  }

  getToppings() {
    return (this.state.toppings || []).filter((t) => !t.deletedAt);
  }

  getToppingById(id) {
    return (this.state.toppings || []).find((t) => t.id === id);
  }

  getStaffList() {
    return (this.state.staff || []).filter((s) => !s.deletedAt);
  }

  saveStaff(data) {
    const now = new Date().toISOString();
    const record = {
      id: data.id || uid('stf'),
      name: (data.name || '').trim(),
      role: (data.role || 'Nhân viên').trim(),
      updatedAt: now,
      deletedAt: null
    };
    if (!this.state.staff) this.state.staff = [];
    const idx = this.state.staff.findIndex((x) => x.id === record.id);
    if (idx >= 0) this.state.staff[idx] = record;
    else this.state.staff.push(record);
    this._emit(['staff']);
    return record;
  }

  deleteStaff(id) {
    const item = (this.state.staff || []).find((x) => x.id === id);
    if (!item) return;
    const now = new Date().toISOString();
    item.deletedAt = now;
    item.updatedAt = now;
    this._emit(['staff']);
  }

  getDrinks() {
    return this.state.drinks.filter((d) => !d.deletedAt);
  }

  getDrinkById(id) {
    return this.state.drinks.find((d) => d.id === id);
  }

  getOrders() {
    return this.state.orders
      .filter((o) => !o.deletedAt)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  getExpenses() {
    return this.state.expenses
      .filter((e) => !e.deletedAt)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  getSettings() {
    return this.state.settings;
  }

  // --- Size & Recipe Cost Engine ---
  getDrinkSizes(drink) {
    if (!drink) return [];
    if (Array.isArray(drink.sizes) && drink.sizes.length > 0) return drink.sizes;
    // Fallback for legacy single-size drinks
    return [{
      code: 'M',
      volume: drink.cupSize || '500ml',
      price: Number(drink.price) || 0,
      recipe: drink.recipe || []
    }];
  }

  getDrinkSize(drink, sizeCode) {
    const sizes = this.getDrinkSizes(drink);
    return sizes.find((s) => s.code === sizeCode) || sizes[0] || null;
  }

  getIngredientUnitPrice(ing) {
    if (!ing || !ing.packQty || ing.packQty <= 0) return 0;
    return (Number(ing.packPrice) || 0) / Number(ing.packQty);
  }

  getToppingCost(topping) {
    if (!topping) return 0;
    const ing = this.getIngredientById(topping.ingredientId);
    if (!ing) return 0;
    return Math.round(this.getIngredientUnitPrice(ing) * (Number(topping.qty) || 0));
  }

  getSizeCostBreakdown(drink, sizeCode) {
    const sizeObj = this.getDrinkSize(drink, sizeCode);
    if (!sizeObj) return { sizeObj: null, items: [], totalCost: 0, grossProfit: 0, marginPct: 0 };
    let totalCost = 0;
    const items = (sizeObj.recipe || []).map((row) => {
      const ing = this.getIngredientById(row.ingredientId);
      const unitPrice = this.getIngredientUnitPrice(ing);
      const qty = Number(row.qty) || 0;
      const cost = unitPrice * qty;
      totalCost += cost;
      return {
        ingredientId: row.ingredientId,
        ingredient: ing || null,
        name: ing ? ing.name : 'Nguyên liệu đã xóa',
        unit: ing ? ing.unit : '',
        qty,
        unitPrice,
        cost
      };
    });
    const roundedCost = Math.round(totalCost);
    const price = Number(sizeObj.price) || 0;
    const grossProfit = price - roundedCost;
    const marginPct = price > 0 ? Math.round((grossProfit / price) * 100) : 0;
    return { sizeObj, items, totalCost: roundedCost, grossProfit, marginPct };
  }

  // --- CRUD Operations ---
  saveIngredient(data) {
    const now = new Date().toISOString();
    const record = {
      id: data.id || uid('ing'),
      name: (data.name || '').trim(),
      category: (data.category || 'Khác').trim(),
      unit: (data.unit || 'ml').trim(),
      packQty: Math.max(0.01, Number(data.packQty) || 1),
      packPrice: Math.max(0, Number(data.packPrice) || 0),
      note: (data.note || '').trim(),
      updatedAt: now,
      deletedAt: null
    };
    const idx = this.state.ingredients.findIndex((x) => x.id === record.id);
    if (idx >= 0) this.state.ingredients[idx] = record;
    else this.state.ingredients.push(record);
    this._emit(['ingredients']);
    return record;
  }

  deleteIngredient(id) {
    const item = this.state.ingredients.find((x) => x.id === id);
    if (!item) return;
    const now = new Date().toISOString();
    item.deletedAt = now;
    item.updatedAt = now;
    this._emit(['ingredients']);
  }

  saveDrink(data) {
    const now = new Date().toISOString();
    const cleanSizes = (data.sizes || []).map((s) => ({
      code: s.code,
      volume: s.volume || (SIZE_SPECS[s.code]?.volume || '500ml'),
      price: Math.max(0, Number(s.price) || 0),
      recipe: (s.recipe || [])
        .filter((r) => r.ingredientId && Number(r.qty) > 0)
        .map((r) => ({ ingredientId: r.ingredientId, qty: Number(r.qty) }))
    }));

    const record = {
      id: data.id || uid('drk'),
      name: (data.name || '').trim(),
      category: (data.category || 'Khác').trim(),
      emoji: data.emoji || '🥤',
      color: data.color || '#1E3A2F',
      sizes: cleanSizes,
      steps: (data.steps || []).map((s) => s.trim()).filter(Boolean),
      note: (data.note || '').trim(),
      updatedAt: now,
      deletedAt: null
    };
    const idx = this.state.drinks.findIndex((x) => x.id === record.id);
    if (idx >= 0) this.state.drinks[idx] = record;
    else this.state.drinks.push(record);
    this._emit(['drinks']);
    return record;
  }

  deleteDrink(id) {
    const item = this.state.drinks.find((x) => x.id === id);
    if (!item) return;
    const now = new Date().toISOString();
    item.deletedAt = now;
    item.updatedAt = now;
    this._emit(['drinks']);
  }

  createOrder({ cartItems, paymentMethod = 'cash', note = '' }) {
    const now = new Date().toISOString();
    let totalCups = 0;
    let totalRevenue = 0;
    let totalCost = 0;

    const items = cartItems.map((ci) => {
      const drink = this.getDrinkById(ci.drinkId);
      const breakdown = this.getSizeCostBreakdown(drink, ci.sizeCode);
      const sizeObj = breakdown.sizeObj;
      const qty = Math.max(1, Number(ci.qty) || 1);

      const toppingDetails = (ci.toppingIds || []).map((tId) => {
        const tp = this.getToppingById(tId);
        if (!tp) return null;
        return {
          id: tp.id,
          name: tp.name,
          price: tp.price,
          cost: this.getToppingCost(tp),
          ingredientId: tp.ingredientId,
          qty: tp.qty
        };
      }).filter(Boolean);

      const toppingPriceSum = toppingDetails.reduce((s, t) => s + t.price, 0);
      const toppingCostSum = toppingDetails.reduce((s, t) => s + t.cost, 0);

      const unitPrice = (sizeObj ? sizeObj.price : 0) + toppingPriceSum;
      const unitCost = breakdown.totalCost + toppingCostSum;

      const recipeSnapshot = [
        ...breakdown.items.map((bi) => ({
          ingredientId: bi.ingredientId,
          ingredientName: bi.name,
          unit: bi.unit,
          qty: bi.qty,
          cost: Math.round(bi.cost)
        })),
        ...toppingDetails.map((td) => {
          const ing = this.getIngredientById(td.ingredientId);
          return {
            ingredientId: td.ingredientId,
            ingredientName: ing ? ing.name : td.name,
            unit: ing ? ing.unit : 'phần',
            qty: td.qty || 1,
            cost: td.cost
          };
        })
      ];

      totalCups += qty;
      totalRevenue += unitPrice * qty;
      totalCost += unitCost * qty;

      return {
        drinkId: ci.drinkId,
        drinkName: drink ? drink.name : ci.drinkName,
        emoji: drink ? drink.emoji : '🥤',
        sizeCode: sizeObj ? sizeObj.code : (ci.sizeCode || 'M'),
        sizeVolume: sizeObj ? sizeObj.volume : '500ml',
        toppings: toppingDetails.map((t) => ({ id: t.id, name: t.name, price: t.price })),
        qty,
        unitPrice,
        unitCost,
        recipeSnapshot
      };
    });

    const order = {
      id: uid('ord'),
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      items,
      totalCups,
      totalRevenue,
      totalCost,
      paymentMethod,
      note: (note || '').trim(),
      staffName: this.state.settings.staffName || 'Chủ quán',
      isSample: false
    };

    this.state.orders.push(order);
    this._emit(['orders']);
    return order;
  }

  deleteOrder(id) {
    const item = this.state.orders.find((x) => x.id === id);
    if (!item) return;
    const now = new Date().toISOString();
    item.deletedAt = now;
    item.updatedAt = now;
    this._emit(['orders']);
  }

  saveExpense(data) {
    const now = new Date().toISOString();
    const record = {
      id: data.id || uid('exp'),
      name: (data.name || '').trim(),
      category: (data.category || 'Khác').trim(),
      amount: Math.max(0, Number(data.amount) || 0),
      date: data.date || toDateKey(new Date()),
      note: (data.note || '').trim(),
      isSample: false,
      updatedAt: now,
      deletedAt: null
    };
    const idx = this.state.expenses.findIndex((x) => x.id === record.id);
    if (idx >= 0) this.state.expenses[idx] = record;
    else this.state.expenses.push(record);
    this._emit(['expenses']);
    return record;
  }

  deleteExpense(id) {
    const item = this.state.expenses.find((x) => x.id === id);
    if (!item) return;
    const now = new Date().toISOString();
    item.deletedAt = now;
    item.updatedAt = now;
    this._emit(['expenses']);
  }

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this._emit([]);
  }

  clearSampleTransactions() {
    const now = new Date().toISOString();
    let changed = false;
    for (const o of this.state.orders) {
      if (o.isSample && !o.deletedAt) {
        o.deletedAt = now;
        o.updatedAt = now;
        changed = true;
      }
    }
    for (const e of this.state.expenses) {
      if (e.isSample && !e.deletedAt) {
        e.deletedAt = now;
        e.updatedAt = now;
        changed = true;
      }
    }
    if (changed) this._emit(['orders', 'expenses']);
    return changed;
  }

  resetDemoData() {
    const seed = createSeedData();
    this.state = {
      ...seed,
      settings: this.state.settings
    };
    this._emit(['ingredients', 'toppings', 'staff', 'drinks', 'orders', 'expenses']);
  }

  // --- Sync Merge (Last-Write-Wins) ---
  mergeRemoteCollections(remote) {
    let changed = false;
    for (const col of ['ingredients', 'toppings', 'staff', 'drinks', 'orders', 'expenses']) {
      const incoming = remote[col];
      if (!Array.isArray(incoming) || incoming.length === 0) continue;
      const localMap = new Map((this.state[col] || []).map((item) => [item.id, item]));
      for (const rec of incoming) {
        if (!rec || !rec.id) continue;
        const existing = localMap.get(rec.id);
        const recTime = new Date(rec.updatedAt || 0).getTime();
        const exTime = existing ? new Date(existing.updatedAt || 0).getTime() : -1;
        if (!existing || recTime > exTime) {
          localMap.set(rec.id, rec);
          changed = true;
        }
      }
      this.state[col] = Array.from(localMap.values());
    }
    if (changed) this._emit([]);
    return changed;
  }

  getSyncPayload() {
    return {
      ingredients: this.state.ingredients,
      toppings: this.state.toppings || [],
      staff: this.state.staff || [],
      drinks: this.state.drinks,
      orders: this.state.orders,
      expenses: this.state.expenses
    };
  }

  // --- Analytics & Reporting Engine ---
  getPeriodRange(mode, anchorDate = new Date()) {
    const a = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
    if (mode === 'today') {
      const start = new Date(a);
      const end = new Date(a.getFullYear(), a.getMonth(), a.getDate(), 23, 59, 59, 999);
      const prevStart = new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1);
      const prevEnd = new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1, 23, 59, 59, 999);
      const label = toDateKey(a) === toDateKey(new Date())
        ? `Hôm nay (${a.getDate()}/${a.getMonth() + 1})`
        : `Ngày ${a.getDate()}/${a.getMonth() + 1}/${a.getFullYear()}`;
      return { start, end, prevStart, prevEnd, label, granularity: 'hour' };
    }

    if (mode === 'week') {
      const day = a.getDay();
      const diffToMon = day === 0 ? -6 : 1 - day;
      const start = new Date(a.getFullYear(), a.getMonth(), a.getDate() + diffToMon);
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 23, 59, 59, 999);
      const prevStart = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 7);
      const prevEnd = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1, 23, 59, 59, 999);
      const label = `Tuần ${start.getDate()}/${start.getMonth() + 1} – ${end.getDate()}/${end.getMonth() + 1}`;
      return { start, end, prevStart, prevEnd, label, granularity: 'day' };
    }

    const start = new Date(a.getFullYear(), a.getMonth(), 1);
    const end = new Date(a.getFullYear(), a.getMonth() + 1, 0, 23, 59, 59, 999);
    const prevStart = new Date(a.getFullYear(), a.getMonth() - 1, 1);
    const prevEnd = new Date(a.getFullYear(), a.getMonth(), 0, 23, 59, 59, 999);
    const label = `Tháng ${a.getMonth() + 1}/${a.getFullYear()}`;
    return { start, end, prevStart, prevEnd, label, granularity: 'day' };
  }

  getReport(start, end, granularity = 'day') {
    const startMs = start.getTime();
    const endMs = end.getTime();
    const startKey = toDateKey(start);
    const endKey = toDateKey(end);

    const orders = this.getOrders().filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return t >= startMs && t <= endMs;
    });

    const expenses = this.getExpenses().filter((e) => e.date >= startKey && e.date <= endKey);

    let totalCups = 0;
    let revenue = 0;
    let cogs = 0;
    let cashTotal = 0;
    let transferTotal = 0;

    const drinkAgg = new Map();
    const sizeAgg = new Map();
    const staffAgg = new Map();
    const ingAgg = new Map();

    for (const o of orders) {
      totalCups += Number(o.totalCups) || 0;
      revenue += Number(o.totalRevenue) || 0;
      cogs += Number(o.totalCost) || 0;
      if (o.paymentMethod === 'transfer') transferTotal += Number(o.totalRevenue) || 0;
      else cashTotal += Number(o.totalRevenue) || 0;

      const sName = (o.staffName || 'Chủ quán').trim() || 'Chủ quán';
      const stCur = staffAgg.get(sName) || { name: sName, orders: 0, cups: 0, revenue: 0, grossProfit: 0 };
      stCur.orders += 1;
      stCur.cups += Number(o.totalCups) || 0;
      stCur.revenue += Number(o.totalRevenue) || 0;
      stCur.grossProfit += (Number(o.totalRevenue) || 0) - (Number(o.totalCost) || 0);
      staffAgg.set(sName, stCur);

      for (const it of o.items || []) {
        const cur = drinkAgg.get(it.drinkId) || {
          drinkId: it.drinkId,
          drinkName: it.drinkName,
          emoji: it.emoji || '🥤',
          cups: 0,
          revenue: 0,
          cogs: 0,
          grossProfit: 0
        };
        cur.cups += it.qty;
        cur.revenue += it.unitPrice * it.qty;
        cur.cogs += it.unitCost * it.qty;
        cur.grossProfit = cur.revenue - cur.cogs;
        drinkAgg.set(it.drinkId, cur);

        const sc = it.sizeCode || 'M';
        sizeAgg.set(sc, (sizeAgg.get(sc) || 0) + it.qty);

        for (const snap of it.recipeSnapshot || []) {
          const ic = ingAgg.get(snap.ingredientId) || {
            ingredientId: snap.ingredientId,
            name: snap.ingredientName,
            unit: snap.unit,
            qty: 0,
            cost: 0
          };
          ic.qty += snap.qty * it.qty;
          ic.cost += snap.cost * it.qty;
          ingAgg.set(snap.ingredientId, ic);
        }
      }
    }

    const operatingExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const grossProfit = revenue - cogs;
    const netProfit = grossProfit - operatingExpenses;
    const netMarginPct = revenue > 0 ? Math.round((netProfit / revenue) * 100) : 0;
    const grossMarginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0;

    const topDrinks = Array.from(drinkAgg.values())
      .map((d) => ({
        ...d,
        sharePct: totalCups > 0 ? Math.round((d.cups / totalCups) * 100) : 0
      }))
      .sort((a, b) => b.cups - a.cups || b.revenue - a.revenue);

    const ingredientUsage = Array.from(ingAgg.values()).sort((a, b) => b.cost - a.cost);

    const series = [];
    if (granularity === 'hour') {
      const hourMap = new Map();
      for (let h = 6; h <= 22; h++) hourMap.set(h, { key: `${h}h`, label: `${h}h`, cups: 0, revenue: 0, profit: 0 });
      for (const o of orders) {
        const h = Math.max(6, Math.min(22, new Date(o.createdAt).getHours()));
        const slot = hourMap.get(h);
        slot.cups += o.totalCups;
        slot.revenue += o.totalRevenue;
        slot.profit += (o.totalRevenue - o.totalCost);
      }
      series.push(...hourMap.values());
    } else {
      const dayMap = new Map();
      const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
      const totalDays = Math.round((endDay - cursor) / 86400000) + 1;
      while (cursor <= endDay) {
        const k = toDateKey(cursor);
        const label = totalDays <= 7
          ? `${weekdays[cursor.getDay()]}\n${cursor.getDate()}/${cursor.getMonth() + 1}`
          : `${cursor.getDate()}`;
        dayMap.set(k, { key: k, label, fullDate: `${cursor.getDate()}/${cursor.getMonth() + 1}`, cups: 0, revenue: 0, profit: 0 });
        cursor.setDate(cursor.getDate() + 1);
      }
      for (const o of orders) {
        const k = toDateKey(o.createdAt);
        const slot = dayMap.get(k);
        if (slot) {
          slot.cups += o.totalCups;
          slot.revenue += o.totalRevenue;
          slot.profit += (o.totalRevenue - o.totalCost);
        }
      }
      series.push(...dayMap.values());
    }

    const staffBreakdown = Array.from(staffAgg.values())
      .map((st) => ({
        ...st,
        sharePct: totalCups > 0 ? Math.round((st.cups / totalCups) * 100) : 0
      }))
      .sort((a, b) => b.cups - a.cups || b.revenue - a.revenue);

    return {
      orderCount: orders.length,
      totalCups,
      sizeBreakdown: Object.fromEntries(sizeAgg),
      staffBreakdown,
      revenue,
      cogs,
      grossProfit,
      grossMarginPct,
      operatingExpenses,
      netProfit,
      netMarginPct,
      cashTotal,
      transferTotal,
      topDrinks,
      ingredientUsage,
      series,
      orders,
      expenses
    };
  }

  exportJSON() {
    return JSON.stringify({
      app: 'Sổ Ly POS — Dẻ Cafe',
      exportedAt: new Date().toISOString(),
      version: 2,
      data: this.state
    }, null, 2);
  }

  importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    const data = parsed.data || parsed;
    if (!Array.isArray(data.ingredients) || !Array.isArray(data.drinks)) {
      throw new Error('File sao lưu không đúng định dạng Sổ Ly.');
    }
    this.state = {
      ingredients: data.ingredients,
      toppings: data.toppings || createSeedData().toppings,
      staff: data.staff || createSeedData().staff,
      drinks: data.drinks,
      orders: data.orders || [],
      expenses: data.expenses || [],
      settings: { ...this.state.settings, ...(data.settings || {}) }
    };
    this._emit(['ingredients', 'toppings', 'staff', 'drinks', 'orders', 'expenses']);
  }

  exportOrdersCSV(orders) {
    const header = ['Mã đơn', 'Thời gian', 'Nhân viên', 'Món đã bán (Size & Topping)', 'Số ly', 'Doanh thu (đ)', 'Giá vốn (đ)', 'Lãi gộp (đ)', 'Thanh toán', 'Ghi chú'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = orders.map((o) => {
      const dt = new Date(o.createdAt).toLocaleString('vi-VN');
      const itemsText = (o.items || []).map((i) => {
        const tp = (i.toppings || []).length > 0 ? ` [+${i.toppings.map((t) => t.name).join(', ')}]` : '';
        return `${i.drinkName} (${i.sizeCode || 'M'})${tp} x${i.qty}`;
      }).join('; ');
      return [
        o.id,
        dt,
        o.staffName || '',
        itemsText,
        o.totalCups,
        o.totalRevenue,
        o.totalCost,
        o.totalRevenue - o.totalCost,
        o.paymentMethod === 'transfer' ? 'Chuyển khoản' : 'Tiền mặt',
        o.note || ''
      ].map(esc).join(',');
    });
    return '\uFEFF' + [header.map(esc).join(','), ...rows].join('\n');
  }
}
