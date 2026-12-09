# MERGE GUIDE — Ghép Nhanh Module Chức Năng Máy 2 Vào Bản Chính Máy 1 (1 Bước)

> **Phạm vi:** Toàn bộ tính năng chuyên biệt của Máy 2 (20 vòng nâng cấp hoàn chỉnh: Tìm kiếm không dấu & Smart Combos BMI/TDEE, Nhật ký Macro/Nước uống/7 ngày & AI Dinh dưỡng, Giỏ hàng đồng bộ/Lá chắn Dị ứng & Kiểm tra VietQR/COD/Tồn kho, Công cụ Quản trị Seller/Staff & Liên hệ nhanh) được đóng gói **100% plug-and-play** (`292.8 KB`, 6 file độc lập), không sửa trực tiếp logic cốt lõi hay lớp đồ họa 3D của Máy 1.  
> **Tương thích đã kiểm chứng với:** `3d_hooks_for_m2.md` & bản **Master Loop #52 (`10/10`)** của Máy 1 (`index.html`, `food-3d-viewer.js`, `3d-engine.js`, `3d-effects.css`), Supabase `nb2_*` & RLS.

---

## Bước 1 — Copy thư mục `features/`
Copy nguyên thư mục `./m2_local_features/features/` đặt ngang hàng với `index.html` của Máy 1:
```text
project_root/
├── index.html
├── 3d-effects.css
├── 3d-engine.js
├── food-3d-viewer.js
└── features/
    ├── nb-features.css
    ├── nb-m2-core.js
    ├── nb-smart-search.js
    ├── nb-food-diary-ai.js
    ├── nb-smart-checkout.js
    └── nb-admin-tools.js
```

## Bước 2 — Dán đúng 6 dòng sau vào `<head>` của `index.html`
Tìm dòng `<script defer src="./3d-engine.js"></script>` trong `<head>` của `index.html` và dán ngay bên dưới:

```html
  <!-- [M2 Features] Plug-and-play modules -->
  <link rel="stylesheet" href="./features/nb-features.css">
  <script defer src="./features/nb-m2-core.js"></script>
  <script defer src="./features/nb-smart-search.js"></script>
  <script defer src="./features/nb-food-diary-ai.js"></script>
  <script defer src="./features/nb-smart-checkout.js"></script>
  <script defer src="./features/nb-admin-tools.js"></script>
```

> **Hoàn tất!** Không cần sửa bất kỳ dòng JS/CSS/DOM nào khác trong `index.html`.

---

## Hợp Đồng Sự Kiện `CustomEvent` (2 Chiều Máy 1 ↔ Máy 2)

### Máy 2 lắng nghe từ Máy 1 (`3d_hooks_for_m2.md`)
- `nb:products-rendered` — đồng bộ hook hiển thị sau mỗi lần SPA re-render.
- `nb:quickview-open` / `nb:quickview-close` — tự động chèn/dọn dải **Gợi ý ghép bữa chuẩn dinh dưỡng** (`#nbM2QvCrossSell`) trong `#nbQvModalBox` mà không chạm vào `#nbQv3dViewport`.
- `nb:mood-changed` — tự động đồng bộ sắc ấm `.nb-m2-mood-golden` khi đổi ánh sáng Studio `morning` ↔ `golden`.
- `nb:cart-added` — tự động lưu nháp & đồng bộ giỏ hàng đa tab (`localStorage` + `storage` event).
- `nb:3d-ready` / `nb:3d-snapshot` — ghi nhận trạng thái sẵn sàng 3D & ảnh chụp studio trong `NBM2.eventLog`.

