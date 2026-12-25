// Menu chính thức DẺ CAFE — 42 món theo quy cách size (S/M/L/XL) + 14 loại Topping

export const SIZE_SPECS = {
  S: { code: 'S', label: 'Size S', volume: '360ml', cupIng: 'ing_ly_s' },
  M: { code: 'M', label: 'Size M', volume: '500ml', cupIng: 'ing_ly_m' },
  L: { code: 'L', label: 'Size L', volume: '650-700ml', cupIng: 'ing_ly_l' },
  XL: { code: 'XL', label: 'Size XL', volume: '1000ml', cupIng: 'ing_ly_xl' }
};

export function createSeedData() {
  const now = new Date();
  const baseTime = new Date(now.getTime() - 35 * 86400000).toISOString();

  // --- NGUYÊN LIỆU (giá nhập tham khảo, chủ quán có thể sửa bất cứ lúc nào để tự tính lại giá vốn) ---
  const ingredients = [
    // Cà phê & Trà & Bột
    { id: 'ing_cafe', name: 'Cốt cà phê phin đậm đặc', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 75000, note: 'Chiết từ ~300g bột cà phê rang xay', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_cacao', name: 'Bột Cacao nguyên chất', category: 'Cà phê & Trà', unit: 'g', packQty: 500, packPrice: 155000, note: 'Gói 500g', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_matcha', name: 'Bột Matcha Đài', category: 'Cà phê & Trà', unit: 'g', packQty: 500, packPrice: 280000, note: 'Matcha Đài Loan chuyên pha latte', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_hongtra', name: 'Cốt hồng trà (đã ủ)', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 15000, note: 'Ủ 30g hồng trà / 1L nước', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_tralai', name: 'Cốt trà lài (đã ủ)', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 16000, note: 'Ủ 25g trà lài / 1L nước', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thaixanh', name: 'Cốt trà Thái xanh (đã ủ)', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 18000, note: 'Ủ từ trà Thái xanh', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_tranuong', name: 'Cốt trà ô long nướng (đã ủ)', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 20000, note: 'Ủ trà nướng thơm đậm', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_bidao', name: 'Cốt trà bí đao (đã nấu)', category: 'Cà phê & Trà', unit: 'ml', packQty: 1000, packPrice: 14000, note: 'Nấu từ cao bí đao / bí đao khô', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_botkhoaimon', name: 'Bột khoai môn', category: 'Cà phê & Trà', unit: 'g', packQty: 1000, packPrice: 145000, note: 'Gói 1kg', updatedAt: baseTime, deletedAt: null },

    // Sữa & Kem
    { id: 'ing_suadac', name: 'Sữa đặc có đường', category: 'Sữa & Kem', unit: 'ml', packQty: 300, packPrice: 24000, note: '1 lon 380g ≈ 300ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suatuoi', name: 'Sữa tươi không đường', category: 'Sữa & Kem', unit: 'ml', packQty: 1000, packPrice: 34000, note: 'Hộp 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suayenmach', name: 'Sữa yến mạch (Oatside)', category: 'Sữa & Kem', unit: 'ml', packQty: 1000, packPrice: 52000, note: 'Hộp 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suachua', name: 'Sữa chua không đường', category: 'Sữa & Kem', unit: 'hũ', packQty: 4, packPrice: 24000, note: 'Lốc 4 hũ 100g', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_botsua', name: 'Bột kem béo pha trà sữa', category: 'Sữa & Kem', unit: 'g', packQty: 1000, packPrice: 92000, note: 'Bột sữa béo', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_kemmuoi', name: 'Kem muối đánh sẵn', category: 'Sữa & Kem', unit: 'ml', packQty: 500, packPrice: 58000, note: 'Rich + sữa tươi + muối', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_kemcheese', name: 'Kem cheese đánh sẵn', category: 'Sữa & Kem', unit: 'ml', packQty: 500, packPrice: 68000, note: 'Bột màng sữa phô mai + whipping', updatedAt: baseTime, deletedAt: null },

    // Siro & Mứt & Đường
    { id: 'ing_duongnuoc', name: 'Nước đường', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 22000, note: 'Nấu đường cát trắng', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_matong', name: 'Mật ong nguyên chất', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 130000, note: 'Chai 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_duongden', name: 'Siro đường đen', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 68000, note: 'Chai 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_caramel', name: 'Sốt Caramel', category: 'Siro & Đường', unit: 'ml', packQty: 750, packPrice: 145000, note: 'Chai 750ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_mutdau', name: 'Mứt dâu tây', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 115000, note: 'Hũ/chai 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_mutxoai', name: 'Mứt xoài', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 115000, note: 'Hũ/chai 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_mutdua', name: 'Mứt dứa (thơm)', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 110000, note: 'Hũ/chai 1 lít', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_chanhday', name: 'Cốt chanh dây', category: 'Siro & Đường', unit: 'ml', packQty: 1000, packPrice: 85000, note: 'Chanh dây tươi / mứt', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_sirodao', name: 'Siro đào', category: 'Siro & Đường', unit: 'ml', packQty: 750, packPrice: 140000, note: 'Chai 750ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_sirovai', name: 'Siro vải', category: 'Siro & Đường', unit: 'ml', packQty: 750, packPrice: 140000, note: 'Chai 750ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_chanhtac', name: 'Chanh / Tắc tươi', category: 'Siro & Đường', unit: 'trái', packQty: 50, packPrice: 30000, note: 'Tính theo trái', updatedAt: baseTime, deletedAt: null },

    // Topping & Trái cây
    { id: 'ing_tranchauden', name: 'Trân châu đen (đã nấu)', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 36000, note: 'Thành phẩm đã nấu', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_tranchautrang', name: 'Trân châu trắng (3Q)', category: 'Topping & Trái cây', unit: 'g', packQty: 2000, packPrice: 110000, note: 'Túi 2kg', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suongsao', name: 'Sương sáo đen', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 28000, note: 'Cắt hạt lựu', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suongchanh', name: 'Sương chanh', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 32000, note: 'Thạch chanh tươi', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_suongdau', name: 'Sương dâu', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 34000, note: 'Thạch dâu', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_hatdac', name: 'Hạt đác rim thơm', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 95000, note: 'Đã rim mềm', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_vaingam', name: 'Vải ngâm (trái)', category: 'Topping & Trái cây', unit: 'trái', packQty: 20, packPrice: 48000, note: 'Hộp ~20 trái', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_daongam', name: 'Đào ngâm (miếng)', category: 'Topping & Trái cây', unit: 'miếng', packQty: 16, packPrice: 54000, note: 'Hộp cắt 16 miếng', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thachdao', name: 'Thạch đào', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 42000, note: '', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thachnhadam', name: 'Thạch nha đam', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 38000, note: 'Túi 1kg', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_thachxoai', name: 'Thạch xoài', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 42000, note: '', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_hatchia', name: 'Hạt chia (đã ngâm)', category: 'Topping & Trái cây', unit: 'g', packQty: 1000, packPrice: 35000, note: 'Đã ngâm nở', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_flan', name: 'Bánh flan', category: 'Topping & Trái cây', unit: 'cái', packQty: 10, packPrice: 28000, note: '1 khay 10 cái', updatedAt: baseTime, deletedAt: null },

    // Bao bì theo đúng quy cách Size & Đá
    { id: 'ing_ly_s', name: 'Bộ ly Size S (360ml + nắp + ống hút)', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 42000, note: 'Ly 360ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_ly_m', name: 'Bộ ly Size M (500ml + nắp + ống hút)', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 48000, note: 'Ly 500ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_ly_l', name: 'Bộ ly Size L (700ml + nắp + ống hút)', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 56000, note: 'Ly 650-700ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_ly_xl', name: 'Bộ ly Size XL (1000ml + nắp + ống hút)', category: 'Bao bì & Đá', unit: 'bộ', packQty: 50, packPrice: 75000, note: 'Ly khổng lồ 1000ml', updatedAt: baseTime, deletedAt: null },
    { id: 'ing_da', name: 'Đá viên sạch', category: 'Bao bì & Đá', unit: 'ly', packQty: 100, packPrice: 25000, note: '1 bao đá ~100 ly', updatedAt: baseTime, deletedAt: null }
  ];

  // --- 14 LOẠI TOPPING CHÍNH THỨC CỦA DẺ CAFE ---
  const toppings = [
    { id: 'top_tctrang', name: 'Trân châu trắng', price: 3000, ingredientId: 'ing_tranchautrang', qty: 25, updatedAt: baseTime, deletedAt: null },
    { id: 'top_suongchanh', name: 'Sương chanh', price: 3000, ingredientId: 'ing_suongchanh', qty: 35, updatedAt: baseTime, deletedAt: null },
    { id: 'top_kemmuoi', name: 'Kem muối', price: 3000, ingredientId: 'ing_kemmuoi', qty: 25, updatedAt: baseTime, deletedAt: null },
    { id: 'top_vaingam', name: 'Vải ngâm', price: 3000, ingredientId: 'ing_vaingam', qty: 1, updatedAt: baseTime, deletedAt: null },
    { id: 'top_kemcheese', name: 'Kem cheese', price: 3000, ingredientId: 'ing_kemcheese', qty: 25, updatedAt: baseTime, deletedAt: null },
    { id: 'top_thachdao', name: 'Thạch đào', price: 3000, ingredientId: 'ing_thachdao', qty: 35, updatedAt: baseTime, deletedAt: null },
    { id: 'top_hatdac', name: 'Hạt đác', price: 3000, ingredientId: 'ing_hatdac', qty: 20, updatedAt: baseTime, deletedAt: null },
    { id: 'top_tcden', name: 'Trân châu đen', price: 3000, ingredientId: 'ing_tranchauden', qty: 40, updatedAt: baseTime, deletedAt: null },
    { id: 'top_suongsao', name: 'Sương sáo', price: 3000, ingredientId: 'ing_suongsao', qty: 40, updatedAt: baseTime, deletedAt: null },
    { id: 'top_nhadam', name: 'Thạch nha đam', price: 3000, ingredientId: 'ing_thachnhadam', qty: 35, updatedAt: baseTime, deletedAt: null },
    { id: 'top_thachxoai', name: 'Thạch xoài', price: 3000, ingredientId: 'ing_thachxoai', qty: 35, updatedAt: baseTime, deletedAt: null },
    { id: 'top_kemcheese_db', name: 'Kem cheese đặc biệt', price: 5000, ingredientId: 'ing_kemcheese', qty: 45, updatedAt: baseTime, deletedAt: null },
    { id: 'top_suongdau', name: 'Sương dâu', price: 3000, ingredientId: 'ing_suongdau', qty: 35, updatedAt: baseTime, deletedAt: null },
    { id: 'top_flan', name: 'Bánh flan', price: 5000, ingredientId: 'ing_flan', qty: 1, updatedAt: baseTime, deletedAt: null }
  ];

  // Helper to build a size entry cleanly with matching cup & ice
  const sz = (code, price, items) => ({
    code,
    volume: SIZE_SPECS[code].volume,
    price,
    recipe: [
      ...items.map(([ingredientId, qty]) => ({ ingredientId, qty })),
      { ingredientId: SIZE_SPECS[code].cupIng, qty: 1 },
      { ingredientId: 'ing_da', qty: code === 'XL' ? 2 : 1 }
    ]
  });

  // Helper to build a drink object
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

  // --- 42 MÓN CHÍNH THỨC MENU DẺ CAFE ---
  const drinks = [
    // ==================== 1. CÀ PHÊ (10 món) ====================
    mkDrink('drk_cf_den', 'Cà phê đen', 'Cà phê', '☕', '#3B2314', [
      sz('S', 15000, [['ing_cafe', 50], ['ing_duongnuoc', 15]]),
      sz('M', 20000, [['ing_cafe', 70], ['ing_duongnuoc', 20]])
    ], [
      'Rót cốt cà phê phin vào ly theo đúng định lượng size.',
      'Thêm nước đường, đánh tạo bọt nâu nhẹ trên bề mặt.',
      'Cho đá đầy ly và đậy nắp phục vụ.'
    ], 'Khách không đường bỏ nước đường.'),

    mkDrink('drk_cf_sua', 'Cà phê sữa', 'Cà phê', '☕', '#6F4E37', [
      sz('S', 18000, [['ing_cafe', 50], ['ing_suadac', 30]]),
      sz('M', 23000, [['ing_cafe', 70], ['ing_suadac', 40]])
    ], [
      'Rót sữa đặc vào đáy ly theo đúng size.',
      'Cho cốt cà phê vào, khuấy đều tay cho sánh mịn và tạo lớp bọt mỏng.',
      'Cho đá đầy ly và phục vụ.'
    ], 'Ít ngọt giảm 5–10ml sữa đặc.'),

    mkDrink('drk_bac_xiu', 'Bạc xỉu', 'Cà phê', '🥛', '#A67B5B', [
      sz('M', 25000, [['ing_suadac', 35], ['ing_suatuoi', 90], ['ing_cafe', 30]]),
      sz('L', 30000, [['ing_suadac', 45], ['ing_suatuoi', 120], ['ing_cafe', 40]])
    ], [
      'Khuấy đều sữa đặc và sữa tươi không đường vào ly.',
      'Cho đá vào đầy 4/5 ly.',
      'Đánh bọt cốt cà phê rồi rót nhẹ lên trên mặt đá tạo tầng.'
    ]),

    mkDrink('drk_cf_muoi', 'Cà phê muối', 'Cà phê', '🧂', '#8C5A3C', [
      sz('M', 25000, [['ing_cafe', 50], ['ing_suadac', 25], ['ing_kemmuoi', 40]]),
      sz('L', 30000, [['ing_cafe', 65], ['ing_suadac', 32], ['ing_kemmuoi', 55]])
    ], [
      'Hòa đều cốt cà phê với sữa đặc theo size.',
      'Cho đá cách miệng ly 2.5cm.',
      'Rót nhẹ lớp kem muối phủ kín bề mặt, rắc chút bột cacao.'
    ], 'Giữ kem muối lạnh 4°C để lớp kem đứng mịn.'),

    mkDrink('drk_cf_suatuoi', 'Cà phê sữa tươi', 'Cà phê', '☕', '#9C6B4E', [
      sz('M', 25000, [['ing_suadac', 20], ['ing_suatuoi', 100], ['ing_cafe', 40]]),
      sz('L', 30000, [['ing_suadac', 28], ['ing_suatuoi', 135], ['ing_cafe', 55]])
    ], [
      'Khuấy tan sữa đặc cùng sữa tươi không đường.',
      'Thêm đá đầy 4/5 ly.',
      'Rót cốt cà phê lên trên mặt đá.'
    ]),

    mkDrink('drk_cf_denloang', 'Cà phê đen loãng', 'Cà phê', '🧊', '#4A3728', [
      sz('M', 25000, [['ing_cafe', 45], ['ing_duongnuoc', 15]]),
      sz('L', 30000, [['ing_cafe', 60], ['ing_duongnuoc', 20]])
    ], [
      'Pha loãng cốt cà phê với 70ml (size M) hoặc 100ml (size L) nước lọc.',
      'Thêm nước đường và khuấy nhẹ.',
      'Cho đá đầy ly.'
    ], 'Vị thanh nhẹ kiểu Americano.'),

    mkDrink('drk_cf_st_suongsao', 'Cà phê sữa tươi sương sáo', 'Cà phê', '🍮', '#6B4F3B', [
      sz('M', 25000, [['ing_suongsao', 45], ['ing_suadac', 20], ['ing_suatuoi', 90], ['ing_cafe', 35]]),
      sz('L', 30000, [['ing_suongsao', 60], ['ing_suadac', 25], ['ing_suatuoi', 120], ['ing_cafe', 45]])
    ], [
      'Cho sương sáo cắt hạt lựu vào đáy ly.',
      'Khuấy sữa đặc + sữa tươi rót vào ly, thêm đá 4/5 ly.',
      'Rót cốt cà phê lên trên mặt.'
    ]),

    mkDrink('drk_cf_st_caramel', 'Cà phê sữa tươi caramel', 'Cà phê', '🍮', '#B5651D', [
      sz('M', 25000, [['ing_caramel', 20], ['ing_suatuoi', 100], ['ing_suadac', 10], ['ing_cafe', 40]]),
      sz('L', 30000, [['ing_caramel', 28], ['ing_suatuoi', 130], ['ing_suadac', 15], ['ing_cafe', 50]])
    ], [
      'Viền sốt caramel quanh thành ly, phần còn lại khuấy với sữa tươi + sữa đặc.',
      'Cho đá đầy 4/5 ly.',
      'Rót cốt cà phê lên trên, xịt thêm 1 đường caramel trang trí.'
    ]),

    mkDrink('drk_cf_st_kemcheese', 'Cà phê sữa tươi kem cheese', 'Cà phê', '🧀', '#8D6E63', [
      sz('M', 25000, [['ing_suadac', 18], ['ing_suatuoi', 85], ['ing_cafe', 35], ['ing_kemcheese', 35]]),
      sz('L', 30000, [['ing_suadac', 24], ['ing_suatuoi', 115], ['ing_cafe', 45], ['ing_kemcheese', 45]])
    ], [
      'Khuấy sữa đặc + sữa tươi + đá 3/4 ly.',
      'Rót cốt cà phê vào giữa.',
      'Phủ lớp kem cheese mịn lên trên cùng.'
    ]),

    mkDrink('drk_cf_denloang_km', 'Cà phê đen loãng kem muối', 'Cà phê', '🧂', '#5D4037', [
      sz('M', 25000, [['ing_cafe', 45], ['ing_duongnuoc', 15], ['ing_kemmuoi', 40]]),
      sz('L', 30000, [['ing_cafe', 60], ['ing_duongnuoc', 20], ['ing_kemmuoi', 55]])
    ], [
      'Pha cốt cà phê với nước lọc (60ml M / 90ml L) và nước đường.',
      'Cho đá cách miệng ly 2.5cm.',
      'Rót lớp kem muối phủ kín bề mặt.'
    ]),

    // ==================== 2. CACAO (4 món) ====================
    mkDrink('drk_cacao_latte', 'Cacao latte', 'Cacao', '🍫', '#4A2C2A', [
      sz('M', 25000, [['ing_cacao', 15], ['ing_suadac', 30], ['ing_suatuoi', 90]]),
      sz('L', 30000, [['ing_cacao', 20], ['ing_suadac', 40], ['ing_suatuoi', 120]])
    ], [
      'Đánh tan bột cacao với 30ml nước sôi và sữa đặc cho mịn không vón.',
      'Cho sữa tươi không đường + đá đầy 4/5 ly.',
      'Rót hỗn hợp cacao lên trên tạo 2 tầng.'
    ]),

    mkDrink('drk_cacao_cafe', 'Cacao latte cà phê', 'Cacao', '☕', '#3E2723', [
      sz('M', 25000, [['ing_cacao', 12], ['ing_cafe', 25], ['ing_suadac', 30], ['ing_suatuoi', 85]]),
      sz('L', 30000, [['ing_cacao', 16], ['ing_cafe', 35], ['ing_suadac', 38], ['ing_suatuoi', 115]])
    ], [
      'Đánh tan bột cacao với 25ml nước sôi, sữa đặc và cốt cà phê.',
      'Cho đá đầy 4/5 ly cùng sữa tươi không đường.',
      'Rót hỗn hợp cacao cà phê lên trên mặt đá.'
    ]),

    mkDrink('drk_cacao_km', 'Cacao latte kem muối', 'Cacao', '🧂', '#5C3A21', [
      sz('M', 25000, [['ing_cacao', 15], ['ing_suadac', 25], ['ing_suatuoi', 80], ['ing_kemmuoi', 35]]),
      sz('L', 30000, [['ing_cacao', 20], ['ing_suadac', 32], ['ing_suatuoi', 105], ['ing_kemmuoi', 50]])
    ], [
      'Đánh tan bột cacao + sữa đặc với 30ml nước nóng.',
      'Cho sữa tươi + đá cách miệng ly 2.5cm, rót cacao vào.',
      'Phủ kem muối mịn lên trên mặt, rắc chút bột cacao.'
    ]),

    mkDrink('drk_cacao_kc', 'Cacao latte kem cheese', 'Cacao', '🧀', '#4E342E', [
      sz('M', 25000, [['ing_cacao', 15], ['ing_suadac', 25], ['ing_suatuoi', 80], ['ing_kemcheese', 35]]),
      sz('L', 30000, [['ing_cacao', 20], ['ing_suadac', 32], ['ing_suatuoi', 105], ['ing_kemcheese', 50]])
    ], [
      'Đánh tan bột cacao + sữa đặc với 30ml nước nóng.',
      'Cho sữa tươi + đá cách miệng ly 2.5cm, rót cacao vào.',
      'Phủ lớp kem cheese béo mịn lên trên.'
    ]),

    // ==================== 3. SỮA TƯƠI (7 món) ====================
    mkDrink('drk_st_dau', 'Dâu sữa tươi', 'Sữa tươi', '🍓', '#E63946', [
      sz('M', 25000, [['ing_mutdau', 35], ['ing_suatuoi', 130], ['ing_suadac', 15]]),
      sz('L', 30000, [['ing_mutdau', 48], ['ing_suatuoi', 175], ['ing_suadac', 20]])
    ], [
      'Cho mứt dâu vào đáy ly, quết nhẹ quanh thành ly tạo vân.',
      'Cho đá đầy 4/5 ly.',
      'Khuấy sữa tươi với sữa đặc rồi rót nhẹ lên trên.'
    ]),

    mkDrink('drk_st_xoai', 'Xoài sữa tươi', 'Sữa tươi', '🥭', '#F4A261', [
      sz('M', 25000, [['ing_mutxoai', 35], ['ing_suatuoi', 130], ['ing_suadac', 15]]),
      sz('L', 30000, [['ing_mutxoai', 48], ['ing_suatuoi', 175], ['ing_suadac', 20]])
    ], [
      'Cho mứt xoài vào đáy ly, quết nhẹ lên thành ly.',
      'Cho đá đầy 4/5 ly.',
      'Rót hỗn hợp sữa tươi + sữa đặc lên trên.'
    ]),

    mkDrink('drk_st_khoaimon', 'Khoai môn sữa tươi', 'Sữa tươi', '🟣', '#8E7AB5', [
      sz('M', 25000, [['ing_botkhoaimon', 22], ['ing_suadac', 20], ['ing_suatuoi', 130]]),
      sz('L', 30000, [['ing_botkhoaimon', 30], ['ing_suadac', 26], ['ing_suatuoi', 170]])
    ], [
      'Hòa tan bột khoai môn với 40ml nước nóng và sữa đặc thành hỗn hợp sánh tím.',
      'Quết nhẹ lớp khoai môn quanh thành ly, thêm đá 4/5 ly.',
      'Rót sữa tươi không đường lên trên.'
    ]),

    mkDrink('drk_st_tcdd', 'Sữa tươi trân châu đường đen', 'Sữa tươi', '🧋', '#5C4033', [
      sz('M', 25000, [['ing_tranchauden', 60], ['ing_duongden', 30], ['ing_suatuoi', 140]]),
      sz('L', 30000, [['ing_tranchauden', 80], ['ing_duongden', 40], ['ing_suatuoi', 185]])
    ], [
      'Cho trân châu đen ấm cùng siro đường đen vào ly, xoay nghiêng ly tạo vân hổ.',
      'Cho đá đầy 4/5 ly.',
      'Rót sữa tươi không đường lạnh đầy ly.'
    ]),

    mkDrink('drk_st_dau_kc', 'Sữa tươi dâu kem cheese', 'Sữa tươi', '🍓', '#D62828', [
      sz('M', 25000, [['ing_mutdau', 32], ['ing_suatuoi', 110], ['ing_suadac', 12], ['ing_kemcheese', 35]]),
      sz('L', 30000, [['ing_mutdau', 42], ['ing_suatuoi', 145], ['ing_suadac', 16], ['ing_kemcheese', 48]])
    ], [
      'Cho mứt dâu vào đáy và thành ly.',
      'Cho đá cách miệng ly 2.5cm, rót sữa tươi + sữa đặc.',
      'Phủ kem cheese mịn lên trên cùng.'
    ]),

    mkDrink('drk_st_xoai_kc', 'Sữa tươi xoài kem cheese', 'Sữa tươi', '🥭', '#E76F51', [
      sz('M', 25000, [['ing_mutxoai', 32], ['ing_suatuoi', 110], ['ing_suadac', 12], ['ing_kemcheese', 35]]),
      sz('L', 30000, [['ing_mutxoai', 42], ['ing_suatuoi', 145], ['ing_suadac', 16], ['ing_kemcheese', 48]])
    ], [
      'Cho mứt xoài vào đáy và thành ly.',
      'Cho đá cách miệng ly 2.5cm, rót sữa tươi + sữa đặc.',
      'Phủ lớp kem cheese lên trên.'
    ]),

    mkDrink('drk_suachua_dauxoai', 'Sữa chua dâu / xoài', 'Sữa tươi', '🍨', '#F28482', [
      sz('M', 25000, [['ing_suachua', 1], ['ing_mutdau', 30], ['ing_suadac', 20], ['ing_suatuoi', 40]]),
      sz('L', 30000, [['ing_suachua', 1.5], ['ing_mutdau', 42], ['ing_suadac', 26], ['ing_suatuoi', 55]])
    ], [
      'Cho mứt dâu (hoặc mứt xoài theo khách chọn) vào đáy ly.',
      'Khuấy đều sữa chua + sữa đặc + sữa tươi cùng đá bi/đá viên.',
      'Rót lên trên lớp mứt trái cây.'
    ], 'Hỏi khách chọn vị Dâu hay Xoài và ghi chú trên đơn.'),

    // ==================== 4. MATCHA (6 món - Sử dụng Matcha Đài) ====================
    mkDrink('drk_matcha_latte', 'Matcha latte', 'Matcha', '🍵', '#4F7942', [
      sz('M', 25000, [['ing_matcha', 4], ['ing_suadac', 25], ['ing_suatuoi', 125]]),
      sz('L', 30000, [['ing_matcha', 5.5], ['ing_suadac', 32], ['ing_suatuoi', 165]])
    ], [
      'Khuấy đều sữa đặc + sữa tươi không đường vào đáy ly, thêm đá đầy 4/5 ly.',
      'Đánh tan bột Matcha Đài với 35ml nước ấm 75°C cho mịn mượt.',
      'Rót nhẹ nước matcha lên mặt đá tạo 2 tầng xanh - trắng.'
    ], 'Sử dụng Matcha Đài. Không pha bằng nước sôi 100°C.'),

    mkDrink('drk_matcha_yenmach', 'Matcha latte yến mạch', 'Matcha', '🌾', '#588157', [
      sz('M', 25000, [['ing_matcha', 4], ['ing_duongnuoc', 15], ['ing_suayenmach', 135]]),
      sz('L', 30000, [['ing_matcha', 5.5], ['ing_duongnuoc', 20], ['ing_suayenmach', 175]])
    ], [
      'Rót sữa yến mạch cùng nước đường vào ly, thêm đá đầy 4/5 ly.',
      'Đánh tan bột Matcha Đài với 35ml nước ấm 75°C.',
      'Rót nhẹ matcha lên trên mặt sữa yến mạch.'
    ], 'Dùng sữa yến mạch Oatside béo thơm, không dùng sữa bò.'),

    mkDrink('drk_matcha_coldwhisk', 'Matcha latte coldwhisk', 'Matcha', '🍵', '#3A5A40', [
      sz('M', 25000, [['ing_matcha', 4.5], ['ing_suadac', 22], ['ing_suatuoi', 130]]),
      sz('L', 30000, [['ing_matcha', 6], ['ing_suadac', 30], ['ing_suatuoi', 170]])
    ], [
      'Đánh trực tiếp bột Matcha Đài với 50ml sữa tươi lạnh bằng chổi chasen (cold-whisk) cho sánh mịn, không dùng nước.',
      'Cho sữa đặc + phần sữa tươi còn lại vào ly, thêm đá 4/5 ly.',
      'Rót hỗn hợp matcha cold-whisk lên trên.'
    ], 'Vị béo đậm, thơm ngậy hơn bản pha nước.'),

    mkDrink('drk_matcha_kc', 'Matcha latte kem cheese', 'Matcha', '🧀', '#4F7942', [
      sz('M', 25000, [['ing_matcha', 4], ['ing_suadac', 20], ['ing_suatuoi', 105], ['ing_kemcheese', 35]]),
      sz('L', 30000, [['ing_matcha', 5], ['ing_suadac', 28], ['ing_suatuoi', 140], ['ing_kemcheese', 48]])
    ], [
      'Khuấy sữa đặc + sữa tươi vào ly, thêm đá cách miệng 2.5cm.',
      'Đánh tan Matcha Đài với 35ml nước ấm 75°C, rót lên mặt đá.',
      'Phủ lớp kem cheese mịn lên trên cùng.'
    ]),

    mkDrink('drk_matcha_dau', 'Matcha latte dâu', 'Matcha', '🍓', '#606C38', [
      sz('M', 25000, [['ing_mutdau', 30], ['ing_suatuoi', 115], ['ing_suadac', 12], ['ing_matcha', 4]]),
      sz('L', 30000, [['ing_mutdau', 42], ['ing_suatuoi', 150], ['ing_suadac', 16], ['ing_matcha', 5]])
    ], [
      'Cho mứt dâu vào đáy ly (tầng 1 đỏ).',
      'Thêm đá 4/5 ly rồi rót nhẹ sữa tươi + sữa đặc (tầng 2 trắng).',
      'Đánh tan Matcha Đài với 35ml nước ấm 75°C, rót nhẹ lên trên cùng (tầng 3 xanh).'
    ]),

    mkDrink('drk_matcha_xoai', 'Matcha latte xoài', 'Matcha', '🥭', '#6B8E23', [
      sz('M', 25000, [['ing_mutxoai', 30], ['ing_suatuoi', 115], ['ing_suadac', 12], ['ing_matcha', 4]]),
      sz('L', 30000, [['ing_mutxoai', 42], ['ing_suatuoi', 150], ['ing_suadac', 16], ['ing_matcha', 5]])
    ], [
      'Cho mứt xoài vào đáy ly (tầng 1 vàng).',
      'Thêm đá 4/5 ly rồi rót nhẹ sữa tươi + sữa đặc (tầng 2 trắng).',
      'Đánh tan Matcha Đài với 35ml nước ấm 75°C, rót nhẹ lên trên cùng (tầng 3 xanh).'
    ]),

    // ==================== 5. TRÀ (8 món) ====================
    mkDrink('drk_tra_chanhtac', 'Trà chanh / tắc mật ong', 'Trà', '🍋', '#D4A373', [
      sz('L', 18000, [['ing_tralai', 180], ['ing_matong', 20], ['ing_duongnuoc', 25], ['ing_chanhtac', 3]]),
      sz('XL', 20000, [['ing_tralai', 260], ['ing_matong', 28], ['ing_duongnuoc', 35], ['ing_chanhtac', 4]])
    ], [
      'Cho cốt trà lài + mật ong + nước đường vào bình shaker.',
      'Vắt nước cốt chanh hoặc tắc tươi (bỏ hạt) vào bình, thêm đá lắc đều 8 giây.',
      'Rót ra ly, thả 2 lát chanh/tắc tươi trang trí.'
    ]),

    mkDrink('drk_tra_tac_tx', 'Trà tắc thái xanh', 'Trà', '🍈', '#52B788', [
      sz('L', 20000, [['ing_thaixanh', 180], ['ing_duongnuoc', 35], ['ing_chanhtac', 3]]),
      sz('XL', 22000, [['ing_thaixanh', 260], ['ing_duongnuoc', 48], ['ing_chanhtac', 4]])
    ], [
      'Cho cốt trà Thái xanh + nước đường vào bình lắc.',
      'Vắt nước cốt tắc tươi (bỏ hạt), thêm đá lắc mạnh tạo bọt.',
      'Rót ra ly, thả vỏ tắc xanh cắt lát lên trên.'
    ]),

    mkDrink('drk_bidao_ss_hc', 'Bí đao sương sáo hạt chia', 'Trà', '🥤', '#7F4F24', [
      sz('L', 20000, [['ing_bidao', 190], ['ing_duongnuoc', 15], ['ing_suongsao', 45], ['ing_hatchia', 15]]),
      sz('XL', 22000, [['ing_bidao', 280], ['ing_duongnuoc', 22], ['ing_suongsao', 65], ['ing_hatchia', 22]])
    ], [
      'Cho sương sáo đen và hạt chia đã ngâm nở vào đáy ly.',
      'Rót cốt trà bí đao + nước đường, khuấy nhẹ.',
      'Cho đá đầy ly và phục vụ.'
    ]),

    mkDrink('drk_tra_laivai', 'Trà lài vải', 'Trà', '🌺', '#D46A84', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_sirovai', 22], ['ing_duongnuoc', 15], ['ing_vaingam', 3]]),
      sz('L', 32000, [['ing_tralai', 200], ['ing_sirovai', 30], ['ing_duongnuoc', 20], ['ing_vaingam', 4]])
    ], [
      'Cho cốt trà lài + siro vải + nước đường vào bình lắc cùng đá.',
      'Lắc đều 8 giây cho lạnh sâu và dậy mùi thơm.',
      'Rót ra ly, xếp trái vải ngâm lên mặt.'
    ]),

    mkDrink('drk_tra_duadac', 'Trà dứa đác thơm', 'Trà', '🍍', '#E9C46A', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_mutdua', 30], ['ing_duongnuoc', 15], ['ing_hatdac', 25]]),
      sz('L', 32000, [['ing_tralai', 200], ['ing_mutdua', 42], ['ing_duongnuoc', 20], ['ing_hatdac', 35]])
    ], [
      'Lắc đều cốt trà lài + mứt dứa + nước đường cùng đá trong 8 giây.',
      'Rót ra ly đầy đá.',
      'Múc hạt đác rim thơm xếp lên trên mặt.'
    ]),

    mkDrink('drk_tra_xoaicd', 'Trà xoài chanh dây', 'Trà', '🥭', '#F4A261', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_mutxoai', 22], ['ing_chanhday', 20], ['ing_duongnuoc', 15]]),
      sz('L', 32000, [['ing_tralai', 200], ['ing_mutxoai', 30], ['ing_chanhday', 28], ['ing_duongnuoc', 20]])
    ], [
      'Cho cốt trà lài + mứt xoài + cốt chanh dây + nước đường vào bình shaker.',
      'Thêm đá lắc mạnh 10 giây cho hòa quyện chua ngọt.',
      'Rót ra ly và phục vụ.'
    ]),

    mkDrink('drk_tra_daunhietdoi', 'Trà dâu nhiệt đới', 'Trà', '🍓', '#E63946', [
      sz('M', 25000, [['ing_tralai', 150], ['ing_mutdau', 28], ['ing_chanhday', 12], ['ing_duongnuoc', 15]]),
      sz('L', 32000, [['ing_tralai', 200], ['ing_mutdau', 38], ['ing_chanhday', 18], ['ing_duongnuoc', 20]])
    ], [
      'Cho cốt trà lài + mứt dâu + cốt chanh dây + nước đường vào bình lắc cùng đá.',
      'Lắc đều 8–10 giây.',
      'Rót ra ly, trang trí thêm lát trái cây tươi.'
    ]),

    mkDrink('drk_tra_daocamsa', 'Trà đào cam sả', 'Trà', '🍑', '#E07A5F', [
      sz('M', 25000, [['ing_hongtra', 150], ['ing_sirodao', 25], ['ing_duongnuoc', 18], ['ing_daongam', 3]]),
      sz('L', 32000, [['ing_hongtra', 200], ['ing_sirodao', 34], ['ing_duongnuoc', 24], ['ing_daongam', 4]])
    ], [
      'Cho cốt hồng trà (đã ủ sả) + siro đào + nước đường + 10ml nước cam vào bình lắc.',
      'Lắc đều cùng đá trong 8 giây.',
      'Rót ra ly, xếp miếng đào ngâm + 1 lát cam vàng + 1 nhánh sả tươi.'
    ]),

    // ==================== 6. TRÀ SỮA (7 món) ====================
    mkDrink('drk_ts_truyenthong', 'Trà sữa truyền thống', 'Trà sữa', '🧋', '#C68642', [
      sz('M', 22000, [['ing_hongtra', 150], ['ing_botsua', 26], ['ing_suadac', 15], ['ing_duongnuoc', 20]]),
      sz('L', 26000, [['ing_hongtra', 200], ['ing_botsua', 35], ['ing_suadac', 20], ['ing_duongnuoc', 26]])
    ], [
      'Hòa tan bột kem béo + sữa đặc vào cốt hồng trà nóng theo đúng size.',
      'Thêm nước đường và đá vào bình shaker, lắc mạnh 10 giây.',
      'Rót ra ly và thêm đá đầy.'
    ]),

    mkDrink('drk_ts_thaixanh', 'Trà sữa thái xanh', 'Trà sữa', '🧋', '#40916C', [
      sz('M', 22000, [['ing_thaixanh', 150], ['ing_botsua', 25], ['ing_suadac', 20], ['ing_duongnuoc', 15]]),
      sz('L', 22000, [['ing_thaixanh', 200], ['ing_botsua', 34], ['ing_suadac', 25], ['ing_duongnuoc', 20]])
    ], [
      'Hòa tan bột kem béo + sữa đặc vào cốt trà Thái xanh.',
      'Thêm nước đường và đá vào bình lắc đều 10 giây.',
      'Rót ra ly phục vụ.'
    ], 'Theo ảnh menu ghi L: 22k — bạn có thể bấm Sửa nếu muốn đổi thành 26k.'),

    mkDrink('drk_ts_kemcheese', 'Trà sữa kem cheese', 'Trà sữa', '🧀', '#B07D62', [
      sz('M', 25000, [['ing_hongtra', 135], ['ing_botsua', 24], ['ing_suadac', 12], ['ing_duongnuoc', 18], ['ing_kemcheese', 35]]),
      sz('L', 30000, [['ing_hongtra', 180], ['ing_botsua', 32], ['ing_suadac', 16], ['ing_duongnuoc', 24], ['ing_kemcheese', 48]])
    ], [
      'Lắc đều cốt hồng trà + bột kem béo + sữa đặc + nước đường cùng đá.',
      'Rót ra ly cách miệng 2.5cm.',
      'Phủ lớp kem cheese béo mịn lên trên.'
    ]),

    mkDrink('drk_ts_tranchau', 'Trà sữa trân châu', 'Trà sữa', '🧋', '#9C6644', [
      sz('M', 25000, [['ing_hongtra', 145], ['ing_botsua', 26], ['ing_suadac', 15], ['ing_duongnuoc', 20], ['ing_tranchauden', 55]]),
      sz('L', 30000, [['ing_hongtra', 195], ['ing_botsua', 34], ['ing_suadac', 20], ['ing_duongnuoc', 26], ['ing_tranchauden', 75]])
    ], [
      'Múc trân châu đen vào đáy ly theo size.',
      'Lắc đều cốt hồng trà + bột kem béo + sữa đặc + nước đường cùng đá.',
      'Rót trà sữa vào ly đầy đá.'
    ]),

    mkDrink('drk_ts_khoaimon', 'Trà sữa khoai môn', 'Trà sữa', '🟣', '#9D8189', [
      sz('M', 25000, [['ing_hongtra', 140], ['ing_botkhoaimon', 22], ['ing_botsua', 20], ['ing_suadac', 15], ['ing_duongnuoc', 15]]),
      sz('L', 30000, [['ing_hongtra', 185], ['ing_botkhoaimon', 30], ['ing_botsua', 26], ['ing_suadac', 20], ['ing_duongnuoc', 20]])
    ], [
      'Hòa tan bột khoai môn + bột kem béo + sữa đặc với cốt hồng trà nóng.',
      'Thêm nước đường và đá vào bình shaker, lắc đều 10 giây.',
      'Rót ra ly phục vụ.'
    ]),

    mkDrink('drk_ts_nuong', 'Trà sữa nướng', 'Trà sữa', '🔥', '#7F5539', [
      sz('M', 25000, [['ing_tranuong', 150], ['ing_botsua', 26], ['ing_caramel', 15], ['ing_suadac', 15]]),
      sz('L', 30000, [['ing_tranuong', 200], ['ing_botsua', 34], ['ing_caramel', 20], ['ing_suadac', 20]])
    ], [
      'Hòa tan bột kem béo + sữa đặc + sốt caramel vào cốt trà nướng nóng.',
      'Lắc đều cùng đá 10 giây cho thơm dịu mùi caramel nướng.',
      'Rót ra ly phục vụ.'
    ]),

    mkDrink('drk_ts_suongsao', 'Trà sữa sương sáo', 'Trà sữa', '🍮', '#8D5B4C', [
      sz('M', 25000, [['ing_hongtra', 145], ['ing_botsua', 26], ['ing_suadac', 15], ['ing_duongnuoc', 20], ['ing_suongsao', 55]]),
      sz('L', 30000, [['ing_hongtra', 195], ['ing_botsua', 34], ['ing_suadac', 20], ['ing_duongnuoc', 26], ['ing_suongsao', 75]])
    ], [
      'Cho sương sáo đen cắt hạt lựu vào đáy ly.',
      'Lắc đều cốt hồng trà + bột kem béo + sữa đặc + nước đường cùng đá.',
      'Rót trà sữa vào ly đầy đá.'
    ])
  ];

  // --- Helper tính giá vốn 1 size để tạo đơn mẫu ---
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

  // Tạo đơn mẫu nhỏ trong 14 ngày gần nhất để xem trước báo cáo (1 chạm xóa trong Cài đặt khi bán thật)
  const popularIds = [
    'drk_cf_sua', 'drk_cf_sua', 'drk_cf_muoi', 'drk_cf_muoi', 'drk_bac_xiu',
    'drk_ts_tranchau', 'drk_ts_tranchau', 'drk_ts_truyenthong', 'drk_ts_kemcheese',
    'drk_matcha_latte', 'drk_matcha_latte', 'drk_matcha_dau', 'drk_matcha_yenmach',
    'drk_tra_daocamsa', 'drk_tra_daocamsa', 'drk_tra_chanhtac', 'drk_tra_laivai',
    'drk_st_tcdd', 'drk_st_dau', 'drk_cacao_km'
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

  for (let daysAgo = 14; daysAgo >= 0; daysAgo--) {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    const isToday = daysAgo === 0;
    const maxHour = isToday ? Math.max(8, currentHour) : 21;
    const numOrders = isToday ? Math.min(8, Math.max(4, currentHour - 7)) : (9 + Math.floor(rand() * 6));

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
        const sizeObj = drk.sizes[rand() < 0.58 ? 0 : drk.sizes.length - 1];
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
        id: `ord_de_${daysAgo}_${o}`,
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

  const settings = {
    shopName: 'Dẻ Cafe',
    staffName: 'Chủ quán',
    staffMode: false,
    ownerPin: '1234',
    syncMode: 'auto',
    supabaseUrl: '',
    supabaseKey: '',
    shopCode: 'de-cafe'
  };

  return { ingredients, toppings, drinks, orders, expenses, settings };
}
