import { PosStore, SIZE_SPECS, formatVND, formatShortVND, toDateKey } from './store.js';
import { SyncEngine } from './sync.js';
import { renderBarChartSVG, renderProfitBreakdownBar } from './charts.js';

const store = new PosStore();
const sync = new SyncEngine(store);

// App UI state
const ui = {
  tab: 'pos',
  posSearch: '',
  posCategory: 'Tất cả',
  cart: [], // Array<{ lineId, drinkId, sizeCode, toppingIds: string[], qty }>
  doneCups: new Set(), // track individually completed cups inside order recipe checklist
  paymentMethod: 'cash',
  orderNote: '',
  reportMode: 'today',
  reportAnchor: new Date(),
  chartMetric: 'cups',
  rankSort: 'cups',
  reportStaffFilter: 'Tất cả',
  recipeSearch: '',
  ingSearch: '',
  ingCategory: 'Tất cả',
  syncStatus: sync.status
};

const EMOJI_CHOICES = ['☕', '🧋', '🍵', '🍫', '🍓', '🥭', '🍑', '🌺', '🍋', '🍍', '🥛', '🧀', '🧂', '🟣', '🍮', '🥤'];
const DRINK_CATEGORIES = ['Trà', 'Cà phê', 'Trà sữa', 'Cacao', 'Sữa tươi', 'Matcha', 'Khác'];
const ING_CATEGORIES = ['Cà phê & Trà', 'Sữa & Kem', 'Siro & Đường', 'Topping & Trái cây', 'Bao bì & Đá', 'Khác'];
const EXPENSE_CATEGORIES = ['Mặt bằng', 'Điện nước', 'Nhân sự', 'Nhập thêm vật tư', 'Marketing', 'Khác'];
const ALL_SIZE_CODES = ['S', 'M', 'L', 'XL'];

const THEMES = [
  { id: 'matcha', name: 'Matcha Kem', colors: ['#1E3A2F', '#FAF6F1', '#D9772B'], themeColor: '#1E3A2F' },
  { id: 'sakura', name: 'Hồng Dâu', colors: ['#9D4463', '#FFF5F7', '#F48FB1'], themeColor: '#9D4463' },
  { id: 'lavender', name: 'Tím Khoai Môn', colors: ['#5B4B8A', '#F7F4FC', '#B39DDB'], themeColor: '#5B4B8A' },
  { id: 'sky', name: 'Xanh Trời', colors: ['#2A6073', '#F2F9FC', '#64B5D6'], themeColor: '#2A6073' },
  { id: 'butter', name: 'Vàng Bơ', colors: ['#7A5622', '#FFFBF0', '#F4C46A'], themeColor: '#7A5622' },
  { id: 'sage', name: 'Bạc Hà', colors: ['#386650', '#F3FAF6', '#8BC4A8'], themeColor: '#386650' }
];

function applyTheme(themeId) {
  const found = THEMES.find((t) => t.id === themeId) || THEMES[0];
  if (found.id === 'matcha') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', found.id);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', found.themeColor);
}

const SUPABASE_SQL = `-- Chạy đoạn SQL này 1 lần trong Supabase -> SQL Editor -> Run
create table if not exists public.soly_records (
  shop_id text not null,
  collection text not null,
  record_id text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (shop_id, collection, record_id)
);

create index if not exists idx_soly_shop_updated
  on public.soly_records (shop_id, updated_at desc);

alter table public.soly_records enable row level security;

drop policy if exists "soly_public_rw" on public.soly_records;
create policy "soly_public_rw"
  on public.soly_records
  for all
  to anon, authenticated
  using (true)
  with check (true);`;

const mainEl = document.getElementById('main-content');
const floatingCartEl = document.getElementById('floating-cart');
const sheetBackdrop = document.getElementById('sheet-backdrop');
const sheetContainer = document.getElementById('sheet-container');
const toastEl = document.getElementById('toast');

let toastTimer = null;
let lineSeq = 1;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtNum(n) {
  const num = Number(n) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(1).replace(/\.0$/, '');
}

