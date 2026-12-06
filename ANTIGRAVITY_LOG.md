# ANTIGRAVITY LOG — NourishBitfe Organics Autonomous Improvement Sprints

> **Role:** Senior Full-Stack & UX Engineer (Autonomous Continuous Improvement Loop)  
> **Workspace:** `d:\bitfe` | **Google Drive Sync:** `Project bitfe` (`12X-yiwnoF8RyTxwpFUHorTMxzNoJoxK8`)  
> **Architecture Guardrails:** Plug-and-play modules in `./features/`, 0 modifications to 3D engine (`3d-engine.js`, `food-3d-viewer.js`, `3d-effects.css`), 100% preservation of Supabase (`nb2_*`), Auth/Role, VietQR, `State`, and 5 languages (`vi`, `en`, `zh`, `ko`, `ja`).

---

## Baseline State (2026-12-06 19:15 +07:00)
- **M1 3D Core:** Photorealistic Soft-PBR 3D (`ACESFilmic`, `exposure 1.12`, real photo bowl projection, `ior: 1.45` glass, `.glb` admin input `#ed_model_3d_url`, `WEBGL_RENDERERS=4`, `OVERFLOW_HIDDEN=0`).
- **M2 Feature Suite + AI Vision (`./features/`):** `nb-features.css`, `nb-m2-core.js`, `nb-smart-search.js`, `nb-food-diary-ai.js`, `nb-smart-checkout.js`, `nb-admin-tools.js`, `nb-ai-vision.js`.
- **Static Check Baseline:** `8/8` JS files `EXIT=0`, `0` Console/WebGL errors, `0px` Mobile horizontal overflow.


---

