# Feature Upgrade Log — Máy 2 (Feature Specialist · Local Workspace)

> **Nguyên tắc:** Google Drive (`12X-yiwnoF8RyTxwpFUHorTMxzNoJoxK8`) **CHỈ ĐỌC (READ-ONLY)**. Mọi code chức năng nằm trong `./m2_local_features/features/` và bản kiểm thử trong `./m2_local_features/sandbox_preview/`.

---

## Vòng 1 — Tìm Kiếm Thông Minh, Bộ Lọc Đa Tiêu Chí & Smart Combos Theo BMI/TDEE
- **Thời điểm:** `2026-12-06 08:02 (+07:00)`
- **Đồng bộ tham khảo Drive:** `index.html` (`00:56Z`), `3d-effects.css`, `3d-engine.js`, `food-3d-viewer.js`, `GEMINI.md`, `3d_upgrade_log.md`.
- **File tạo mới:**
  - `features/nb-features.css` — Token Spatial Glass tương thích `3d-effects.css` (không `overflow-x: hidden`, không phá `preserve-3d`, hỗ trợ Mobile & `prefers-reduced-motion`).
  - `features/nb-m2-core.js` — Bộ chuẩn hóa tiếng Việt không dấu `stripVN()`, so khớp gần đúng `fuzzyTokenMatch()`, i18n 5 ngôn ngữ `tr5()`, Event Bus `emit3DEvent()`, bộ đọc hồ sơ `getHealthMetrics()`.
  - `features/nb-smart-search.js` —
    - Tìm kiếm không dấu tiếng Việt + đa ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`) + tìm kiếm gần đây + đánh dấu kết quả nổi bật trong `#nbSearchDropdown`.
    - Bộ lọc đa tiêu chí `#nbM2MultiFilterBar`: Mức Calo (`≤300`, `300–500`, `≤600`), 100% Hữu cơ (Organic), Mức giá (`≤60k`, `60k–120k`, `>120k`), Mục tiêu ăn kiêng (`Giảm cân`, `Tăng cơ ≥18g đạm`, `Keto`, `Thuần thực vật`, `Giàu chất xơ`).
    - **Smart Combos cá nhân hóa theo BMI/TDEE** (`combo_bmi_personal`) kèm khung **Tính nhanh BMI/TDEE** ngay trên trang Shop, đồng bộ 100% với khay mây 3D (`#nbCombo3dStage`, `#nbCombo3dCanvas`, `nbSelectCombo3d`, `NBFood3D.setComboTray`).
- **Kết quả kiểm thử trình duyệt (Cycle 1):**
  - Desktop `1440×900`: **PASS** · `"ca hoi"` khớp `Bowl cá hồi gạo lứt`, bộ lọc đa tiêu chí + đặt lại hoạt động chuẩn, tính nhanh BMI (`172cm / 74kg / lose` → BMI 25, TDEE 2310, target 1940) sinh thẻ `combo_bmi_personal` vị trí #1 và giữ nguyên WebGL 3D.
  - 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`): **PASS**.
  - Mobile `390×844`: **PASS** (`375.2px ≤ 390px`, `0px` tràn ngang).
  - Console errors: **`0`**.
- **Tinh chỉnh sau QA Vòng 1:** Mở rộng `#nbSearchDropdown` tối thiểu `340px`, sửa chuẩn trường tinh bột `carbohydrate_g` trong `getProductMacros()`, đăng ký lắng nghe `nb:mood-changed` và `nb:products-rendered` theo `3d_hooks_for_m2.md` Máy 1 vừa xuất bản (`01:04Z`).

---

## Vòng 2 — Dinh Dưỡng, Nhật Ký Ăn Uống (`nb2_food_log`) & AI Nutrition Assistant
- **Thời điểm:** `2026-12-06 08:10 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã đọc bản mới `3d_hooks_for_m2.md` (`01:04:30Z`), `index.html` (`01:04:24Z`), `food-3d-viewer.js` (`01:04:22Z`), `DAILY_REPORT.md` (Master Loop #22).
- **File tạo mới:** `features/nb-food-diary-ai.js`
  - **Thống kê Macro & Cảnh báo TDEE (`#nbM2DiaryAnalytics`)**: Biểu đồ thanh tỉ lệ Protein / Carb / Fat (`%` thực tế vs chuẩn mục tiêu), cảnh báo vượt/thiếu/tối ưu TDEE kèm chênh lệch calo chính xác, gợi ý bù món 1 chạm (`+ Ghi` / `+ Giỏ`) từ thực đơn còn hàng & tránh dị ứng.
  - **Nâng cấp `exportDiaryCsv()`**: Tiêu đề & tên bữa ăn đủ 5 ngôn ngữ, tính tổng theo số lượng, bổ sung cột tỉ lệ `P/C/F`, dòng tổng kết ngày & độ lệch TDEE, UTF-8 BOM + chống CSV formula injection.
  - **Nâng cấp AI Nutrition Assistant (`submitAdviceChat`)**: Hiểu câu hỏi tiếng Việt không dấu & 5 ngôn ngữ theo 7 ý định (Giảm cân, Tăng cơ, Keto, Thuần thực vật/Detox, Bù TDEE hôm nay, Tiết kiệm, Tra cứu món), tự tính tổng Kcal/P/C/F từ thực đơn thực và gắn nút hành động 1 chạm (`3D`, `+ Nhật ký`, `+ Giỏ`, `Thêm cả thực đơn`).
- **Kết quả kiểm thử trình duyệt (Cycle 2):**
  - Food Diary: `+ Ghi` cập nhật tức thời `34g P (27%) · 46g C (37%) · 20g F (36%)`, xuất CSV báo toast thành công.
  - AI Assistant: truy vấn `"toi muon tang co tap gym"` trả đúng nhóm `Tăng cơ / Giàu Đạm` kèm thẻ món + nút thao tác.
  - 5 ngôn ngữ + Desktop `1440×900` + Mobile `390×844` (`375.2px ≤ 390px`): **PASS**, Console errors = **`0`**.

---