### Máy 2 phát lên `window` cho Máy 1 bắt hiệu ứng 3D
| Sự kiện | `event.detail` | Gợi ý hiệu ứng 3D phía Máy 1 |
| --- | --- | --- |
| `nb:search:updated` | `{ query, count, calRange, priceRange, onlyOrganic, dietGoal }` | Nhấp nhẹ danh sách / cuộn mượt tới lưới sản phẩm |
| `nb:quickview:cross-sell` | `{ productId, pairedIds }` | Gợi ý ghép món ngay trong Quick View 3D |
| `nb:detail:insights` | `{ productId, score, proPer100Kcal, tdeePct }` | Thẻ mật độ dinh dưỡng & ghép bữa trên trang Chi tiết `#/products/:id` |
| `nb:compare:scored` | `{ winnerId, goal, scores }` | Nổi bật món thắng cuộc Mật độ Dinh dưỡng trên `#/compare` |
| `nb:combo:personalized` | `{ comboId, bmi, tdee, target, goal, itemIds }` | Bày món tương ứng trên khay mây 3D (`NBFood3D.setComboTray`) |
| `nb:health:updated` | `{ height, weight, bmi, bmr, tdee, goal, target }` | Làm nổi bật ring BMI/TDEE hoặc nhún khay combo |
| `nb:health:allergens-updated` | `{ allergens }` | Cập nhật nhanh hồ sơ dị ứng bảo vệ Giỏ hàng & AI |
| `nb:diary:macro-alert` | `{ date, kcal, protein, carb, fat, target, pct, delta, status }` | Đổi sắc quầng sáng chỉ báo TDEE |
| `nb:diary:exported` | `{ date, rowCount, totalKcal, language }` | Trigger phản hồi thành công |
| `nb:diary:weekly-exported` | `{ endDate, activeDays, avgKcal, language }` | Phản hồi xuất báo cáo tổng hợp 7 ngày CSV |
| `nb:diary:hydration-updated` | `{ date, ml, targetMl, pct }` | Cập nhật tiến độ nước uống hàng ngày (ml & `%`) |
| `nb:ai:replied` | `{ intent, recommendedIds, totalKcal, language }` | Gợi ý xem nhanh 3D món AI vừa chọn |
| `nb:ai:day-plan` | `{ goal, targetKcal, totalKcal, itemIds }` | Sinh thực đơn 3 bữa chuẩn TDEE 1 chạm |
| `nb:ai:budget-plan` | `{ budgetVnd, totalCost, totalKcal, itemIds }` | Sinh thực đơn tiết kiệm trong ngân sách (≤ 250k) 1 chạm |
| `nb:cart:synced` | `{ itemCount, subtotal, source, updatedAt }` | Gọi `NB3D.pulseCartVisual()` rung túi tote 3D |
| `nb:cart:smart-reorder` | `{ productIds, count }` | Rung túi tote 3D khi khách đặt lại nhanh món hay mua |
| `nb:cart:allergen-check` | `{ flaggedIds, allergenCount }` | Cảnh báo sản phẩm trùng hồ sơ dị ứng trước khi thanh toán |
| `nb:cart:note-preset` | `{ preset, label, appliedCount }` | Áp dụng nhanh ghi chú bếp 1 chạm cho các món đã chọn trong giỏ |
| `nb:orders:buyer-summary` | `{ totalOrders, unpaidVietQrCount, totalSpent }` | Tóm tắt đơn cá nhân & nhắc nhở chuyển khoản VietQR chưa thanh toán |
| `nb:checkout:validated` | `{ ok, method, errorCount }` | Rung nhẹ hoặc chuyển bước thanh toán |
| `nb:checkout:coupon-ready` | `{ bestCode, maxSaving }` | Gợi ý áp mã giảm giá tối ưu ngay tại bước Thanh toán |
| `nb:support:topic-selected` | `{ topicId, language }` | Điền nhanh mẫu liên hệ 1 chạm trên trang `#/policy` |
| `nb:checkout:stock-checked` | `{ ok, itemCount, issues }` | Cảnh báo tồn kho trước khi đặt đơn |
| `nb:admin:low-stock` | `{ threshold, criticalCount, lowCount, productIds }` | Huy hiệu cảnh báo kho cho Seller/Staff |
| `nb:admin:expiry-alert` | `{ nearCount, expiredCount, productIds }` | Cảnh báo sản phẩm cận hạn / hết hạn sử dụng |
| `nb:admin:ops-insights` | `{ totalOrders, vietqrPct, codPct, aov, slots }` | Thống kê hiệu suất khung giờ giao hàng & tỉ lệ VietQR/COD |
| `nb:admin:prep-summary` | `{ orderCount, skuCount, totalUnits }` | Phiếu tổng hợp số lượng món cần nấu cho bếp (Seller/Staff) |
| `nb:admin:review-replied` | `{ reviewId, templateId, language }` | Phản hồi thao tác quản trị |
| `nb:admin:review-analytics` | `{ total, avgRating, replyRate, unrepliedCount }` | Tổng quan điểm sao & tỉ lệ phản hồi đánh giá |
| `nb:admin:vip-segmented` | `{ diamond, gold, loyal, totalSpent }` | Phân hạng Khách hàng VIP (Kim Cương / Vàng / Thân thiết) |
| `nb:admin:catalog-health` | `{ activeCount, organicPct, outOfStock, lowStock, missingNutrition }` | Kiểm toán sức khỏe danh mục, tỉ lệ Hữu cơ & dữ liệu Macro |
| `nb:admin:notify-ready` | `{ pendingCount, urgentCount, lowStockCount }` | Trạng thái thông báo Telegram/Email |

---

## Kiểm Tra Bảo Toàn Kiến Trúc & Supabase (`nb2_*`)
- **0 thêm `WebGLRenderer`**: giữ nguyên ngân sách tối đa `4` contexts của Máy 1.
- **0 `overflow-x: hidden`** trên `html, body` và **0 `overflow: hidden`** trên `.nb-tilt-card`.
- **0 biến dạng `.nb-vietqr-reveal-3d`**: bảo toàn quét mã VietQR chính xác 100%.
- **100% tuân thủ Supabase `nb2_*` & RLS**: chỉ gọi các RPC gốc (`nb2_check_coupon`, `nb2_place_order`, `nb2_adjust_stock`, `nb2_food_log`, `nb2_reply_review`), không ghi đè schema `nb2_settings` (cấu hình Telegram/Email vận hành lưu cục bộ thiết bị quản trị).
- **Tự chẩn đoán 1 dòng sau khi ghép**: mở Console gõ `window.NBM2.diagnostics()` để xác nhận tức thì cả 5 module M2, `NB3D`, `NBFood3D`, điểm neo DOM và `stickyHeaderSafe === true`.
