# NourishBitfe Organics — Hướng dẫn Triển khai & Kịch bản Demo (`?v=20261215h`)

## 1. Checklist Triển khai (Deploy)

### Frontend (Static Zero-Bundler)
1. Biên dịch Tailwind tĩnh và chạy kiểm tra hồi quy:
   ```bash
   ./build-css.sh && node scripts/qa-check.mjs
   ```
   Xác nhận kết quả **`Summary: 25 passed, 0 failed.`**
2. Đẩy toàn bộ mã nguồn lên host tĩnh (GitHub Pages / Vercel / Cloudflare Pages / Netlify).
3. Kiểm tra không còn cache cũ nhờ tham số `?v=20261215h` đã đồng bộ trên `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`.

### Checklist 5 phút chạy tay trên Supabase (`ezerqiqwaxmnifvqvlul`)
- **(a) Chạy SQL bảo mật RLS & chặn tự nâng quyền `role`:**
  Mở **SQL Editor → New query**, dán toàn bộ [20261214_p0_security_rls_audit.sql](../supabase/migrations/20261214_p0_security_rls_audit.sql) rồi bấm **Run**. Xác nhận `rowsecurity = true` trên cả 5 bảng kiểm toán và có trigger `trg_nb2_prevent_role_escalation` trên `nb2_profiles`.
- **(b) Chạy SQL giá giải cứu cận hạn + sửa `nb2_place_order`:**
  Dán toàn bộ [20261215_near_expiry_rescue_pricing.sql](../supabase/migrations/20261215_near_expiry_rescue_pricing.sql) rồi bấm **Run**. Kiểm tra kết quả `SELECT` ra đúng `30 / 15 / 0 / 30`. Sau đó vào **Database → Functions → `nb2_place_order`**, thay đoạn tính `v_unit_price` cũ bằng:
  ```sql
  v_unit_price := public.nb2_effective_unit_price(v_prod);
  ```
- **(c) Deploy lại Edge Function `nb-ai-nutrition` (để bản khóa CORS whitelist & ẩn lỗi hệ thống có hiệu lực):**
  ```bash
  npx supabase functions deploy nb-ai-nutrition --project-ref ezerqiqwaxmnifvqvlul --no-verify-jwt
  ```
  Kiểm tra secret bắt buộc `GEMINI_API_KEY` đã được cấu hình trong **Edge Functions → Secrets**.

### Backend (Supabase Edge Function `nb-ai-nutrition`)
1. Mở **Supabase Dashboard** → project **NourishBitfe** → **Edge Functions** → `nb-ai-nutrition`.
2. Sao chép toàn bộ nội dung tệp [supabase/functions/nb-ai-nutrition/index.ts](../supabase/functions/nb-ai-nutrition/index.ts) và dán vào trình soạn thảo.
3. Kiểm tra **Edge Function Secrets**:
   - Bắt buộc: `GEMINI_API_KEY`
   - Tùy chọn: `GEMINI_MODEL` (mặc định fallback `gemini-3.5-flash-lite` → `gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-2.0-flash`)
4. Bấm **Deploy** và chạy 2 lệnh `curl` kiểm thử (đa ràng buộc + hỏi nối tiếp đa lượt).

---

## 2. Kịch bản Demo 5 phút (Core + USP)

| Phút | Phần trình diễn | Điểm nhấn chính |
| --- | --- | --- |
| **0:00 – 0:50** | **Trang chủ & Đa ngôn ngữ** | Hero 3D Soft-PBR + Smart Combos 3D, đổi nhanh `VI → EN → JA → VI`, thanh tìm kiếm kính mờ & tồn kho hiển thị rõ trên mọi thẻ. |
| **0:50 – 1:40** | **3D 360° Quick View & Radar** | Mở `3D` trên 1 món chính: đổi góc máy `1/2/3/4`, đổi ánh sáng **Nắng sớm ↔ Nắng chiều**, chụp PNG Studio `1080×1080`. Mở `#/compare` xem **Biểu đồ Radar 4 trục**. |
| **1:40 – 2:30** | **Lá chắn Dị ứng & Giỏ hàng / VietQR** | Chọn tránh `Cá` → thử thêm món có cá (bị hộp thoại an toàn chặn). Thử mua vượt tồn kho → cảnh báo vàng. Đặt đơn với **VietQR** sắc nét không méo. |
| **2:30 – 3:30** | **Nhật ký ăn uống & Trợ lý AI** | Mở `#/diary`: ghi món, `±0.5`, nước uống, biểu đồ 7 ngày, xuất CSV. Mở `#/advice`: hỏi câu đa ràng buộc (*"thuần chay không đường dưới 75k"*) + câu nối tiếp (*"món nào nhiều đạm hơn?"*). |
| **3:30 – 4:15** | **Đầu bếp Tủ lạnh & Cứu cánh Bữa lỡ** | Mở lazy-load **🍳 Đầu bếp AI** (công thức + đếm ngược nấu từng bước) và **🚑 Cứu cánh bữa lỡ** (quy đổi phút vận động + gợi ý món nhẹ). |
| **4:15 – 5:00** | **Quản trị Seller & Mobile 390px** | Đăng nhập **Seller**: chứng minh đã ẩn hoàn toàn hồ sơ dị ứng cá nhân, mở `#/manage` xem khai báo dị ứng sản phẩm, lưới macro 4 cột, chặn số âm và màn hình Mobile `390×844` không tràn ngang. |

---

## 3. Bảng xử lý sự cố nhanh khi thuyết trình

| Tình huống | Cách xử lý trong 5 giây |
| --- | --- |
| Máy chiếu / laptop yếu, 3D hơi giật | Kéo xuống **Footer** → bật nút **Chế độ Nhẹ (Eco Mode)** (tắt 3D nền & tilt, vẫn giữ 3D 360° khi mở Quick View). |
| API Gemini / mạng Wi-Fi hội trường chậm | Hệ thống tự rơi về `buildSmartAiReply()` cục bộ (vẫn hiểu đa ràng buộc, phủ định, lọc dị ứng và hiện thẻ món `+ Giỏ` / `+ Nhật ký`). |
| AI Vision ảnh tạm ngoại tuyến | Dùng **4 chip chọn nhanh danh mục** hiện ngay trên `#nbVisualSearchBanner`. |
| Trình duyệt còn giữ giao diện cũ | Hard reload (`Ctrl + Shift + R` / `Cmd + Shift + R`) để nạp bộ `?v=20261214a`. |