## Vòng 3 — Giỏ Hàng Thông Minh, Thanh Toán VietQR/COD & Chốt Chặn Tồn Kho
- **Thời điểm:** `2026-12-06 08:13 (+07:00)`
- **File tạo mới:** `features/nb-smart-checkout.js`
  - **Giỏ hàng lưu nháp & đồng bộ đa tab**: Ghi `nb_m2_cart_draft_v1`, lắng nghe `storage` event và `nb:cart-added` để đồng bộ giỏ hàng tức thì giữa các tab trình duyệt + gọi `NB3D.pulseCartVisual()`.
  - **Freeship & Tối ưu Mã giảm giá**: Thanh tiến độ Freeship kèm gợi ý ghép nhanh 1 món nhỏ vừa đủ ngưỡng; tự động tính số tiền tiết kiệm của mọi mã giảm giá hợp lệ (`percent` / `fixed` / `freeship`) và áp mã 1 chạm qua `applyCoupon()` (`nb2_check_coupon`).
  - **Kiểm tra validate chặt chẽ VietQR & COD (`submitCheckout`)**: Chuẩn hóa & kiểm tra số điện thoại Việt Nam (10–11 số chuẩn đầu số), họ tên, email, địa chỉ đủ 4 cấp, kiểm tra cấu hình tài khoản ngân hàng VietQR (`nbVietQRUrl`) mà không tác động CSS transform lên `.nb-vietqr-reveal-3d`.
  - **Tự động kiểm tra tồn kho trước khi chốt đơn**: So khớp số lượng đặt với tồn kho & hạn dùng thực tế trước khi gọi `nb2_place_order`; chặn đơn lỗi sớm kèm nút 1 chạm **Tự động khớp tồn kho** (`nbM2AutoFixCartStock()`).
- **Kết quả kiểm thử trình duyệt (Cycle 3):**
  - Smart Cart: phát hiện chính xác món vượt tồn kho (`chọn 3, hiện còn 2`), bấm `Tự động khớp tồn kho` xóa sạch cảnh báo, áp `ORGANIC15` giảm `-45.450đ`.
  - Checkout: chặn SĐT sai `"09123"` với thông báo đỏ `#nbM2CheckoutErrBox`; sửa thành `"0912345678"` chốt đơn sạch (`ORDER_SUBMITTED_CLEAN`). Đã tinh chỉnh xóa ngay `#nbM2CheckoutErrBox` khi submit hợp lệ.
  - Console errors: **`0`**.

---

## Vòng 4 — Công Cụ Quản Trị Seller / Staff (Đơn Hàng, Kho `nb2_stock_logs`, Đánh Giá & Telegram/Email)
- **Thời điểm:** `2026-12-06 08:16 (+07:00)`
- **File tạo mới:** `features/nb-admin-tools.js`
  - **Bộ lọc vận hành nhanh Đơn hàng (`#nbM2AdminOrdersBar`)**: Lọc 1 chạm `Quá hạn SLA >15p`, `Chờ VietQR`, `COD ≥ 300k`, `Đơn hôm nay` + dải cảnh báo tồn kho thấp kèm nút nhập nhanh `+10` gọi `quickRestockProduct()` (`nb2_adjust_stock`).
  - **Trung tâm Kho & Lọc `nb2_stock_logs` (`#nbM2StockOpsPanel`)**: Tùy chọn ngưỡng cảnh báo (`≤3`, `≤5`, `≤10`), lọc theo loại thao tác (`import` / `loss` / `adjust`), tìm kiếm không dấu theo lý do, thống kê tổng nhập/hao hụt và nút `Điền form` tự điền biểu mẫu nhập kho.
  - **Thư viện Mẫu Trả Lời Đánh Giá 5 Ngôn Ngữ (`#nbM2ReviewTplBar`)**: 4 kịch bản (`★5 Cảm ơn`, `★4 Cải thiện`, `★1–3 Xin lỗi & hỗ trợ`, `Giao trễ`) điền 1 chạm vào ô `mng_reply_<id>` theo đúng ngôn ngữ đang chọn.
  - **Trung tâm Thông báo Telegram & Email (`#nbM2NotifyHub`)**: Tạo bản tin vận hành tự động (đơn chờ, đơn quá hạn SLA, VietQR chưa thanh toán, danh sách sắp hết hàng), hỗ trợ gửi qua Telegram Bot API / mở `mailto:` / sao chép nhanh; lưu cấu hình cục bộ bảo toàn 100% schema & RLS `nb2_settings`.
- **Kết quả kiểm thử trình duyệt tổng hợp (Full Suite Cycles 1–4):**
  - Tích hợp thực tế trên `sandbox_preview/index.html` (cả 5 module M2 chạy cùng 3D Engine Máy 1): **PASS** (`#nbHeroFoodCanvas` & `#nbCombo3dCanvas` nguyên vẹn, `0` lỗi Console).
  - Kiểm thử tương tác `sandbox_preview/m2_sandbox_harness.html` (Diary, AI, Cart, Checkout/VietQR, Seller Orders, Stock Logs, Reviews, Notify Hub): **PASS 8/8 hạng mục**, đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Desktop `1440×900` & Mobile `390×844` không tràn ngang, **`0` JS Console errors / `0` Page errors**.

---

## Vòng 5 — Biểu Đồ Xu Hướng 7 Ngày (`diary7Days`) & Gợi Ý Ghép Bữa Trong Quick View 3D (`nb:quickview-open`)
- **Thời điểm:** `2026-12-06 08:26 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải bản mới `food-3d-viewer.js` (`01:12:46Z`) & `3d_upgrade_log.md` (Master Loop #23: vòng cổ vàng champagne, la bàn 4 phương `0°/90°/180°/270°`, sương mai bơ Hass & sự kiện `nb:3d-ready`/`nb:3d-snapshot`).
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-search.js` + `features/nb-features.css`: Đăng ký lắng nghe `nb:quickview-open` & `nb:quickview-close` từ Máy 1, tự động chèn dải `#nbM2QvCrossSell` (**Gợi ý ghép bữa chuẩn dinh dưỡng**) gồm 2 món bổ trợ khác danh mục (tránh dị ứng, tính tổng Kcal & Đạm khi ghép) kèm nút `3D` chuyển nhanh và `+ Kèm` thêm vào giỏ mà không chạm `#nbQv3dViewport`.
  - `features/nb-food-diary-ai.js` + `features/nb-features.css`: Bổ sung biểu đồ 7 ngày `#nbM2Diary7DayChart` đọc từ `State.diary7Days` (Supabase `nb2_food_log`) hoặc bản nháp cục bộ, hiển thị đường chuẩn TDEE nét đứt, trung bình Kcal/Đạm ngày, chuỗi ngày đạt chuẩn (`Đạt chuẩn: X/7 ngày`) và bấm trực tiếp từng cột ngày để chuyển `setDiaryDate()`.
  - `features/nb-m2-core.js`: Ghi nhận thêm sự kiện `nb:3d-ready` và `nb:3d-snapshot` từ Master Loop #23.
  - `features/nb-smart-checkout.js`: Tinh chỉnh xóa ngay `#nbM2CheckoutErrBox` khi submit hợp lệ.
