# 🧋 Dẻ Cafe — App iPhone (PWA) Bán Hàng, Công Thức Theo Size & Báo Cáo Lợi Nhuận

Ứng dụng web cài trực tiếp lên màn hình chính iPhone (PWA), triển khai **y hệt mô hình app Tiệm Tạp Hoá Phố Tàu** (Render miễn phí + PostgreSQL lưu vĩnh viễn) để dùng **khác mạng 4G/5G/Wi-Fi ở bất kỳ đâu**, không cần bật máy Mac:

- **Menu đầy đủ Dẻ Cafe (42 món + 14 Topping)** theo đúng 4 quy cách size: `S (360ml)` · `M (500ml)` · `L (650-700ml)` · `XL (1000ml)`.
- **Pha riêng từng ly theo quy trình & size**: chọn size trực tiếp trên thẻ món (có nút `−` / `+` tránh bấm nhầm), xem công thức từng ly trong đơn và tích `✓ Đã xong` cho từng ly.
- **Tự tính giá vốn nguyên liệu & lợi nhuận Ngày / Tuần / Tháng**: nhập giá mua theo chai/hộp/kg → tự quy đổi `ml / g / cái`, tự tính lãi gộp từng ly và lợi nhuận ròng sau khi trừ chi phí vận hành.
- **Đồng bộ nhiều iPhone khác mạng (4G/5G)**: tự đồng bộ vào PostgreSQL cloud trên Render (hoặc SQLite khi chạy trên Mac), có chế độ nhân viên khóa PIN (`1234`) để ẩn doanh thu/lợi nhuận.

---

## Cách đưa lên mạng để dùng khác mạng (4G/5G) — Y hệt app học tiếng Trung

### Bước 1: Tạo 1 repo mới trên GitHub và đẩy code lên
1. Mở [github.com/new](https://github.com/new), đặt tên repo là `de-cafe-pos` → bấm **Create repository**.
2. Mở Terminal trên Mac và chạy 3 dòng sau:
   ```bash
   cd /Users/met/Desktop/ANTIGRAVITY/so-ly-pos
   git remote add origin https://github.com/vanphan25061991-oss/de-cafe-pos.git
   git push -u origin main
   ```

### Bước 2: Deploy 1 chạm lên Render (Miễn phí + tự tạo PostgreSQL)
1. Vào [dashboard.render.com](https://dashboard.render.com) → bấm **New +** → chọn **Blueprint**.
2. Chọn repo `de-cafe-pos` → bấm **Apply**.
3. Render sẽ tự đọc file `render.yaml` và tạo sẵn cả **Web App (`de-cafe-pos`)** lẫn **Database PostgreSQL (`de-cafe-db`)**.
4. Đợi ~2 phút hoàn tất, bạn nhận được link dạng **`https://de-cafe-pos.onrender.com`**.

### Bước 3: Cài lên màn hình chính mọi máy iPhone (dùng 4G/5G thoải mái!)
1. Mở link `https://de-cafe-pos.onrender.com` bằng **Safari trên iPhone**.
2. Bấm nút **Chia sẻ (⬆️)** → **Thêm vào MH chính (Add to Home Screen)** → **Thêm**.
3. Tất cả iPhone (chủ quán + nhân viên) chỉ cần dùng chung **Mã quán (`de-cafe`)** trong mục **Cài đặt** là mọi đơn hàng, công thức, báo cáo tự động đồng bộ xuyên mạng 4G/5G!

---

## Chạy thử nhanh trên Mac (không cần mạng)
Nhấp đúp file `start_server.command` hoặc chạy:
```bash
cd /Users/met/Desktop/ANTIGRAVITY/so-ly-pos
python3 server.py
```
Mở `http://localhost:8090` trên trình duyệt.