function normalizeVN(str) {
  return String(str ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function expandSearchQuery(rawQuery) {
  let q = normalizeVN(rawQuery);
  if (!q) return [];
  q = q
    .replace(/\bcf\b/g, 'ca phe')
    .replace(/\bcafe\b/g, 'ca phe')
    .replace(/\bts\b/g, 'tra sua')
    .replace(/\bst\b/g, 'sua tuoi')
    .replace(/\bkc\b/g, 'kem cheese')
    .replace(/\bkbm\b/g, 'kem buon me');
  return q.split(' ').filter(Boolean);
}

function matchesVN(text, rawQuery) {
  const tokens = expandSearchQuery(rawQuery);
  if (tokens.length === 0) return true;
  const hay = normalizeVN(text);
  return tokens.every((tk) => hay.includes(tk));
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

function isStaffRestricted() {
  return Boolean(store.getSettings().staffMode);
}

// --- Sheet / Modal Helpers ---
function openSheet({ title, bodyHtml, footerHtml = '', onMount = null }) {
  sheetContainer.innerHTML = `
    <div class="sheet-handle"></div>
    <div class="sheet-header">
      <h2 class="sheet-title">${esc(title)}</h2>
      <button class="sheet-close" id="btn-close-sheet" type="button" aria-label="Đóng">✕</button>
    </div>
    <div class="sheet-body">${bodyHtml}</div>
    ${footerHtml ? `<div class="sheet-footer">${footerHtml}</div>` : ''}
  `;
  sheetBackdrop.classList.remove('hidden');
  sheetContainer.classList.remove('hidden');
  document.getElementById('btn-close-sheet').addEventListener('click', closeSheet);
  if (onMount) onMount(sheetContainer);
}

function closeSheet() {
  sheetBackdrop.classList.add('hidden');
  sheetContainer.classList.add('hidden');
  sheetContainer.innerHTML = '';
}

sheetBackdrop.addEventListener('click', closeSheet);

// --- Header & Floating Cart ---
function renderHeader() {
  const settings = store.getSettings();
  document.getElementById('header-shop-name').textContent = settings.shopName || 'Dẻ Cafe';
  document.getElementById('staff-badge').textContent = settings.staffMode
    ? `🔒 ${settings.staffName || 'Nhân viên'} ▾`
    : `👤 ${settings.staffName || 'Chủ quán'} ▾`;

  const todayRange = store.getPeriodRange('today', new Date());
  const todayRep = store.getReport(todayRange.start, todayRange.end, 'hour');
  document.getElementById('hdr-today-cups').textContent = todayRep.totalCups;
  document.getElementById('hdr-today-rev').textContent = isStaffRestricted()
    ? `${todayRep.orderCount} đơn`
    : formatShortVND(todayRep.revenue);

  const syncPill = document.getElementById('btn-sync-pill');
  syncPill.className = `sync-pill ${ui.syncStatus.state || ''}`;
  document.getElementById('sync-label').textContent = ui.syncStatus.message || 'Lưu trên máy';
}

function getCartTotals() {
  let cups = 0;
  let revenue = 0;
  const resolved = [];

  for (const line of ui.cart) {
    if (!line || line.qty <= 0) continue;
    const drink = store.getDrinkById(line.drinkId);
    if (!drink || drink.deletedAt) continue;
    const sizeObj = store.getDrinkSize(drink, line.sizeCode);
    if (!sizeObj) continue;

    const toppings = (line.toppingIds || [])
      .map((id) => store.getToppingById(id))
      .filter((t) => t && !t.deletedAt);
    const toppingSum = toppings.reduce((s, t) => s + (Number(t.price) || 0), 0);
    const unitPrice = (Number(sizeObj.price) || 0) + toppingSum;

    cups += line.qty;
    revenue += unitPrice * line.qty;
    resolved.push({ ...line, drink, sizeObj, toppings, unitPrice });
  }
  return { cups, revenue, items: resolved };
}

function getCartQtyForSize(drinkId, sizeCode) {
  return ui.cart
    .filter((l) => l.drinkId === drinkId && l.sizeCode === sizeCode)
    .reduce((s, l) => s + l.qty, 0);
}

function renderFloatingCart() {
  const { cups, revenue } = getCartTotals();
  const shouldShow = ui.tab === 'pos' && cups > 0;
  floatingCartEl.classList.toggle('hidden', !shouldShow);
  mainEl.classList.toggle('has-cart', shouldShow);
  if (shouldShow) {
    document.getElementById('cart-badge-cups').textContent = `${cups} ly`;
    document.getElementById('cart-total-money').textContent = formatVND(revenue);
  }
}

// --- Cart Manipulation ---
function addToCart(drinkId, sizeCode, toppingIds = []) {
  const sortedKey = [...toppingIds].sort().join(',');
  const existing = ui.cart.find(
    (l) => l.drinkId === drinkId && l.sizeCode === sizeCode && [...l.toppingIds].sort().join(',') === sortedKey
  );
  if (existing) {
    existing.qty += 1;
  } else {
    ui.cart.push({
      lineId: `ln_${lineSeq++}`,
      drinkId,
      sizeCode,
      toppingIds: [...toppingIds],
      qty: 1
    });
  }
  renderCurrentTab();
  renderFloatingCart();
}

function decrementSizeInCart(drinkId, sizeCode) {
  for (let i = ui.cart.length - 1; i >= 0; i--) {
    if (ui.cart[i].drinkId === drinkId && ui.cart[i].sizeCode === sizeCode) {
      ui.cart[i].qty -= 1;
      if (ui.cart[i].qty <= 0) ui.cart.splice(i, 1);
      break;
    }
  }
  renderCurrentTab();
  renderFloatingCart();
}

function changeLineQty(lineId, delta) {
  const idx = ui.cart.findIndex((l) => l.lineId === lineId);
  if (idx < 0) return;
  ui.cart[idx].qty += delta;
  if (ui.cart[idx].qty <= 0) ui.cart.splice(idx, 1);
  renderCurrentTab();
  renderFloatingCart();
}

function toggleLineTopping(lineId, toppingId) {
  const line = ui.cart.find((l) => l.lineId === lineId);
  if (!line) return;
  const idx = line.toppingIds.indexOf(toppingId);
  if (idx >= 0) line.toppingIds.splice(idx, 1);
  else line.toppingIds.push(toppingId);
  renderFloatingCart();
}

function checkoutCart({ paymentMethod = ui.paymentMethod, note = ui.orderNote } = {}) {
  const { cups, revenue, items } = getCartTotals();
  if (cups === 0) return;

  store.createOrder({
    cartItems: items.map((x) => ({
      drinkId: x.drinkId,
      sizeCode: x.sizeCode,
      toppingIds: x.toppingIds,
      qty: x.qty
    })),
    paymentMethod,
    note
  });

  ui.cart = [];
  ui.doneCups.clear();
  ui.orderNote = '';
  ui.paymentMethod = 'cash';
  closeSheet();
  renderAll();
  showToast(`✓ Đã chốt ${cups} ly · ${formatVND(revenue)}`);
}

// =========================================================================
// TAB 1: BÁN HÀNG (POS) — CHỌN TRỰC TIẾP THEO SIZE LY
// =========================================================================
function drinkMatchesQuery(drink, rawQuery) {
  if (!rawQuery || !rawQuery.trim()) return true;
  const ingNames = [];
  for (const sz of store.getDrinkSizes(drink)) {
    for (const r of sz.recipe || []) {
      const ing = store.getIngredientById(r.ingredientId);
      if (ing) ingNames.push(ing.name);
    }
  }
  const combined = `${drink.name} ${drink.category} ${ingNames.join(' ')}`;
  return matchesVN(combined, rawQuery);
}

function renderPosTab() {
  const allDrinks = store.getDrinks();
  const catCounts = new Map();
  for (const d of allDrinks) catCounts.set(d.category, (catCounts.get(d.category) || 0) + 1);
  const categories = ['Tất cả', ...DRINK_CATEGORIES.filter((c) => catCounts.has(c)), ...Array.from(catCounts.keys()).filter((c) => !DRINK_CATEGORIES.includes(c))];
  if (!categories.includes(ui.posCategory)) ui.posCategory = 'Tất cả';

  mainEl.innerHTML = `
    <div class="search-row">
      <div class="search-box">
        <span>🔍</span>
        <input id="pos-search-input" type="search" autocomplete="off" placeholder="Tìm không dấu: xoai, oi, cf sua, ts..." value="${esc(ui.posSearch)}" />
      </div>
      <button id="btn-pos-add-drink" class="icon-btn" type="button" title="Thêm món mới">＋</button>
    </div>

    <div class="chip-strip" id="pos-cat-strip">
      ${categories.map((c) => {
        const count = c === 'Tất cả' ? allDrinks.length : (catCounts.get(c) || 0);
        return `<button class="chip ${c === ui.posCategory ? 'active' : ''}" data-cat="${esc(c)}" type="button">${esc(c)} (${count})</button>`;
      }).join('')}
    </div>

    <div id="pos-results"></div>
  `;

  const renderPosResults = () => {
    const resEl = document.getElementById('pos-results');
    if (!resEl) return;
    const filtered = store.getDrinks().filter((d) => {
      if (ui.posCategory !== 'Tất cả' && d.category !== ui.posCategory) return false;
      return drinkMatchesQuery(d, ui.posSearch);
    });

    resEl.innerHTML = filtered.length === 0 ? `
      <div class="card empty-state">
        <div class="empty-state-ico">🥤</div>
        <div>Không tìm thấy món phù hợp.</div>
      </div>
    ` : `
      <div class="pos-grid">
        ${filtered.map((d) => {
          const sizes = store.getDrinkSizes(d);
          const totalInCart = sizes.reduce((s, sz) => s + getCartQtyForSize(d.id, sz.code), 0);
          return `
            <div class="drink-card ${totalInCart > 0 ? 'in-cart' : ''}">
              <div>
                <div class="drink-top">
                  <div class="drink-emoji" style="background:${esc(d.color || '#1E3A2F')}1A;">${esc(d.emoji || '🥤')}</div>
                  <button class="btn-recipe-mini" data-view-recipe="${esc(d.id)}" type="button" style="flex:0 0 auto;padding:6px 9px;">📖 Công thức</button>
                </div>
                <div class="drink-name">${esc(d.name)}</div>
              </div>

              <div class="size-btn-row" style="grid-template-columns:repeat(${sizes.length === 1 ? 1 : 2}, minmax(0, 1fr));">
                ${sizes.map((sz) => {
                  const qty = getCartQtyForSize(d.id, sz.code);
                  if (qty > 0) {
                    return `
                      <div class="size-active-box">
                        <div class="size-active-head">${esc(sz.code)} · ${formatShortVND(sz.price)}</div>
                        <div class="size-active-stepper">
                          <button class="size-step-btn minus" data-dec-size="${esc(d.id)}::${esc(sz.code)}" type="button" aria-label="Bớt 1 ly">−</button>
                          <span class="size-step-num">${qty}</span>
                          <button class="size-step-btn plus" data-add-size="${esc(d.id)}::${esc(sz.code)}" type="button" aria-label="Thêm 1 ly">+</button>
                        </div>
                      </div>
                    `;
                  }
                  return `
                    <button class="size-pick-btn" data-add-size="${esc(d.id)}::${esc(sz.code)}" type="button">
                      <span class="size-pick-code">Size ${esc(sz.code)}</span>
                      <span class="size-pick-price">${formatShortVND(sz.price)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    resEl.querySelectorAll('[data-add-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [drinkId, sizeCode] = btn.dataset.addSize.split('::');
        addToCart(drinkId, sizeCode);
      });
    });

    resEl.querySelectorAll('[data-dec-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [drinkId, sizeCode] = btn.dataset.decSize.split('::');
        decrementSizeInCart(drinkId, sizeCode);
      });
    });

    resEl.querySelectorAll('[data-view-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dId = btn.dataset.viewRecipe;
        const drink = store.getDrinkById(dId);
        const firstInCart = ui.cart.find((l) => l.drinkId === dId);
        const defaultSize = firstInCart ? firstInCart.sizeCode : store.getDrinkSizes(drink)[0]?.code;
        openRecipeSheet(dId, defaultSize);
      });
    });
  };

  renderPosResults();

  const searchInput = document.getElementById('pos-search-input');
  searchInput.addEventListener('input', (e) => {
    ui.posSearch = e.target.value;
    renderPosResults();
  });

  document.getElementById('btn-pos-add-drink').addEventListener('click', () => {
    if (isStaffRestricted()) return showToast('Chế độ nhân viên không thể thêm món');
    openDrinkEditor(null);
  });

  mainEl.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.posCategory = btn.dataset.cat;
      mainEl.querySelectorAll('[data-cat]').forEach((c) => c.classList.toggle('active', c.dataset.cat === ui.posCategory));
      renderPosResults();
    });
  });
}

// --- Recipe Viewer Sheet (Pha riêng 1 ly theo SIZE LY — KHÔNG nhân nhiều ly) ---
function openRecipeSheet(drinkId, initialSizeCode = null) {
  const drink = store.getDrinkById(drinkId);
  if (!drink) return;
  const sizes = store.getDrinkSizes(drink);
  let activeSizeCode = initialSizeCode || sizes[0]?.code || 'M';
  const restricted = isStaffRestricted();

  const renderContent = () => {
    const bd = store.getSizeCostBreakdown(drink, activeSizeCode);
    const sz = bd.sizeObj;

    const bodyHtml = `
      <div class="size-tab-bar">
        ${sizes.map((s) => `
          <button class="size-tab-btn ${s.code === activeSizeCode ? 'active' : ''}" data-pick-sz="${esc(s.code)}" type="button">
            Size ${esc(s.code)} · ${formatShortVND(s.price)}
            <span>${esc(s.volume || SIZE_SPECS[s.code]?.volume || '')}</span>
          </button>
        `).join('')}
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:6px;flex-wrap:wrap;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="pill-tag">${esc(drink.category)}</span>
          <span class="pill-tag">Ly ${esc(sz?.code)} (${esc(sz?.volume)})</span>
          <span class="pill-tag accent">Bán ${formatVND(sz?.price)}</span>
        </div>
        ${!restricted ? `<span class="pill-tag green">Lãi ${bd.marginPct}%</span>` : ''}
      </div>

      <h3 style="margin:6px 0 8px;font-size:14px;">🥛 Định lượng pha 1 ly Size ${esc(sz?.code)} (${esc(sz?.volume)})</h3>
      ${bd.items.length === 0 ? '<p class="section-hint">Chưa khai báo nguyên liệu cho size này.</p>' : bd.items.map((it, idx) => `
        <div class="recipe-ing-row">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span class="ing-seq-badge">${idx + 1}</span>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:14px;">${esc(it.name)}</div>
              ${!restricted ? `<div style="font-size:11.5px;color:var(--text-muted);">Giá vốn: ${formatVND(it.cost)}</div>` : ''}
            </div>
          </div>
          <div class="recipe-ing-qty">${fmtNum(it.qty)} ${esc(it.unit)}</div>
        </div>
      `).join('')}

      ${!restricted ? `
        <div class="live-cost-banner">
          <div>
            <div style="font-size:12px;color:var(--text-muted);">Giá vốn 1 ly Size ${esc(sz?.code)}</div>
            <div style="font-size:16px;font-weight:800;color:var(--primary);">${formatVND(bd.totalCost)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:12px;color:var(--text-muted);">Lãi gộp 1 ly</div>
            <div style="font-size:16px;font-weight:800;color:var(--success);">+${formatVND(bd.grossProfit)}</div>
          </div>
        </div>
      ` : ''}

      ${(drink.steps || []).length > 0 ? `
        <h3 style="margin:14px 0 8px;font-size:14px;">📋 Quy trình pha từng bước (1 ly)</h3>
        <ol class="step-list">
          ${drink.steps.map((st, idx) => `
            <li>
              <span class="step-num">${idx + 1}</span>
              <span>${esc(st)}</span>
            </li>
          `).join('')}
        </ol>
      ` : (!restricted ? `
        <button class="btn btn-ghost btn-block btn-sm" id="btn-recipe-add-steps" type="button" style="margin-top:10px;border:1.5px dashed var(--border);background:transparent;color:var(--text-muted);">
          ＋ Thêm quy trình pha chế (nếu cần)
        </button>
      ` : '')}

      ${drink.note ? `<div class="tip-box"><strong>💡 Lưu ý pha chế:</strong> ${esc(drink.note)}</div>` : ''}
    `;

    const footerHtml = `
      <button class="btn btn-soft" id="btn-recipe-add-cart" type="button" style="flex:1;">+ Thêm 1 ly Size ${esc(sz?.code)} vào đơn</button>
      ${!restricted ? `<button class="btn btn-ghost" id="btn-recipe-edit" type="button">✏️ Sửa</button>` : ''}
    `;

    openSheet({
      title: `${drink.emoji || '🥤'} ${drink.name}`,
      bodyHtml,
      footerHtml,
      onMount: (el) => {
        el.querySelectorAll('[data-pick-sz]').forEach((b) => {
          b.addEventListener('click', () => {
            activeSizeCode = b.dataset.pickSz;
            renderContent();
          });
        });
        document.getElementById('btn-recipe-add-cart').addEventListener('click', () => {
          addToCart(drink.id, activeSizeCode);
          closeSheet();
          showToast(`Đã thêm 1 ly ${drink.name} (Size ${activeSizeCode})`);
        });
        const editBtn = document.getElementById('btn-recipe-edit');
        if (editBtn) editBtn.addEventListener('click', () => openDrinkEditor(drink.id));
        const addStepsBtn = document.getElementById('btn-recipe-add-steps');
        if (addStepsBtn) addStepsBtn.addEventListener('click', () => openDrinkEditor(drink.id, { focusSteps: true }));
      }
    });
  };

  renderContent();
}

// --- Order Recipe Checklist Sheet (Pha riêng TỪNG LY MỘT theo đúng quy trình & size) ---
function openCartRecipesSheet() {
  const { cups, items } = getCartTotals();
  if (cups === 0) return;

  // Expand each cup individually so barista makes 1 cup at a time by exact process!
  const individualCups = [];
  let cupNo = 0;
  for (const item of items) {
    for (let k = 0; k < item.qty; k++) {
      cupNo += 1;
      individualCups.push({
        cupKey: `${item.lineId}_${k}`,
        cupNo,
        drink: item.drink,
        sizeObj: item.sizeObj,
        toppings: item.toppings
      });
    }
  }

  const renderChecklist = () => {
    const doneCount = individualCups.filter((c) => ui.doneCups.has(c.cupKey)).length;
    const bodyHtml = `
      <div style="background:var(--primary-soft);color:var(--primary);border-radius:12px;padding:9px 12px;margin-bottom:12px;font-size:13px;display:flex;justify-content:space-between;align-items:center;">
        <span>📋 Pha riêng <strong>từng ly một</strong> theo đúng size & quy trình</span>
        <strong>${doneCount}/${cups} ly</strong>
      </div>

      ${individualCups.map((c) => {
        const bd = store.getSizeCostBreakdown(c.drink, c.sizeObj.code);
        const isDone = ui.doneCups.has(c.cupKey);
        return `
          <div class="card ${isDone ? 'cup-done-card' : ''}">
            <div class="card-header">
              <div>
                <div style="font-size:11.5px;font-weight:800;color:var(--accent);">LY ${c.cupNo}/${cups} · SIZE ${esc(c.sizeObj.code)} (${esc(c.sizeObj.volume)})</div>
                <div class="card-title">${esc(c.drink.emoji || '🥤')} ${esc(c.drink.name)}</div>
              </div>
              <button class="btn btn-sm ${isDone ? 'btn-primary' : 'btn-ghost'}" data-toggle-done="${esc(c.cupKey)}" type="button">
                ${isDone ? '✓ Đã xong' : '☐ Xong ly'}
              </button>
            </div>

            ${c.toppings.length > 0 ? `
              <div style="background:var(--accent-soft);color:#9A3412;border-radius:9px;padding:7px 10px;font-size:12.5px;font-weight:700;margin-bottom:8px;">
                🧋 Topping thêm: ${c.toppings.map((t) => esc(t.name)).join(' · ')}
              </div>
            ` : ''}

            ${bd.items.map((bi, idx) => `
              <div class="recipe-ing-row" style="padding:6px 9px;">
                <span style="display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:600;min-width:0;">
                  <span class="ing-seq-badge">${idx + 1}</span>
                  <span>${esc(bi.name)}</span>
                </span>
                <span class="recipe-ing-qty" style="font-size:13px;">${fmtNum(bi.qty)} ${esc(bi.unit)}</span>
              </div>
            `).join('')}

            ${(c.drink.steps || []).length > 0 ? `
              <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);font-size:13px;color:var(--text);">
                ${c.drink.steps.map((s, i) => `<div style="margin-bottom:4px;"><strong>B${i + 1}:</strong> ${esc(s)}</div>`).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    `;

    openSheet({
      title: `📖 Quy trình pha từng ly (${cups} ly)`,
      bodyHtml,
      footerHtml: `
        <button class="btn btn-ghost" id="btn-back-cart" type="button">← Về giỏ đơn</button>
        <button class="btn btn-primary" id="btn-done-from-recipe" type="button" style="flex:1;">Chốt đơn ngay ✓</button>
      `,
      onMount: (el) => {
        el.querySelectorAll('[data-toggle-done]').forEach((b) => {
          b.addEventListener('click', () => {
            const k = b.dataset.toggleDone;
            if (ui.doneCups.has(k)) ui.doneCups.delete(k);
            else ui.doneCups.add(k);
            renderChecklist();
          });
        });
        document.getElementById('btn-back-cart').addEventListener('click', openCartSheet);
        document.getElementById('btn-done-from-recipe').addEventListener('click', () => checkoutCart());
      }
    });
  };

  renderChecklist();
}

// --- Cart Sheet (with Size display + 14 Topping Picker per line!) ---
let expandedToppingLineId = null;

function openCartSheet() {
  const { cups, revenue, items } = getCartTotals();
  if (cups === 0) return closeSheet();
  const allToppings = store.getToppings();

  const bodyHtml = `
    <div class="card" style="padding:10px 12px;">
      ${items.map((item) => {
        const isOpenTp = expandedToppingLineId === item.lineId;
        return `
          <div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div class="list-item-main">
                <div class="list-item-title">
                  ${esc(item.drink.emoji || '🥤')} ${esc(item.drink.name)}
                  <span class="pill-tag accent" style="margin-left:4px;">Size ${esc(item.sizeObj.code)}</span>
                </div>
                <div class="list-item-sub">
                  ${formatVND(item.unitPrice)} × ${item.qty} = <strong>${formatVND(item.unitPrice * item.qty)}</strong>
                </div>
                ${item.toppings.length > 0 ? `
                  <div style="font-size:11.5px;color:#9A3412;margin-top:2px;">
                    + ${item.toppings.map((t) => `${esc(t.name)} (${formatShortVND(t.price)})`).join(', ')}
                  </div>
                ` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:5px;">
                <button class="btn btn-soft btn-sm" data-cart-recipe="${esc(item.drinkId)}::${esc(item.sizeCode)}" type="button" title="Công thức 1 ly">📖</button>
                <button class="step-btn" data-line-dec="${esc(item.lineId)}" type="button">−</button>
                <strong style="min-width:18px;text-align:center;">${item.qty}</strong>
                <button class="step-btn plus" data-line-inc="${esc(item.lineId)}" type="button">+</button>
              </div>
            </div>

            <div>
              <button class="btn btn-ghost btn-sm" data-toggle-tp-panel="${esc(item.lineId)}" type="button" style="padding:4px 9px;font-size:11.5px;">
                ${isOpenTp ? '▲ Đóng bảng Topping' : `＋ Topping (${item.toppings.length})`}
              </button>
              ${isOpenTp ? `
                <div class="topping-grid">
                  ${allToppings.map((tp) => {
                    const selected = item.toppingIds.includes(tp.id);
                    return `
                      <button class="topping-chip ${selected ? 'selected' : ''}" data-pick-tp="${esc(item.lineId)}::${esc(tp.id)}" type="button">
                        ${selected ? '✓ ' : ''}${esc(tp.name)} +${formatShortVND(tp.price)}
                      </button>
                    `;
                  }).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <div class="field">
      <label>Phương thức thanh toán</label>
      <div class="segmented" style="grid-template-columns:1fr 1fr;">
        <button class="seg-btn ${ui.paymentMethod === 'cash' ? 'active' : ''}" data-pay="cash" type="button">💵 Tiền mặt</button>
        <button class="seg-btn ${ui.paymentMethod === 'transfer' ? 'active' : ''}" data-pay="transfer" type="button">🏦 Chuyển khoản</button>
      </div>
    </div>

    <div class="field">
      <label>Ghi chú đơn hàng</label>
      <div class="quick-notes">
        ${['Ít ngọt', '50% đường', 'Ít đá', 'Không đá', 'Vị Dâu', 'Vị Xoài', 'Mang về'].map((tag) => `
          <button class="quick-note-chip" data-note-tag="${esc(tag)}" type="button">+ ${esc(tag)}</button>
        `).join('')}
      </div>
      <input id="cart-note-input" type="text" placeholder="VD: Ít đường, để riêng đá..." value="${esc(ui.orderNote)}" />
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 4px;">
      <button class="btn btn-danger btn-sm" id="btn-clear-cart" type="button">Xóa giỏ</button>
      <div style="text-align:right;">
        <div style="font-size:12px;color:var(--text-muted);">Tổng cộng (${cups} ly)</div>
        <div style="font-size:21px;font-weight:800;color:var(--primary);">${formatVND(revenue)}</div>
      </div>
    </div>
  `;

  openSheet({
    title: `🧾 Đơn hàng hiện tại (${cups} ly)`,
    bodyHtml,
    footerHtml: `
      <button class="btn btn-soft" id="btn-sheet-all-recipes" type="button">📖 Pha từng ly</button>
      <button class="btn btn-primary" id="btn-sheet-checkout" type="button" style="flex:1;">Chốt đơn · ${formatVND(revenue)}</button>
    `,
    onMount: (el) => {
      el.querySelectorAll('[data-line-inc]').forEach((b) => {
        b.addEventListener('click', () => { changeLineQty(b.dataset.lineInc, 1); openCartSheet(); });
      });
      el.querySelectorAll('[data-line-dec]').forEach((b) => {
        b.addEventListener('click', () => { changeLineQty(b.dataset.lineDec, -1); openCartSheet(); });
      });
      el.querySelectorAll('[data-cart-recipe]').forEach((b) => {
        b.addEventListener('click', () => {
          const [dId, szCode] = b.dataset.cartRecipe.split('::');
          openRecipeSheet(dId, szCode);
        });
      });
      el.querySelectorAll('[data-toggle-tp-panel]').forEach((b) => {
        b.addEventListener('click', () => {
          expandedToppingLineId = expandedToppingLineId === b.dataset.toggleTpPanel ? null : b.dataset.toggleTpPanel;
          openCartSheet();
        });
      });
      el.querySelectorAll('[data-pick-tp]').forEach((b) => {
        b.addEventListener('click', () => {
          const [lnId, tpId] = b.dataset.pickTp.split('::');
          toggleLineTopping(lnId, tpId);
          openCartSheet();
        });
      });
      el.querySelectorAll('[data-pay]').forEach((b) => {
        b.addEventListener('click', () => { ui.paymentMethod = b.dataset.pay; openCartSheet(); });
      });
      const noteInput = document.getElementById('cart-note-input');
      noteInput.addEventListener('input', (e) => { ui.orderNote = e.target.value; });
      el.querySelectorAll('[data-note-tag]').forEach((b) => {
        b.addEventListener('click', () => {
          ui.orderNote = ui.orderNote ? `${ui.orderNote}, ${b.dataset.noteTag}` : b.dataset.noteTag;
          noteInput.value = ui.orderNote;
        });
      });
      document.getElementById('btn-clear-cart').addEventListener('click', () => {
        ui.cart = [];
        ui.doneCups.clear();
        ui.orderNote = '';
        expandedToppingLineId = null;
        closeSheet();
        renderAll();
      });
      document.getElementById('btn-sheet-all-recipes').addEventListener('click', openCartRecipesSheet);
      document.getElementById('btn-sheet-checkout').addEventListener('click', () => checkoutCart());
    }
  });
}

// --- Today's Orders Quick Sheet ---
function openTodayOrdersSheet() {
  const range = store.getPeriodRange('today', new Date());
  const rep = store.getReport(range.start, range.end, 'hour');
  const restricted = isStaffRestricted();

  const bodyHtml = `
    <div class="kpi-grid" style="margin-bottom:12px;">
      <div class="kpi-box">
        <div class="kpi-box-lbl">Tổng số ly hôm nay</div>
        <div class="kpi-box-val accent">${rep.totalCups} ly</div>
        <div class="kpi-box-sub">${rep.orderCount} đơn hàng</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-box-lbl">${restricted ? 'Món bán nhiều nhất' : 'Doanh thu hôm nay'}</div>
        <div class="kpi-box-val green">${restricted ? esc(rep.topDrinks[0]?.drinkName || '—') : formatVND(rep.revenue)}</div>
        <div class="kpi-box-sub">${restricted ? (rep.topDrinks[0] ? `${rep.topDrinks[0].cups} ly` : '') : `TM ${formatShortVND(rep.cashTotal)} · CK ${formatShortVND(rep.transferTotal)}`}</div>
      </div>
    </div>

    ${rep.orders.length === 0 ? `
      <div class="empty-state">
        <div class="empty-state-ico">📝</div>
        <div>Hôm nay chưa có đơn hàng nào.</div>
      </div>
    ` : rep.orders.map((o) => renderOrderRowHtml(o, restricted)).join('')}
  `;

  openSheet({
    title: `📅 Tổng kết hôm nay (${rep.totalCups} ly)`,
    bodyHtml,
    onMount: (el) => bindOrderDeleteButtons(el, openTodayOrdersSheet)
  });
}

function renderOrderRowHtml(o, restricted) {
  const timeStr = new Date(o.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = new Date(o.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  const summary = (o.items || []).map((i) => {
    const tp = (i.toppings || []).length > 0 ? ` [+${i.toppings.map((t) => t.name).join(', ')}]` : '';
    return `${i.emoji || ''} ${i.drinkName} (${i.sizeCode || 'M'})${tp} ×${i.qty}`;
  }).join(', ');
  const payTag = o.paymentMethod === 'transfer' ? '🏦 CK' : '💵 TM';

  return `
    <div class="card" style="padding:11px 12px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div style="min-width:0;">
          <div style="font-weight:700;font-size:13.5px;">${esc(summary)}</div>
          <div class="list-item-sub">
            ${timeStr} · ${dateStr} · ${esc(o.staffName || 'Chủ quán')} · ${payTag}
            ${o.note ? ` · <em>"${esc(o.note)}"</em>` : ''}
          </div>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div style="font-weight:800;color:var(--primary);">${o.totalCups} ly</div>
          ${!restricted ? `<div style="font-size:12.5px;font-weight:700;color:var(--success);">${formatVND(o.totalRevenue)}</div>` : ''}
        </div>
      </div>
      ${!restricted ? `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px;padding-top:7px;border-top:1px dashed var(--border);font-size:11.5px;color:var(--text-muted);">
          <span>Vốn: ${formatVND(o.totalCost)} · Lãi gộp: <strong style="color:var(--success);">+${formatVND(o.totalRevenue - o.totalCost)}</strong></span>
          <button class="btn btn-danger btn-sm" data-del-order="${esc(o.id)}" type="button" style="padding:4px 8px;font-size:11.5px;">Hủy đơn</button>
        </div>
      ` : ''}
    </div>
  `;
}

function bindOrderDeleteButtons(root, afterDelete) {
  root.querySelectorAll('[data-del-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Xóa đơn hàng này khỏi sổ?')) return;
      store.deleteOrder(btn.dataset.delOrder);
      showToast('Đã hủy đơn hàng');
      renderHeader();
      if (afterDelete) afterDelete();
    });
  });
}

// =========================================================================
// TAB 2: BÁO CÁO (NGÀY / TUẦN / THÁNG)
// =========================================================================
function shiftReportAnchor(dir) {
  const a = new Date(ui.reportAnchor);
  if (ui.reportMode === 'today') a.setDate(a.getDate() + dir);
  else if (ui.reportMode === 'week') a.setDate(a.getDate() + dir * 7);
  else a.setMonth(a.getMonth() + dir);
  ui.reportAnchor = a;
  renderReportsTab();
}

function renderReportsTab() {
  const range = store.getPeriodRange(ui.reportMode, ui.reportAnchor);
  const rep = store.getReport(range.start, range.end, range.granularity);
  const prevRep = store.getReport(range.prevStart, range.prevEnd, range.granularity);
  const restricted = isStaffRestricted();

  const cupsDeltaPct = prevRep.totalCups > 0
    ? Math.round(((rep.totalCups - prevRep.totalCups) / prevRep.totalCups) * 100)
    : null;

  const sortedTop = [...rep.topDrinks].sort((a, b) =>
    ui.rankSort === 'profit' ? (b.grossProfit - a.grossProfit) : (b.cups - a.cups || b.revenue - a.revenue)
  );
  const maxRankVal = sortedTop.length > 0
    ? Math.max(...sortedTop.map((d) => (ui.rankSort === 'profit' ? d.grossProfit : d.cups)), 1)
    : 1;

  const prevLabel = ui.reportMode === 'today' ? 'hôm qua' : (ui.reportMode === 'week' ? 'tuần trước' : 'tháng trước');
  const sizeSummary = ALL_SIZE_CODES
    .filter((c) => rep.sizeBreakdown[c] > 0)
    .map((c) => `${c}: ${rep.sizeBreakdown[c]}`)
    .join(' · ');

  mainEl.innerHTML = `
    <div class="segmented">
      <button class="seg-btn ${ui.reportMode === 'today' ? 'active' : ''}" data-rmode="today" type="button">Hôm nay</button>
      <button class="seg-btn ${ui.reportMode === 'week' ? 'active' : ''}" data-rmode="week" type="button">Tuần này</button>
      <button class="seg-btn ${ui.reportMode === 'month' ? 'active' : ''}" data-rmode="month" type="button">Tháng này</button>
    </div>

    <div class="period-nav">
      <button class="period-nav-btn" id="btn-period-prev" type="button" aria-label="Kỳ trước">‹</button>
      <div class="period-label" id="btn-period-now" style="cursor:pointer;" title="Bấm để về hiện tại">${esc(range.label)}</div>
      <button class="period-nav-btn" id="btn-period-next" type="button" aria-label="Kỳ sau">›</button>
    </div>

    ${restricted ? `
      <div class="card" style="background:var(--accent-soft);border-color:#FDBA74;">
        <strong>🔒 Chế độ nhân viên đang bật:</strong> Doanh thu và lợi nhuận đang được ẩn. Vào mục <strong>Cài đặt</strong> để mở khóa bằng mã PIN.
      </div>
    ` : ''}

    <div class="kpi-hero">
      <div class="kpi-hero-top">
        <div>
          <div class="kpi-hero-lbl">${restricted ? 'Tổng sản lượng bán ra' : (ui.reportMode === 'month' ? 'Lợi nhuận ròng tháng' : 'Lợi nhuận ròng trong kỳ')}</div>
          <div class="kpi-hero-val">${restricted ? `${rep.totalCups} ly` : formatVND(rep.netProfit)}</div>
          <span class="kpi-hero-badge ${cupsDeltaPct === null ? '' : (cupsDeltaPct >= 0 ? 'up' : 'down')}">
            ${restricted
              ? `${rep.orderCount} đơn hàng`
              : `Biên lãi ròng ${rep.netMarginPct}%${cupsDeltaPct !== null ? ` · Ly ${cupsDeltaPct >= 0 ? '+' : ''}${cupsDeltaPct}% vs ${prevLabel}` : ''}`
            }
          </span>
        </div>
        <div class="kpi-hero-cups-box">
          <div class="kpi-hero-cups-num">${rep.totalCups}</div>
          <div class="kpi-hero-cups-lbl">Tổng số ly</div>
        </div>
      </div>
      ${sizeSummary ? `<div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.16);font-size:12px;opacity:0.9;">Theo size: ${esc(sizeSummary)}</div>` : ''}
    </div>

    ${!restricted ? `
      <div class="kpi-grid">
        <div class="kpi-box">
          <div class="kpi-box-lbl">Doanh thu (${rep.orderCount} đơn)</div>
          <div class="kpi-box-val">${formatVND(rep.revenue)}</div>
          <div class="kpi-box-sub">TM ${formatShortVND(rep.cashTotal)} · CK ${formatShortVND(rep.transferTotal)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-lbl">Giá vốn nguyên liệu</div>
          <div class="kpi-box-val accent">${formatVND(rep.cogs)}</div>
          <div class="kpi-box-sub">Tự tính theo size & công thức</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-lbl">Lãi gộp bán ly</div>
          <div class="kpi-box-val green">${formatVND(rep.grossProfit)}</div>
          <div class="kpi-box-sub">Biên lãi gộp ${rep.grossMarginPct}%</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-lbl">Chi phí vận hành</div>
          <div class="kpi-box-val red">${formatVND(rep.operatingExpenses)}</div>
          <div class="kpi-box-sub">${rep.expenses.length} khoản chi trong kỳ</div>
        </div>
      </div>
    ` : ''}

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">📈 Biểu đồ bán hàng</h3>
        ${!restricted ? `
          <div style="display:flex;gap:4px;">
            <button class="btn btn-sm ${ui.chartMetric === 'cups' ? 'btn-primary' : 'btn-ghost'}" data-cmetric="cups" type="button">Số ly</button>
            <button class="btn btn-sm ${ui.chartMetric === 'revenue' ? 'btn-primary' : 'btn-ghost'}" data-cmetric="revenue" type="button">Doanh thu</button>
          </div>
        ` : ''}
      </div>
      <div class="chart-wrap">
        ${renderBarChartSVG(rep.series, restricted ? 'cups' : ui.chartMetric)}
      </div>
      ${!restricted ? renderProfitBreakdownBar(rep.revenue, rep.cogs, rep.operatingExpenses, rep.netProfit) : ''}
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🏆 Món bán chạy nhất</h3>
        ${!restricted ? `
          <div style="display:flex;gap:4px;">
            <button class="btn btn-sm ${ui.rankSort === 'cups' ? 'btn-primary' : 'btn-ghost'}" data-rsort="cups" type="button">Theo ly</button>
            <button class="btn btn-sm ${ui.rankSort === 'profit' ? 'btn-primary' : 'btn-ghost'}" data-rsort="profit" type="button">Theo lãi</button>
          </div>
        ` : ''}
      </div>
      ${sortedTop.length === 0 ? '<div class="empty-state">Chưa có món nào bán trong kỳ này.</div>' : sortedTop.slice(0, 15).map((d, idx) => {
        const val = ui.rankSort === 'profit' && !restricted ? d.grossProfit : d.cups;
        const pct = Math.max(4, Math.round((val / maxRankVal) * 100));
        const rankCls = idx === 0 ? 'top1' : (idx === 1 ? 'top2' : (idx === 2 ? 'top3' : ''));
        return `
          <div class="rank-item">
            <div class="rank-row">
              <div class="rank-left">
                <span class="rank-num ${rankCls}">${idx + 1}</span>
                <span class="rank-name">${esc(d.emoji)} ${esc(d.drinkName)}</span>
              </div>
              <div class="rank-right">
                <div class="rank-cups">${d.cups} ly <span style="font-weight:600;color:var(--text-muted);font-size:12px;">(${d.sharePct}%)</span></div>
                ${!restricted ? `<div class="rank-sub">Thu ${formatShortVND(d.revenue)} · Lãi +${formatShortVND(d.grossProfit)}</div>` : ''}
              </div>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join('')}
    </div>

    ${!restricted ? `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">💸 Chi phí vận hành trong kỳ</h3>
          <button class="btn btn-soft btn-sm" id="btn-add-expense" type="button">+ Thêm chi phí</button>
        </div>
        <p class="section-hint">Mặt bằng, điện nước, lương nhân viên... sẽ tự trừ vào lợi nhuận ròng hàng tháng.</p>
        ${rep.expenses.length === 0 ? '<div style="font-size:13px;color:var(--text-muted);padding:6px 0;">Chưa có khoản chi phí nào trong kỳ này.</div>' : rep.expenses.map((e) => `
          <div class="list-item">
            <div class="list-item-main">
              <div class="list-item-title">${esc(e.name)}</div>
              <div class="list-item-sub">${esc(e.category)} · ${esc(e.date)}${e.note ? ` · ${esc(e.note)}` : ''}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <strong style="color:var(--danger);">−${formatVND(e.amount)}</strong>
              <button class="btn btn-danger btn-sm" data-del-exp="${esc(e.id)}" type="button" style="padding:4px 8px;">✕</button>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">📦 Nguyên liệu đã tiêu hao</h3>
        <span class="pill-tag">${rep.ingredientUsage.length} loại</span>
      </div>
      <p class="section-hint">Tự động cộng dồn từ công thức của ${rep.totalCups} ly đã bán để ước lượng nhập hàng.</p>
      ${rep.ingredientUsage.length === 0 ? '<div style="font-size:13px;color:var(--text-muted);">Chưa có dữ liệu tiêu hao.</div>' : rep.ingredientUsage.slice(0, 15).map((ig) => `
        <div class="list-item" style="padding:8px 0;">
          <div class="list-item-main">
            <div class="list-item-title" style="font-size:13.5px;">${esc(ig.name)}</div>
          </div>
          <div style="text-align:right;">
            <strong style="color:var(--primary);">${fmtNum(ig.qty)} ${esc(ig.unit)}</strong>
            ${!restricted ? `<div style="font-size:11.5px;color:var(--text-muted);">${formatVND(ig.cost)}</div>` : ''}
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Staff Sales Breakdown -->
    ${rep.staffBreakdown.length > 0 ? `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">👩‍🍳 Doanh số theo nhân viên</h3>
          <span class="pill-tag">${rep.staffBreakdown.length} người</span>
        </div>
        ${rep.staffBreakdown.map((st, idx) => `
          <div class="rank-item">
            <div class="rank-row">
              <div class="rank-left">
                <span class="rank-num ${idx === 0 ? 'top1' : ''}">${idx + 1}</span>
                <div>
                  <div class="rank-name">${esc(st.name)}</div>
                  <div class="rank-sub">${st.orders} đơn</div>
                </div>
              </div>
              <div class="rank-right">
                <div class="rank-cups">${st.cups} ly <span style="font-weight:600;color:var(--text-muted);font-size:12px;">(${st.sharePct}%)</span></div>
                ${!restricted ? `<div class="rank-sub">Thu ${formatShortVND(st.revenue)} · Lãi +${formatShortVND(st.grossProfit)}</div>` : ''}
              </div>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(4, st.sharePct)}%"></div></div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🧾 Đơn hàng trong kỳ (${rep.orders.length})</h3>
        ${!restricted && rep.orders.length > 0 ? `<button class="btn btn-ghost btn-sm" id="btn-export-csv" type="button">Xuất CSV</button>` : ''}
      </div>
      ${rep.staffBreakdown.length > 1 ? `
        <div class="chip-strip" style="margin-bottom:8px;">
          ${['Tất cả', ...rep.staffBreakdown.map((s) => s.name)].map((sn) => `
            <button class="chip ${ui.reportStaffFilter === sn ? 'active' : ''}" data-rstaff="${esc(sn)}" type="button">${esc(sn)}</button>
          `).join('')}
        </div>
      ` : ''}
      ${(() => {
        const filteredOrders = ui.reportStaffFilter === 'Tất cả'
          ? rep.orders
          : rep.orders.filter((o) => ((o.staffName || 'Chủ quán').trim() || 'Chủ quán') === ui.reportStaffFilter);
        if (filteredOrders.length === 0) return '<div class="empty-state">Không có đơn hàng nào khớp bộ lọc.</div>';
        return filteredOrders.slice(0, 25).map((o) => renderOrderRowHtml(o, restricted)).join('') +
          (filteredOrders.length > 25 ? `<div class="section-hint" style="text-align:center;margin-top:8px;">Đang hiện 25/${filteredOrders.length} đơn gần nhất. Bấm "Xuất CSV" để xem toàn bộ.</div>` : '');
      })()}
    </div>
  `;

  mainEl.querySelectorAll('[data-rmode]').forEach((b) => {
    b.addEventListener('click', () => {
      ui.reportMode = b.dataset.rmode;
      ui.reportAnchor = new Date();
      renderReportsTab();
    });
  });
  document.getElementById('btn-period-prev').addEventListener('click', () => shiftReportAnchor(-1));
  document.getElementById('btn-period-next').addEventListener('click', () => shiftReportAnchor(1));
  document.getElementById('btn-period-now').addEventListener('click', () => {
    ui.reportAnchor = new Date();
    renderReportsTab();
  });
  mainEl.querySelectorAll('[data-cmetric]').forEach((b) => {
    b.addEventListener('click', () => { ui.chartMetric = b.dataset.cmetric; renderReportsTab(); });
  });
  mainEl.querySelectorAll('[data-rsort]').forEach((b) => {
    b.addEventListener('click', () => { ui.rankSort = b.dataset.rsort; renderReportsTab(); });
  });
  mainEl.querySelectorAll('[data-rstaff]').forEach((b) => {
    b.addEventListener('click', () => { ui.reportStaffFilter = b.dataset.rstaff; renderReportsTab(); });
  });

  const addExpBtn = document.getElementById('btn-add-expense');
  if (addExpBtn) addExpBtn.addEventListener('click', () => openExpenseModal());

  mainEl.querySelectorAll('[data-del-exp]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!confirm('Xóa khoản chi phí này?')) return;
      store.deleteExpense(b.dataset.delExp);
      renderReportsTab();
      showToast('Đã xóa khoản chi phí');
    });
  });

  const csvBtn = document.getElementById('btn-export-csv');
  if (csvBtn) {
    csvBtn.addEventListener('click', () => {
      const csv = store.exportOrdersCSV(rep.orders);
      downloadFile(csv, `de-cafe-bao-cao-${toDateKey(range.start)}.csv`, 'text/csv;charset=utf-8');
      showToast('Đã xuất file Excel (CSV)');
    });
  }

  bindOrderDeleteButtons(mainEl, renderReportsTab);
}

function openExpenseModal() {
  const today = toDateKey(ui.reportAnchor);
  const bodyHtml = `
    <div class="field">
      <label>Tên khoản chi *</label>
      <input id="exp-name" type="text" placeholder="VD: Tiền mặt bằng, điện nước, mua đá..." />
    </div>
    <div class="field-row">
      <div class="field">
        <label>Số tiền (VNĐ) *</label>
        <input id="exp-amount" type="number" inputmode="numeric" placeholder="500000" />
      </div>
      <div class="field">
        <label>Ngày chi</label>
        <input id="exp-date" type="date" value="${esc(today)}" />
      </div>
    </div>
    <div class="field">
      <label>Phân loại</label>
      <select id="exp-cat">
        ${EXPENSE_CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
      </select>
    </div>
    <div class="field">
      <label>Ghi chú</label>
      <input id="exp-note" type="text" placeholder="Tùy chọn..." />
    </div>
  `;

  openSheet({
    title: '💸 Thêm chi phí vận hành',
    bodyHtml,
    footerHtml: `<button class="btn btn-primary btn-block" id="btn-save-exp" type="button">Lưu chi phí</button>`,
    onMount: () => {
      document.getElementById('btn-save-exp').addEventListener('click', () => {
        const name = document.getElementById('exp-name').value.trim();
        const amount = Number(document.getElementById('exp-amount').value);
        const date = document.getElementById('exp-date').value || today;
        const category = document.getElementById('exp-cat').value;
        const note = document.getElementById('exp-note').value;
        if (!name || !amount || amount <= 0) return showToast('Vui lòng nhập tên và số tiền hợp lệ');
        store.saveExpense({ name, amount, date, category, note });
        closeSheet();
        renderReportsTab();
        showToast('✓ Đã lưu chi phí');
      });
    }
  });
}

// =========================================================================
// TAB 3: MÓN & CÔNG THỨC (THEO SIZE LY + TOPPING)
// =========================================================================
function renderRecipesTab() {
  const drinks = store.getDrinks();
  const toppings = store.getToppings();
  const restricted = isStaffRestricted();

  mainEl.innerHTML = `
    <div class="search-row">
      <div class="search-box">
        <span>🔍</span>
        <input id="rec-search-input" type="search" autocomplete="off" placeholder="Tìm không dấu: xoai, oi, cf, ts (${drinks.length} món)..." value="${esc(ui.recipeSearch)}" />
      </div>
      ${!restricted ? `<button id="btn-new-drink" class="icon-btn" type="button" title="Thêm món">＋</button>` : ''}
    </div>

    <div class="card" style="background:var(--primary-soft);border-color:rgba(30,58,47,0.16);padding:10px 12px;">
      <div style="font-size:12px;font-weight:700;color:var(--primary);">
        📏 Quy cách size: S (360ml) · M (500ml) · L (650-700ml) · XL (1000ml)
      </div>
    </div>

    <div id="rec-results"></div>
  `;

  const renderRecResults = () => {
    const resEl = document.getElementById('rec-results');
    if (!resEl) return;
    const filtered = store.getDrinks().filter((d) => drinkMatchesQuery(d, ui.recipeSearch));
    const hasQuery = Boolean(ui.recipeSearch.trim());

    resEl.innerHTML = `
      ${filtered.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-state-ico">📖</div>
          <div>Chưa có công thức nào khớp từ khóa.</div>
        </div>
      ` : filtered.map((d) => {
        const sizes = store.getDrinkSizes(d);
        return `
          <div class="card" style="padding:12px 13px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <div class="drink-emoji" style="background:${esc(d.color || '#1E3A2F')}1A;flex-shrink:0;">${esc(d.emoji || '🥤')}</div>
                <div style="min-width:0;">
                  <div class="list-item-title">${esc(d.name)}</div>
                  <div class="list-item-sub">${esc(d.category)} · ${sizes.map((s) => `${s.code}: ${formatShortVND(s.price)}`).join(' · ')}</div>
                </div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(${Math.min(sizes.length, 2)}, 1fr);gap:6px;margin-top:9px;">
              ${sizes.map((s) => {
                const bd = store.getSizeCostBreakdown(d, s.code);
                return `
                  <div style="padding:7px 9px;background:var(--bg);border-radius:10px;font-size:12px;">
                    <div style="display:flex;justify-content:space-between;font-weight:800;color:var(--primary);">
                      <span>Size ${esc(s.code)} (${esc(s.volume)})</span>
                      <span>${formatShortVND(s.price)}</span>
                    </div>
                    ${!restricted ? `
                      <div style="color:var(--text-muted);margin-top:2px;">
                        Vốn ${formatShortVND(bd.totalCost)} · <strong style="color:var(--success);">Lãi ${bd.marginPct}%</strong>
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>

            <div style="display:flex;gap:8px;margin-top:9px;">
              <button class="btn btn-soft btn-sm" data-open-recipe="${esc(d.id)}" type="button" style="flex:1;">📖 Xem cách pha từng size</button>
              ${!restricted ? `<button class="btn btn-ghost btn-sm" data-edit-drink="${esc(d.id)}" type="button">✏️ Sửa</button>` : ''}
            </div>
          </div>
        `;
      }).join('')}

      ${!hasQuery ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🧋 Bảng Topping Dẻ Cafe (${toppings.length} loại)</h3>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            ${toppings.map((t) => `
              <div style="background:var(--bg);border-radius:10px;padding:7px 9px;font-size:12.5px;display:flex;justify-content:space-between;align-items:center;">
                <span style="font-weight:600;">${esc(t.name)}</span>
                <strong style="color:var(--accent);">${formatShortVND(t.price)}</strong>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    resEl.querySelectorAll('[data-open-recipe]').forEach((b) => {
      b.addEventListener('click', () => openRecipeSheet(b.dataset.openRecipe));
    });
    resEl.querySelectorAll('[data-edit-drink]').forEach((b) => {
      b.addEventListener('click', () => openDrinkEditor(b.dataset.editDrink));
    });
  };

  renderRecResults();

  const searchInput = document.getElementById('rec-search-input');
  searchInput.addEventListener('input', (e) => {
    ui.recipeSearch = e.target.value;
    renderRecResults();
  });

  const addBtn = document.getElementById('btn-new-drink');
  if (addBtn) addBtn.addEventListener('click', () => openDrinkEditor(null));
}

// --- Drink & Unified Multi-Size Recipe Editor (đồng bộ nguyên liệu chung cho mọi size) ---
function openDrinkEditor(drinkId, opts = {}) {
  const existing = drinkId ? store.getDrinkById(drinkId) : null;
  const ingredients = store.getIngredients();

  const initialSteps = existing ? [...(existing.steps || [])] : [];
  if (opts.focusSteps && initialSteps.length === 0) initialSteps.push('');

  const initSizes = existing
    ? store.getDrinkSizes(existing).map((s) => ({
        code: s.code,
        volume: s.volume || SIZE_SPECS[s.code]?.volume || '500ml',
        price: s.price
      }))
    : [
        { code: 'M', volume: '500ml', price: 25000 },
        { code: 'L', volume: '650-700ml', price: 30000 }
      ];

  // Build unified ingredient rows synced across all sizes (preserving order of first size)
  const unifiedRows = [];
  if (existing) {
    const existingSizes = store.getDrinkSizes(existing);
    for (const s of existingSizes) {
      const seenCount = new Map();
      for (const r of s.recipe || []) {
        const occ = seenCount.get(r.ingredientId) || 0;
        seenCount.set(r.ingredientId, occ + 1);
        let matched = null;
        let curOcc = 0;
        for (const row of unifiedRows) {
          if (row.ingredientId === r.ingredientId) {
            if (curOcc === occ) { matched = row; break; }
            curOcc += 1;
          }
        }
        if (!matched) {
          matched = { ingredientId: r.ingredientId, qtys: {} };
          unifiedRows.push(matched);
        }
        matched.qtys[s.code] = r.qty;
      }
    }
  }

  const draft = existing ? {
    id: existing.id,
    name: existing.name,
    category: existing.category,
    emoji: existing.emoji || '🥤',
    note: existing.note || '',
    steps: initialSteps,
    sizes: initSizes,
    rows: unifiedRows
  } : {
    id: null,
    name: '',
    category: 'Trà sữa',
    emoji: '🧋',
    note: '',
    steps: initialSteps,
    sizes: initSizes,
    rows: []
  };

  const computeLiveForSize = (sz) => {
    let cost = 0;
    for (const row of draft.rows) {
      const qty = Number(row.qtys[sz.code]) || 0;
      if (qty <= 0) continue;
      const ing = store.getIngredientById(row.ingredientId);
      cost += store.getIngredientUnitPrice(ing) * qty;
    }
    const totalCost = Math.round(cost);
    const price = Number(sz.price) || 0;
    const profit = price - totalCost;
    const margin = price > 0 ? Math.round((profit / price) * 100) : 0;
    return { totalCost, profit, margin };
  };

  const renderEditor = () => {
    const prevScroll = sheetContainer.querySelector('.sheet-body')?.scrollTop || 0;
    const szCols = Math.min(draft.sizes.length, 3);

    const bodyHtml = `
      <div class="field">
        <label>Tên món *</label>
        <input id="ed-name" type="text" placeholder="VD: Trà Sữa Ô Long Nướng" value="${esc(draft.name)}" />
      </div>

      <div class="field">
        <label>Nhóm món</label>
        <select id="ed-cat">
          ${DRINK_CATEGORIES.map((c) => `<option value="${esc(c)}" ${c === draft.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
      </div>

      <div class="field">
        <label>Biểu tượng</label>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${EMOJI_CHOICES.map((em) => `
            <button type="button" data-pick-emoji="${em}" style="width:36px;height:36px;border-radius:10px;border:1.5px solid ${em === draft.emoji ? 'var(--primary)' : 'var(--border)'};background:${em === draft.emoji ? 'var(--primary-soft)' : '#FFF'};font-size:18px;cursor:pointer;">${em}</button>
          `).join('')}
        </div>
      </div>

      <div class="field">
        <label>Các size đang bán cho món này</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${ALL_SIZE_CODES.map((code) => {
            const has = draft.sizes.some((s) => s.code === code);
            return `
              <button type="button" class="chip ${has ? 'active' : ''}" data-toggle-size="${code}">
                ${has ? '✓ ' : '+ '}Size ${code} (${SIZE_SPECS[code].volume})
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="field">
        <label>Giá bán & Giá vốn tự tính theo từng size</label>
        <div class="editor-size-price-grid" style="grid-template-columns:repeat(${Math.min(draft.sizes.length, 2)}, minmax(0, 1fr));">
          ${draft.sizes.map((sz) => {
            const live = computeLiveForSize(sz);
            return `
              <div class="editor-size-price-card">
                <label>
                  <span>Size ${esc(sz.code)}</span>
                  <span style="font-weight:600;opacity:0.7;">${esc(sz.volume)}</span>
                </label>
                <input type="number" inputmode="numeric" data-sz-price="${esc(sz.code)}" value="${esc(sz.price)}" placeholder="Giá bán" />
                <div class="editor-size-live-meta" data-sz-live="${esc(sz.code)}">
                  <span>Vốn ${formatShortVND(live.totalCost)}</span>
                  <strong style="color:${live.profit >= 0 ? 'var(--success)' : 'var(--danger)'};">Lãi ${live.margin}%</strong>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="field">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;">
          <label style="margin:0;">Nguyên liệu (tự đồng bộ cho mọi size · điền SL từng size)</label>
          <button class="btn btn-soft btn-sm" id="btn-add-rec-row" type="button" style="white-space:nowrap;">🔍 + Nguyên liệu</button>
        </div>
        ${draft.rows.length === 0 ? `
          <div style="text-align:center;padding:16px 10px;border:1.5px dashed var(--border);border-radius:12px;color:var(--text-muted);font-size:13px;">
            Chưa có nguyên liệu. Bấm <strong>🔍 + Nguyên liệu</strong> để thêm 1 lần cho tất cả các size.
          </div>
        ` : `
          <div>
            ${draft.rows.map((row, idx) => {
              const ing = store.getIngredientById(row.ingredientId);
              const unitPrice = store.getIngredientUnitPrice(ing);
              const isFirst = idx === 0;
              const isLast = idx === draft.rows.length - 1;
              const ingLabel = ing ? `${ing.name} (${ing.unit})` : 'Chọn nguyên liệu...';
              return `
                <div class="editor-ing-row">
                  <div class="editor-ing-top">
                    <div class="ing-order-col">
                      <button class="ing-move-btn" data-rec-up="${idx}" type="button" aria-label="Di chuyển lên" ${isFirst ? 'disabled' : ''}>▲</button>
                      <button class="ing-move-btn" data-rec-down="${idx}" type="button" aria-label="Di chuyển xuống" ${isLast ? 'disabled' : ''}>▼</button>
                    </div>
                    <button class="ing-picker-btn" data-open-ing-picker="${idx}" type="button">
                      <span><strong>#${idx + 1}</strong> ${esc(ingLabel)}</span>
                      <em style="font-style:normal;opacity:0.65;flex-shrink:0;">▾</em>
                    </button>
                    <button class="btn btn-danger btn-sm" data-rec-del="${idx}" type="button" style="height:36px;padding:0;" aria-label="Xóa dòng">✕</button>
                  </div>
                  <div class="editor-qty-grid" style="grid-template-columns:repeat(${szCols}, minmax(0, 1fr));">
                    ${draft.sizes.map((sz) => {
                      const val = row.qtys[sz.code] ?? '';
                      const rc = Math.round(unitPrice * (Number(val) || 0));
                      return `
                        <div class="editor-qty-cell">
                          <div class="editor-qty-cell-head">
                            <span>Size ${esc(sz.code)}</span>
                            <span style="font-weight:600;color:var(--text-muted);" data-cell-cost="${idx}::${esc(sz.code)}">${rc > 0 ? formatShortVND(rc) : (ing ? ing.unit : '')}</span>
                          </div>
                          <input type="number" step="any" inputmode="decimal" data-rec-qty="${idx}::${esc(sz.code)}" value="${esc(val)}" placeholder="SL (${esc(ing ? ing.unit : '')})" />
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <div class="field" id="ed-steps-section">
        ${draft.steps.length === 0 ? `
          <button class="btn btn-ghost btn-block btn-sm" id="btn-add-step-row" type="button" style="border:1.5px dashed var(--border);background:transparent;color:var(--primary);padding:10px;">
            ＋ Thêm quy trình pha chế (tùy chọn)
          </button>
        ` : `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <label style="margin:0;">📋 Quy trình pha chế (${draft.steps.length} bước)</label>
            <button class="btn btn-soft btn-sm" id="btn-add-step-row" type="button">＋ Thêm bước</button>
          </div>
          <div style="display:grid;gap:7px;">
            ${draft.steps.map((st, idx) => `
              <div style="display:grid;grid-template-columns:26px 1fr 34px;gap:6px;align-items:center;">
                <span class="step-num">${idx + 1}</span>
                <input type="text" data-step-inp="${idx}" value="${esc(st)}" placeholder="Nhập bước ${idx + 1}..." style="padding:9px 10px;" />
                <button class="btn btn-danger btn-sm" data-step-del="${idx}" type="button" style="height:38px;padding:0;" aria-label="Xóa bước">✕</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <div class="field">
        <label>Mẹo / Lưu ý pha chế</label>
        <input id="ed-note" type="text" placeholder="VD: Giảm đường nếu khách uống ít ngọt" value="${esc(draft.note)}" />
      </div>

      ${existing ? `<button class="btn btn-danger btn-block btn-sm" id="btn-del-drink" type="button" style="margin-top:6px;">🗑️ Xóa món này</button>` : ''}
    `;

    openSheet({
      title: existing ? `✏️ Sửa: ${existing.name}` : '＋ Thêm món & công thức mới',
      bodyHtml,
      footerHtml: `<button class="btn btn-primary btn-block" id="btn-save-drink" type="button">Lưu món & công thức</button>`,
      onMount: (el) => {
        const bodyEl = el.querySelector('.sheet-body');
        if (bodyEl && prevScroll > 0) bodyEl.scrollTop = prevScroll;

        const updateLiveMetrics = () => {
          for (const sz of draft.sizes) {
            const l = computeLiveForSize(sz);
            const meta = el.querySelector(`[data-sz-live="${sz.code}"]`);
            if (meta) {
              meta.innerHTML = `<span>Vốn ${formatShortVND(l.totalCost)}</span><strong style="color:${l.profit >= 0 ? 'var(--success)' : 'var(--danger)'};">Lãi ${l.margin}%</strong>`;
            }
          }
          draft.rows.forEach((row, idx) => {
            const ing = store.getIngredientById(row.ingredientId);
            const up = store.getIngredientUnitPrice(ing);
            for (const sz of draft.sizes) {
              const rc = Math.round(up * (Number(row.qtys[sz.code]) || 0));
              const tag = el.querySelector(`[data-cell-cost="${idx}::${sz.code}"]`);
              if (tag) tag.textContent = rc > 0 ? formatShortVND(rc) : (ing ? ing.unit : '');
            }
          });
        };

        document.getElementById('ed-name').addEventListener('input', (e) => { draft.name = e.target.value; });
        document.getElementById('ed-cat').addEventListener('change', (e) => { draft.category = e.target.value; });
        document.getElementById('ed-note').addEventListener('input', (e) => { draft.note = e.target.value; });

        el.querySelectorAll('[data-sz-price]').forEach((inp) => {
          inp.addEventListener('input', (e) => {
            const szObj = draft.sizes.find((s) => s.code === inp.dataset.szPrice);
            if (szObj) szObj.price = Number(e.target.value) || 0;
            updateLiveMetrics();
          });
        });

        el.querySelectorAll('[data-step-inp]').forEach((inp) => {
          inp.addEventListener('input', (e) => {
            draft.steps[Number(inp.dataset.stepInp)] = e.target.value;
          });
        });
        el.querySelectorAll('[data-step-del]').forEach((b) => {
          b.addEventListener('click', () => {
            draft.steps.splice(Number(b.dataset.stepDel), 1);
            renderEditor();
          });
        });
        const addStepBtn = document.getElementById('btn-add-step-row');
        if (addStepBtn) {
          addStepBtn.addEventListener('click', () => {
            draft.steps.push('');
            renderEditor();
            const inputs = sheetContainer.querySelectorAll('[data-step-inp]');
            if (inputs.length > 0) inputs[inputs.length - 1].focus();
          });
        }
        if (opts.focusSteps) {
          opts.focusSteps = false;
          setTimeout(() => {
            const inputs = sheetContainer.querySelectorAll('[data-step-inp]');
            if (inputs.length > 0) {
              inputs[inputs.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
              inputs[inputs.length - 1].focus();
            }
          }, 80);
        }

        el.querySelectorAll('[data-pick-emoji]').forEach((b) => {
          b.addEventListener('click', () => { draft.emoji = b.dataset.pickEmoji; renderEditor(); });
        });

        el.querySelectorAll('[data-toggle-size]').forEach((b) => {
          b.addEventListener('click', () => {
            const code = b.dataset.toggleSize;
            const idx = draft.sizes.findIndex((s) => s.code === code);
            if (idx >= 0) {
              if (draft.sizes.length <= 1) return showToast('Món phải có ít nhất 1 size');
              draft.sizes.splice(idx, 1);
            } else {
              const lastSz = draft.sizes[draft.sizes.length - 1];
              draft.sizes.push({
                code,
                volume: SIZE_SPECS[code].volume,
                price: (lastSz?.price || 25000) + 5000
              });
              draft.sizes.sort((a, b2) => ALL_SIZE_CODES.indexOf(a.code) - ALL_SIZE_CODES.indexOf(b2.code));
            }
            renderEditor();
          });
        });

        const openIngredientPickerOverlay = (targetRowIdx) => {
          const allIngs = store.getIngredients();
          let pickerQuery = '';
          let pickerCat = 'Tất cả';
          const currentIngId = targetRowIdx !== null ? draft.rows[targetRowIdx]?.ingredientId : null;

          const overlay = document.createElement('div');
          overlay.className = 'ing-picker-overlay';
          overlay.innerHTML = `
            <div class="sheet-header" style="padding-top:14px;">
              <h2 class="sheet-title">${targetRowIdx === null ? '🔍 Thêm nguyên liệu (tự đồng bộ mọi size)' : '🔍 Đổi nguyên liệu (mọi size)'}</h2>
              <button class="sheet-close" id="btn-close-ing-picker" type="button" aria-label="Đóng">✕</button>
            </div>
            <div style="padding:10px 16px 4px;">
              <div class="search-box" style="margin-bottom:8px;">
                <span>🔍</span>
                <input id="ing-picker-search" type="search" autocomplete="off" placeholder="Gõ không dấu: tac, chanh, sua, ly, da..." />
              </div>
              <div class="chip-strip" id="ing-picker-cats" style="margin-bottom:4px;">
                ${['Tất cả', ...ING_CATEGORIES].map((c) => `
                  <button class="chip ${c === pickerCat ? 'active' : ''}" data-pcat="${esc(c)}" type="button">${esc(c)}</button>
                `).join('')}
              </div>
            </div>
            <div class="ing-picker-list" id="ing-picker-list"></div>
          `;
          el.appendChild(overlay);

          const renderPickerList = () => {
            const listEl = overlay.querySelector('#ing-picker-list');
            const filtered = allIngs.filter((ig) => {
              if (pickerCat !== 'Tất cả' && ig.category !== pickerCat) return false;
              return matchesVN(`${ig.name} ${ig.category} ${ig.unit} ${ig.note || ''}`, pickerQuery);
            });
            listEl.innerHTML = filtered.length === 0
              ? '<div class="empty-state">Không tìm thấy nguyên liệu nào khớp từ khóa.</div>'
              : filtered.map((ig) => {
                  const up = store.getIngredientUnitPrice(ig);
                  const upFmt = up >= 100 ? `${Math.round(up).toLocaleString('vi-VN')}đ` : `${up.toFixed(1).replace(/\.0$/, '')}đ`;
                  const isSel = ig.id === currentIngId;
                  return `
                    <button type="button" class="ing-picker-item ${isSel ? 'selected' : ''}" data-choose-ing="${esc(ig.id)}">
                      <div style="min-width:0;">
                        <div style="font-weight:700;font-size:14.5px;color:var(--text);">${isSel ? '✓ ' : ''}${esc(ig.name)}</div>
                        <div style="font-size:12px;color:var(--text-muted);">${esc(ig.category)} · ${upFmt}/${esc(ig.unit)}</div>
                      </div>
                      <span class="pill-tag accent">${esc(ig.unit)}</span>
                    </button>
                  `;
                }).join('');

            listEl.querySelectorAll('[data-choose-ing]').forEach((itemBtn) => {
              itemBtn.addEventListener('click', () => {
                const chosenId = itemBtn.dataset.chooseIng;
                if (targetRowIdx === null) {
                  // Create synced row across all sizes with empty inputs ready to type quantities!
                  const qtys = {};
                  for (const sz of draft.sizes) qtys[sz.code] = '';
                  draft.rows.push({ ingredientId: chosenId, qtys });
                } else {
                  draft.rows[targetRowIdx].ingredientId = chosenId;
                }
                overlay.remove();
                renderEditor();
                if (targetRowIdx === null) {
                  const newRowIdx = draft.rows.length - 1;
                  const firstSzCode = draft.sizes[0]?.code;
                  const firstInp = sheetContainer.querySelector(`[data-rec-qty="${newRowIdx}::${firstSzCode}"]`);
                  if (firstInp) {
                    firstInp.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstInp.focus();
                  }
                }
              });
            });
          };

          renderPickerList();

          overlay.querySelector('#btn-close-ing-picker').addEventListener('click', () => overlay.remove());
          const searchEl = overlay.querySelector('#ing-picker-search');
          searchEl.addEventListener('input', (e) => {
            pickerQuery = e.target.value;
            renderPickerList();
          });
          overlay.querySelectorAll('[data-pcat]').forEach((cBtn) => {
            cBtn.addEventListener('click', () => {
              pickerCat = cBtn.dataset.pcat;
              overlay.querySelectorAll('[data-pcat]').forEach((x) => x.classList.toggle('active', x.dataset.pcat === pickerCat));
              renderPickerList();
            });
          });
          setTimeout(() => searchEl.focus(), 60);
        };

        el.querySelectorAll('[data-open-ing-picker]').forEach((btn) => {
          btn.addEventListener('click', () => openIngredientPickerOverlay(Number(btn.dataset.openIngPicker)));
        });

        el.querySelectorAll('[data-rec-qty]').forEach((inp) => {
          inp.addEventListener('input', (e) => {
            const [idxStr, szCode] = inp.dataset.recQty.split('::');
            const row = draft.rows[Number(idxStr)];
            if (row) row.qtys[szCode] = e.target.value;
            updateLiveMetrics();
          });
        });

        el.querySelectorAll('[data-rec-up]').forEach((b) => {
          b.addEventListener('click', () => {
            const idx = Number(b.dataset.recUp);
            if (idx > 0) {
              [draft.rows[idx - 1], draft.rows[idx]] = [draft.rows[idx], draft.rows[idx - 1]];
              renderEditor();
            }
          });
        });

        el.querySelectorAll('[data-rec-down]').forEach((b) => {
          b.addEventListener('click', () => {
            const idx = Number(b.dataset.recDown);
            if (idx >= 0 && idx < draft.rows.length - 1) {
              [draft.rows[idx], draft.rows[idx + 1]] = [draft.rows[idx + 1], draft.rows[idx]];
              renderEditor();
            }
          });
        });

        el.querySelectorAll('[data-rec-del]').forEach((b) => {
          b.addEventListener('click', () => {
            draft.rows.splice(Number(b.dataset.recDel), 1);
            renderEditor();
          });
        });

        document.getElementById('btn-add-rec-row').addEventListener('click', () => {
          if (ingredients.length === 0) return showToast('Hãy tạo nguyên liệu trước ở tab Nguyên liệu');
          openIngredientPickerOverlay(null);
        });

        const delBtn = document.getElementById('btn-del-drink');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            if (!confirm(`Xóa món "${existing.name}" khỏi menu?`)) return;
            store.deleteDrink(existing.id);
            closeSheet();
            renderAll();
            showToast('Đã xóa món');
          });
        }

        document.getElementById('btn-save-drink').addEventListener('click', () => {
          if (!draft.name.trim()) return showToast('Vui lòng nhập tên món');
          const builtSizes = draft.sizes.map((sz) => ({
            code: sz.code,
            volume: sz.volume,
            price: sz.price,
            recipe: draft.rows
              .filter((r) => r.ingredientId && Number(r.qtys[sz.code]) > 0)
              .map((r) => ({ ingredientId: r.ingredientId, qty: Number(r.qtys[sz.code]) }))
          }));
          store.saveDrink({
            id: draft.id,
            name: draft.name,
            category: draft.category,
            emoji: draft.emoji,
            sizes: builtSizes,
            note: draft.note,
            steps: draft.steps.map((s) => s.replace(/^\d+[\.\)]\s*/, '').trim()).filter(Boolean)
          });
          closeSheet();
          renderAll();
          showToast('✓ Đã lưu món & công thức');
        });
      }
    });
  };

  renderEditor();
}

// =========================================================================
// TAB 4: NGUYÊN LIỆU & GIÁ NHẬP
// =========================================================================
function renderIngredientsTab() {
  const restricted = isStaffRestricted();
  if (restricted) {
    mainEl.innerHTML = `
      <div class="card empty-state">
        <div class="empty-state-ico">🔒</div>
        <div style="font-weight:700;margin-bottom:6px;">Đang bật Chế độ nhân viên</div>
        <div style="font-size:13px;">Bảng giá nhập nguyên liệu được ẩn. Vào mục <strong>Cài đặt</strong> để tắt chế độ nhân viên.</div>
      </div>
    `;
    return;
  }

  const allIngs = store.getIngredients();
  const drinks = store.getDrinks();

  const usageCount = new Map();
  for (const d of drinks) {
    const usedIds = new Set();
    for (const s of store.getDrinkSizes(d)) {
      for (const r of s.recipe || []) usedIds.add(r.ingredientId);
    }
    for (const id of usedIds) usageCount.set(id, (usageCount.get(id) || 0) + 1);
  }

  const catCounts = new Map();
  for (const ig of allIngs) catCounts.set(ig.category, (catCounts.get(ig.category) || 0) + 1);
  const ingCats = ['Tất cả', ...ING_CATEGORIES.filter((c) => catCounts.has(c)), ...Array.from(catCounts.keys()).filter((c) => !ING_CATEGORIES.includes(c))];
  if (!ingCats.includes(ui.ingCategory)) ui.ingCategory = 'Tất cả';

  mainEl.innerHTML = `
    <div class="search-row">
      <div class="search-box">
        <span>🔍</span>
        <input id="ing-search-input" type="search" autocomplete="off" placeholder="Tìm nhanh: tac, chanh, sua, ly (${allIngs.length} loại)..." value="${esc(ui.ingSearch)}" />
      </div>
      <button id="btn-new-ing" class="icon-btn" type="button" title="Thêm nguyên liệu">＋</button>
    </div>

    <div class="chip-strip">
      ${ingCats.map((c) => {
        const cnt = c === 'Tất cả' ? allIngs.length : (catCounts.get(c) || 0);
        return `<button class="chip ${c === ui.ingCategory ? 'active' : ''}" data-ing-cat="${esc(c)}" type="button">${esc(c)} (${cnt})</button>`;
      }).join('')}
    </div>

    <div class="card" style="background:var(--primary-soft);border-color:rgba(30,58,47,0.16);padding:11px 13px;">
      <div style="font-size:12.5px;color:var(--primary);">
        💡 <strong>Mẹo:</strong> Nhập đúng giá mua cả hộp/chai/kg (VD: <em>34.000đ / 1000 ml</em>). Khi sửa giá nhập tại đây, <strong>giá vốn tất cả món & các size dùng nguyên liệu đó sẽ tự tính lại ngay</strong>!
      </div>
    </div>

    <div id="ing-results" class="card"></div>
  `;

  const renderIngResults = () => {
    const resEl = document.getElementById('ing-results');
    if (!resEl) return;
    const filtered = store.getIngredients().filter((ig) => {
      if (ui.ingCategory !== 'Tất cả' && ig.category !== ui.ingCategory) return false;
      return matchesVN(`${ig.name} ${ig.category} ${ig.note || ''}`, ui.ingSearch);
    });

    resEl.innerHTML = filtered.length === 0 ? '<div class="empty-state">Chưa có nguyên liệu nào khớp từ khóa.</div>' : filtered.map((ig) => {
      const unitPrice = store.getIngredientUnitPrice(ig);
      const usedIn = usageCount.get(ig.id) || 0;
      const unitPriceFmt = unitPrice >= 100 ? `${Math.round(unitPrice).toLocaleString('vi-VN')}đ` : `${unitPrice.toFixed(1).replace(/\.0$/, '')}đ`;
      return `
        <div class="list-item" data-edit-ing="${esc(ig.id)}" style="cursor:pointer;">
          <div class="list-item-main">
            <div class="list-item-title">${esc(ig.name)}</div>
            <div class="list-item-sub">
              Mua ${formatVND(ig.packPrice)} / ${fmtNum(ig.packQty)} ${esc(ig.unit)} · ${usedIn} món dùng
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-weight:800;color:var(--primary);font-size:14px;">${unitPriceFmt} / ${esc(ig.unit)}</div>
            <span class="pill-tag">${esc(ig.category)}</span>
          </div>
        </div>
      `;
    }).join('');

    resEl.querySelectorAll('[data-edit-ing]').forEach((row) => {
      row.addEventListener('click', () => openIngredientEditor(row.dataset.editIng));
    });
  };

  renderIngResults();

  const searchInput = document.getElementById('ing-search-input');
  searchInput.addEventListener('input', (e) => {
    ui.ingSearch = e.target.value;
    renderIngResults();
  });

  mainEl.querySelectorAll('[data-ing-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.ingCategory = btn.dataset.ingCat;
      mainEl.querySelectorAll('[data-ing-cat]').forEach((x) => x.classList.toggle('active', x.dataset.ingCat === ui.ingCategory));
      renderIngResults();
    });
  });

  document.getElementById('btn-new-ing').addEventListener('click', () => openIngredientEditor(null));
}

function openIngredientEditor(ingId) {
  const existing = ingId ? store.getIngredientById(ingId) : null;
  const draft = existing ? { ...existing } : {
    id: null,
    name: '',
    category: 'Sữa & Kem',
    unit: 'ml',
    packQty: 1000,
    packPrice: 35000,
    note: ''
  };

  const calcPreview = () => {
    const up = draft.packQty > 0 ? draft.packPrice / draft.packQty : 0;
    return `${up >= 100 ? Math.round(up).toLocaleString('vi-VN') : up.toFixed(1)}đ / 1 ${draft.unit || 'đơn vị'}`;
  };

  const bodyHtml = `
    <div class="field">
      <label>Tên nguyên liệu *</label>
      <input id="ing-name" type="text" placeholder="VD: Sữa tươi không đường" value="${esc(draft.name)}" />
    </div>

    <div class="field-row">
      <div class="field">
        <label>Phân loại</label>
        <select id="ing-cat">
          ${ING_CATEGORIES.map((c) => `<option value="${esc(c)}" ${c === draft.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label>Đơn vị pha chế *</label>
        <input id="ing-unit" type="text" placeholder="ml, g, cái, miếng..." value="${esc(draft.unit)}" />
      </div>
    </div>

    <div class="field-row">
      <div class="field">
        <label>Giá mua 1 gói/chai (VNĐ) *</label>
        <input id="ing-price" type="number" inputmode="numeric" value="${esc(draft.packPrice)}" />
      </div>
      <div class="field">
        <label>Quy cách (${esc(draft.unit)}) *</label>
        <input id="ing-qty" type="number" step="any" inputmode="decimal" value="${esc(draft.packQty)}" />
      </div>
    </div>

    <div class="live-cost-banner">
      <span style="font-size:13px;color:var(--text-muted);">Đơn giá tự quy đổi:</span>
      <strong id="ing-unit-preview" style="font-size:16px;color:var(--primary);">${calcPreview()}</strong>
    </div>

    <div class="field">
      <label>Ghi chú quy đổi</label>
      <input id="ing-note" type="text" placeholder="VD: 1 hộp 1 lít, 1 lốc 50 ly..." value="${esc(draft.note)}" />
    </div>

    ${existing ? `<button class="btn btn-danger btn-block btn-sm" id="btn-del-ing" type="button">🗑️ Xóa nguyên liệu này</button>` : ''}
  `;

  openSheet({
    title: existing ? `🥛 Sửa: ${existing.name}` : '＋ Thêm nguyên liệu mới',
    bodyHtml,
    footerHtml: `<button class="btn btn-primary btn-block" id="btn-save-ing" type="button">Lưu nguyên liệu</button>`,
    onMount: () => {
      const updatePreview = () => {
        const el = document.getElementById('ing-unit-preview');
        if (el) el.textContent = calcPreview();
      };
      document.getElementById('ing-name').addEventListener('input', (e) => { draft.name = e.target.value; });
      document.getElementById('ing-cat').addEventListener('change', (e) => { draft.category = e.target.value; });
      document.getElementById('ing-unit').addEventListener('input', (e) => { draft.unit = e.target.value; updatePreview(); });
      document.getElementById('ing-price').addEventListener('input', (e) => { draft.packPrice = Number(e.target.value) || 0; updatePreview(); });
      document.getElementById('ing-qty').addEventListener('input', (e) => { draft.packQty = Number(e.target.value) || 0; updatePreview(); });
      document.getElementById('ing-note').addEventListener('input', (e) => { draft.note = e.target.value; });

      const delBtn = document.getElementById('btn-del-ing');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          if (!confirm(`Xóa nguyên liệu "${existing.name}"?`)) return;
          store.deleteIngredient(existing.id);
          closeSheet();
          renderIngredientsTab();
          showToast('Đã xóa nguyên liệu');
        });
      }

      document.getElementById('btn-save-ing').addEventListener('click', () => {
        if (!draft.name.trim()) return showToast('Vui lòng nhập tên nguyên liệu');
        if (draft.packQty <= 0) return showToast('Quy cách phải lớn hơn 0');
        const saved = store.saveIngredient(draft);
        const affected = store.getDrinks().filter((d) =>
          store.getDrinkSizes(d).some((s) => (s.recipe || []).some((r) => r.ingredientId === saved.id))
        ).length;
        closeSheet();
        renderAll();
        showToast(affected > 0 ? `✓ Đã cập nhật giá vốn cho ${affected} món liên quan` : '✓ Đã lưu nguyên liệu');
      });
    }
  });
}

function openStaffSwitcherSheet() {
  const s = store.getSettings();
  const list = store.getStaffList();
  const restricted = isStaffRestricted();

  const bodyHtml = `
    <p class="section-hint">Chọn tên người đang đứng quầy trên máy này. Mọi đơn hàng bấm chốt sẽ tự động ghi nhận cho người đó.</p>
    <div style="display:grid;gap:8px;margin-bottom:14px;">
      ${list.map((st) => {
        const isCurrent = st.name === s.staffName;
        return `
          <button type="button" data-pick-staff="${esc(st.name)}" class="card" style="margin:0;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;border:2px solid ${isCurrent ? 'var(--primary)' : 'var(--border)'};background:${isCurrent ? 'var(--primary-soft)' : 'var(--surface)'};">
            <div style="text-align:left;">
              <div style="font-weight:800;font-size:15px;color:var(--text);">👤 ${esc(st.name)}</div>
              <div style="font-size:12px;color:var(--text-muted);">${esc(st.role || 'Nhân viên')}</div>
            </div>
            ${isCurrent ? '<span class="pill-tag green">Đang trực ✓</span>' : '<span class="pill-tag">Chọn</span>'}
          </button>
        `;
      }).join('')}
    </div>

    ${!restricted ? `
      <div class="field" style="margin-bottom:0;">
        <label>Thêm nhân viên mới nhanh</label>
        <div style="display:flex;gap:8px;">
          <input id="quick-add-staff-inp" type="text" placeholder="VD: Bé Vy, Minh, Anh Tuấn..." />
          <button class="btn btn-primary" id="btn-quick-add-staff" type="button" style="white-space:nowrap;">+ Thêm</button>
        </div>
      </div>
    ` : ''}
  `;

  openSheet({
    title: '👥 Chọn nhân viên trực ca',
    bodyHtml,
    onMount: (el) => {
      el.querySelectorAll('[data-pick-staff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.pickStaff;
          store.updateSettings({ staffName: picked });
          closeSheet();
          renderAll();
          showToast(`👤 Đã chuyển sang: ${picked}`);
        });
      });

      const addBtn = document.getElementById('btn-quick-add-staff');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          const inp = document.getElementById('quick-add-staff-inp');
          const name = inp.value.trim();
          if (!name) return showToast('Vui lòng nhập tên nhân viên');
          store.saveStaff({ name, role: 'Nhân viên' });
          store.updateSettings({ staffName: name });
          openStaffSwitcherSheet();
          renderHeader();
          showToast(`✓ Đã thêm & chọn: ${name}`);
        });
      }
    }
  });
}

// =========================================================================
// TAB 5: CÀI ĐẶT & ĐỒNG BỘ NHIỀU MÁY
// =========================================================================
function renderSettingsTab() {
  const s = store.getSettings();
  const staffList = store.getStaffList();
  const activeTheme = s.theme || 'matcha';
  const modeLabel = {
    'local-server': 'Server nội bộ / Cloud Render (PostgreSQL / SQLite)',
    'supabase': 'Supabase Cloud (4G/5G nhiều máy)',
    'offline': 'Chỉ lưu trên máy này'
  }[ui.syncStatus.mode] || 'Lưu trên máy';

  mainEl.innerHTML = `
    <!-- Pastel Theme Selector (Per-device preference) -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🎨 Tông màu giao diện (Pastel)</h3>
        <span class="pill-tag">Riêng máy này</span>
      </div>
      <p class="section-hint">Mỗi người tự chọn tông màu mình thích trên iPhone mà không ảnh hưởng máy khác.</p>
      <div class="theme-grid">
        ${THEMES.map((t) => `
          <button type="button" class="theme-card ${activeTheme === t.id ? 'active' : ''}" data-pick-theme="${esc(t.id)}">
            <div class="theme-swatch">
              <span style="background:${t.colors[0]};"></span>
              <span style="background:${t.colors[1]};"></span>
              <span style="background:${t.colors[2]};"></span>
            </div>
            <div class="theme-name">${activeTheme === t.id ? '✓ ' : ''}${esc(t.name)}</div>
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Staff Roster Management -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">👥 Nhân viên & Ca làm việc</h3>
        <button class="btn btn-soft btn-sm" id="btn-switch-staff-set" type="button">Đổi người trực</button>
      </div>
      <div style="background:var(--bg);border-radius:11px;padding:9px 12px;margin-bottom:10px;font-size:13px;">
        Đang bán trên máy này: <strong style="color:var(--primary);">👤 ${esc(s.staffName || 'Chủ quán')}</strong>
      </div>
      ${staffList.map((st) => `
        <div class="list-item" style="padding:8px 0;">
          <div class="list-item-main">
            <div class="list-item-title">${esc(st.name)} ${st.name === s.staffName ? '<span class="pill-tag green" style="margin-left:4px;">Đang chọn</span>' : ''}</div>
            <div class="list-item-sub">${esc(st.role || 'Nhân viên')}</div>
          </div>
          <div style="display:flex;gap:6px;">
            ${st.name !== s.staffName ? `<button class="btn btn-soft btn-sm" data-set-active-staff="${esc(st.name)}" type="button">Chọn</button>` : ''}
            ${!s.staffMode && staffList.length > 1 ? `<button class="btn btn-danger btn-sm" data-del-staff="${esc(st.id)}" type="button" style="padding:5px 8px;">✕</button>` : ''}
          </div>
        </div>
      `).join('')}
      ${!s.staffMode ? `
        <div style="display:flex;gap:8px;margin-top:10px;">
          <input id="set-new-staff-name" type="text" placeholder="Nhập tên nhân viên mới..." style="flex:1;border:1.5px solid var(--border);border-radius:11px;padding:9px 12px;font-size:16px;" />
          <button class="btn btn-primary" id="btn-add-staff-set" type="button" style="white-space:nowrap;">+ Thêm</button>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🏪 Thông tin quán</h3>
      </div>
      <div class="field">
        <label>Tên quán</label>
        <input id="set-shop-name" type="text" value="${esc(s.shopName)}" placeholder="Dẻ Cafe" />
      </div>
      <button class="btn btn-primary btn-block" id="btn-save-profile" type="button">Lưu tên quán</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🔒 Chế độ nhân viên</h3>
      </div>
      <div class="switch-row">
        <div>
          <div style="font-weight:700;font-size:14px;">Ẩn giá vốn, doanh thu & lợi nhuận</div>
          <div style="font-size:12px;color:var(--text-muted);">Nhân viên vẫn bán hàng, xem công thức theo size & số ly bán ra bình thường.</div>
        </div>
        <label class="toggle">
          <input id="toggle-staff-mode" type="checkbox" ${s.staffMode ? 'checked' : ''} />
          <span class="toggle-slider"></span>
        </label>
      </div>
      ${!s.staffMode ? `
        <div class="field" style="margin-top:8px;margin-bottom:0;">
          <label>Mã PIN chủ quán (4 số, mặc định 1234)</label>
          <div style="display:flex;gap:8px;">
            <input id="set-pin" type="password" inputmode="numeric" maxlength="6" value="${esc(s.ownerPin || '1234')}" />
            <button class="btn btn-soft" id="btn-save-pin" type="button" style="white-space:nowrap;">Đổi PIN</button>
          </div>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">☁️ Đồng bộ nhiều iPhone / Nhân viên</h3>
        <button class="btn btn-soft btn-sm" id="btn-sync-now" type="button">🔄 Đồng bộ</button>
      </div>
      <div style="background:var(--bg);border-radius:11px;padding:10px 12px;margin-bottom:12px;font-size:13px;">
        <div><strong>Chế độ đang chạy:</strong> ${esc(modeLabel)}</div>
        <div style="color:var(--text-muted);margin-top:2px;">Trạng thái: ${esc(ui.syncStatus.message)}</div>
      </div>

      <div class="field">
        <label>Mã quán dùng chung (tất cả iPhone nhập giống nhau)</label>
        <input id="set-shop-code" type="text" value="${esc(s.shopCode || 'de-cafe')}" placeholder="vd: de-cafe" />
      </div>

      <div class="field">
        <label>Chế độ đồng bộ</label>
        <select id="set-sync-mode">
          <option value="auto" ${s.syncMode === 'auto' ? 'selected' : ''}>Tự động (Ưu tiên Supabase, không có thì dùng Server nội bộ)</option>
          <option value="supabase" ${s.syncMode === 'supabase' ? 'selected' : ''}>Supabase Cloud (Đồng bộ qua mạng 4G/5G mọi nơi)</option>
          <option value="local-server" ${s.syncMode === 'local-server' ? 'selected' : ''}>Server nội bộ (Chạy chung Wi-Fi / Render)</option>
          <option value="offline" ${s.syncMode === 'offline' ? 'selected' : ''}>Chỉ lưu trên iPhone này (Offline)</option>
        </select>
      </div>

      <div class="field">
        <label>Supabase Project URL (tùy chọn để đồng bộ 4G/5G miễn phí)</label>
        <input id="set-sb-url" type="url" value="${esc(s.supabaseUrl || '')}" placeholder="https://xxxx.supabase.co" />
      </div>

      <div class="field">
        <label>Supabase Anon Public Key</label>
        <input id="set-sb-key" type="password" value="${esc(s.supabaseKey || '')}" placeholder="eyJhbGciOi..." />
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="btn-save-sync" type="button" style="flex:1;">Lưu & Kiểm tra</button>
        <button class="btn btn-ghost" id="btn-sb-guide" type="button">📋 Lấy SQL</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">📱 Cài ra Màn hình chính iPhone</h3>
      </div>
      <ol style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.65;color:var(--text);">
        <li>Mở trang web này bằng trình duyệt <strong>Safari</strong> trên iPhone.</li>
        <li>Bấm nút <strong>Chia sẻ (Share ⬆️)</strong> ở thanh dưới cùng Safari.</li>
        <li>Kéo xuống chọn <strong>"Thêm vào MH chính" (Add to Home Screen)</strong> → bấm <strong>Thêm</strong>.</li>
      </ol>
    </div>

    ${!s.staffMode ? `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">💾 Sao lưu & Dữ liệu</h3>
        </div>
        <div style="display:grid;gap:8px;">
          <button class="btn btn-soft btn-block" id="btn-backup-json" type="button">⬇️ Tải file sao lưu (JSON)</button>
          <label class="btn btn-ghost btn-block" style="cursor:pointer;">
            ⬆️ Khôi phục từ file sao lưu
            <input id="inp-restore-json" type="file" accept=".json,application/json" style="display:none;" />
          </label>
          <button class="btn btn-ghost btn-block" id="btn-clear-sample" type="button">🧹 Xóa đơn & chi phí mẫu (giữ nguyên menu Dẻ Cafe)</button>
          <button class="btn btn-danger btn-block" id="btn-reset-demo" type="button">🔄 Khôi phục menu gốc Dẻ Cafe</button>
        </div>
      </div>
    ` : ''}
  `;

  mainEl.querySelectorAll('[data-pick-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const themeId = btn.dataset.pickTheme;
      store.updateSettings({ theme: themeId });
      applyTheme(themeId);
      renderSettingsTab();
      const tObj = THEMES.find((t) => t.id === themeId);
      showToast(`🎨 Đã đổi sang tông ${tObj ? tObj.name : themeId}`);
    });
  });

  document.getElementById('btn-switch-staff-set').addEventListener('click', openStaffSwitcherSheet);

  mainEl.querySelectorAll('[data-set-active-staff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.updateSettings({ staffName: btn.dataset.setActiveStaff });
      renderAll();
      showToast(`👤 Đã chuyển sang: ${btn.dataset.setActiveStaff}`);
    });
  });

  mainEl.querySelectorAll('[data-del-staff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Xóa nhân viên này khỏi danh sách? (Các đơn cũ của nhân viên vẫn được giữ nguyên trong báo cáo)')) return;
      store.deleteStaff(btn.dataset.delStaff);
      renderSettingsTab();
      showToast('Đã xóa nhân viên');
    });
  });

  const addStaffSetBtn = document.getElementById('btn-add-staff-set');
  if (addStaffSetBtn) {
    addStaffSetBtn.addEventListener('click', () => {
      const inp = document.getElementById('set-new-staff-name');
      const name = inp.value.trim();
      if (!name) return showToast('Vui lòng nhập tên nhân viên');
      store.saveStaff({ name, role: 'Nhân viên' });
      renderSettingsTab();
      showToast(`✓ Đã thêm nhân viên: ${name}`);
    });
  }

  document.getElementById('btn-save-profile').addEventListener('click', () => {
    store.updateSettings({
      shopName: document.getElementById('set-shop-name').value.trim() || 'Dẻ Cafe'
    });
    renderHeader();
    showToast('✓ Đã lưu tên quán');
  });

  document.getElementById('toggle-staff-mode').addEventListener('change', (e) => {
    const wantOn = e.target.checked;
    if (!wantOn) {
      const entered = prompt('Nhập mã PIN chủ quán để tắt chế độ nhân viên:');
      if (entered !== (store.getSettings().ownerPin || '1234')) {
        e.target.checked = true;
        return showToast('Sai mã PIN!');
      }
    }
    store.updateSettings({ staffMode: wantOn });
    renderAll();
    showToast(wantOn ? '🔒 Đã bật chế độ nhân viên' : '🔓 Đã mở khóa chế độ chủ quán');
  });

  const pinBtn = document.getElementById('btn-save-pin');
  if (pinBtn) {
    pinBtn.addEventListener('click', () => {
      const pin = document.getElementById('set-pin').value.trim();
      if (pin.length < 4) return showToast('PIN cần ít nhất 4 ký tự');
      store.updateSettings({ ownerPin: pin });
      showToast('✓ Đã cập nhật mã PIN');
    });
  }

  document.getElementById('btn-sync-now').addEventListener('click', async () => {
    const res = await sync.syncNow();
    renderSettingsTab();
    showToast(res.ok ? '✓ Đã đồng bộ xong' : `Lỗi đồng bộ: ${res.error || 'Chưa kết nối'}`);
  });

  document.getElementById('btn-save-sync').addEventListener('click', async () => {
    const shopCode = document.getElementById('set-shop-code').value.trim() || 'de-cafe';
    const syncMode = document.getElementById('set-sync-mode').value;
    const supabaseUrl = document.getElementById('set-sb-url').value.trim();
    const supabaseKey = document.getElementById('set-sb-key').value.trim();

    if (supabaseUrl && supabaseKey && syncMode !== 'offline' && syncMode !== 'local-server') {
      try {
        showToast('Đang kiểm tra kết nối Supabase...');
        await sync.testSupabaseConnection(supabaseUrl, supabaseKey, shopCode);
      } catch (err) {
        return showToast(err.message);
      }
    }

    store.updateSettings({ shopCode, syncMode, supabaseUrl, supabaseKey });
    await sync.syncNow();
    renderSettingsTab();
    showToast('✓ Đã lưu cấu hình đồng bộ');
  });

  document.getElementById('btn-sb-guide').addEventListener('click', openSupabaseGuideSheet);

  const backupBtn = document.getElementById('btn-backup-json');
  if (backupBtn) {
    backupBtn.addEventListener('click', () => {
      downloadFile(store.exportJSON(), `de-cafe-backup-${toDateKey(new Date())}.json`, 'application/json');
      showToast('✓ Đã tải file sao lưu');
    });
  }

  const restoreInp = document.getElementById('inp-restore-json');
  if (restoreInp) {
    restoreInp.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          store.importJSON(reader.result);
          renderAll();
          showToast('✓ Đã khôi phục dữ liệu thành công');
        } catch (err) {
          showToast(err.message);
        }
      };
      reader.readAsText(file);
    });
  }

  const clearSampleBtn = document.getElementById('btn-clear-sample');
  if (clearSampleBtn) {
    clearSampleBtn.addEventListener('click', () => {
      if (!confirm('Xóa toàn bộ đơn hàng & chi phí mẫu để bắt đầu bán thật? (Menu 51 món Dẻ Cafe vẫn được giữ nguyên)')) return;
      const removed = store.clearSampleTransactions();
      renderAll();
      showToast(removed ? '✓ Đã dọn sạch dữ liệu bán mẫu' : 'Không còn dữ liệu mẫu nào');
    });
  }

  const resetBtn = document.getElementById('btn-reset-demo');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('Khôi phục toàn bộ menu gốc Dẻ Cafe (51 món + 14 topping)?')) return;
      store.resetDemoData();
      renderAll();
      showToast('✓ Đã nạp lại menu Dẻ Cafe');
    });
  }
}

function openSupabaseGuideSheet() {
  openSheet({
    title: '☁️ Thiết lập Supabase miễn phí (3 phút)',
    bodyHtml: `
      <ol style="margin:0 0 12px;padding-left:18px;font-size:13.5px;line-height:1.6;">
        <li>Tạo tài khoản miễn phí tại <strong>supabase.com</strong> → bấm <strong>New Project</strong>.</li>
        <li>Vào mục <strong>SQL Editor</strong> bên trái → dán đoạn mã bên dưới → bấm <strong>Run</strong>.</li>
        <li>Vào <strong>Project Settings → API</strong>, copy <strong>Project URL</strong> và <strong>anon public key</strong> dán vào mục Cài đặt của Sổ Ly trên mọi máy iPhone (cùng 1 <strong>Mã quán</strong>).</li>
      </ol>
      <div class="code-block">${esc(SUPABASE_SQL)}</div>
    `,
    footerHtml: `<button class="btn btn-primary btn-block" id="btn-copy-sql" type="button">📋 Copy đoạn SQL</button>`,
    onMount: () => {
      document.getElementById('btn-copy-sql').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(SUPABASE_SQL);
          showToast('✓ Đã copy SQL!');
        } catch (_) {
          showToast('Hãy bôi đen và copy đoạn SQL ở trên');
        }
      });
    }
  });
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- Navigation & Lifecycle ---
function renderCurrentTab() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === ui.tab);
  });
  if (ui.tab === 'pos') renderPosTab();
  else if (ui.tab === 'reports') renderReportsTab();
  else if (ui.tab === 'recipes') renderRecipesTab();
  else if (ui.tab === 'ingredients') renderIngredientsTab();
  else if (ui.tab === 'settings') renderSettingsTab();
}

function renderAll() {
  renderHeader();
  renderCurrentTab();
  renderFloatingCart();
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    ui.tab = btn.dataset.tab;
    mainEl.scrollTop = 0;
    renderCurrentTab();
    renderFloatingCart();
  });
});

document.getElementById('btn-today-orders').addEventListener('click', openTodayOrdersSheet);
document.getElementById('staff-badge').addEventListener('click', openStaffSwitcherSheet);
document.getElementById('btn-open-cart').addEventListener('click', openCartSheet);
document.getElementById('btn-cart-recipes').addEventListener('click', openCartRecipesSheet);
document.getElementById('btn-quick-checkout').addEventListener('click', () => checkoutCart());
document.getElementById('btn-sync-pill').addEventListener('click', async () => {
  const res = await sync.syncNow();
  if (ui.syncStatus.mode === 'offline') {
    ui.tab = 'settings';
    renderAll();
    showToast('Cài đặt đồng bộ nhiều máy ở bên dưới');
  } else {
    showToast(res.ok ? '✓ Đã đồng bộ dữ liệu mới nhất' : 'Không kết nối được máy chủ đồng bộ');
  }
});

store.subscribe(() => {
  renderHeader();
  const activeTag = document.activeElement?.tagName;
  const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA';
  if (sheetContainer.classList.contains('hidden') && !isTyping) {
    renderCurrentTab();
    renderFloatingCart();
  }
});

sync.subscribe((status) => {
  ui.syncStatus = status;
  renderHeader();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

applyTheme(store.getSettings().theme || 'matcha');
renderAll();
sync.init();