- **Kết quả kiểm thử trình duyệt (Cycle 5):**
  - `index.html` (`1440×900`): Quick View mở `#nbM2QvCrossSell` song song với tab `Xem 3D 360°`, bấm `3D` chuyển mượt sang món gợi ý, đóng modal sạch, **0 lỗi Console**.
  - `m2_sandbox_harness.html` (`1440×900` & Mobile `390×844`): `#nbM2Diary7DayChart` hiển thị đủ 7 cột (`1830 kcal · 119g P · Đạt chuẩn 4/7 ngày`), đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Checkout tự ẩn `#nbM2CheckoutErrBox` khi nhập SĐT hợp lệ (`ORDER_SUBMITTED_CLEAN`), Mobile `375.2px ≤ 390px` (0px tràn ngang), **0 lỗi Console**.

---

## Vòng 6 — Đặt Lại Thông Minh (`Smart Reorder`) & Radar Hạn Sử Dụng (`Expiry Radar`)
- **Thời điểm:** `2026-12-06 08:30 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải bản mới `3d-effects.css` (`01:22:48Z`), `3d_hooks_for_m2.md` (`01:22:55Z`), `food-3d-viewer.js` (`01:27:07Z`) — kiểm chứng tương thích 100% với cả 8 sự kiện trong `3d_hooks_for_m2.md`.
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-checkout.js`: Bổ sung `#nbM2SmartReorderPanel` (**Đặt lại thông minh**) trong trang Đơn hàng của khách (`renderBuyerOrders`) và Giỏ hàng trống (`renderCart`), tự động xếp hạng món khách hay mua nhất còn tồn kho & còn hạn dùng kèm nút `+ Đặt lại tất cả` (phát `nb:cart:smart-reorder` + rung túi tote 3D `NB3D.pulseCartVisual`).
  - `features/nb-admin-tools.js`: Bổ sung `#nbM2ExpiryRadar` (**Radar Hạn Sử Dụng**) trong Quản lý Đơn hàng (`renderSellerOrders`) và Nhật ký Kho (`renderStockTab`) dùng `nbExpiryInfo(p)` để cảnh báo món cận hạn / hết hạn, điền nhanh biểu mẫu hao hụt (`nbM2PrefillLossForm` → `#stk_kind="loss"`) và tự chèn thống kê cận hạn/hết hạn vào bản tin vận hành **Telegram & Email** (`nb:admin:expiry-alert`).
- **Kết quả kiểm thử trình duyệt (Cycle 6):**
  - `index.html` (`1440×900`): Toàn bộ 5 module M2 + bản 3D mới nhất của Máy 1 (`food-3d-viewer.js`, `3d-effects.css`) tải HTTP 200, `#nbHeroFoodCanvas` & `#nbCombo3dCanvas` nguyên vẹn, **0 lỗi Console**.
  - `m2_sandbox_harness.html` (`1440×900` & Mobile `390×844`): `#nbM2SmartReorderPanel` bấm `+ Đặt lại tất cả (2)` thêm đủ 2 món hay mua; `#nbM2ExpiryRadar` phát hiện món cận hạn `"Còn 1 ngày"` và nút `"Xử lý"` điền sẵn form hao hụt; đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile không tràn ngang (`#nbM2SmartReorderPanel` mép phải `374.4px ≤ 390px`), **0 lỗi Console**.

---

## Vòng 7 — Bảng Điểm Mật Độ Dinh Dưỡng (`#/compare`) & Xuất Báo Cáo 7 Ngày (`Weekly CSV`)
- **Thời điểm:** `2026-12-06 08:43 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải bản mới `index.html` (`01:27:12Z`), `food-3d-viewer.js` (`01:33:31Z`), `3d_upgrade_log.md`, `DAILY_REPORT.md` (Master Loop #24–#28: Hũ 64 hạnh nhân pha lê, nhãn mặt sau EAN-13 toàn bộ bao bì trụ, Quầng khúc xạ thủy tinh GLSL).
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-search.js`: Nâng cấp trang So sánh `#/compare` (`renderCompare`) với thẻ `#nbM2CompareVerdict` tự động chấm điểm **Mật độ Dinh dưỡng (0–100)** theo mục tiêu BMI/TDEE (`Đạm / 100 kcal`, `Giá / 10g Đạm`, thưởng chất xơ & Hữu cơ), gắn vương miện món thắng cuộc kèm nút `Xem 3D 360°`, `+ Chọn món thắng cuộc` và nút `⚡ So sánh nhanh Top 2 món giàu Đạm` khi danh sách so sánh đang trống (`nb:compare:scored`).
  - `features/nb-food-diary-ai.js`: Bổ sung `exportWeeklyDiaryCsv()` cùng nút `↓ CSV 7 ngày` ngay trong `#nbM2Diary7DayChart`, xuất tổng hợp 7 ngày theo từng ngày (`Kcal`, `P/C/F`, `% TDEE`, chênh lệch) + dòng **Trung bình 7 ngày**, đủ 5 ngôn ngữ, UTF-8 BOM + chống CSV formula injection (`nb:diary:weekly-exported`).
- **Kết quả kiểm thử trình duyệt (Cycle 7):**
  - `index.html#/compare` (`1440×900` & Mobile `390×844`): `#nbM2CompareVerdict` chấm chính xác `🥇 Salad ức gà cải Kale (89/100 · 13g Đạm/100kcal · 21.231đ/10g Đạm)` vượt `#2 Bowl cá hồi gạo lứt (70/100)`, đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile `375.2px ≤ 390px` (0px tràn ngang), `#nbHeroFoodCanvas` & `#nbCombo3dCanvas` nguyên vẹn, **0 lỗi Console**.
  - `m2_sandbox_harness.html` (`#tab_diary`): Nút `↓ CSV 7 ngày` hoạt động mượt với thông báo xác nhận, **0 lỗi Console**.

---

## Vòng 8 — Hiệu Suất Khung Giờ & VietQR/COD (`#nbM2OpsInsights`) + Bộ Lọc Đạm Tối Thiểu (`Protein Floor`)
- **Thời điểm:** `2026-12-06 09:04 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải bản mới `3d-effects.css` (`01:47Z`), `3d_hooks_for_m2.md` (`01:51Z`, Master Loop #30 · `10/10`), `food-3d-viewer.js` (`01:55Z`), `index.html`, `3d_upgrade_log.md` & `DAILY_REPORT.md` (`01:59Z`).
- **Nâng cấp đã thực thi:**
  - `features/nb-admin-tools.js`: Bổ sung khối `#nbM2OpsInsights` trong Quản lý Đơn hàng (`renderSellerOrders`) hiển thị **AOV**, tỉ lệ thanh toán **VietQR vs COD**, bộ lọc nhanh theo **Khung giờ giao hàng** (`Sáng 08–10h`, `Trưa 11–13h`, `Chiều tối 17–19h`) và nút **`↓ CSV Vận hành`** (`exportOpsSummaryCsv()`, UTF-8 BOM, chống formula injection, 5 ngôn ngữ, phát `nb:admin:ops-insights`).
  - `features/nb-smart-search.js`: Bổ sung hàng lọc **Đạm tối thiểu** (`≥ 15g Đạm`, `≥ 25g Đạm`, `≥ 30g Đạm`) và dải chip gỡ lọc nhanh `#nbM2ActiveChips` ngay trong `#nbM2MultiFilterBar`.
