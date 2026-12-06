# BIÊN BẢN NGHIỆM THU & BÀN GIAO CHO MÁY 1 (MÁY 2 — FEATURE SPECIALIST)

> **Ngày nghiệm thu:** `2026-12-06 17:46 (+07:00)`  
> **Phạm vi bàn giao:** 20/20 vòng nâng cấp chức năng chuyên biệt (**100% PASS** kiểm thử trình duyệt Desktop `1440×900` + Mobile `390×844` + đủ 5 ngôn ngữ `vi/en/zh/ko/ja` + **0 lỗi JS Console**).  
> **Trạng thái Google Drive (`12X-yiwnoF8RyTxwpFUHorTMxzNoJoxK8`):** **100% CHỈ ĐỌC (READ-ONLY)** — Máy 2 không sửa, xóa hay ghi bất kỳ file nào lên Drive.

---

## 1. Bộ File Bàn Giao (Chỉ Cần Copy Đúng 1 Thư Mục)

Copy thư mục `./m2_local_features/features/` (gồm đúng **6 file**, tổng **`292.8 KB`**, thuần Vanilla JS/CSS, không cần bundler) đặt ngang hàng `index.html` của Máy 1:

| File | Dung lượng | Chức năng chính |
| --- | ---: | --- |
| `features/nb-features.css` | 6.5 KB | Hệ token Spatial Glass tương thích `3d-effects.css`, tự đồng bộ `nb:mood-changed`, `0` `overflow-x: hidden`, `0` phá `preserve-3d` / `.nb-vietqr-reveal-3d`. |
| `features/nb-m2-core.js` | 10.9 KB | Chuẩn hóa tiếng Việt không dấu `stripVN()`, i18n 5 ngôn ngữ `tr5()`, Event Bus 2 chiều với Máy 1 (`7` hook lắng nghe / `32` điểm phát sự kiện), API tự chẩn đoán `window.NBM2.diagnostics()`. |
| `features/nb-smart-search.js` | 72.5 KB | Tìm kiếm không dấu + đa ngôn ngữ + từ khóa xu hướng + nút `3D` trong `#nbSearchDropdown`; lọc đa tiêu chí + thanh lọc/sắp xếp nhanh 1 chạm `#nbM2QuickBar`; Smart Combos cá nhân hóa BMI/TDEE giữ nguyên khay 3D & nút ánh sáng `[data-nb-mood-btn="combo"]`; gợi ý ghép bữa Quick View 3D (`nb:quickview-open`); chấm điểm Mật độ Dinh dưỡng `#/compare` & `#/products/:id`. |
| `features/nb-food-diary-ai.js` | 71.6 KB | Thống kê Macro (`P/C/F`) & cảnh báo vượt/thiếu TDEE (`nb2_food_log`); theo dõi nước uống & Điểm Ăn Lành (`0–100`) + nhắc nhịp theo giờ VN; biểu đồ xu hướng 7 ngày (`diary7Days`); xuất CSV ngày & CSV tổng hợp 7 ngày (5 ngôn ngữ, UTF-8 BOM, chống formula injection); Trợ lý AI hiểu tiếng Việt không dấu, lập thực đơn 3 bữa chuẩn TDEE & gói Tiết kiệm ≤250k; thẻ Lá chắn Dị ứng trên Tài khoản. |
| `features/nb-smart-checkout.js` | 60.5 KB | Lưu nháp & đồng bộ giỏ hàng đa tab (`localStorage` + `storage` + `nb:cart-added`); thanh Freeship + gợi ý ghép món + áp mã giảm giá tối ưu ngay tại Giỏ hàng & Thanh toán (`nb2_check_coupon`); ghi chú bếp nhanh 1 chạm; Lá chắn Dị ứng giỏ hàng; validate chặt chẽ VietQR/COD (SĐT VN, địa chỉ 4 cấp, cấu hình VietQR); tự kiểm tra & khớp tồn kho trước `nb2_place_order`; Đặt lại thông minh + nhắc đơn VietQR & xuất CSV người mua; chủ đề liên hệ nhanh & validate `#/policy`. |
| `features/nb-admin-tools.js` | 70.8 KB | Bộ lọc vận hành nhanh đơn hàng (`SLA >15p`, `Chờ VietQR`, `COD ≥ 300k`, `Hôm nay`, khung giờ giao hàng); AOV & tỉ lệ VietQR/COD + tỉ trọng danh mục + xuất CSV vận hành; Phiếu tổng hợp chuẩn bị bếp (chép & in); cảnh báo tồn kho thấp + Radar cận hạn dùng + lọc đa tiêu chí `nb2_stock_logs`; phân tích & tìm kiếm đánh giá đa từ khóa không dấu + mẫu trả lời 5 ngôn ngữ; phân hạng Khách hàng VIP (`Kim Cương / Vàng / Thân thiết`); kiểm toán Danh mục & Dinh dưỡng; trung tâm thông báo Telegram/Email (lưu cục bộ, giữ nguyên schema `nb2_settings`). |

