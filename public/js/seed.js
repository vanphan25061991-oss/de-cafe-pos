// Menu chính thức DẺ CAFE (bản cập nhật mới nhất) — 51 món theo quy cách Size (S/M/L/XL) + 14 Topping

export const SIZE_SPECS = {
  S: { code: 'S', label: 'Size S', volume: '360ml', cupIng: 'ing_ly_s' },
  M: { code: 'M', label: 'Size M', volume: '500ml', cupIng: 'ing_ly_m' },
  L: { code: 'L', label: 'Size L', volume: '650-700ml', cupIng: 'ing_ly_l' },
  XL: { code: 'XL', label: 'Size XL', volume: '1000ml', cupIng: 'ing_ly_xl' }
};

export function createSeedData() {
  const now = new Date();
  const baseTime = new Date(now.getTime() - 35 * 86400000).toISOString();

  // --- NGUYÊN LIỆU CHUẨN DẺ CAFE (chủ quán chỉnh giá nhập thực tế bất kỳ lúc nào) ---
  const ingredients = [
    // Cà phê, Trà & Bột
    { id: 'ing_cafe', name: 'Cốt Cà Phê Phin', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 75000, note: 'Chiết từ ~300g bột cà phê', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_cacao', name: 'Bột Cacao Nguyên Chất', category: 'Cà phê & Trà', unit: 'g', packQty: 500, packPrice: 155000, note: 'Gói 500g', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_matcha', name: 'Bột Matcha', category: 'Cà phê & Trà', unit: 'g', packQty: 500, packPrice: 280000, note: 'Matcha chuyên pha latte', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_hongtra', name: 'Cốt Hồng Trà', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 15000, note: 'Ủ 30g hồng trà / 1L nước', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_tralai', name: 'Cốt Trà Lài', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 16000, note: 'Ủ 25g trà lài / 1L nước', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_olong', name: 'Cốt Trà Ô Long', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 19000, note: 'Ủ trà Ô long thơm dịu', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thaixanh', name: 'Cốt Trà Thái Xanh', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 18000, note: 'Ủ trà Thái xanh', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thaido', name: 'Cốt Trà Thái Đỏ', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 18000, note: 'Ủ trà Thái đỏ', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_bidao', name: 'Cốt Trà Bí Đao', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 14000, note: 'Nấu bí đao', updatedAt: baseTime, deletedAt: null },

    // Sữa & Kem
    { id: 'ing_suadac', name: 'Sữa Đặc Có Đường', category: 'Sữa & Kem', unit: 'ml', packQty: 300, packPrice: 24000, note: '1 lon 380g ≈ 300ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suatuoi', name: 'Sữa Tươi Không Đường', category: 'Sữa & Kem', unit: 'ml', packQty: 1000, packPrice: 34000, note: 'Hộp 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_oatside', name: 'Sữa Yến Mạch Oatside', category: 'Sữa & Kem', unit: 'ml', packQty: 1000, packPrice: 52000, note: 'Hộp 1 lít Oatside', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_botsua', name: 'Bột Kem Béo', category: 'Sữa & Kem', unit: 'g', packQty: 1000, packPrice: 92000, note: 'Bột kem béo pha trà sữa', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_kembuonme', name: 'Kem Buôn Mê', category: 'Sữa & Kem', unit: 'ml', packQty: 500, packPrice: 68000, note: 'Kem đặc trưng Dẻ Cafe', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_kemcheese', name: 'Kem Cheese', category: 'Sữa & Kem', unit: 'ml', packQty: 500, packPrice: 70000, note: 'Màng sữa phô mai', updatedAt: baseTime, deletedAt: null },

    // Siro, Mứt & Đường
    { id: 'ing_duongnuoc', name: 'Nước Đường', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 22000, note: 'Nấu đường cát trắng', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_matong', name: 'Mật Ong', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 130000, note: 'Chai 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_duongden', name: 'Siro Đường Đen', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 68000, note: 'Chai 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_sirophin', name: 'Siro Caramel / Hazelnut / Hạnh Nhân', category: 'Siro & Đường', unit: 'ml', packQty: 750, packPrice: 165000, note: 'Chai 750ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_bacha', name: 'Siro Bạc Hà', category: 'Siro & Đường', unit: 'ml', packQty: 750, packPrice: 145000, note: 'Chai 750ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_mutdau', name: 'Mứt Dâu Tây', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 115000, note: 'Chai/hũ 1L', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_mutxoai', name: 'Mứt / Xoài Dầm', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 115000, note: 'Xoài tươi dầm / mứt xoài', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_chanhday', name: 'Cốt Chanh Dây', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 85000, note: 'Chanh dây tươi', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_sirovai', name: 'Siro Vải', category: 'Siro & Đường', unit: 'ml', packQty: 750, packPrice: 140000, note: 'Chai 750ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_siroluu', name: 'Siro Lựu Đỏ', category: 'Siro & Đường', unit: 'ml', packQty: 750, packPrice: 145000, note: 'Chai 750ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_mutoi', name: 'Mứt Ổi Hồng', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 115000, note: 'Chai 1L', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_mutbuoi', name: 'Mứt Bưởi Mật Ong', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 125000, note: 'Hũ 1kg', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_chanh', name: 'Chanh Tươi', category: 'Siro & Đường', unit: 'trái', packQty: 50, packPrice: 30000, note: 'Tính theo trái', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_tac', name: 'Tắc Tươi', category: 'Siro & Đường', unit: 'trái', packQty: 50, packPrice: 25000, note: 'Tính theo trái', updatedAt: baseTime, deletedAt: null },

    // Topping & Bánh
    { id: 'ing_tctrang', name: 'Trân Châu Trắng', category: 'Topping & Trái cây', unit: 'g', packQty: 2000, packPrice: 110000, note: 'Túi 2kg', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_tcbanhbo', name: 'Trân Châu Bánh Bò', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 55000, note: 'Đã nấu', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thachdua', name: 'Thạch Dừa', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 38000, note: 'Túi 1kg', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thachxoai', name: 'Thạch Xoài', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 42000, note: '', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thachcaphe', name: 'Thạch Cà Phê', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 36000, note: '', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thachcunang', name: 'Thạch Củ Năng', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 68000, note: '', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suongsao', name: 'Sương Sáo Đen', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 28000, note: 'Cắt hạt lựu', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_vaingam', name: 'Trái Vải Ngâm', category: 'Topping & Trái cây', unit: 'trái', packQty: 20, packPrice: 48000, note: 'Hộp ~20 trái', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_dacthom', name: 'Đác Rim Thơm', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 95000, note: 'Đã rim mềm', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_dacduongden', name: 'Đác Rim Đường Đen', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 95000, note: 'Đã rim đường đen', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_phomaituoi', name: 'Phô Mai Tươi', category: 'Topping & Trái cây', unit: 'viên', packQty: 24, packPrice: 88000, note: 'Hộp 24 viên', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_flan', name: 'Bánh Flan', category: 'Topping & Trái cây', unit: 'cái', packQty: 10, packPrice: 32000, note: '1 khay 10 cái', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_oreo', name: 'Bánh Oreo Vụn', category: 'Topping & Trái cây', unit: 'g', packQty: 454, packPrice: 65000, note: 'Gói vụn Oreo 454g', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_hatchia', name: 'Hạt Chia', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 35000, note: 'Đã ngâm nở', updatedAt: baseTime, deletedAt: null },

    // Bao bì theo đúng quy cách Size & Đá
    { id: 'ing_ly_s', name: 'Bộ Ly Size S', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 42000, note: 'Ly 360ml + nắp + ống hút', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_ly_m', name: 'Bộ Ly Size M', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 48000, note: 'Ly 500ml + nắp + ống hút', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_ly_l', name: 'Bộ Ly Size L', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 56000, note: 'Ly 650-700ml + nắp + ống hút', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_ly_xl', name: 'Bộ Ly Size XL', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 75000, note: 'Ly 1000ml + nắp + ống hút', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_da', name: 'Đá Viên Sạch', category: 'Bao bì & Đá', unit: 'ly', packQty: 100, packPrice: 25000, note: '1 bao ~100 ly', updatedAt: baseTime, deletedAt: null }
  ];

  // --- 14 LOẠI TOPPING CHÍNH THỨC (GIÁ MỚI) ---
  const toppings = [
    { id: 'top_tctrang', name: 'Trân Châu Trắng', price: 5000, ingredientId: 'ing_tctrang', qty: 30, updatedAt: baseTime, deletedAt: null },
    { id: 'top_tcbanhbo', name: 'Trân Châu Bánh Bò', price: 5000, ingredientId: 'ing_tcbanhbo', qty: 35, updatedAt: baseTime, deletedAt: null },
    { id: 'top_thachdua', name: 'Thạch Dừa', price: 5000, ingredientId: 'ing_thachdua', qty: 40, updatedAt: baseTime, deletedAt: null },
    { id: 'top_thachxoai', name: 'Thạch Xoài', price: 5000, ingredientId: 'ing_thachxoai', qty: 40, updatedAt: baseTime, deletedAt: null },
    { id: 'top_thachcaphe', name: 'Thạch Cà Phê', price: 5000, ingredientId: 'ing_thachcaphe', qty: 40, updatedAt: baseTime, deletedAt: null },
    { id: 'top_thachcunang', name: 'Thạch Củ Năng', price: 7000, ingredientId: 'ing_thachcunang', qty: 35, updatedAt: baseTime, deletedAt: null },
    { id: 'top_suongsao', name: 'Sương Sáo', price: 5000, ingredientId: 'ing_suongsao', qty: 45, updatedAt: baseTime, deletedAt: null },
    { id: 'top_traivai', name: 'Trái Vải', price: 5000, ingredientId: 'ing_vaingam', qty: 2, updatedAt: baseTime, deletedAt: null },
    { id: 'top_dacthom', name: 'Đác Rim Thơm', price: 7000, ingredientId: 'ing_dacthom', qty: 25, updatedAt: baseTime, deletedAt: null },
    { id: 'top_dacduongden', name: 'Đác Rim Đường Đen', price: 7000, ingredientId: 'ing_dacduongden', qty: 25, updatedAt: baseTime, deletedAt: null },
    { id: 'top_phomaituoi', name: 'Phô Mai Tươi', price: 8000, ingredientId: 'ing_phomaituoi', qty: 2, updatedAt: baseTime, deletedAt: null },
    { id: 'top_flan', name: 'Bánh Flan', price: 8000, ingredientId: 'ing_flan', qty: 1, updatedAt: baseTime, deletedAt: null },
    { id: 'top_kemcheese', name: 'Kem Cheese', price: 10000, ingredientId: 'ing_kemcheese', qty: 45, updatedAt: baseTime, deletedAt: null },
    { id: 'top_kembuonme', name: 'Kem Buôn Mê', price: 10000, ingredientId: 'ing_kembuonme', qty: 45, updatedAt: baseTime, deletedAt: null }
  ];

  const sz = (code, price, items, customVol = null) => ({
    code,
    volume: customVol || SIZE_SPECS[code].volume,
    price,
    recipe: items.map(([ingredientId, qty]) => ({ ingredientId, qty }))
  });

  const mkDrink = (id, name, category, emoji, color, sizes, steps, note = '') => ({
    id,
    name,
    category,
    emoji,
    color,
    sizes,
    steps,
    note,
    updatedAt: baseTime,
    deletedAt: null
  });

  // --- 51 MÓN CHÍNH THỨC MENU DẺ CAFE ---
  const drinks = [
    // ==================== 1. TRÀ (9 món) ====================
    mkDrink('drk_tra_chanhtac', 'Trà Chanh/Tắc Mật Ong', 'Trà', '🍋', '#D4A373', [
      sz('L', 15000, [['ing_tralai', 180], ['ing_matong', 20], ['ing_duongnuoc', 22], ['ing_chanh', 1]]),
      sz('XL', 20000, [['ing_tralai', 260], ['ing_matong', 28], ['ing_duongnuoc', 32], ['ing_chanh', 1.5]])
    ], []),

    mkDrink('drk_tra_tac_tx', 'Trà Tắc Thái Xanh', 'Trà', '🍈', '#52B788', [
      sz('L', 18000, [['ing_thaixanh', 180], ['ing_duongnuoc', 32], ['ing_tac', 3]]),
      sz('XL', 25000, [['ing_thaixanh', 260], ['ing_duongnuoc', 45], ['ing_tac', 4]])
    ], []),

    mkDrink('drk_bidao_ss_hc', 'Bí Đao Sương Sáo Hạt Chia', 'Trà', '🥤', '#7F4F24', [
      sz('L', 20000, [['ing_bidao', 190], ['ing_duongnuoc', 15], ['ing_suongsao', 45], ['ing_hatchia', 15]]),
      sz('XL', 27000, [['ing_bidao', 280], ['ing_duongnuoc', 22], ['ing_suongsao', 65], ['ing_hatchia', 22]])
    ], []),

    mkDrink('drk_tra_laivai', 'Trà Lài Vải', 'Trà', '🌺', '#D46A84', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_sirovai', 22], ['ing_duongnuoc', 15], ['ing_vaingam', 3]]),
      sz('L', 33000, [['ing_tralai', 200], ['ing_sirovai', 30], ['ing_duongnuoc', 20], ['ing_vaingam', 4]])
    ], []),

    mkDrink('drk_tra_laidacthom', 'Trà Lài Đác Thơm', 'Trà', '🍍', '#E9C46A', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_duongnuoc', 18], ['ing_dacthom', 35]]),
      sz('L', 33000, [['ing_tralai', 200], ['ing_duongnuoc', 24], ['ing_dacthom', 48]])
    ], []),

    mkDrink('drk_tra_luuthachdua', 'Trà Lựu Thạch Dừa', 'Trà', '❤️', '#C1121F', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_siroluu', 25], ['ing_duongnuoc', 15], ['ing_thachdua', 40]]),
      sz('L', 33000, [['ing_tralai', 200], ['ing_siroluu', 34], ['ing_duongnuoc', 20], ['ing_thachdua', 55]])
    ], []),

    mkDrink('drk_tra_oihong', 'Trà Ổi Hồng', 'Trà', '🩷', '#E56B6F', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_mutoi', 32], ['ing_duongnuoc', 12]]),
      sz('L', 33000, [['ing_tralai', 200], ['ing_mutoi', 44], ['ing_duongnuoc', 16]])
    ], []),

    mkDrink('drk_tra_buoimatong', 'Trà Bưởi Mật Ong', 'Trà', '🍊', '#F4A261', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_mutbuoi', 30], ['ing_matong', 15]]),
      sz('L', 33000, [['ing_tralai', 200], ['ing_mutbuoi', 42], ['ing_matong', 20]])
    ], []),

    mkDrink('drk_tra_xoaidamcd', 'Trà Xoài Dầm Chanh Dây', 'Trà', '🥭', '#EE9B00', [
      sz('M', 28000, [['ing_tralai', 150], ['ing_mutxoai', 30], ['ing_chanhday', 20], ['ing_duongnuoc', 15]]),
      sz('L', 36000, [['ing_tralai', 200], ['ing_mutxoai', 42], ['ing_chanhday', 28], ['ing_duongnuoc', 20]])
    ], []),

    // ==================== 2. CÀ PHÊ (12 món) ====================
    mkDrink('drk_cf_st_kbm', 'Cà Phê Sữa Tươi Kem Buôn Mê', 'Cà phê', '☕', '#8C5A3C', [
      sz('M', 25000, [['ing_suadac', 20], ['ing_suatuoi', 90], ['ing_cafe', 35], ['ing_kembuonme', 40]]),
      sz('L', 35000, [['ing_suadac', 28], ['ing_suatuoi', 120], ['ing_cafe', 48], ['ing_kembuonme', 55]])
    ], []),

    mkDrink('drk_cf_kbm', 'Cà Phê Kem Buôn Mê', 'Cà phê', '🧂', '#6F4E37', [
      sz('M', 25000, [['ing_cafe', 50], ['ing_suadac', 25], ['ing_kembuonme', 45]]),
      sz('L', 35000, [['ing_cafe', 68], ['ing_suadac', 32], ['ing_kembuonme', 60]])
    ], []),

    mkDrink('drk_cf_st_suongsao', 'Cà Phê Sữa Tươi Sương Sáo', 'Cà phê', '🍮', '#5C4033', [
      sz('M', 25000, [['ing_suongsao', 45], ['ing_suadac', 20], ['ing_suatuoi', 95], ['ing_cafe', 35]]),
      sz('L', 30000, [['ing_suongsao', 60], ['ing_suadac', 26], ['ing_suatuoi', 125], ['ing_cafe', 45]])
    ], []),

    mkDrink('drk_cf_da', 'Cà Phê Đá', 'Cà phê', '☕', '#3B2314', [
      sz('S', 16000, [['ing_cafe', 45], ['ing_duongnuoc', 15]]),
      sz('M', 22000, [['ing_cafe', 65], ['ing_duongnuoc', 20]]),
      sz('L', 28000, [['ing_cafe', 85], ['ing_duongnuoc', 25]])
    ], [], 'Khách uống không đường bỏ nước đường.'),

    mkDrink('drk_cf_sua', 'Cà Phê Sữa', 'Cà phê', '☕', '#6F4E37', [
      sz('S', 18000, [['ing_cafe', 45], ['ing_suadac', 30]]),
      sz('M', 24000, [['ing_cafe', 65], ['ing_suadac', 40]]),
      sz('L', 28000, [['ing_cafe', 85], ['ing_suadac', 50]])
    ], []),

    mkDrink('drk_bac_xiu', 'Bạc Xỉu', 'Cà phê', '🥛', '#A67B5B', [
      sz('M', 20000, [['ing_suadac', 35], ['ing_suatuoi', 90], ['ing_cafe', 28]]),
      sz('L', 28000, [['ing_suadac', 45], ['ing_suatuoi', 120], ['ing_cafe', 38]])
    ], []),

    mkDrink('drk_cf_suatuoi', 'Cà Phê Sữa Tươi', 'Cà phê', '☕', '#9C6B4E', [
      sz('M', 22000, [['ing_suadac', 20], ['ing_suatuoi', 100], ['ing_cafe', 38]]),
      sz('L', 30000, [['ing_suadac', 28], ['ing_suatuoi', 135], ['ing_cafe', 50]])
    ], []),

    mkDrink('drk_cf_oatside', 'Cà Phê Sữa Oatside', 'Cà phê', '🌾', '#8D6E63', [
      sz('M', 25000, [['ing_suadac', 15], ['ing_oatside', 110], ['ing_cafe', 38]]),
      sz('L', 33000, [['ing_suadac', 20], ['ing_oatside', 145], ['ing_cafe', 50]])
    ], []),

    mkDrink('drk_cf_suathai', 'Cà Phê Sữa Thái', 'Cà phê', '☕', '#7F5539', [
      sz('M', 27000, [['ing_thaido', 70], ['ing_suadac', 25], ['ing_suatuoi', 60], ['ing_cafe', 35]]),
      sz('L', 35000, [['ing_thaido', 95], ['ing_suadac', 32], ['ing_suatuoi', 80], ['ing_cafe', 45]])
    ], []),

    mkDrink('drk_cf_st_oreo', 'Cà Phê Sữa Tươi Oreo', 'Cà phê', '🍪', '#4E342E', [
      sz('M', 27000, [['ing_suadac', 20], ['ing_suatuoi', 95], ['ing_cafe', 35], ['ing_oreo', 20]]),
      sz('L', 35000, [['ing_suadac', 26], ['ing_suatuoi', 125], ['ing_cafe', 45], ['ing_oreo', 28]])
    ], []),

    mkDrink('drk_cf_st_kemcheese', 'Cà Phê Sữa Tươi Kem Cheese', 'Cà phê', '🧀', '#8D6E63', [
      sz('M', 28000, [['ing_suadac', 18], ['ing_suatuoi', 85], ['ing_cafe', 35], ['ing_kemcheese', 40]]),
      sz('L', 28000, [['ing_suadac', 24], ['ing_suatuoi', 115], ['ing_cafe', 45], ['ing_kemcheese', 50]])
    ], [], 'Theo ảnh menu ghi M: 28 · L: 28 — bạn có thể bấm Sửa nếu muốn đổi giá Size L (VD 36k hoặc 38k).'),

    mkDrink('drk_phin_siro', 'Phin Caramel/Hazelnut/Hạnh Nhân', 'Cà phê', '🌰', '#B5651D', [
      sz('M', 27000, [['ing_sirophin', 20], ['ing_suadac', 15], ['ing_suatuoi', 95], ['ing_cafe', 40]]),
      sz('L', 35000, [['ing_sirophin', 28], ['ing_suadac', 20], ['ing_suatuoi', 125], ['ing_cafe', 52]])
    ], [], 'Ghi chú rõ vị Caramel, Hazelnut hay Hạnh nhân trên đơn.'),

    // ==================== 3. TRÀ SỮA (10 món) ====================
    mkDrink('drk_ts_hongtra', 'Hồng Trà Sữa', 'Trà sữa', '🧋', '#C68642', [
      sz('L', 27000, [['ing_hongtra', 200], ['ing_botsua', 34], ['ing_suadac', 18], ['ing_duongnuoc', 24]], '650ml')
    ], []),

    mkDrink('drk_ts_hongtra_kc', 'Hồng Trà Kem Cheese', 'Trà sữa', '🧀', '#B07D62', [
      sz('L', 39000, [['ing_hongtra', 190], ['ing_duongnuoc', 26], ['ing_kemcheese', 55]], '650ml')
    ], []),

    mkDrink('drk_ts_thaido_pm', 'Thái Đỏ Phô Mai', 'Trà sữa', '🧀', '#D9772B', [
      sz('L', 39000, [['ing_thaido', 195], ['ing_botsua', 32], ['ing_suadac', 22], ['ing_duongnuoc', 18], ['ing_phomaituoi', 3]], '650ml')
    ], []),

    mkDrink('drk_ts_olong_mat', 'Olong Mật Sữa', 'Trà sữa', '🍯', '#BC8A5F', [
      sz('M', 22000, [['ing_olong', 150], ['ing_botsua', 26], ['ing_matong', 18], ['ing_suadac', 12]]),
      sz('L', 28000, [['ing_olong', 200], ['ing_botsua', 34], ['ing_matong', 24], ['ing_suadac', 16]])
    ], []),

    mkDrink('drk_ts_olong_nhai', 'Olong Nhài Sữa', 'Trà sữa', '🌼', '#D4A373', [
      sz('M', 22000, [['ing_olong', 100], ['ing_tralai', 50], ['ing_botsua', 26], ['ing_suadac', 15], ['ing_duongnuoc', 18]]),
      sz('L', 28000, [['ing_olong', 135], ['ing_tralai', 65], ['ing_botsua', 34], ['ing_suadac', 20], ['ing_duongnuoc', 24]])
    ], []),

    mkDrink('drk_ts_flan', 'Trà Sữa Flan', 'Trà sữa', '🍮', '#C68642', [
      sz('M', 22000, [['ing_hongtra', 145], ['ing_botsua', 25], ['ing_suadac', 15], ['ing_duongnuoc', 18], ['ing_flan', 1]]),
      sz('L', 28000, [['ing_hongtra', 195], ['ing_botsua', 33], ['ing_suadac', 20], ['ing_duongnuoc', 24], ['ing_flan', 1]])
    ], []),

    mkDrink('drk_ts_phomaituoi', 'Trà Sữa Phô Mai Tươi', 'Trà sữa', '🧀', '#B07D62', [
      sz('M', 22000, [['ing_hongtra', 145], ['ing_botsua', 25], ['ing_suadac', 15], ['ing_duongnuoc', 18], ['ing_phomaituoi', 2]]),
      sz('L', 28000, [['ing_hongtra', 195], ['ing_botsua', 33], ['ing_suadac', 20], ['ing_duongnuoc', 24], ['ing_phomaituoi', 3]])
    ], []),

    mkDrink('drk_ts_kemcheese', 'Trà Sữa Kem Cheese', 'Trà sữa', '🧀', '#9C6644', [
      sz('M', 22000, [['ing_hongtra', 135], ['ing_botsua', 24], ['ing_suadac', 12], ['ing_duongnuoc', 16], ['ing_kemcheese', 35]]),
      sz('L', 28000, [['ing_hongtra', 180], ['ing_botsua', 32], ['ing_suadac', 16], ['ing_duongnuoc', 22], ['ing_kemcheese', 48]])
    ], []),

    mkDrink('drk_ts_thaixanh', 'Trà Sữa Thái Xanh', 'Trà sữa', '🧋', '#40916C', [
      sz('M', 22000, [['ing_thaixanh', 150], ['ing_botsua', 25], ['ing_suadac', 20], ['ing_duongnuoc', 15]]),
      sz('L', 28000, [['ing_thaixanh', 200], ['ing_botsua', 34], ['ing_suadac', 25], ['ing_duongnuoc', 20]])
    ], []),

    mkDrink('drk_ts_thaido', 'Trà Sữa Thái Đỏ', 'Trà sữa', '🧋', '#D9772B', [
      sz('M', 22000, [['ing_thaido', 150], ['ing_botsua', 25], ['ing_suadac', 20], ['ing_duongnuoc', 15]]),
      sz('L', 28000, [['ing_thaido', 200], ['ing_botsua', 34], ['ing_suadac', 25], ['ing_duongnuoc', 20]])
    ], []),

    // ==================== 4. CACAO (8 món) ====================
    mkDrink('drk_cacao_st', 'Cacao Sữa Tươi', 'Cacao', '🍫', '#4A2C2A', [
      sz('M', 25000, [['ing_cacao', 15], ['ing_suadac', 30], ['ing_suatuoi', 95]]),
      sz('L', 33000, [['ing_cacao', 20], ['ing_suadac', 40], ['ing_suatuoi', 125]])
    ], []),

    mkDrink('drk_cacao_bacha', 'Cacao Bạc Hà', 'Cacao', '🌿', '#2A9D8F', [
      sz('M', 28000, [['ing_cacao', 15], ['ing_suadac', 25], ['ing_suatuoi', 90], ['ing_bacha', 18]]),
      sz('L', 36000, [['ing_cacao', 20], ['ing_suadac', 32], ['ing_suatuoi', 120], ['ing_bacha', 24]])
    ], []),

    mkDrink('drk_cacao_oreo', 'Cacao Oreo', 'Cacao', '🍪', '#3E2723', [
      sz('M', 29000, [['ing_cacao', 15], ['ing_suadac', 28], ['ing_suatuoi', 90], ['ing_oreo', 22]]),
      sz('L', 39000, [['ing_cacao', 20], ['ing_suadac', 36], ['ing_suatuoi', 120], ['ing_oreo', 30]])
    ], []),

    mkDrink('drk_cacao_cafe', 'Cacao Cà Phê', 'Cacao', '☕', '#4E342E', [
      sz('M', 25000, [['ing_cacao', 12], ['ing_cafe', 25], ['ing_suadac', 30], ['ing_suatuoi', 85]]),
      sz('L', 33000, [['ing_cacao', 16], ['ing_cafe', 35], ['ing_suadac', 38], ['ing_suatuoi', 115]])
    ], []),

    mkDrink('drk_cacao_dau', 'Cacao Dâu', 'Cacao', '🍓', '#9B2226', [
      sz('M', 28000, [['ing_mutdau', 30], ['ing_suatuoi', 90], ['ing_cacao', 14], ['ing_suadac', 20]]),
      sz('L', 36000, [['ing_mutdau', 42], ['ing_suatuoi', 120], ['ing_cacao', 19], ['ing_suadac', 26]])
    ], []),

    mkDrink('drk_cacao_kbm', 'Cacao Kem Buôn Mê', 'Cacao', '🧂', '#5C3A21', [
      sz('M', 28000, [['ing_cacao', 15], ['ing_suadac', 24], ['ing_suatuoi', 80], ['ing_kembuonme', 40]]),
      sz('L', 38000, [['ing_cacao', 20], ['ing_suadac', 32], ['ing_suatuoi', 105], ['ing_kembuonme', 55]])
    ], []),

    mkDrink('drk_cacao_kc', 'Cacao Kem Cheese', 'Cacao', '🧀', '#4A2C2A', [
      sz('M', 30000, [['ing_cacao', 15], ['ing_suadac', 24], ['ing_suatuoi', 80], ['ing_kemcheese', 40]]),
      sz('L', 39000, [['ing_cacao', 20], ['ing_suadac', 32], ['ing_suatuoi', 105], ['ing_kemcheese', 55]])
    ], []),

    mkDrink('drk_cacao_suathai', 'Cacao Sữa Thái', 'Cacao', '🍫', '#6F4E37', [
      sz('M', 30000, [['ing_thaido', 70], ['ing_suadac', 25], ['ing_suatuoi', 60], ['ing_cacao', 14]]),
      sz('L', 39000, [['ing_thaido', 95], ['ing_suadac', 32], ['ing_suatuoi', 80], ['ing_cacao', 19]])
    ], []),

    // ==================== 5. SỮA TƯƠI (5 món) ====================
    mkDrink('drk_st_dau_kc', 'Dâu Sữa Kem Cheese', 'Sữa tươi', '🍓', '#E63946', [
      sz('L', 39000, [['ing_mutdau', 42], ['ing_suatuoi', 145], ['ing_suadac', 18], ['ing_kemcheese', 50]], '650ml')
    ], []),

    mkDrink('drk_st_xoai', 'Xoài Sữa Tươi', 'Sữa tươi', '🥭', '#F4A261', [
      sz('M', 28000, [['ing_mutxoai', 38], ['ing_suatuoi', 130], ['ing_suadac', 15]]),
      sz('L', 37000, [['ing_mutxoai', 52], ['ing_suatuoi', 175], ['ing_suadac', 20]])
    ], []),

    mkDrink('drk_st_duongden', 'Sữa Tươi Đường Đen', 'Sữa tươi', '🧋', '#5C4033', [
      sz('M', 22000, [['ing_duongden', 32], ['ing_suatuoi', 140]]),
      sz('L', 29000, [['ing_duongden', 44], ['ing_suatuoi', 185]])
    ], []),

    mkDrink('drk_st_dau', 'Dâu Sữa Tươi', 'Sữa tươi', '🍓', '#D62828', [
      sz('M', 25000, [['ing_mutdau', 35], ['ing_suatuoi', 130], ['ing_suadac', 15]]),
      sz('L', 34000, [['ing_mutdau', 48], ['ing_suatuoi', 175], ['ing_suadac', 20]])
    ], []),

    mkDrink('drk_hongtra_st', 'Hồng Trà Sữa Tươi', 'Sữa tươi', '🧋', '#BC6C25', [
      sz('M', 22000, [['ing_hongtra', 110], ['ing_suatuoi', 80], ['ing_suadac', 20], ['ing_duongnuoc', 15]]),
      sz('L', 29000, [['ing_hongtra', 150], ['ing_suatuoi', 110], ['ing_suadac', 26], ['ing_duongnuoc', 20]])
    ], []),

    // ==================== 6. MATCHA (7 món) ====================
    mkDrink('drk_matcha_xoai', 'Matcha Latte Xoài', 'Matcha', '🥭', '#6B8E23', [
      sz('M', 28000, [['ing_mutxoai', 32], ['ing_suatuoi', 115], ['ing_suadac', 12], ['ing_matcha', 4]]),
      sz('L', 37000, [['ing_mutxoai', 45], ['ing_suatuoi', 150], ['ing_suadac', 16], ['ing_matcha', 5.5]])
    ], []),

    mkDrink('drk_matcha_coldwhisk', 'Matcha Coldwhisk', 'Matcha', '🍵', '#3A5A40', [
      sz('L', 35000, [['ing_matcha', 6], ['ing_suadac', 30], ['ing_suatuoi', 170]], '650-700ml')
    ], []),

    mkDrink('drk_matcha_kc', 'Matcha Kem Cheese', 'Matcha', '🧀', '#4F7942', [
      sz('L', 40000, [['ing_matcha', 5.5], ['ing_suadac', 26], ['ing_suatuoi', 140], ['ing_kemcheese', 50]], '650-700ml')
    ], []),

    mkDrink('drk_matcha_st', 'Matcha Latte Sữa Tươi', 'Matcha', '🍵', '#4F7942', [
      sz('M', 25000, [['ing_matcha', 4], ['ing_suadac', 25], ['ing_suatuoi', 125]]),
      sz('L', 33000, [['ing_matcha', 5.5], ['ing_suadac', 32], ['ing_suatuoi', 165]])
    ], []),

    mkDrink('drk_matcha_oatside', 'Matcha Latte Oatside', 'Matcha', '🌾', '#588157', [
      sz('M', 25000, [['ing_matcha', 4], ['ing_duongnuoc', 15], ['ing_oatside', 135]]),
      sz('L', 33000, [['ing_matcha', 5.5], ['ing_duongnuoc', 20], ['ing_oatside', 175]])
    ], []),

    mkDrink('drk_matcha_dau', 'Matcha Latte Dâu', 'Matcha', '🍓', '#606C38', [
      sz('M', 28000, [['ing_mutdau', 32], ['ing_suatuoi', 115], ['ing_suadac', 12], ['ing_matcha', 4]]),
      sz('L', 37000, [['ing_mutdau', 45], ['ing_suatuoi', 150], ['ing_suadac', 16], ['ing_matcha', 5.5]])
    ], []),

    mkDrink('drk_matcha_oreo', 'Matcha Oreo', 'Matcha', '🍪', '#3A5A40', [
      sz('M', 29000, [['ing_matcha', 4], ['ing_suadac', 24], ['ing_suatuoi', 120], ['ing_oreo', 22]]),
      sz('L', 39000, [['ing_matcha', 5.5], ['ing_suadac', 32], ['ing_suatuoi', 155], ['ing_oreo', 30]])
    ], [])
  ];

  // --- Tạo đơn mẫu nhẹ 10 ngày gần nhất để xem trước báo cáo ---
  const ingMap = Object.fromEntries(ingredients.map((i) => [i.id, i]));
  const calcSizeSnap = (sizeObj) => {
    let unitCost = 0;
    const recipeSnapshot = (sizeObj.recipe || []).map((r) => {
      const ing = ingMap[r.ingredientId];
      const unitPrice = ing && ing.packQty > 0 ? ing.packPrice / ing.packQty : 0;
      const cost = unitPrice * r.qty;
      unitCost += cost;
      return {
        ingredientId: r.ingredientId,
        ingredientName: ing ? ing.name : 'Nguyên liệu',
        unit: ing ? ing.unit : '',
        qty: r.qty,
        cost: Math.round(cost)
      };
    });
    return { unitCost: Math.round(unitCost), recipeSnapshot };
  };

  const popularIds = [
    'drk_cf_sua', 'drk_cf_sua', 'drk_cf_st_kbm', 'drk_cf_kbm', 'drk_bac_xiu',
    'drk_ts_hongtra', 'drk_ts_olong_mat', 'drk_ts_thaixanh', 'drk_ts_flan',
    'drk_matcha_st', 'drk_matcha_oatside', 'drk_matcha_dau', 'drk_matcha_kc',
    'drk_tra_chanhtac', 'drk_tra_laivai', 'drk_tra_xoaidamcd', 'drk_tra_oihong',
    'drk_st_dau', 'drk_st_duongden', 'drk_cacao_st', 'drk_cacao_oreo'
  ];
  const drinkMap = Object.fromEntries(drinks.map((d) => [d.id, d]));

  let seed = 20261225;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const orders = [];
  const staffPool = ['Chủ quán', 'NV Quầy'];
  const currentHour = now.getHours();

  for (let daysAgo = 10; daysAgo >= 0; daysAgo--) {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    const isToday = daysAgo === 0;
    const maxHour = isToday ? Math.max(8, currentHour) : 21;
    const numOrders = isToday ? Math.min(7, Math.max(4, currentHour - 7)) : (8 + Math.floor(rand() * 6));

    for (let o = 0; o < numOrders; o++) {
      const hour = 7 + Math.floor(rand() * Math.max(1, maxHour - 6));
      const minute = Math.floor(rand() * 60);
      const orderDate = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), hour, minute, 0);
      if (orderDate > now) continue;

      const lineCount = rand() < 0.62 ? 1 : 2;
      const items = [];
      let totalCups = 0;
      let totalRevenue = 0;
      let totalCost = 0;

      for (let l = 0; l < lineCount; l++) {
        const dId = popularIds[Math.floor(rand() * popularIds.length)];
        const drk = drinkMap[dId];
        const sizeObj = drk.sizes[Math.floor(rand() * drk.sizes.length)];
        const snap = calcSizeSnap(sizeObj);
        const qty = rand() < 0.8 ? 1 : 2;
        items.push({
          drinkId: drk.id,
          drinkName: drk.name,
          emoji: drk.emoji,
          sizeCode: sizeObj.code,
          sizeVolume: sizeObj.volume,
          toppings: [],
          qty,
          unitPrice: sizeObj.price,
          unitCost: snap.unitCost,
          recipeSnapshot: snap.recipeSnapshot
        });
        totalCups += qty;
        totalRevenue += sizeObj.price * qty;
        totalCost += snap.unitCost * qty;
      }

      const iso = orderDate.toISOString();
      orders.push({
        id: `ord_de3_${daysAgo}_${o}`,
        createdAt: iso,
        updatedAt: iso,
        deletedAt: null,
        items,
        totalCups,
        totalRevenue,
        totalCost,
        paymentMethod: rand() < 0.55 ? 'cash' : 'transfer',
        note: '',
        staffName: staffPool[Math.floor(rand() * staffPool.length)],
        isSample: true
      });
    }
  }

  const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const expenses = [
    {
      id: 'exp_rent',
      name: 'Tiền thuê mặt bằng tháng',
      category: 'Mặt bằng',
      amount: 4500000,
      date: fmtDate(new Date(now.getFullYear(), now.getMonth(), 1)),
      note: 'Chi phí mẫu — xóa khi bắt đầu bán thật',
      isSample: true,
      updatedAt: baseTime,
      deletedAt: null
    },
    {
      id: 'exp_elec',
      name: 'Điện, nước & Wi-Fi',
      category: 'Điện nước',
      amount: 1100000,
      date: fmtDate(new Date(now.getFullYear(), now.getMonth(), Math.min(5, now.getDate()))),
      note: 'Chi phí mẫu',
      isSample: true,
      updatedAt: baseTime,
      deletedAt: null
    }
  ];

  const staff = [
    { id: 'stf_owner', name: 'Chủ quán', role: 'Chủ quán', updatedAt: baseTime, deletedAt: null },
    { id: 'stf_1', name: 'NV Ca Sáng', role: 'Nhân viên', updatedAt: baseTime, deletedAt: null },
    { id: 'stf_2', name: 'NV Ca Chiều', role: 'Nhân viên', updatedAt: baseTime, deletedAt: null }
  ];

  const settings = {
    shopName: 'Dẻ Cafe',
    staffName: 'Chủ quán',
    staffMode: false,
    ownerPin: '1234',
    theme: 'matcha',
    syncMode: 'auto',
    supabaseUrl: '',
    supabaseKey: '',
    shopCode: 'de-cafe'
  };

  return { ingredients, toppings, staff, drinks, orders, expenses, settings };
}