- **Kết quả kiểm thử trình duyệt (Cycle 8):**
  - `index.html` (`1440×900`): Toàn bộ bản Master Loop #30 (`10/10`) của Máy 1 + 5 module M2 chạy sạch **0 lỗi Console**; bấm `≥ 25g Đạm` lọc chuẩn từ `12 → 3` món, chip gỡ lọc `≥ 25g P ×` khôi phục đủ `12` món.
  - `m2_sandbox_harness.html` (`#tab_orders`, `1440×900` & Mobile `390×844`): `#nbM2OpsInsights` hiển thị `AOV: 335.000đ · VietQR 50% / COD 50%`, lọc khung giờ `Sáng 08–10h (1)` khớp đúng `NB-101`, xuất `↓ CSV Vận hành` thành công, dịch chuẩn cả 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile không tràn ngang (`#nbM2OpsInsights` mép phải `342.4px ≤ 390px`), **0 lỗi Console**.

---

## Vòng 9 — Thanh Lọc Nhanh 1 Chạm Trên Lưới (`#nbM2QuickBar`) & Lập Thực Đơn AI 3 Bữa (`#nbM2AiQuickPlanner`)
- **Thời điểm:** `2026-12-06 09:23 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải bản mới `food-3d-viewer.js` (`02:19:37Z`), `3d_hooks_for_m2.md` (`02:19:43Z`), `DAILY_REPORT.md` & `3d_upgrade_log.md` (Master Loop #31–#35 · `10/10`: phím tắt Studio 3D `L`, `S`, `←/→`, gân ép nhiệt túi Kraft, đạo cụ nghệ nhân trên thớt Hero).
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-search.js`: Bổ sung dải lọc nhanh 1 chạm `#nbM2QuickBar` luôn hiển thị ngay trên `#nbMenuGridHeading` (`100% Hữu cơ`, `≤ 600 kcal`, `≥ 25g Đạm`, `Giảm cân`, `≤ 60k` + nút `× Xóa lọc`), không cần mở drawer.
  - `features/nb-food-diary-ai.js`: Bổ sung thanh `#nbM2AiQuickPlanner` trong trang Trợ lý Dinh dưỡng AI (`#/advice`) tạo tức thì **Thực đơn 3 bữa Sáng/Trưa/Tối chuẩn TDEE** (`Giảm cân`, `Tăng cơ`, `Cân bằng`) kèm 2 nút 1 chạm `+ Thêm cả 3 bữa vào giỏ` và `+ Ghi cả 3 bữa vào Nhật ký` (`nb:ai:day-plan`).
- **Kết quả kiểm thử trình duyệt (Cycle 9):**
  - `index.html` (`1440×900` & Mobile `390×844`): `#nbM2QuickBar` hiển thị ngay trên lưới, bấm `≥ 25g Đạm` lọc `12 → 3` món và `× Xóa lọc (1)` khôi phục `12` món; đủ 5 ngôn ngữ, Mobile `#nbM2QuickBar` mép phải `359.2px ≤ 390px` (`0px` tràn ngang), `#nbHeroFoodCanvas` & `#nbCombo3dCanvas` nguyên vẹn, **0 lỗi Console**.
  - `m2_sandbox_harness.html` (`#tab_advice`): `#nbM2AiQuickPlanner` sinh thực đơn 3 bữa chuẩn (`840 kcal · 47g P · 85g C · 33g F`), bấm `+ Ghi cả 3 bữa vào Nhật ký` xác nhận thành công, dịch chuẩn đủ 5 ngôn ngữ, **0 lỗi Console**.

---

## Vòng 10 — Chốt Chặn Dị Ứng & Tổng Macro Giỏ Hàng (`#nbM2AllergenAlert`) + Thẻ Mật Độ Dinh Dưỡng Trang Chi Tiết (`#nbM2DetailInsights`)
- **Thời điểm:** `2026-12-06 10:41 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã kiểm tra Drive (`02:20:24Z` là mốc mới nhất từ Máy 1, đã đồng bộ đầy đủ vào `sandbox_preview`).
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-checkout.js`: Bổ sung `#nbM2AllergenAlert` (tự động rà soát `allergens_declared` + từ khóa nguyên liệu so với `State.health.allergens` trên cả Giỏ hàng lẫn Thanh toán, kèm nút 1 chạm `Bỏ chọn món gây dị ứng` `nbM2UncheckAllergens()`, phát `nb:cart:allergen-check`) và dải tổng dinh dưỡng giỏ hàng `#nbM2CartMacroBar` (`kcal`, `% TDEE`, `P/C/F`).
  - `features/nb-smart-search.js`: Bổ sung thẻ `#nbM2DetailInsights` ở cuối trang Chi tiết sản phẩm (`renderDetail`, `#/products/:id`) hiển thị điểm Mật độ Dinh dưỡng (`0–100`), `Đạm / 100 kcal`, `Chi phí / 10g Đạm`, `% TDEE ngày`, tiêu chuẩn Hữu cơ và 2 món ghép cặp thông minh — không can thiệp `#nbDetail3dPanel` / `#nbDetail3dViewport` (phát `nb:detail:insights`).
- **Kết quả kiểm thử trình duyệt (Cycle 10 — PASS):**
  - Kiểm tra tĩnh `node --check` trên toàn bộ 5 module: **PASS (`ALL_5_SYNTAX_OK`)**.
  - `index.html#/products/3` (`1440×900` & Mobile `390×844`): `#nbM2DetailInsights` hiển thị chính xác (`70/100`, `6.1g Đạm/100kcal`, `40.952đ/10g Đạm`, `27% TDEE` + 2 món ghép cặp `Xem` / `+ Kèm`), chuyển tab `Ảnh 2D ↔ Xem 3D 360°` mượt mà không ảnh hưởng, dịch chuẩn đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile mép phải `375.2px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.
  - `m2_sandbox_harness.html` (`#tab_cart` & `#tab_checkout`): `#nbM2CartMacroBar` tính chuẩn `1580 kcal (88% TDEE) · 104g P · 143g C · 61g F`, `#nbM2AllergenAlert` bắt chính xác `Bowl cá hồi gạo lứt hữu cơ (seafood)` ở cả Giỏ hàng & Thanh toán; bấm `Bỏ chọn món gây dị ứng` gỡ sạch cảnh báo và cập nhật lại tổng Macro, dịch chuẩn đủ 5 ngôn ngữ, **0 lỗi Console**.