## Sprint 1 (2026-12-06 19:24 +07:00) — Smart Budget & TDEE Meal Planner + Group Meal URL Hash (`#/?nb_plan=...`)
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-meal-planner.js](file:///d:/bitfe/features/nb-meal-planner.js): công cụ **Lập thực đơn thông minh theo Ngân sách & Kcal** (`#nbBudgetPlannerCard`) cho phép chọn ngân sách/ngày (`150k / 200k / 280k` hoặc nhập tay), mục tiêu Kcal (`650 / 900 / 1200`), mục tiêu dinh dưỡng (`Giảm cân / Giữ dáng / Tăng cơ`), tự tối ưu tổ hợp 2–3 món từ `State.products` (lọc còn hàng, còn hạn, loại trừ chất dị ứng `nbUserAllergens()`), có nút `3D`, `↻ Đổi gợi ý khác`, `+ Thêm trọn bộ` (phát `nb:cart:smart-reorder` rung giỏ 3D) và `🔗 Chia sẻ thực đơn nhóm`.
  - Hỗ trợ **Chia sẻ thực đơn / giỏ hàng qua URL hash** (`#/?nb_plan=id:qty,...`) kèm banner `#nbSharedPlanBanner` thêm trọn bộ 1 chạm và nút chia sẻ ngay trên trang `#/cart`.
- **File đã thay đổi**: `features/nb-meal-planner.js` (mới), `index.html` (+1 dòng `<script defer>`).
- **Kết quả kiểm thử**: `JS_PASS=9/9`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, **0 lỗi JS/WebGL Console** trên Desktop `1440×900` & Mobile `390×844`, **0px tràn ngang** (`375.2px ≤ 390px`), đã xác nhận thêm trọn bộ (`6 → 9`), mở URL nhóm (`9 → 12`), đủ 5 ngôn ngữ và đồng bộ lên Google Drive **Project bitfe**.


---

## Sprint 2 (2026-12-06 19:29 +07:00) — Visual 4-Axis SVG Macro Radar (#/compare) & Time-of-Day Smart Meal Strip (`Sáng / Trưa / Chiều / Tối`)
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-visual-compare-time.js](file:///d:/bitfe/features/nb-visual-compare-time.js):
    - **Biểu đồ Radar SVG 4 trục (`#nbMacroRadarCard`)** trên trang `#/compare`: vẽ đa giác chuẩn hóa (`Giàu Đạm / Giàu Xơ / Nhẹ Calo / Ít Đường`) cho 2–3 món kèm thanh ngang so sánh `Đạm / Tinh bột / Chất béo / Chất xơ` và tự động gắn huy hiệu **`🏆 Đáng tiền nhất / 10g Đạm`** (`#nbBestProteinValueBadge`, VD: *Salad ức gà cải Kale — 21.231 ₫/10g Đạm*).
    - **Thanh gợi ý theo khung giờ Việt Nam UTC+7 (`#nbTimeOfDayStrip`)** trên `#/`: tự nhận diện khung giờ hiện tại (`Sáng / Trưa / Chiều / Tối`) kèm 4 tab chuyển khung giờ 1 chạm, nút `3D` & `+ Giỏ`.
- **File đã thay đổi**: `features/nb-visual-compare-time.js` (mới), `features/nb-meal-planner.js` (tối ưu `hashchange` re-render), `index.html` (+1 dòng `<script defer>`).
- **Kết quả kiểm thử**: `JS_PASS=10/10`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, **0 lỗi Console/WebGL** trên Desktop `1440×900` & Mobile `390×844`, **0px tràn ngang** (`375.2px ≤ 390px`), xác nhận bản địa hóa tiếng Hàn (`ko → vi`) và đồng bộ lên Google Drive **Project bitfe**.


---

## Sprint 3 (2026-12-06 19:36 +07:00) — Proactive Allergen Shield on Product Cards & Add-to-Cart Guard + Healthy Streak Gamification
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-allergen-streak.js](file:///d:/bitfe/features/nb-allergen-streak.js):
    - **Lá chắn Dị ứng chủ động (`#nbAllergenShieldBar`)**: 7 chip chọn nhanh chất dị ứng (`Cá / Hải sản / Hạt / Sữa / Trứng / Gluten / Đậu nành`) lưu `localStorage` và tự gộp vào `nbUserAllergens()` (dùng ngay cả khi chưa đăng nhập).
    - **Hộp thoại chặn nhầm `#nbAllergenGuardModal` (Refine Pass)**: Bọc cả `nbAddToCartWithFeedback` lẫn `addToCart` để chặn trước hiệu ứng `+1` / `"✓ Đã thêm"` nếu món chứa chất người dùng tránh, yêu cầu xác nhận rõ ràng (`✕ Không thêm (An toàn)` / `Vẫn thêm vào giỏ`), đồng thời tránh lặp thẻ cảnh báo trên card đã có nhãn đỏ của lõi.
    - **Chuỗi ngày ăn lành Healthy Streak (`nb_healthy_streak_v1`)**: Tự động cộng chuỗi khi gọi `nbAddDiary()` hoặc bấm điểm danh hàng ngày trên `#/diary` và `#/account` kèm 4 cấp huy hiệu 5 ngôn ngữ (`🌱 / 🔥 / 🏆 / 💎`).
- **File đã thay đổi**: `features/nb-allergen-streak.js` (mới), `index.html` (+1 dòng `<script defer>`).
- **Kết quả kiểm thử**: `JS_PASS=11/11`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, **0 lỗi Console/WebGL** trên Desktop `1440×900` & Mobile `390×844`, **0px tràn ngang** (`375.2px ≤ 390px`), xác nhận chặn/tiếp tục giỏ hàng (`12 → 12` khi hủy, `12 → 13` khi xác nhận) và đủ 5 ngôn ngữ (`vi/en/ko/ja`).


---

## Sprint 4 (2026-12-06 19:44 +07:00) — Weekly Meal Subscription Picker at Checkout + Seller Kitchen Display (KDS) & 1-Tap Zalo EOD Report
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-subscription-kds.js](file:///d:/bitfe/features/nb-subscription-kds.js):
    - **Chọn Lịch giao ăn định kỳ theo tuần tại Checkout (`#nbWeeklySubCard`)**: 4 gói nhanh (`Đặt 1 lần / Thứ 2-4-6 / Thứ 2–6 Văn phòng / Cả tuần T2–CN`) + chọn thời hạn (`1 / 2 / 4 tuần`), tự ghép và đồng bộ 2 chiều tag chuẩn `[LỊCH ĐỊNH KỲ: Thứ 2-4-6 · 2 tuần · Ca Trưa]` vào ô `#ck_notes` (bảo toàn ghi chú riêng của khách & không thay đổi schema `nb2_place_order`), tự lưu cục bộ `nb_weekly_sub_v1` và reset về `1 lần` sau khi đặt hàng thành công.
    - **Màn hình Bếp trực tiếp KDS (`#nbKdsModal`)**: Bảng chế biến toàn màn hình chữ lớn tương phản cao trên nền tối dịu (`#0f1f17`) dành cho Seller/Staff trên `#/orders`, lọc theo ca giao hàng (`Tất cả / Sáng / Trưa / Chiều tối`), đồng hồ trực tiếp, tick hoàn thành từng SKU theo ngày (`nb_kds_done_YYYY-MM-DD`), hiển thị phiếu đơn + badge `🔄 Lịch định kỳ` + `[Bếp: ...]`, hỗ trợ nút Toàn màn hình và phím `Esc`.
    - **Xuất báo cáo cuối ngày chuẩn Zalo 1 chạm (`nbCopyZaloEodSummary`)**: Tự động tổng hợp đơn trong ngày (UTC+7) hoặc toàn bộ đơn đang tải (tổng đơn, doanh thu hợp lệ/đã thu, AOV, cơ cấu VietQR/COD, cơ cấu ca giao, đơn định kỳ, Top 5 món bán chạy), copy tức thì vào clipboard kèm modal xem trước `#nbZaloEodModal`.
- **File đã thay đổi**: `features/nb-subscription-kds.js` (mới), `index.html` (+1 dòng `<script defer>`).
- **Kết quả kiểm thử**:
  - Static audit: `JS_PASS=12/12`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, `TW_BAD=0`.
  - Browser live test (Desktop `1440×900` & Mobile `390×844`): **0 lỗi JS/WebGL Console** trên `#/`, `#/health`, `#/policy`; xác nhận hoàn thiện Sprint 3 Refine Pass (nút `+ Thêm` trên **Bowl cá hồi gạo lứt** giữ nguyên `"Thêm"` khi `#nbAllergenGuardModal` mở, **0 false-flash `✓ Đã thêm`**, giỏ hàng giữ nguyên `14` khi hủy); Mobile `390×844` đạt `bodyBox.width = 375.2px ≤ 390px` (**0px tràn ngang**).
  - Đã sao lưu vào `_backup_daily/latest_stable/` và đồng bộ sạch Sprints 1–4 lên Google Drive **Project bitfe**.


---

## Sprint 5 (2026-12-06 19:50 +07:00) — Global Keyboard Shortcuts, Scroll Progress Bar & 5-Language nbT Enhancer
- **Tính năng**: [features/nb-ux-shortcuts.js](file:///d:/bitfe/features/nb-ux-shortcuts.js) — `/` focus tìm kiếm (không lọt ký tự), `?` mở `#nbShortcutsModal`, `Esc` đóng modal, `Alt+1..6` điều hướng (Shop/Compare/Health/Diary/Cart/Policy, tôn trọng auth gate), hint `<kbd>/</kbd>` trên Desktop (ẩn trên Mobile), nút `⌨️ Phím tắt (?)` ở footer, thanh tiến trình cuộn 2.5px, bổ sung zh/ko/ja cho 33 chuỗi `nbT(vi,en)` 2 ngôn ngữ ở Checkout.
- **File**: `features/nb-ux-shortcuts.js` (mới), `index.html` (+1 `<script defer>`).
- **Test**: `JS_PASS=13/13`, 0 lỗi Console, `/` → giá trị rỗng, `Alt+6` → `#/policy`, Mobile `375.2px ≤ 390px`, i18n `vi/en/ja` OK.

---

## Sprint 6 (2026-12-06 19:53 +07:00) — Live Portion & Macro Calculator + Smart Pairing on #/detail
- **Tính năng**: [features/nb-detail-enhancer.js](file:///d:/bitfe/features/nb-detail-enhancer.js) — `#nbPortionCalcCard` (`0.5× / 1× / 1.5× / 2×`, SVG Donut P/C/F, % TDEE, giá/10g đạm, ước tính giá) + `#nbSmartPairCard` (2 món bổ trợ theo danh mục, lọc hết hàng/hết hạn/dị ứng, `+ Thêm đôi` phát `nb:cart:smart-reorder`).
- **Fix**: Tinh bột hiển thị `0g` do dùng sai trường `carbs_g` → sửa thành `carbohydrate_g ?? carbs_g` (1× = `38.5g`, 2× = `77g`).
- **File**: `features/nb-detail-enhancer.js` (mới), `index.html` (+1 `<script defer>`).
- **Test**: `JS_PASS=14/14`, 0 lỗi Console, `1× → 2×` = `515 → 1030 kcal`, `+ Thêm đôi` = `+2` giỏ, 3D Detail vẫn render, Mobile `335.2px` card / `375.2px` body.
- **Git**: Khởi tạo repo `main` + `.gitignore`; commit cục bộ. **Push chờ URL remote GitHub từ người dùng.** Supabase: không có thay đổi backend → bỏ qua deploy.


---

## Sprint 7 (2026-12-06 22:47 +07:00) — Shareable Compare URL (`#/compare/1-3-5`) & Accessibility Pass (Skip Link + ARIA Live Region)
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-share-a11y.js](file:///d:/bitfe/features/nb-share-a11y.js):
    - **URL chia sẻ bảng so sánh (`#/compare/1-3-5`)**: Mở trực tiếp liên kết tự nạp 2–3 món vào `State.compare`, đồng bộ ngược URL hash khi đổi danh sách món so sánh, hỗ trợ đổi hash trực tiếp trên cùng trang (`hashchange`), thêm nút `#nbShareCompareBtn` (`min-h-[44px]`, 5 ngôn ngữ `vi/en/zh/ko/ja`, hỗ trợ Web Share trên cảm ứng & Clipboard trên Desktop).
    - **Nâng chuẩn Accessibility (WCAG)**: Thêm `#nbSkipLink` ("Bỏ qua đến nội dung chính", đồng bộ 5 ngôn ngữ khi đổi `selectLanguage`), `#nbA11yLive` (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) tự đọc thông báo khi thêm giỏ hàng (`nb:cart-added`), và gắn `role="status"` / `aria-live="polite"` cho `#nbToastContainer`.
- **Fix trong vòng**: Mở rộng `t5()` gọi trực tiếp lexical `tr(...)` + fallback 5 nhánh `State.language` để `#nbShareCompareBtn` và `#nbSkipLink` dịch chuẩn đủ 5 ngôn ngữ khi đổi `#langSelector`.
- **File thay đổi**: `features/nb-share-a11y.js` (mới), `index.html` (+1 `<script defer>`).
- **Test & Sync**: `JS_PASS=15/15`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, `TW_BAD=0`; 0 lỗi JS/WebGL trên Desktop `1440×900` & Mobile `390×844` (`bodyWidth = 375.2px ≤ 390px`), nạp đủ 3 món từ `#/compare/1-3-5`, nút chia sẻ `44px` + toast OK. Đã commit & push `origin main` (GitHub) + đồng bộ Google Drive. Supabase: chỉ sửa frontend → bỏ qua deploy.


---

## Sprint 8 (2026-12-06 22:52 +07:00) — Live Shop Cart Nutrition & Freeship Bar + Guest Quick-Bag Drawer + Seller 1-Tap Smart Restock & Expiry Hub
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-cart-macro-restock.js](file:///d:/bitfe/features/nb-cart-macro-restock.js):
    - **Thanh Dinh dưỡng & Tiến độ Freeship trực tiếp trên Cửa hàng (`#nbLiveCartMacroBar`)**: Tự hiện ngay trên lưới sản phẩm khi giỏ `>= 1` món, tóm tắt tổng số món, tổng Kcal, tổng Đạm, tổng tiền và thanh tiến độ Freeship theo `State.settings.free_shipping_min` (`300.000 ₫`).
    - **Ngăn kéo Giỏ dinh dưỡng nhanh (`#nbQuickBagDrawer`)**: Hoạt động mượt cho cả khách vãng lai chưa đăng nhập Google, hiển thị phân bổ Đạm / Tinh bột / Chất béo của cả giỏ, tăng/giảm số lượng trực tiếp (`updateCartQty`) đồng bộ tức thì với Header & thanh Freeship, đóng bằng `Esc` hoặc bấm nền ngoài.
    - **Trung tâm Xử lý Tồn kho thấp (≤5) & Cận Date 1 chạm (`#nbSmartRestockHub`)**: Chèn trong `renderStockTab` cho Seller/Staff — gom sản phẩm Hết hàng (`0`), Sắp hết (`≤5`), Cận date (`near`), Đã hết hạn (`expired`) kèm nút nhập nhanh `+10` / `+20` (`quickRestockProduct`), ẩn món hết hạn (`toggleArchiveProduct`) và nút `📋 Chép phiếu nhập hàng (Zalo)`.
- **File thay đổi**: `features/nb-cart-macro-restock.js` (mới), `index.html` (+1 `<script defer>`).
- **Test & Sync**: `JS_PASS=16/16`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, `TW_BAD=0`; 0 lỗi JS/WebGL trên Desktop `1440×900` & Mobile `390×844` (`bodyWidth = 375.2px`, `#nbLiveCartMacroBar = 343.2px ≤ 390px`); xác nhận tăng số lượng trong drawer (`2 → 3`, `770 → 1025 kcal`, `204k → 279k ₫`) và xác nhận i18n Sprint 7 (`vi ↔ en` trên `#nbShareCompareBtn`). Đã backup `_backup_daily/latest_stable/`, commit & push `origin main` (GitHub) + đồng bộ Google Drive. Supabase: chỉ sửa frontend → bỏ qua deploy.


---

## Sprint 9 (2026-12-06 22:57 +07:00) — Guest 5-Second BMI/TDEE Quick Calculator (Syncs Meal Planner) + Best-Coupon Auto-Apply Engine
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-coupon-quick-tdee.js](file:///d:/bitfe/features/nb-coupon-quick-tdee.js):
    - **Tính nhanh BMI & TDEE 5 giây không cần đăng nhập (`#nbQuickTdeeStrip` + `#nbQuickTdeeModal`)**: Tính trực tiếp theo công thức Mifflin-St Jeor + chuẩn BMI Châu Á WHO (`Thiếu cân / Cân đối / Hơi thừa cân / Cần giảm mỡ`), tự cập nhật tức thì BMI, phân loại, TDEE, Mục tiêu Kcal và Đạm gợi ý (g/ngày), lưu `nb_guest_tdee_v1` và đổ thẳng 1 chạm sang Lập thực đơn (`#nbBudgetPlannerCard`) + `State.profile.target_kcal`.
    - **Động cơ Tự động Áp mã giảm giá tốt nhất (`#nbBestCouponAutoBar`)**: Chèn trên `renderCart` & `renderCheckout`, tự tính mức tiết kiệm thực (`percent / fixed / freeship`) trên `State.coupons` và tự động áp mã giảm cao nhất (có công tắc bật/tắt lưu `nb_auto_coupon_v1`).
- **File thay đổi**: `features/nb-coupon-quick-tdee.js` (mới), `index.html` (+1 `<script defer>`).
- **Test & Sync**: `JS_PASS=17/17`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, `TW_BAD=0`; 0 lỗi JS/WebGL trên Desktop `1440×900` & Mobile `390×844` (`bodyWidth = 375.2px`, `#nbQuickTdeeStrip = 343.2px`, `#nbQuickTdeeModal = 343.2px ≤ 390px`); xác nhận tính toán chính xác (`Nam / 175cm / 72kg / Tăng cơ` → `BMI 23.5`, `TDEE 2322`, `Mục tiêu 2622 kcal`, `Đạm 144g`) và đổ vào Lập thực đơn thành công. Đã backup `_backup_daily/latest_stable/`, commit & push `origin main` (GitHub) + đồng bộ Google Drive. Supabase: chỉ sửa frontend → bỏ qua deploy.


---

## Sprint 10 (2026-12-06 23:02 +07:00) — Nutrition-Value Pro Sorter (`₫/10g P`, `P/100kcal`, Low Kcal, High Fiber) + Memoized Filter Cache + Mobile Compact Rhythm
- **Tính năng đã thêm**:
  - Xây dựng module độc lập [features/nb-value-sorter.js](file:///d:/bitfe/features/nb-value-sorter.js):
    - **Thanh Sắp xếp chuyên sâu theo Hiệu quả Dinh dưỡng (`#nbProSortBar`)**: 5 chế độ 1 chạm (`Mặc định`, `💪 Đạm rẻ nhất (₫/10g P)`, `🎯 Đạm / 100 kcal`, `🔥 Calo thấp nhất`, `🥦 Giàu chất xơ`) hỗ trợ đủ 5 ngôn ngữ (`vi/en/zh/ko/ja`).
    - **Huy hiệu Quán quân tương tác (`#nbProSortLeaderPill`)**: Tự tính và hiển thị món dẫn đầu kèm chỉ số định lượng (VD: *Salad ức gà cải Kale — 21.231 ₫ / 10g Đạm*, *Tôm áp chảo — 17.9g Đạm / 100 kcal*, *Quinoa bowl — 8g chất xơ*), bấm để mở thẳng `#/detail/:id`.
    - **Bộ đệm lọc Memoized (`getFilteredProducts`)**: Giảm tính toán lặp khi bộ lọc không thay đổi và tự làm mới khi danh sách `State.products` hoặc tiêu chí lọc đổi.
  - Bổ sung **Mobile Compact Rhythm** vào [features/nb-features.css](file:///d:/bitfe/features/nb-features.css) cho `@media (max-width: 639px)` (giữ nhịp xếp chồng gọn hơn trên màn hình nhỏ trong khi đảm bảo nút bấm `min-height: 44px`).
- **File thay đổi**: `features/nb-value-sorter.js` (mới), `features/nb-features.css` (cập nhật), `index.html` (+1 `<script defer>`).
- **Test & Sync**: `JS_PASS=18/18`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, `TW_BAD=0`; 0 lỗi JS/WebGL trên Desktop `1440×900` & Mobile `390×844` (`bodyWidth = 375.2px ≤ 390px`), kiểm chứng đủ 5 chế độ sort, click leader pill điều hướng `#/detail/1`, và i18n `en ↔ vi`. Đã backup `_backup_daily/latest_stable/`, commit & push `origin main` (GitHub) + đồng bộ Google Drive. Supabase: chỉ sửa frontend → bỏ qua deploy.


---

## Priority Fix Sprint (2026-12-06 23:12 +07:00) — Unified AI Vision/Diary Fallback (Hướng B), Header Camera UX & UTF-8 Emoji Audit + Supabase Edge Function Diagnosis
- **1. Hợp nhất luồng AI (`nb-food-diary-ai.js` + `nb-ai-vision.js`)**:
  - Expose `buildSmartAiReply(q)`, `generateDayPlan`, `generateBudgetPlan` lên `window.NBM2` trong [features/nb-food-diary-ai.js](file:///d:/bitfe/features/nb-food-diary-ai.js).
  - Nâng cấp `buildLocalFallbackMessage(q, hasImage)` trong [features/nb-ai-vision.js](file:///d:/bitfe/features/nb-ai-vision.js): ưu tiên gọi `window.NBM2.buildSmartAiReply(q)` (có đầy đủ phân tích TDEE/Macro, thẻ sản phẩm `+ Giỏ`, `+ Nhật ký`, `3D`) trước khi mới rơi về `nbAdviceReply()`, kèm badge trạng thái 5 ngôn ngữ gọn đẹp (`.nb-ai-fallback-badge`).
  - Nâng cấp Visual Search fallback (`pickSmartVisualFallback`): tự trích từ khóa tên file ảnh (hỗ trợ song ngữ VN/EN) và ưu tiên nhóm `meals` bán chạy còn hàng (`stock_quantity > 0`, `!is_sample`) thay vì lấy ngẫu nhiên 4 món đầu; gắn badge minh bạch `⚡ Gợi ý nổi bật · AI ảnh tạm gián đoạn` trên `#nbVisualSearchBanner`.
  - Tối ưu bố cục nút Camera `#nbVisualSearchBtn` trong `#headerSearch` (`padding-right: 2.9rem`, `xl: 4.5rem` trong [features/nb-features.css](file:///d:/bitfe/features/nb-features.css) — tuyệt đối không đè chữ hay `<kbd>/</kbd>`) và thêm `min-w-0` + `items-center gap-2 sm:gap-3` cho form chat `#adviceInput` trên Mobile `390px`.
- **2. Kiểm toán & Chuẩn hóa UTF-8 toàn dự án**:
  - Quét nghiêm ngặt (strict `TextDecoder('utf-8', { fatal: true })` + regex C1/mojibake `ðŸ`, `Ã`, `Â`, `â€`, `\uFFFD`, BOM) trên toàn bộ **30/30 file** (`index.html`, `3d-*.js/css`, `features/*.js/css`, `*.md`): **0 file lỗi**, **0 chuỗi mojibake**, tất cả lưu chuẩn **UTF-8 (no BOM)**.
- **3. Kết quả kiểm tra trực tiếp Supabase Edge Function `nb-ai-nutrition`**:
  - Endpoint: `https://ezerqiqwaxmnifvqvlul.supabase.co/functions/v1/nb-ai-nutrition`
  - `OPTIONS` preflight: **HTTP 200 OK**, `Access-Control-Allow-Origin: *` (CORS & Auth key hợp lệ).
  - `POST` thực tế: **HTTP 502 Bad Gateway** với thông báo gốc từ Google Gemini API:
    > `{"error":"This model models/gemini-2.5-flash is no longer available to new users. Please update your code to use models/gemini-3.5-flash-lite for the latest features and improvements. We recommend you to use the Interactions API (https://aistudio.google.com/docs/get-started)."}`
  - **Khuyến nghị phía Supabase Dashboard**: Cập nhật tên model trong mã nguồn Edge Function `nb-ai-nutrition` từ `models/gemini-2.5-flash` sang `models/gemini-3.5-flash-lite` (hoặc model Gemini đang được mở cho project) rồi redeploy Edge Function; frontend đã sẵn sàng nhận phản hồi ngay lập tức mà không cần sửa thêm.
- **4. Kiểm thử, Git & Drive**:
  - Static check: `JS_PASS=18/18`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, `TW_BAD=0`.
  - Browser live test (Desktop `1440×900` & Mobile `390×844`): **0 lỗi JS/pageerror**, **0 chuỗi mojibake hiển thị**, **0px tràn ngang Mobile** (`body.width = 375.2px ≤ 390px`), upload `salmon-salad-test.png` ưu tiên chuẩn **Bowl cá hồi gạo lứt → Salad ức gà cải Kale → Tôm áp chảo bơ tỏi mùi tây → Quinoa bowl và rau củ**.
  - Đã commit & push `origin main` (GitHub) + đồng bộ Google Drive.


---

## Hotfix (2026-12-06 23:24 +07:00) — Fix AI Chat Edge Function Integration & Greeting Fallback
- **1. Kết quả test trực tiếp Endpoint `nb-ai-nutrition` (`POST`)**:
  - URL: `https://ezerqiqwaxmnifvqvlul.supabase.co/functions/v1/nb-ai-nutrition` (`mode: "chat"`, `message: "chào bạn"`)
  - **HTTP Status**: `500 Internal Server Error`
  - **Response Body**: `{"error":"Invalid URL: '[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){model}:generateContent?key=***'"}`
  - **Nguyên nhân phía Supabase Edge Function**: Trong mã nguồn `nb-ai-nutrition` trên Supabase Dashboard, URL gọi Gemini bị dính cú pháp Markdown link (`[https://...](https://...)`) và dùng dấu nháy đơn `'...'` thay vì backtick `` `...` `` nên `${model}` không nội suy thành tên model hợp lệ. Máy chưa cài/link Supabase CLI nên cần sửa trực tiếp chuỗi URL này trong Edge Function trên Supabase Dashboard và bấm **Deploy**.
- **2. Vá Frontend**:
  - [features/nb-ai-vision.js](file:///d:/bitfe/features/nb-ai-vision.js): Bổ sung parse an toàn nếu `functions.invoke` trả về JSON string hoặc plain text string (`parsed.reply || parsed.answer || parsed.message || parsed.text`) cho cả `chat` và `visual_search` để không rơi nhầm về fallback khi Edge Function trả `200 OK`.
  - [features/nb-food-diary-ai.js](file:///d:/bitfe/features/nb-food-diary-ai.js): Thêm nhận diện câu chào xã giao / cảm ơn (`chào bạn`, `hi`, `hello`, `cảm ơn`, `ok`...) trong `buildSmartAiReply()` — trả lời chào hỏi ngắn gọn, thân thiện kèm gợi ý câu hỏi mẫu thay vì in ra bảng thực đơn 3 món cứng.
- **3. Kiểm thử & Git**:
  - `node --check`: `19/19` file JS đạt `0` lỗi cú pháp.
  - Unit check `buildSmartAiReply`: `"chào bạn"` trả lời chào hỏi ngắn gọn (`GREET_HAS_3D_BTN=false`), `"gợi ý món giảm cân"` trả về 3 món giảm cân đầy đủ (`LOSE_HAS_CARDS=true`).
  - Browser preview (`1440×900`): **0 lỗi JS/pageerror**, `#/advice` bảo vệ bởi auth gate chuẩn xác.