---

## 2. Cách Ghép Vào `index.html` Của Máy 1 (Đúng 6 Dòng)

Dán ngay dưới `<script defer src="./3d-engine.js"></script>` trong `<head>` của `index.html`:

```html
  <!-- [M2 Features] Plug-and-play modules -->
  <link rel="stylesheet" href="./features/nb-features.css">
  <script defer src="./features/nb-m2-core.js"></script>
  <script defer src="./features/nb-smart-search.js"></script>
  <script defer src="./features/nb-food-diary-ai.js"></script>
  <script defer src="./features/nb-smart-checkout.js"></script>
  <script defer src="./features/nb-admin-tools.js"></script>
```

---

## 3. Quy Trình Nghiệm Thu Nhanh Trên Máy 1 (30 Giây)

1. Copy thư mục `features/` + dán 6 dòng trên vào `index.html` của Máy 1.
2. Mở trang trên trình duyệt, mở DevTools Console và chạy đúng 1 lệnh:
   ```js
   NBM2.diagnostics()
   ```
   Xác nhận:
   - `ok: true`
   - `modules: ["smartSearch", "foodDiaryAi", "smartCheckout", "adminTools"]`
   - `hasNB3D: true`, `hasNBFood3D: true`, `stickyHeaderSafe: true`
   - `0` lỗi Console / WebGL.
3. Kiểm tra nhanh các điểm tương tác trọng tâm:
   - **Shop (`#/`)**: Gõ `"ca hoi"` vào tìm kiếm → hiện gợi ý kèm nút `3D` & `+ Giỏ`; thử `#nbM2QuickBar` (`≥ 25g Đạm`, `Sắp xếp: Giàu Đạm nhất`); thử nút `Tính nhanh BMI/TDEE` ở Smart Combos 3D (xác nhận khay mây 3D & nút ánh sáng `Nắng sớm/Nắng chiều` chạy bình thường).
   - **Quick View 3D & Chi tiết (`#/products/3`)**: Mở 3D 360° → kiểm tra dải ghép bữa `#nbM2QvCrossSell` bên dưới modal và thẻ `#nbM2DetailInsights` dưới trang chi tiết.
   - **So sánh (`#/compare`) & Chính sách (`#/policy`)**: Bấm `⚡ So sánh nhanh Top 2 món giàu Đạm` xem bảng điểm `#nbM2CompareVerdict`; mở `#/policy` thử 4 nút chủ đề liên hệ nhanh `#nbM2PolicyQuickTopics`.
   - **Xem thử toàn bộ giao diện Buyer/Seller đã đăng nhập tại máy cục bộ:** Mở `http://127.0.0.1:8765/m2_sandbox_harness.html` (đang chạy sẵn ở nền).