---

## Vòng 11 — Theo Dõi Nước Uống & Điểm Ăn Lành (`#nbM2HydrationWidget`) + Phiếu Tổng Hợp Bếp (`#nbM2KitchenPrepCard`)
- **Thời điểm:** `2026-12-06 12:56 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải bản mới `3d-effects.css` (`05:33Z`), `index.html` (`05:33Z`), `food-3d-viewer.js` (`05:48Z`), `3d_upgrade_log.md` & `DAILY_REPORT.md` (Master Loop #36–#37 · `10/10`: Popup hỗ trợ Spatial Glass 5 ngôn ngữ, Mè rang/Wasabi cá hồi & Nam việt quất/Mù tạt salad gà).
- **Nâng cấp đã thực thi:**
  - `features/nb-food-diary-ai.js`: Bổ sung `#nbM2HydrationWidget` tự tính mục tiêu nước uống theo cân nặng (`weight × 35 ml`), ghi nhanh `+250ml / −250ml` lưu cục bộ theo ngày (`nb_m2_water_v1`, không đổi schema `nb2_food_log`) và tính **Điểm Ăn Lành hàng ngày (`0–100`)** kết hợp TDEE + Đạm + Nước uống (`nb:diary:hydration-updated`).
  - `features/nb-admin-tools.js`: Bổ sung `#nbM2KitchenPrepCard` (**Phiếu Tổng Hợp Bếp**) tự cộng dồn tổng khẩu phần cần nấu theo từng món từ các đơn `pending`/`confirmed`, hỗ trợ 1 chạm **Chép phiếu bếp** & **In phiếu bếp** (`nb:admin:prep-summary`).
- **Kết quả kiểm thử trình duyệt (Cycle 11 — PASS):**
  - `index.html` (`1440×900`): Toàn bộ Master Loop #37 của Máy 1 + 5 module M2 chạy sạch (`#nbHeroFoodCanvas`, `#nbCombo3dCanvas`, `#nbM2QuickBar` nguyên vẹn), **0 lỗi Console**.
  - `m2_sandbox_harness.html?v=c11` (`1440×900` & Mobile `390×844`):
    - `#nbM2HydrationWidget`: `+250ml 💧` × 2 tăng chuẩn `0 → 500 ml / 2300 ml (22%)`, Điểm Ăn Lành tăng `53 → 57/100`, dịch chuẩn 5/5 ngôn ngữ, Mobile mép phải `342.4px ≤ 390px` (`0px` tràn ngang).
    - `#nbM2KitchenPrepCard`: Tổng hợp chuẩn `2 đơn · 6 phần` (`Granola ×4`, `Bowl cá hồi ×2`), bấm `Chép phiếu bếp` sao chép thành công, dịch chuẩn 5/5 ngôn ngữ, Mobile mép phải `342.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 12 — Phân Tích & Tìm Kiếm Đánh Giá Đa Từ Khóa Không Dấu (`#nbM2ReviewAnalytics`) + ETA Bếp & Chép Nhanh STK VietQR (`#nbM2CheckoutSlotTip`)
- **Thời điểm:** `2026-12-06 13:00 (+07:00)`
- **Lịch chạy định kỳ:** Đã chuyển lịch tự động từ 20 phút sang **mỗi 10 phút (`*/10 * * * *`)** theo yêu cầu.
- **Nâng cấp đã thực thi:**
  - `features/nb-admin-tools.js`: Bổ sung thanh `#nbM2ReviewAnalytics` trong tab Quản lý Đánh giá (`renderSellerReviewsTab`) hiển thị điểm trung bình sao, tỉ lệ đã phản hồi (`%`), số đánh giá chờ trả lời, lọc nhanh theo nhóm sao (`Tất cả`, `Chưa trả lời`, `1–3★ Cần xử lý`, `4–5★ Tích cực`) và tìm kiếm **đa từ khóa tiếng Việt không dấu** (`"giao tre"` khớp `"Giao hơi trễ một chút."`, phát `nb:admin:review-analytics`).
  - `features/nb-smart-checkout.js`: Bổ sung khung `#nbM2CheckoutSlotTip` hiển thị thời gian dự kiến chế biến & giao hàng theo khung giờ (`Sáng / Trưa / Chiều tối`) và nút **`📋 Chép STK`** ngay trên thanh trạng thái `VietQR Ready` (không ảnh hưởng `.nb-vietqr-reveal-3d`).
- **Kết quả kiểm thử trình duyệt (Cycle 12 — PASS):**
  - `m2_sandbox_harness.html?v=c12b` (`1440×900` & Mobile `390×844`):
    - `#tab_reviews`: `#nbM2ReviewAnalytics` hiển thị chuẩn `4★ (2) · Đã phản hồi: 0% · Chờ trả lời: 2`, tìm không dấu `"giao tre"` lọc chính xác đúng 1 đánh giá của Tuấn và xóa để khôi phục 2/2; lọc `1–3★ Cần xử lý` hoạt động chính xác; dịch chuẩn 5/5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`).
    - `#tab_checkout`: `#nbM2CheckoutSlotTip` hiển thị chuẩn 5/5 ngôn ngữ, bấm `📋 Chép STK` sao chép thành công (`Copied digest (12 chars)`).
    - Mobile `390×844`: `#nbM2CheckoutGuard` mép phải `359.2px ≤ 390px`, `#nbM2ReviewTplBar` mép phải `374.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 13 — Phân Hạng Khách Hàng VIP (`#nbM2VipSummary`) & Từ Khóa Xu Hướng 1 Chạm (`#nbM2TrendingBox`)
- **Thời điểm:** `2026-12-06 13:11 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải read-only bản mới **Master Loop #38–#40 (`10/10`)** của Máy 1 (`3d-effects.css`, `3d-engine.js`, `3d_hooks_for_m2.md`, `food-3d-viewer.js`, `3d_upgrade_log.md`, `DAILY_REPORT.md` — quai chảo đinh tán đồng, phô mai Feta/ô liu Kalamata, thanh tiến trình cuộn đồng bộ ánh sáng & fix `2.5px` Mobile). Nâng máy chủ kiểm thử `127.0.0.1:8765` lên chế độ `Cache-Control: no-store`.
- **Nâng cấp đã thực thi:**
  - `features/nb-admin-tools.js`: Bổ sung `#nbM2VipSummary` trong tab Khách quen (`renderSellerCustomersBlock`) tự phân hạng **Kim Cương / Vàng / Thân thiết**, tính tổng doanh thu khách lặp lại, kèm nút 1 chạm **`📋 Chép tin tri ân VIP`** (tự ghép mã giảm giá đang hoạt động) và **`↓ CSV VIP`** (`exportVipCustomersCsv`, UTF-8 BOM, 5 ngôn ngữ, phát `nb:admin:vip-segmented`).
  - `features/nb-smart-search.js`: Bổ sung `#nbM2TrendingBox` tự mở khi bấm vào ô tìm kiếm trống `#headerSearch`, hiển thị cả tìm kiếm gần đây lẫn 5 từ khóa hữu cơ xu hướng 1 chạm (`Cá hồi`, `Ức gà`, `Granola`, `Matcha / Trà xanh`, `Bột đạm`) đủ 5 ngôn ngữ.
- **Kết quả kiểm thử trình duyệt (Cycle 13 — PASS):**
  - `index.html` (`1440×900`): Toàn bộ Master Loop #40 của Máy 1 + 5 module M2 chạy sạch (`#nbHeroFoodCanvas` & `#nbCombo3dCanvas` nguyên vẹn), bấm `#headerSearch` mở đủ 5 từ khóa xu hướng, bấm `Cá hồi` tự điền `"ca hoi"` và lọc chuẩn `Bowl cá hồi gạo lứt`, **0 lỗi Console**.
  - `m2_sandbox_harness.html?v=c13` (`#tab_customers`, `1440×900` & Mobile `390×844`): `#nbM2VipSummary` phân hạng chính xác `Kim Cương (1) · Vàng (1) · Thân thiết (1) · 6.190.000đ`, chép tin tri ân & xuất `↓ CSV VIP` thành công, dịch chuẩn 5/5 ngôn ngữ, Mobile mép phải `374.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 14 — Nhắc Nhở VietQR & Xuất Lịch Sử Đơn Người Mua (`#nbM2BuyerOrderSummary`) + API Tự Chẩn Đoán (`NBM2.diagnostics()`)
- **Thời điểm:** `2026-12-06 13:22 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải read-only bản mới **Master Loop #41–#42 (`10/10`)** của Máy 1 (`index.html`, `3d-effects.css`, `3d_hooks_for_m2.md`, `food-3d-viewer.js`, `DAILY_REPORT.md` — nút kính mờ 1 chạm `.nb-card-3d-pill` mở thẳng 3D trên mọi thẻ sản phẩm + bệ xoay gốm mờ 3D điêu khắc vành đồng champagne).
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-checkout.js`: Bổ sung `#nbM2BuyerOrderSummary` & `#nbM2BuyerQrAlert` trong trang Đơn hàng cá nhân (`renderBuyerOrders`) hiển thị tổng số đơn, tổng chi tiêu, cảnh báo đơn VietQR chưa thanh toán kèm nút 1 chạm **`📋 Chép STK & ND`** (`nbM2CopyBuyerOrderTransfer`) và nút **`↓ Xuất lịch sử CSV`** (`exportBuyerOrdersCsv`, UTF-8 BOM, 5 ngôn ngữ, phát `nb:orders:buyer-summary`).
  - `features/nb-m2-core.js`: Bổ sung API tự chẩn đoán **`window.NBM2.diagnostics()`** kiểm tra tức thì trạng thái 5 module M2, `NB3D`/`NBFood3D`, DOM anchors và guardrail `overflow-x !== "hidden"` cho bước ghép cuối ngày.
- **Kết quả kiểm thử trình duyệt (Cycle 14 — PASS):**
  - `index.html` (`1440×900`): Xác nhận `32` nút 1 chạm `.nb-card-3d-pill` của Máy 1; bấm trực tiếp trên `Quinoa bowl và rau củ` mở thẳng `Xem 3D 360°` (`#nbQv3dViewport` WebGL `280.8×272px`) kèm dải `#nbM2QvCrossSell` của Máy 2 ngay phía dưới, đóng modal sạch, **0 lỗi Console**.
  - `m2_sandbox_harness.html?v=c14` (`#tab_buyer_orders`, `1440×900` & Mobile `390×844`): `#nbM2BuyerOrderSummary` (`2 đơn · 670.000đ`) & `#nbM2BuyerQrAlert` (`NB-101 · 320.000đ`) hiển thị đầy đủ; bấm `📋 Chép STK & ND` và `↓ Xuất lịch sử CSV` xác nhận thành công; dịch chuẩn 5/5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`); Mobile mép phải `374.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 15 — Gợi Ý Thực Đơn Tiết Kiệm AI (`#nbM2BudgetPlanBtn`) & Kiểm Toán Danh Mục (`#nbM2CatalogHealth`)
- **Thời điểm:** `2026-12-06 13:31 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải read-only bản mới **Master Loop #43 (`10/10`)** của Máy 1 (`index.html`, `3d-effects.css`) vào `sandbox_preview`, kiểm chứng tương thích 100% (`#nbHeroFoodCanvas`, `#nbCombo3dCanvas`, `#nbM2QuickBar` nguyên vẹn, **0 lỗi Console**).
- **Nâng cấp đã thực thi:**
  - `features/nb-food-diary-ai.js`: Bổ sung nút `#nbM2BudgetPlanBtn` (`💰 Tiết kiệm ≤250k`, `nbM2GenerateBudgetPlan(250000)`) ngay trong `#nbM2AiQuickPlanner` tự ghép thực đơn còn hàng tránh dị ứng trong ngân sách, tính tổng chi phí, tiền tiết kiệm dư và tổng Kcal/Đạm kèm nút `+ Thêm cả bộ vào giỏ` & `+ Ghi vào Nhật ký` (`nb:ai:budget-plan`).
  - `features/nb-admin-tools.js`: Bổ sung thanh `#nbM2CatalogHealth` trong trang Quản lý sản phẩm (`renderManage`) hiển thị số SKU đang bán, `% Hữu cơ`, số món Hết / Sắp hết hàng, số món thiếu dữ liệu Kcal/Macro và nút **`↓ CSV Danh mục`** (`exportCatalogHealthCsv`, UTF-8 BOM, 5 ngôn ngữ, phát `nb:admin:catalog-health`).
- **Kết quả kiểm thử trình duyệt (Cycle 15 — PASS):**
  - `index.html` (`1440×900`): Toàn bộ Master Loop #43 của Máy 1 + 5 module M2 chạy sạch **0 lỗi Console**.
  - `m2_sandbox_harness.html?v=c15` (`1440×900` & Mobile `390×844`):
    - `#tab_advice`: Bấm `💰 Tiết kiệm ≤250k` sinh thực đơn `125.000đ (dư 125.000đ) · 325 kcal · 13g Đạm` kèm đủ 2 nút thao tác.
    - `#tab_manage`: `#nbM2CatalogHealth` hiển thị chuẩn `Đang kinh doanh: 4 · Hữu cơ: 100% · Hết/Sắp hết: 1/2 · Thiếu Macro: 0`, bấm `↓ CSV Danh mục` xuất thành công.
    - Đủ 5/5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile mép phải `374.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 16 — Nhắc Nhịp Uống Nước & Khung Giờ Ăn (`#nbM2MealTimingCoach`) + Áp Mã Giảm Giá Tức Thì Tại Thanh Toán (`#nbM2CheckoutCouponBar`)
- **Thời điểm:** `2026-12-06 13:40 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải read-only bản mới **Master Loop #44–#46 (`10/10`)** của Máy 1 (`index.html`, `food-3d-viewer.js`, `DAILY_REPORT.md` — Tia nắng nhà kính GLSL, mũi tên định vị `0°` bệ xoay 3D & Trang Chi tiết Spatial Glass toàn diện).
- **Nâng cấp đã thực thi:**
  - `features/nb-food-diary-ai.js`: Bổ sung `#nbM2MealTimingCoach` ngay dưới thanh tiến độ nước uống, tự tính nhịp uống nước kỳ vọng theo giờ Việt Nam (`UTC+7`) và nhắc khung giờ ăn phù hợp (Sáng / Trưa / Chiều / Tối), đủ 5 ngôn ngữ.
  - `features/nb-smart-checkout.js`: Bổ sung `#nbM2CheckoutCouponBar` ngay trong `#nbM2CheckoutGuard` ở trang Thanh toán hiển thị toàn bộ mã hợp lệ kèm số tiền tiết kiệm tính trực tiếp (VND) và nút 1 chạm áp dụng ngay (`nb:checkout:coupon-ready`).
- **Kết quả kiểm thử trình duyệt (Cycle 16 — PASS):**
  - `index.html` & `#/products/3` (`1440×900`): Toàn bộ Master Loop #46 của Máy 1 + 5 module M2 + `#nbM2DetailInsights` chạy sạch **0 lỗi Console**.
  - `m2_sandbox_harness.html?v=c16` (`1440×900` & Mobile `390×844`):
    - `#tab_diary`: `#nbM2MealTimingCoach` hiển thị nhắc nhịp uống nước chuẩn theo giờ (`~1050 ml lúc 13h`).
    - `#tab_checkout`: `#nbM2CheckoutCouponBar` hiển thị `ORGANIC15 -64.800đ` & `FREESHIP200`; bấm `ORGANIC15` cập nhật ngay tổng VietQR từ `432.000đ → 367.200đ` (`-15%`).
    - Đủ 5/5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile mép phải `359.2px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 17 — Ghi Chú Bếp Nhanh 1 Chạm (`#nbM2KitchenNotePresets`) & Tỉ Trọng Danh Mục Bán Chạy (`#nbM2CatMixStrip`)
- **Thời điểm:** `2026-12-06 13:51 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải read-only `index.html` & `3d-engine.js` mốc `06:46Z` từ Máy 1 vào `sandbox_preview`, kiểm chứng tương thích 100% (`#nbHeroFoodCanvas`, `#nbCombo3dCanvas`, `#nbM2QuickBar` nguyên vẹn, **0 lỗi Console**).
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-checkout.js`: Bổ sung `#nbM2KitchenNotePresets` trong `#nbM2SmartCartPanel` cho phép bật/tắt 1 chạm 4 ghi chú bếp phổ biến (`Ít sốt`, `Để riêng sốt`, `Không hành/tỏi`, `Không lấy muỗng nhựa`) ghi thẳng vào `State.cartNotes` + `saveStorage()` để tự đính `[Bếp: ...]` khi chốt đơn (`nb:cart:note-preset`).
  - `features/nb-admin-tools.js`: Bổ sung `#nbM2CatMixStrip` trong `#nbM2OpsInsights` thống kê tức thời tỉ trọng đơn bán theo từng danh mục (`Món chín`, `Ăn vặt`, `Đồ uống`, `Nguyên liệu`) đủ 5 ngôn ngữ.
- **Kết quả kiểm thử trình duyệt (Cycle 17 — PASS):**
  - `index.html` (`1440×900`): `12/12` món, `#nbHeroFoodCanvas` & `#nbCombo3dCanvas` + `#nbM2QuickBar` hiển thị sắc nét, **0 lỗi Console**.
  - `m2_sandbox_harness.html?v=c17` (`1440×900` & Mobile `390×844`):
    - `#tab_cart`: Bấm `+ Để riêng sốt` chuyển trạng thái `✓ Để riêng sốt` và báo cập nhật cho `2` món.
    - `#tab_orders`: `#nbM2CatMixStrip` hiển thị chuẩn `Ăn vặt: 67% (4) · Món chín: 33% (2)`.
    - Đủ 5/5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile `#nbM2KitchenNotePresets` mép phải `342.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 18 — Đồng Bộ 100% Master Loop #47–#49 + Sắp Xếp Nhanh 1 Chạm (`#nbM2QuickSort`) & Lá Chắn Dị Ứng Tài Khoản (`#nbM2AccountHealthCard`)
- **Thời điểm:** `2026-12-06 14:01 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải read-only `food-3d-viewer.js` & `DAILY_REPORT.md` mốc **Master Loop #47–#49 (`10/10`)** của Máy 1 — bảo toàn 100% nút ánh sáng Smart Combos 3D `[data-nb-mood-btn="combo"]` và nút 1 chạm **`3D`** cạnh `+ Giỏ` trong `#nbSearchDropdown`.
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-search.js`: Tích hợp nút ánh sáng `nbRenderMoodToggleBtn("combo")` trên `#nbCombo3dStage`, nút **`3D`** trong `#nbSearchDropdown`, và bổ sung bộ **Sắp xếp nhanh 1 chạm `#nbM2QuickSort`** ngay trong `#nbM2QuickBar` (`Mặc định`, `Ít Calo nhất`, `Giàu Đạm nhất`, `Giá thấp nhất`, `Tối ưu Đạm / Giá`).
  - `features/nb-food-diary-ai.js`: Bổ sung thẻ `#nbM2AccountHealthCard` trong trang Tài khoản (`renderAccount`) hiển thị BMI/TDEE, Điểm Ăn Lành hôm nay và 6 nút bật/tắt dị ứng nhanh (`Hải sản`, `Các loại hạt`, `Sữa`, `Gluten`, `Đậu nành`, `Trứng`) đồng bộ tức thì sang Chốt chặn Dị ứng Giỏ hàng & AI (`nb:health:allergens-updated`).
- **Kết quả kiểm thử trình duyệt (Cycle 18 — PASS):**
  - `index.html` (`1440×900` & Mobile `390×844`): `[data-nb-mood-btn="combo"]` hiển thị cạnh `#nbCombo3dTitle` không đè chữ; tìm `"ca hoi"` hiện nút `3D` cạnh `+ Giỏ`; chọn `Giàu Đạm nhất` sắp đúng `Salad ức gà cải Kale (32.5g P)` lên đầu và `× Xóa lọc (1)` khôi phục mặc định; Mobile `#nbM2QuickBar` mép phải `359.2px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.
  - `m2_sandbox_harness.html?v=c18` (`#tab_account`, `1440×900` & Mobile `390×844`): `#nbM2AccountHealthCard` bấm `+ Các loại hạt` cập nhật chuẩn `Đang tránh: 1 → 2`, dịch chuẩn 5/5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`), Mobile mép phải `374.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi Console**.

---

## Vòng 19 — Chủ Đề Liên Hệ Nhanh 1 Chạm (`#nbM2PolicyQuickTopics`) & Kiểm Tra Chặt SĐT/Email Trang Chính Sách (`#/policy`)
- **Thời điểm:** `2026-12-06 14:10 (+07:00)`
- **Đồng bộ tham khảo Drive:** Đã tải read-only bản mới **Master Loop #50–#52 (`10/10`)** của Máy 1 (`index.html`, `3d-effects.css`, `3d-engine.js`, `3d_hooks_for_m2.md`, `food-3d-viewer.js`, `DAILY_REPORT.md` — vệt hạt sáng `flyToCart3D`, nảy lò xo giỏ hàng, 5 ngôn ngữ `#/policy`, nút `3D` `#compareBar`, táo Honeycrisp & cụm Granola túi Kraft).
- **Nâng cấp đã thực thi:**
  - `features/nb-smart-checkout.js`: Bổ sung `#nbM2PolicyQuickTopics` ngay trên biểu mẫu Liên hệ của `#/policy` (`Tra cứu đơn / VietQR`, `Tư vấn BMI/TDEE`, `Đổi trả / Chất lượng`, `Suất ăn doanh nghiệp / Sỉ`) tự điền chủ đề + nội dung theo 5 ngôn ngữ và tự gắn chỉ số BMI/TDEE hiện tại của khách; bọc `handleContactSubmit()` kiểm tra chặt SĐT Việt Nam (10–11 số) & định dạng Email (`nb:support:topic-selected`).
- **Kết quả kiểm thử trình duyệt (Cycle 19 — PASS):**
  - `index.html` (`1440×900`): Toàn bộ Master Loop #52 của Máy 1 + 5 module M2 chạy sạch (`#nbHeroFoodCanvas` & `#nbCombo3dCanvas` nguyên vẹn, `12/12` món), **0 lỗi Console**.
  - `index.html#/policy` (`1440×900` & Mobile `390×844`): `#nbM2PolicyQuickTopics` hiển thị đủ 4 chủ đề trên form; bấm `🥗 Tư vấn thực đơn BMI/TDEE` tự chọn `nutrition` và điền sẵn tin kèm `(BMI 22.5, 1800 kcal/ngày)`; nhập SĐT sai `"0912"` bị chặn kèm viền đỏ `.nb-m2-field-err`; sửa `"0912345678"` gửi thành công hiện toast xác nhận; dịch chuẩn 5/5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`); Mobile `#nbM2PolicyQuickTopics` mép phải `334.4px ≤ 390px` (`0px` tràn ngang), **0 lỗi JS ứng dụng**.

---

## Vòng 20 — Cột Mốc 20 Vòng: Kiểm Toán Toàn Diện Bàn Giao Ghép 1 Bước (PRODUCTION READY)
- **Thời điểm:** `2026-12-06 17:40 (+07:00)`
- **Kiểm toán tĩnh & bảo mật 6 file trong `./m2_local_features/features/` (`292.8 KB`):**
  - `node --check`: **5/5 PASS** (`nb-m2-core.js`, `nb-smart-search.js`, `nb-food-diary-ai.js`, `nb-smart-checkout.js`, `nb-admin-tools.js`).
  - `WebGLRenderer` tạo mới: **`0`** (tôn trọng 100% ngân sách tối đa 4 contexts của Máy 1).
  - `overflow: hidden` trên `.nb-tilt-card`: **`0`** · Opacity Tailwind không chuẩn: **`0`** · Ghi trực tiếp Supabase ngoài RPC: **`0`** (100% chuẩn RLS `nb2_*`).
  - Lắng nghe **`7`** sự kiện `CustomEvent` từ Máy 1 & phát **`32`** điểm sự kiện chuyên biệt cho Máy 1 bắt hiệu ứng 3D.
- **Kiểm thử hồi quy toàn ứng dụng (4 route công khai trên `index.html` Master Loop #52):**
  1. `#/` Shop (`1440×900`): `12/12` món, `#nbHeroFoodCanvas` (`438.4×270`), `#nbCombo3dCanvas` (`1245.6×218.4`), `[data-nb-mood-btn="combo"]`, `#nbM2QuickBar` & `#nbM2QuickSort` — **PASS · 0 lỗi Console**.
  2. `#/products/3` Detail (`1440×900`): `#nbM2DetailInsights` (`70/100`) ngay dưới khối Spatial Glass — **PASS · 0 lỗi Console**.
  3. `#/compare` Compare (`1440×900`): `#nbM2CompareVerdict` (`🥇 Salad ức gà cải Kale 89/100` vs `Bowl cá hồi 70/100`) song song `.nb-tilt-card` — **PASS · 0 lỗi Console**.
  4. `#/policy` Policy (`1440×900`): `#nbM2PolicyQuickTopics` đủ 4 nút phía trên form — **PASS · 0 lỗi Console**.
  5. Mobile Shop (`390×844`): `html`/`body` rộng `375.2px ≤ 390px`, `#nbM2QuickBar` mép phải `359.2px ≤ 390px`, **`0px` tràn ngang**, **0 lỗi Console**.

---

## Trạng Thái Bàn Giao Cuối Ngày
- **Sẵn sàng ghép 1 bước:** Copy thư mục `./m2_local_features/features/` và dán đúng **6 dòng** theo [MERGE_GUIDE.md](./MERGE_GUIDE.md). Lịch theo dõi Drive `*/10 * * * *` vẫn hoạt động để tự động kiểm tra nếu Máy 1 có thêm bản cập nhật mới.
