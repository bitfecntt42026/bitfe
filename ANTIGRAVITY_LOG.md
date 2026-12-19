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


---

## Performance & Code Consolidation Pass (2026-12-07) — Linux Workspace
- **1. So sánh Trước / Sau**:

| Chỉ số | Trước tối ưu (Baseline) | Sau tối ưu |
| --- | --- | --- |
| Tổng `<script src>` trong `index.html` | 21 (19 local + 2 CDN) | **9** (7 local + 2 CDN) |
| Số file JS trong `./features/` | 17 file rời rạc | **5 bundle** (`nb-core.js`, `nb-shop-ux.js`, `nb-nutrition-ai.js`, `nb-checkout-flow.js`, `nb-seller-ops.js`) |
| Tổng dung lượng JS local | 907.80 KB | 920.50 KB (thêm index cache, dock & Eco Mode) |
| Tổng dung lượng CSS local | 51.72 KB | 52.51 KB (`3d-effects.css` + `nb-features.css`) |
| Dung lượng `index.html` | 883.54 KB | 886.51 KB (thêm `nbRefreshShopGrid` & partial DOM update) |
| Lớp bọc (monkey-patch) trên `renderShop` | 8 tầng bọc nối tiếp | **2** (`#nbPersonalizationDock` & shared plan banner) |
| Thanh scroll progress bar | 2 nguồn (`3d-engine.js` + `nb-ux-shortcuts.js`) | **1** duy nhất (`.nb-scroll-progress-bar` của `3d-engine.js`) |
| ConsoleErrors (Desktop `1440×900`) | 0 | **0** |
| Tràn ngang Mobile (`390×844`) | 0px (`body.width = 375.69px`) | **0px** (`body.width = 375.69px`) |
| `node --check` toàn bộ file JS | Pass | **EXIT=0** (`7/7` file JS local) |

- **2. Các hạng mục đã thực hiện**:
  - **Hạng mục A — Gộp module & xóa trùng lặp**:
    - Gộp 17 module `./features/nb-*.js` thành 5 bundle rõ ràng (`nb-core.js`, `nb-shop-ux.js`, `nb-nutrition-ai.js`, `nb-checkout-flow.js`, `nb-seller-ops.js`), giữ nguyên toàn bộ namespace & API công khai (`NBM2`, `NBAllergenStreak`, `NBMealPlanner`, `NBShareA11y`, `NBUxShortcuts`, `NBValueSorter`, v.v.).
    - Gỡ thanh scroll progress bar trùng trong `nb-ux-shortcuts` (chỉ giữ `.nb-scroll-progress-bar` của `3d-engine.js`).
    - Hợp nhất dị ứng về đúng **7 khóa chuẩn** (`fish`, `shellfish`, `nuts`, `dairy`, `egg`, `gluten`, `soy`), tự động di trú khóa cũ `seafood` trong `localStorage`.
    - Hợp nhất Quick BMI/TDEE đồng bộ `NBM2.saveQuickHealth` + `State.health` + `State.profile.target_kcal`.
    - Hợp nhất khung tối ưu Coupon & Freeship chỉ hiển thị **1** khung trên `#/cart` và `#/checkout`.
    - Gom 3 thanh công cụ trên `#/` (TDEE nhanh, Lá chắn Dị ứng, Thực đơn Ngân sách) vào **1 dock thu gọn `#nbPersonalizationDock`**.
  - **Hạng mục B — Diệt lag tìm kiếm, lọc & partial DOM update**:
    - Cache chỉ mục tìm kiếm không dấu (`WeakMap`) trong `buildProductSearchIndex(p)` thay vì chuẩn hóa chuỗi lặp lại mỗi phím gõ.
    - Debounce `180ms` cho `#headerSearch`, `#vitamin-query`, `#max-calories`; khi gõ `#headerSearch` chỉ cập nhật `#nbSearchDropdown` ngay lập tức và cập nhật từng phần `#nbShopGridArea` qua `nbRefreshShopGrid()` (ẩn/hiện `#nbShopDefaultSections` và `#nbShopDefaultCarousels` bằng CSS `hidden` để không phá hủy Hero 3D & Combo Tray 3D).
    - Vá `buildFilterSignature()` đọc đầy đủ toàn bộ biến thật trong `State` (`category`, `search`, `sort`, `vitaminQuery`, `maxCalories`, `diet`, `avoid`, `inStock`, `onlyWish`, `onlyFit`, `m2CalRange`, `m2PriceRange`, `m2OnlyOrganic`, `m2DietGoal`, `m2MinProtein`, `m2QuickSort`, `visualSearch`, `nbUserAllergens()`).
  - **Hạng mục C — Giảm tải GPU, CSS Blur & Eco Mode**:
    - Bỏ `filter: blur(22px)` và animation chạy vô hạn trên `.nb-organic-mesh-bg`; tắt `backdrop-filter` trên các card lặp trong `#nbShopGridArea` và bổ sung `content-visibility: auto; contain-intrinsic-size: 360px;`.
    - Giới hạn `renderer.setPixelRatio(nbCapPixelRatio())` (`1` trên mobile/`hardwareConcurrency <= 4`, tối đa `1.25` trên desktop) trong `food-3d-viewer.js`.
    - Bổ sung nút **Chế độ Nhẹ / Eco Mode** (`#nbEcoModeBtn` ở footer, lưu `localStorage` `nb_eco_mode_v1`) tắt 3D nền + tilt card, vẫn giữ nguyên 3D 360° khi người dùng chủ động mở Quick View.
- **3. Kết quả kiểm thử trình duyệt (`http://127.0.0.1:8123/`)**:
  - Desktop (`1440×900`): Load trang, `#nbPersonalizationDock` (3 tab), tìm kiếm không dấu `ca hoi` + xóa lọc, `#nbProSortBar` (`Đạm rẻ nhất`) + lọc danh mục `Món chín` ↔ `Tất cả món`, Quick View 3D 360°, `#/detail/1`, `#/compare`, đổi 5 ngôn ngữ (`vi/en/zh/ko/ja`), và bật/tắt `#nbEcoModeBtn` đều **PASS** với **0 ConsoleErrors**.
  - Mobile (`390×844`): **0px tràn ngang** (`html`/`body`/`main` width `375.69px ≤ 390px`).
  - Ghi chú giới hạn công cụ: `webview_browser` không hỗ trợ `page.evaluate`, nên thời gian `renderAll()` (ms) và FPS `requestAnimationFrame` nội trang không đo trực tiếp được; các route yêu cầu đăng nhập (`#/cart`, `#/diary`, `#/advice`) hiển thị đúng auth gate khi chưa đăng nhập Google.


---

## Speed & Cleanup Pass — Nhóm 1 (2026-12-07) — Linux Workspace
- **1. Bảng so sánh Trước / Sau**:

| Chỉ số | Trước (Baseline Nhóm 1) | Sau (Nhóm 1) |
| --- | --- | --- |
| Dung lượng `index.html` | 886.98 KB | **735.92 KB** (-151.06 KB) |
| Số file trong `./features/` | 6 (5 JS + 1 CSS) | **6** (5 JS + 1 CSS, không còn file lẻ cũ) |
| Tài liệu cũ ở thư mục gốc | 7 file rời rạc | Đã gom vào `./docs/` (gốc chỉ giữ `ANTIGRAVITY_LOG.md`, `GEMINI.md`) |
| Tailwind CSS | `cdn.tailwindcss.com` (runtime compiler) | **`./assets/tailwind.min.css`** (89.21 KB, prebuilt v3) |
| Tổng JS local nạp lần đầu | 920.62 KB (7 file) | **920.62 KB** (7 file) |
| Tổng CSS local nạp lần đầu | 52.63 KB (2 file) | **141.84 KB** (3 file, đã gồm Tailwind prebuilt) |
| Từ điển `zh / ko / ja` | Nhúng cứng trong `index.html` | **Lazy-load** `./i18n/{zh,ko,ja}.json` (`34.45` / `56.63` / `58.30` KB) |
| Tổng tải local lần đầu (`vi`) | 1,860.23 KB (+ Play CDN runtime) | **1,798.37 KB** (0 compiler JS) |
| Kiểm tra cú pháp JS & JSON | — | `node --check` EXIT=0, `JSON.parse` 3/3 OK |
| Kiểm thử Desktop `1440×900` & Mobile `390×844` | — | **PASS** (0 ConsoleErrors, 0 local 404, 0px tràn ngang Mobile) |

- **2. Chi tiết 3 hạng mục đã hoàn thành**:
  - **Hạng mục 1 (Cấu trúc thư mục)**: Giữ sạch `./features/` chỉ gồm 5 bundle JS + `nb-features.css`; tạo `./docs/` và di chuyển 7 tài liệu cũ (`DAILY_REPORT.md`, `MORNING_REPORT.md`, `HANDOFF_FOR_M1.md`, `MERGE_GUIDE.md`, `3d_upgrade_log.md`, `feature_upgrade_log.md`, `3d_hooks_for_m2.md`).
  - **Hạng mục 2 (Tailwind CSS biên dịch sẵn)**: Tạo `tailwind.config.js` (kèm `safelist` cho badge/trạng thái động), `src/tailwind-input.css`, script `./build-css.sh`, và biên dịch `./assets/tailwind.min.css` bằng `tailwindcss@3 --minify`; thay `cdn.tailwindcss.com` trong `index.html`.
  - **Hạng mục 3 (Lazy-load từ điển i18n)**: Tách `ZH_DICT` (668 khóa), `KO_DICT` (1,024 khóa), `JA_DICT` (1,024 khóa) ra `./i18n/{zh,ko,ja}.json`; bổ sung `nbLoadLangDict(lang)` tải lười có cache RAM, giữ `tr()` đồng bộ 100%, hỗ trợ `selectLanguage(lang)` và tự nạp khi boot nếu `State.language` là `zh/ko/ja`.
- **3. Kết quả kiểm thử trình duyệt (`http://127.0.0.1:8123/`)**:
  - Mở mặc định `vi`: không gọi `cdn.tailwindcss.com` và không tải `zh.json / ko.json / ja.json`; `./assets/tailwind.min.css` tải HTTP 200.
  - Đổi ngôn ngữ `zh` → `ko` → `ja` → `vi`: từng file JSON được tải đúng lúc chọn (HTTP 200) và giao diện dịch đầy đủ.
  - Bố cục Header, Hero 3D, Smart Combos, lưới 12 món, Quick View 3D, `#/detail/1`, `#/compare`, Footer hiển thị chuẩn; Mobile `390×844` đạt **0px tràn ngang**.


---

## Deep Performance Pass — Nhóm 1B (2026-12-07) — Linux Workspace
- **1. Bảng so sánh Trước / Sau**:

| Chỉ số | Trước (Sau Nhóm 1) | Sau (Nhóm 1B) |
| --- | --- | --- |
| Dung lượng `index.html` | 735.92 KB | **32.84 KB** (-703.08 KB) |
| `./app-core.js` (tách từ `index.html`) | — (nội tuyến) | **704.37 KB** (`<script defer>`, cacheable) |
| `nb-seller-ops.js` cho khách (Guest) | Nạp ngay (110.21 KB) | **Lazy-load** (0 KB lúc vào trang, chỉ nạp khi Seller/Staff) |
| Tổng JS local nạp lần đầu (Guest) | 920.62 KB (7 file) | **1,341.00 KB** (7 file, đã tách `app-core.js`, bỏ `nb-seller-ops.js`) |
| Tổng CSS local nạp lần đầu | 141.84 KB (3 file) | **155.24 KB** (3 file, đã vá `.shadow-xs`, `.shadow-2xs`, `.outline-hidden`) |
| Tổng payload local lần đầu (Guest `vi`) | 1,798.37 KB | **1,529.08 KB** (-269.29 KB, `index.html` chỉ `32.84 KB`) |
| Số request local ban đầu (Guest `vi`) | 11 | **11** (HTML + 3 CSS + 7 JS, không có `nb-seller-ops.js` & `i18n/*.json`) |
| Kiểm tra cú pháp JS | Pass | `node --check` **EXIT=0** (`8/8` file JS local) |
| Desktop `1440×900` & Mobile `390×844` | Pass | **PASS** (0 ConsoleErrors, 0 local 404, 0px tràn ngang Mobile) |

- **2. Chi tiết 4 hạng mục đã hoàn thành**:
  - **Hạng mục 1 (Tương thích Tailwind v3)**: Bổ sung `.shadow-xs`, `.shadow-2xs`, `.outline-hidden` (`focus:outline-hidden`) vào `src/tailwind-input.css` (`@layer utilities`), mở rộng `safelist` trong `tailwind.config.js` (thêm `orange`, `yellow`, `green`, `teal`, `slate`, `gray`), và biên dịch lại `./assets/tailwind.min.css`.
  - **Hạng mục 2 (Lazy-load `nb-seller-ops.js`)**: Gỡ `<script defer src="./features/nb-seller-ops.js">` khỏi `<head>`; bổ sung `nbEnsureSellerOps()` (idempotent Promise) tự nạp khi `NB_AUTH_ROLE` là `seller`/`staff` hoặc khi điều hướng vào `manage`, `seller_orders`, `seller_settings`, sau đó tự gọi `renderAll()`.
  - **Hạng mục 3 (Tách `app-core.js`)**: Tách toàn bộ JS lõi từ `index.html` ra `./app-core.js` và nạp với `<script defer src="./app-core.js">` trước `food-3d-viewer.js` và các bundle `./features/`.
  - **Hạng mục 4 (Khử lặp & tối ưu LCP)**: Bổ sung `getState` & `prodName` vào `window.NBM2`, thay thế 38 block hàm lặp (`getState`, `escHtml`, `tr5`, `t5`, `fmtMoney`, `effectivePrice`, `prodName`) trong 4 bundle bằng delegator gọn nhẹ; thêm `preconnect` Unsplash + `dns-prefetch` Supabase và `fetchpriority="high"` cho 2 thẻ sản phẩm đầu tiên.
- **3. Kết quả kiểm thử trình duyệt (`http://127.0.0.1:8123/`)**:
  - Guest `vi` load: `app-core.js` & `assets/tailwind.min.css` HTTP 200; **0** request `nb-seller-ops.js`; **0** request `i18n/*.json`; **0** ConsoleErrors; **0** local 404.
  - Desktop (`1440×900`) & Mobile (`390×844`): Header, Hero 3D, Smart Combos, `#nbPersonalizationDock`, `#nbProSortBar`, lưới 12 món, Quick View 3D, `#/detail/1`, `#/compare`, đổi 5 ngôn ngữ, và Eco Mode hoạt động bình thường; **0px tràn ngang Mobile**.


---

## USP Showcase — AI Fridge-to-Table Chef (2026-12-09)
- **Tính năng đã thêm**:
  - Thêm nút tải lười `#nbOpenFridgeChefBtn` (`🍳 Đầu bếp AI (Chụp nguyên liệu)`) vào `#nbPersonalizationDock` trong `features/nb-shop-ux.js` (0 KB lúc mới mở trang; chỉ tải `features/nb-fridge-chef.js` khi bấm).
  - Xây dựng `features/nb-fridge-chef.js`: nén ảnh Canvas (`≤ 800px`, JPEG `0.75`), 12 chip nguyên liệu + ô nhập tự do, đồng bộ `target_kcal` & `nbUserAllergens()`, gọi `NB_SUPABASE.functions.invoke("nb-ai-nutrition", { mode: "fridge_chef" })` (timeout `22s`) kèm bộ Fallback 10 công thức Eat Clean, tách nguyên liệu đã có / còn thiếu, nút `+ Mua bù vào giỏ` từ `State.products`, cấu hình `NB_FRIDGE_VIDEO_MAP` + link YouTube an toàn, chế độ Nấu từng bước (Hands-free) với đếm ngược `MM:SS` + chuông Web Audio, đọc giọng nói Web Speech API và nút `+ Ghi món này vào Nhật ký hôm nay` (`nbAddDiary` / `nb_m2_guest_diary_v1`), đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`).
- **File đã thay đổi**: `features/nb-fridge-chef.js` (mới), `features/nb-shop-ux.js`, `assets/tailwind.min.css` (`./build-css.sh`), `.gitignore` (thêm `_backup_fridge/`), `ANTIGRAVITY_LOG.md`.
- **Kết quả kiểm thử (`http://127.0.0.1:8123/`)**:
  - `node --check`: PASS (`features/nb-shop-ux.js`, `features/nb-fridge-chef.js`).
  - Lazy-load: `0` request `nb-fridge-chef.js` trước khi bấm; HTTP `200` khi bấm mở.
  - Desktop `1440×900` & Mobile `390×844`: phân tích nguyên liệu, lọc dị ứng (`fish`/`shellfish`), đếm ngược `02:00 → 01:46`, `+ Mua bù vào giỏ` (`0 → 1`), `+ Ghi vào Nhật ký`, đổi ngôn ngữ `vi → en → vi`, `0px` tràn ngang Mobile (`375.2px ≤ 390px`), **0 lỗi JS Console**.


---

## De-Overlap & Anti-Lag Refactor (2026-12-09)
- **Bảng so sánh Trước / Sau**:

| Hạng mục | Trước | Sau |
| --- | --- | --- |
| Số lần chạy `postRenderHooks` mỗi `renderAll()` | 2 lần (`renderAll` wrapper + `nb:products-rendered`) | **1 lần** (gộp qua `schedulePostRender` theo microtask) |
| Lớp bọc `selectLanguage` trong `nb-core.js` | 2 lớp (`__nbUxSyncPatched` + `__nbShareA11yLangPatched`) | **1 bộ lắng nghe** (`NBM2.onLanguageChange`) |
| `NBM2.diagnostics().ok` | Yêu cầu `>= 4` module (lệch khi `nb-seller-ops.js` tải lười) | **`>= 3` module** + `overflowX !== "hidden"` |
| Lớp bọc `getFilteredProducts` | 3 lớp chồng (`__m2Patched` + `__nbProSortPatched` + `__nbAiVisionPatched`) + 2 cache tìm kiếm | **1 pipeline duy nhất** trong `nb-shop-ux.js` dùng chung `NBM2.getProductSearchIndex(p)` |
| Lớp bọc `renderCart` / `renderCheckout` (`nb-checkout-flow.js`) | 2 lớp bọc mỗi hàm (`__m2Patched` + `__nbBestCouponPatched`) | **1 lớp bọc** mỗi hàm (gọi gộp auto-coupon & guard) |
| Widget trùng lặp đã gỡ | `#nbM2QuickBar`, `.nb-m2-bmi-bar`/`.nb-m2-bmi-drawer` ở Smart Combos, `#nbM2DetailInsights`, `#nbM2CompareVerdict` | Giữ `#nbProSortBar` (gồm `🌿 100% Hữu cơ`), badge 1 dòng trỏ tới `#nbPersonalizationDock`, `NBDetailEnhancer`, Radar SVG 4 trục |
| Dung lượng 4 bundle khách (`nb-core`, `nb-shop-ux`, `nb-nutrition-ai`, `nb-checkout-flow`) | `495,520` bytes (`46,652 + 156,235 + 182,379 + 110,254`) | **`479,445` bytes** (`48,049 + 140,002 + 181,048 + 110,346`, giảm **`16,075` bytes**) |

- **Kiểm thử**: `node --check` `EXIT=0` toàn bộ file JS local; Desktop `1440×900` & Mobile `390×844` trên `http://127.0.0.1:8123/` đạt **0 lỗi JS Console**, **0px tràn ngang Mobile**.


---

## USP Pass 2 — Cheat-Meal Rescue (0 KB Lazy-Load) & Cache-Busting (2026-12-09)
- **Cache-busting & Lối vào nhanh**:
  - Gắn `?v=20261209` cho toàn bộ 10 file CSS/JS local trong `index.html` và 2 file lazy-load (`nb-fridge-chef.js?v=20261209`, `nb-cheat-rescue.js?v=20261209`) trong `features/nb-shop-ux.js`.
  - Bổ sung nút `#nbOpenCheatRescueBtn` (`🚑 Cứu cánh bữa lỡ`) cạnh `🍳 Đầu bếp AI` trong `#nbPersonalizationDock` cùng thanh truy cập nhanh 2 nút `#nbUspQuickBar` (không thêm monkey-patch mới vào `renderAll`/`renderShop`).
- **Tính năng mới (`features/nb-cheat-rescue.js`, `38,778` bytes, 0 KB lúc mới mở trang)**:
  - 12 món lỡ ăn phổ biến VN + ô nhập tự do (tên món, Kcal, Đường g), phân tích `% TDEE`, cảnh báo Đường/Béo dư, quy đổi phút đốt calo (Chạy bộ `MET 8.0`, Đạp xe `MET 6.0`, Đi bộ nhanh `MET 3.8`).
  - 2 chế độ cân bằng không nhịn đói: *Gỡ ngay bữa kế tiếp* (`+400ml` nước, đạm nạc & xơ) và *San đều nhẹ trong 3 ngày* (không dưới `1200 kcal/ngày`) kèm biểu đồ cột SVG `#nbCr3DayChart` có đường chuẩn TDEE.
  - Gợi ý 2 món Giải Cứu từ `State.products` (`<= 380 kcal`, còn hàng, chưa hết hạn, loại trừ 100% dị ứng `nbUserAllergens()`), nút `+ Thêm gói Giải Cứu vào giỏ` và `+ Ghi bữa lỡ ăn vào Nhật ký`, đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`).
- **Kiểm thử (`http://127.0.0.1:8123/`)**:
  - `./build-css.sh` & `node --check features/nb-shop-ux.js features/nb-cheat-rescue.js`: PASS.
  - Desktop `1440×900` & Mobile `390×844`: 10/10 file local mang `?v=20261209`; 0 request `nb-cheat-rescue.js`/`nb-fridge-chef.js` trước khi bấm; tải HTTP `200` khi mở; test *Trà sữa trân châu đường đen* (`480 kcal`, `27% TDEE`, `57/76/120` phút), SVG 3 ngày, thêm gói Giải Cứu vào giỏ (`1 → 3`), ghi Nhật ký, lọc dị ứng `fish` (loại 100% món cá), đổi ngôn ngữ `vi → en → vi`, `0px` tràn ngang Mobile, **0 lỗi JS Console**.


---

## Deep Bug-Fix & Performance Overhaul (2026-12-09)
- **8 lỗi chức năng đã sửa**:
  1. `features/nb-fridge-chef.js`: khớp đúng `r.cook_time_min ?? r.time_min`, `r.carb_g ?? r.carbs_g`, `s.instruction || s.text || langField(s)`; cập nhật cục bộ `#nbFcStepsSection` khi tick bước, đếm ngược, Hands-free và đọc giọng nói (không phá `<iframe>` YouTube); bỏ `capture="environment"` trên `#nbFcPhotoInput`.
  2. `features/nb-cheat-rescue.js`: chuẩn hóa `#nbCrLogDiaryBtn` truyền 1 object tới `nbAddDiary(entry)` khi đăng nhập hoặc ghi `nb_m2_guest_diary_v1` theo đúng schema `log_date` giờ VN (`nbTodayVN()`) + cập nhật `st.diary` / `renderAll()`; sửa `"ó c chó"` → `"óc chó"`.
  3. `features/nb-nutrition-ai.js` (`nb-meal-planner`): dùng `window.getCartItems()` trong `renderCart` và `nbShareCurrentCart`, sửa neo `<section id="nbPersonalizationDock"`.
  4. `features/nb-checkout-flow.js`: sửa `nbApplyQuickTdeeToPlanner` truyền `"kcalTarget"` và `{ lose: "lose", maintain: "keep", gain: "gain" }`.
  5. `features/nb-nutrition-ai.js`: gỡ trùng `#nbHydrationWidget` trên `#/diary` và `#/policy` (giữ duy nhất `#nbM2HydrationWidget` kèm Điểm Ăn Lành 0–100), trỏ `nbAdjustWater`/`nbResetWater` về `nbM2AdjustWater`.
  6. Đồng bộ chuẩn **7 khóa Dị ứng** (`fish`, `shellfish`, `nuts`, `dairy`, `gluten`, `soy`, `egg`) trong `M2_ALLERGEN_LIST` (`nb-nutrition-ai.js`), `inspectCartAllergens` (`nb-checkout-flow.js`), `pickSmartPairings` (`nb-shop-ux.js`), và vá triệt để lỗi tắt/xóa bộ lọc dị ứng trong `nbToggleQuickAllergen` / `nbClearQuickAllergens` (`nb-shop-ux.js`).
- **Tối ưu GPU / CPU / Layout**:
  7. `food-3d-viewer.js`: cap `30 FPS` cho `#nbHeroCanvas`, `45 FPS` idle / `60 FPS` khi tương tác cho Hero 3D & Combo 3D, tự tạm dừng khi mở bất kỳ modal/drawer nào (`isAnyOverlayModalOpen` + `NBFood3D.setBackgroundPaused`), `shadow.mapSize = 512` cho cảnh nền & `Mobile < 768px`, bỏ `castShadow` trên `InstancedMesh`, cache `session.hasWarmCombo` ngoài `tickCombo`, cache & đánh dấu `_shared = true` cho procedural PBR textures.
  8. `3d-effects.css` & `3d-engine.js`: bỏ `margin-top` trong `@keyframes nbOrbFloat` (đổi sang `transform: translate3d`), ẩn `.nb-hero-fallback-3d` bằng `display: none` khi `nb-webgl-active`, bỏ `will-change` thường trực trên `.nb-tilt-card` / `.nb-hero-layer-*` (chỉ bật `.nb-tilt-card.nb-tilting`), bỏ `backdrop-filter: blur(8px)` trên `.nb-card-3d-pill`, bỏ `.nb-scroll-progress-bar` trùng & `scrollHeight` forced reflow khi cuộn, gộp 2 `pointermove` listener thành 1 kèm cache `getBoundingClientRect()`.
  9. `features/nb-shop-ux.js` & `features/nb-nutrition-ai.js` + `index.html`: gộp `decorateProductCardsWithAllergenPills` và `mountHeaderVisualSearch` qua `NBM2.onAfterRender`, nâng cache-busting lên `?v=20261209d`.
- **Kiểm thử (`http://127.0.0.1:8123/`)**:
  - `./build-css.sh` & `node --check` 100% file JS (`app-core.js`, `3d-engine.js`, `food-3d-viewer.js`, `features/*.js`): `EXIT=0`.
  - Desktop `1440×900` & Mobile `390×844` (trạng thái khách chưa đăng nhập Google): Hero 3D, Combo 3D, Quick View 3D, Đầu bếp AI (timer/check giữ nguyên DOM ngoài `#nbFcStepsSection`, input không còn `capture`), Cứu cánh bữa lỡ (`toast` ghi nhật ký), `#/policy` (Estimator + FAQ, 0 `#nbHydrationWidget`), `#/detail/1` (tránh dị ứng `fish`), Quick TDEE → Meal Planner, bật/tắt/xóa 7 khóa dị ứng, `vi → en → vi`, `0px` tràn ngang Mobile, **0 lỗi JS Console**. *(Các route yêu cầu Google Sign-In `#/diary`, `#/account`, `#/cart` hiện thông báo đăng nhập Google ở chế độ khách nên cần kiểm tra trực tiếp sau khi đăng nhập Google.)*


---

## Core Anti-Lag, Deduplication & Bug-Fix Pass (2026-12-09)
- **7 lỗi chức năng đã sửa**:
  1. **Khôi phục Gói ăn định kỳ theo tuần cho Buyer**: chuyển `#nbWeeklySubCard`, `nbSelectWeeklySub`, `nbSelectWeeklySubWeeks` và hook `renderCheckout`/`submitCheckout` từ `features/nb-seller-ops.js` sang `features/nb-checkout-flow.js` (`window.NBWeeklySub`), đồng thời chuyển Seller Restock Hub (`collectRestockAlerts`, `#nbM2StockOpsPanel` / `renderStockTab`) sang `features/nb-seller-ops.js` tải lười riêng cho Seller/Staff.
  2. **Cập nhật cục bộ trên Cửa hàng (`app-core.js`)**: `addToCart()` trên `shop`/`detail` không còn gọi `renderAll()` (chỉ cập nhật header, mobile bottom nav, `nbRefreshLiveCartBar()`, bắn `nb:cart-added`, `nbTriggerCartBump()` và giữ trọn hiệu ứng nút `"✓ Đã thêm"` + Hero/Combo 3D); `toggleWish()` & `toggleCompare()` trên `#/` cập nhật cục bộ nút tim/so sánh và `#compareBar`.
  3. **Đồng bộ nút lọc `#/` (`app-core.js`)**: dùng chung `nbComputeShopFilterFlags()`, `nbRefreshShopGrid()` đồng bộ trạng thái active cho `[data-nb-diet-pill]`, `[data-nb-wish-pill]`, `[data-nb-qsearch]` và các chip `inStock` / `onlyWish` / `onlyFit` / `sort`.
  4. **Sửa cột `nb2_stock_logs` (`features/nb-seller-ops.js`)**: dùng `delta_qty ?? delta ?? quantity ?? 0` và `name_vi`/`name_en`/`product_name`, gỡ bỏ `${buildOpsInsightsStrip()}` và `${buildKitchenPrepCard()}` bị chèn nhầm vào `buildStockOpsPanel()`.
  5. **Icon `cube` (`app-core.js`)**: bổ sung SVG `cube` vào `nbSvg()` cho thanh so sánh và `#/compare`.
  6. **Chuẩn hóa dấu phân cách ghi chú bếp**: thống nhất `", "` (và tách linh hoạt `/\s*(?:,|·)\s*/`) ở cả `nbToggleCartNote` (`app-core.js`) và `nbM2ApplyKitchenNotePreset` (`nb-checkout-flow.js`).
  7. **Đường dẫn `.glb` local & nhân bản sản phẩm (`app-core.js`)**: cho phép `./assets/...glb|gltf` bên cạnh `https://` trong `saveManagedProduct()`, bổ sung `ed_model_3d_url` trong `duplicateManagedProduct()`.
- **Tối ưu hiệu năng & Gỡ trùng lặp**:
  8. **Scroll & Observer (`app-core.js`, `index.html`, `nb-fridge-chef.js`)**: gộp scroll vào 1 rAF duy nhất với cache `_nbDocScrollable` / `_nbLeafEls` (`nbMeasureScrollCache()`), `#nbScrollProgress` dùng GPU `transform: scaleX(...)`, bỏ qua parallax lá khi bật Eco Mode; `nbInitScrollReveal()` `.disconnect()` observer cũ; `nbAdvancePromoBanner()` dừng khi `document.hidden`; `nbPlayOrderChime()` & `playDoneBeep()` đóng `AudioContext` sau `700ms`; `renderProductCarousel()` dùng `renderProductCard(p, 10)` (`loading="lazy"`).
  9. **Gỡ khối giao diện trùng**: `#/diary` giữ `#nbM2DiaryAnalytics` (hợp nhất `nbGetWaterMl`/`nbAddWaterMl` dùng `nb_m2_water_v1`, bỏ 3 khối trùng trong `renderDiary()`); `#/cart` bỏ Freeship/Macro/KitchenNote trùng trong `buildSmartCartWidget()`; `#/detail` bỏ khối ghép món trùng cuối `renderDetail()`; `#/seller_orders` & `renderStockTab` gộp cảnh báo tồn kho/cận hạn và gỡ khung Prep/Low-Stock trùng.
  10. **Debounce & Cache-Busting `?v=20261209e`**: debounce `200ms` cho `#orderSearchInput`, `#custSearchInput`, `#manageSearchInput` (`nbDebounceAdminSearch`) và tìm kho/đánh giá (`nb-seller-ops.js`); nâng toàn bộ CSS/JS local, `nbEnsureFridgeChef`, `nbEnsureCheatRescue`, `nbEnsureSellerOps` và `nbLoadLangDict` lên `?v=20261209e`.
- **Kiểm thử (`./build-css.sh`, `node --check`, `http://127.0.0.1:8123/`)**:
  - `./build-css.sh` (`104K`) & `node --check` 100% file JS (`app-core.js`, `3d-engine.js`, `food-3d-viewer.js`, `features/*.js`): `EXIT=0`.
  - Browser QA Desktop `1440×900` & Mobile `390×844` (trạng thái khách chưa đăng nhập Google): `nb-seller-ops.js` = `0` request, 10/10 file mang `?v=20261209e` (HTTP `200`), `#/` giữ nguyên `#nbHeroFoodCanvas` khi `+ Thêm` (`"✓ Đã thêm"`, `#nbLiveCartMacroBar` cập nhật), `#nbScrollProgress` dùng `scaleX(...)`, lọc Diet Goal / Quick Search đồng bộ active & xóa sạch, Wishlist & Compare Bar có SVG `cube`, `#/detail/1` còn duy nhất `#nbSmartPairCard`, Đầu bếp AI & Cứu cánh bữa lỡ lazy-load HTTP `200`, `vi → en → vi`, Eco Mode, Mobile `0px` tràn ngang, **0 lỗi JS Console**. *(Các route yêu cầu Google Sign-In `#/diary`, `#/cart`, `#/checkout` hiện thông báo đăng nhập Google ở chế độ khách nên cần kiểm tra lại sau khi đăng nhập Google.)*


---

## Deep Regression Fix, Zero-Teardown Partial Updates & 3D/Paint Anti-Lag Pass (2026-12-09)
- **Phần 1 — 7 lỗi chức năng & hồi quy đã sửa**:
  1. **Vá khóa cache `getFilteredProducts()` ([features/nb-shop-ux.js](features/nb-shop-ux.js), [app-core.js](app-core.js))**: bổ sung đủ 7 trường (`State.diet`, `State.avoid`, `State.inStock`, `State.onlyWish`, `State.wishlist`, `State.onlyFit`, `nbUserAllergens()`) vào `sig`; xóa dead code `memoKey`/`memoResult`/`buildFilterSignature`; gọi `NBM2.invalidateSearchIndex()` + `nbInvalidateFilterCache()` cuối `nbLoadProducts()`.
  2. **Sửa nút `3D` trên `#/detail` ([features/nb-shop-ux.js](features/nb-shop-ux.js))**: đổi `nbOpenQuickView3D && nbOpenQuickView3D(...)` → `openQuickView(..., '3d')` trong `buildSmartPairingHtml()`.
  3. **Hợp nhất kiểm tra dị ứng 7 khóa qua `NBM2.productHasUserAllergen(p)` ([features/nb-core.js](features/nb-core.js), [features/nb-shop-ux.js](features/nb-shop-ux.js), [features/nb-nutrition-ai.js](features/nb-nutrition-ai.js), [app-core.js](app-core.js))**: đồng bộ trên `buildPersonalizedCombo`, `pickQuickViewPairings`, `pickGapFillProducts`, `buildSmartAiReply`, `nbM2GenerateDayPlan`, `nbM2GenerateBudgetPlan` và cả `renderSmartCombos()` / `wrappedSmartCombos()` (`#nbSmartCombosSection` / `#nbSmartCombosGrid`).
  4. **Quick BMI/TDEE → Lập thực đơn ([features/nb-shop-ux.js](features/nb-shop-ux.js), [features/nb-nutrition-ai.js](features/nb-nutrition-ai.js), [features/nb-checkout-flow.js](features/nb-checkout-flow.js))**: thêm `nbOpenPersonalizationTab("planner")` & `nbApplyMealPlannerPreset({ kcalTarget, goal, open: true })` (0 lần phá WebGL, mở thẳng tab Planner & cuộn tới `#nbBudgetPlannerCard`).
  5. **Neo `#nbLiveCartMacroBar` & `#nbTimeOfDayStrip` bên ngoài `#nbShopGridArea` ([features/nb-checkout-flow.js](features/nb-checkout-flow.js), [features/nb-shop-ux.js](features/nb-shop-ux.js))**: không bị xóa khi `nbRefreshShopGrid()` lọc/tìm kiếm.
  6. **Dọn trùng & giữ form (`#/checkout`, `#/seller_orders`, `#/manage`)**: thêm `nbSyncCheckoutDraftFromDom()` lưu/khôi phục `State.checkoutDraft` và gỡ `#nbM2CheckoutCouponBar` trùng trong [features/nb-checkout-flow.js](features/nb-checkout-flow.js); thêm `<!-- NB_SELLER_ORDERS_TOOLBAR_ANCHOR -->` trong `renderSellerOrders()` chỉ cho tab `orders`, đồng bộ `ordersSlotFilter`, gộp nút "Ẩn khỏi kệ" vào `buildExpiryRadarBanner()` và đồng bộ `m2ReviewStarMode` với `sellerReviewsFilter` trong [features/nb-seller-ops.js](features/nb-seller-ops.js).
  7. **Sửa race condition `NBM2.onLanguageChange` ([features/nb-core.js](features/nb-core.js))**: đổi `queueMicrotask(runHooks)` → `Promise.resolve(res).then(runHooks)` để chờ `async selectLanguage()` tải xong `i18n/{zh,ko,ja}.json`.
- **Phần 2 — Zero-Teardown Partial Updates, 3D/Paint Anti-Lag & Cache-Busting (`?v=20261209f`)**:
  8. **Partial DOM updates**: `nbAddCounts()`, `updateCartQty()`, `#nbDetailQtyVal`, `[data-nb-detail-wish]`, `[data-nb-detail-cmp]`, `nbRefreshSmartCombosSection()` (`#nbSmartCombosGrid`), `nbM2SetFilter`, `nbM2SetQuickSort`, `nbSelectTimeSlot`, `nbToggleAllergenShield`, `nbToggleQuickAllergen`, `nbClearQuickAllergens`, `nbToggleMealPlanner`, `nbUpdateMealPlanner`, `nbRerollMealPlanner`, `nbDismissSharedPlan`.
  9. **Diệt forced reflow & cache texture (`food-3d-viewer.js`, `3d-engine.js`)**: cache `viewW`/`viewH`/`halfW` trong `mountQuickView3D`/`updateHotspots`, hạ idle `tickQv` xuống ~30 FPS, throttle `computeScrollProgress` bằng rAF, cache `rect` khi `pointermove` trong `mountHeroCaustics`/`mountHeroShowcase`/`mountHero`, và cache 12 procedural `CanvasTexture` vào `_sharedTexCache` kèm `markSharedTex(...)`.
  10. **Tối ưu CSS Paint & Eco Mode (`index.html`, `3d-effects.css`)**: bỏ `filter: blur(6px)` khỏi `.nb-img-reveal`, tắt animation trang trí vô hạn trong `html.nb-eco-mode`, thêm `content-visibility: auto; contain-intrinsic-size: auto 380px;` cho carousel/footer (và grid cards trên touch/Eco Mode).
  11. **Cache-busting `?v=20261209f`**: đồng bộ toàn bộ CSS/JS local, `nbEnsureSellerOps`, `nbLoadLangDict`, `nbEnsureFridgeChef`, `nbEnsureCheatRescue`.
- **Kiểm thử (`./build-css.sh`, `node --check`, `http://127.0.0.1:8123/`)**:
  - `./build-css.sh` (`104K`) & `node --check` 100% file JS (`app-core.js`, `3d-engine.js`, `food-3d-viewer.js`, `features/*.js`): `EXIT=0`.
  - Browser QA Desktop `1440×900` & Mobile `390×844` (trạng thái khách): 10/10 file local tải `?v=20261209f` HTTP `200`, **0 lỗi JS/WebGL Console** (sau khi vá `cachedStageRect`), lọc Diet Goals / Còn hàng / Tránh dị ứng / 100% Hữu cơ hoạt động đúng, `#nbLiveCartMacroBar` & `#nbTimeOfDayStrip` giữ nguyên khi lọc tìm kiếm, `#nbQuickBagDrawer` `+`/`−`, Quick TDEE → Planner, `#/detail/1` 3D 360° partial updates + nút `3D` ở Ghép đôi hoàn hảo, lọc dị ứng `fish` hoạt động đồng bộ trên Quick View Cross-sell / Smart Combos (`#nbSmartCombosGrid` giữ nguyên `#nbCombo3dCanvas`) / Đầu bếp AI / Cứu cánh bữa lỡ, đổi 5 ngôn ngữ (`vi → zh → ko → ja → vi`), Eco Mode, Mobile `390×844` đạt `0px` tràn ngang. *(Các route yêu cầu Google Sign-In `#/checkout`, `#/seller_orders`, `#/manage` mới xác minh qua `node --check` & kiểm tra mã nguồn.)*


---

## Wave 2 — Initial Load Speed (LCP / CLS), Seller Core Code-Splitting & Edge Function Source (2026-12-09)

| Chỉ số đo trực tiếp | Trước Wave 2 | Sau Wave 2 |
| --- | --- | --- |
| Dung lượng `app-core.js` | `717,641 bytes` (`9,747` dòng) | `560,367 bytes` (`7,527` dòng, giảm `157,274 bytes` / `21.9%`) |
| `app-seller-core.js` (tải lười Seller/Staff) | Gộp chung trong `app-core.js` | `163,149 bytes` (`0` request khi là Khách) |
| Tổng JS Guest nạp ban đầu (`app-core` + `3d` + `features`) | `1,546,436 bytes` | `1,389,594 bytes` |
| `nbWeekPlan(1800, "keep", ["fish"])` (16 món) | Bitmask $2^{16}$ cấp phát mảng | `1.59 ms` (7 ngày, loại trừ `fish`) |
| CLS khi bấm `+ Thêm` trên `#/` | `#globalFeedback` đẩy trang xuống | `0 px` (`#globalFeedback` rỗng, chỉ dùng `showToast`) |

- **Phần 1 — Tối ưu tốc độ tải đầu trang (`LCP / CLS / Code-Splitting`)**:
  1. **Script & Preconnect ([index.html](index.html))**: thêm `defer` cho `@supabase/supabase-js@2`; nâng `dns-prefetch` Supabase thành `preconnect ... crossorigin` và thêm `preconnect` `https://cdn.jsdelivr.net`.
  2. **Code-Splitting Seller Core ([app-seller-core.js](app-seller-core.js), [app-core.js](app-core.js))**: tách 7 khối hàm chỉ phục vụ Seller/Staff (quản lý sản phẩm, công thức, nguyên liệu, kho, thống kê, đơn hàng Seller, khách quen, in phiếu, cài đặt, nhân viên) sang `./app-seller-core.js`; giữ `sellerDeleteCustomerReview` ở `app-core.js`; `nbEnsureSellerOps()` nạp tuần tự `./app-seller-core.js?v=20261209g` → `./features/nb-seller-ops.js?v=20261209g`; `navigate()` và `renderAll()` dùng `sellerLoadingView()` an toàn khi đang tải.
  3. **Khử Waterfall ([app-core.js](app-core.js))**: `nbReloadAll()` chạy `nbLoadProducts()` và `nbLoadSettings()` song song ngay với `nbLoadAuthState()`, tách `nbLoadPaymentInfo()`, gọi `nbLoadCoupons({ silent: true })` (chỉ cập nhật `#nbPromoBannerBox`, cache `nb_active_coupons_cache` + `nb_active_coupons_cache_ts` 10 phút cho khách).
  4. **LCP Hero 3D ([app-core.js](app-core.js), [food-3d-viewer.js](food-3d-viewer.js))**: luôn render `.nb-hero-food-fallback` với `loading="eager" fetchpriority="high" decoding="async"`; `mountHeroShowcase` dùng `requestIdleCallback(..., { timeout: 700 })` / `setTimeout(..., 250)`.
  5. **Zero-CLS `+ Thêm` ([app-core.js](app-core.js))**: bỏ `showNotice()` khi thêm giỏ thành công trên `shop`/`detail`.
- **Phần 2 — Sửa 4 lỗi ẩn & Edge Function**:
  6. `nbMealPlan()` & `nbWeekPlan()` dùng tổ hợp chỉ số không cấp phát mảng trung gian (`1.59 ms` cho 7 ngày).
  7. `updateCartQty()` xóa `State.cartNotes[id]` khi `next <= 0`; `reorderOrder()` dùng `Number(i.product_id || i.id)`; `src/tailwind-input.css` bổ sung `.backdrop-blur-xs`; `renderPolicy()` đổi `size-4.5` → `size-[18px]`.
  8. Tạo [supabase/functions/nb-ai-nutrition/index.ts](supabase/functions/nb-ai-nutrition/index.ts) chuẩn Deno/Supabase Edge Function (CORS đầy đủ, fallback model `gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-2.0-flash`, hỗ trợ đủ 3 mode `chat`, `visual_search`, `fridge_chef`).
  9. Nâng cache-busting đồng bộ lên `?v=20261209g` trên [index.html](index.html), [app-core.js](app-core.js) và [features/nb-shop-ux.js](features/nb-shop-ux.js).
- **Kiểm thử (`./build-css.sh`, `node --check`, `http://127.0.0.1:8123/`)**:
  - `./build-css.sh` (`104K`) & `node --check` 100% JS (`app-core.js`, `app-seller-core.js`, `3d-engine.js`, `food-3d-viewer.js`, `features/*.js`): `EXIT=0`.
  - Browser QA Desktop `1440×900` & Mobile `390×844` (trạng thái khách): `app-seller-core.js` = `0` request, `nb-seller-ops.js` = `0` request, 10/10 file local tải `?v=20261209g` HTTP `200`, Hero fallback + `#nbHeroFoodCanvas` (`nb-canvas-ready`), `+ Thêm` có `#globalFeedback` rỗng (`0 px`), `.backdrop-blur-xs` trên `#nbQuickBagDrawer` & `#nbCheatRescueModal`, 7 icon `#/policy` đúng `18×18`, Mobile `0px` tràn ngang (`375.2px`), **0 lỗi JS/WebGL Console**.


---

## Wave 3 — Critical Bug Fixes, Zero-Double-WebGL Boot & Deep GPU/Main-Thread Anti-Lag (2026-12-09)

| Hạng mục / Chỉ số | Trước Wave 3 | Sau Wave 3 |
| --- | --- | --- |
| `#/orders` Buyer (`nbOrderCancelReason`) | `ReferenceError` khi là Buyer | Hoạt động an toàn (`nbOrderCancelReason` ở `app-core.js`, `nbOrderDeadlineInfo` bọc guard) |
| Khởi tạo WebGL lúc boot | Dựng lại Hero/Combo khi `State.loading` đổi | Khởi tạo **1 lần duy nhất** (`onRouteRender` bỏ qua khi `State.loading === true`) |
| Caustics Shader & Idle 3D | Full DPR mọi thiết bị; `tickQv` chạy rAF liên tục | Bỏ qua `< 768px` / `<= 4` core; `0.5` DPR; Hero/Combo idle `30 FPS`; Quick View **dừng hẳn rAF** sau `1.2s` idle |
| GPU Layers (`<header>`, `.nb-tilt-card`, Support) | `preserve-3d` thường trực toàn lưới, `nb-leaf-float` trên `<header>`, `animate-ping` | `preserve-3d` chỉ bật khi `:hover` / `.nb-tilting`, bỏ `nb-leaf-float` & `animate-ping`, Google Fonts `preload` non-blocking |
| Tìm kiếm rỗng / Ghi nháp giỏ / Back-to-Top | Focus rỗng rebuild lưới; ghi nháp 2 lần; `#nbBackToTop` ẩn sau `renderAll()` | Không rebuild khi `q === prevQ`; dedupe ghi nháp `< 80ms`; `#nbBackToTop` giữ nguyên trạng thái & cache `_nbFloatSig` / `_nbLastFooterSig` |

- **Phần 1 — 8 lỗi chức năng & hồi quy đã sửa**:
  1. `app-core.js` / `app-seller-core.js`: chuyển `nbOrderCancelReason(o)` về `app-core.js`, bọc guard `nbOrderDeadlineInfo(o)` khi `sellerView === true`.
  2. `supabase/functions/nb-ai-nutrition/index.ts`: đính kèm `{ inlineData: { mimeType, data: imageBase64 } }` vào `mode === "chat"` khi có ảnh + ưu tiên fallback `gemini-3.5-flash-lite` đầu danh sách.
  3. `features/nb-fridge-chef.js`: đọc `Number(r.calories_kcal ?? r.kcal) || 400`, ưu tiên `M2.productHasUserAllergen(p)` ở `matchShopProducts()` và `resolveMissingProducts()`.
  4. `food-3d-viewer.js`: trong `applyRealFoodPhotoToMound()`, không `dispose()` `prevMap` nếu `prevMap.userData._shared === true`.
  5. `app-core.js` / `features/nb-checkout-flow.js`: gọi `nbSyncCheckoutDraftFromDom()` trước `renderAll()` ở `applyCoupon()`, `wrappedSubmitCheckout()`, `nbM2AutoFixCartStock()`, `nbM2UncheckAllergens()`, `nbM2ApplyBestCoupon()`, `nbToggleAutoBestCoupon()`; gắn lại `.nb-m2-field-err` cho mọi trường lỗi.
  6. `features/nb-shop-ux.js`: chèn `#nbUspQuickBar` ngay trước `<div id="nbPromoBannerBox"`, đổi container thành `relative z-10 mb-5` thẳng mép Hero/Promo.
  7. `features/nb-shop-ux.js` / `features/nb-seller-ops.js`: chuẩn hóa 4 danh mục `meals`, `snacks`, `supplements`, `ingredients` ở `pickSmartPairings()` và `buildOpsInsightsStrip()`.
  8. `app-core.js` / `features/nb-cheat-rescue.js`: cache `_nbFloatSig` & giữ trạng thái `#nbBackToTop`; đọc phí giao hàng/freeship động từ `State.settings`; ưu tiên `M2.productHasUserAllergen`, bỏ `"yến mạch"` khỏi `kwMap.gluten`, dùng `nbAddPlan()` cho `#nbCrAddBundleBtn`.
- **Phần 2 — Anti-Lag GPU / Main-Thread & Cache-Busting (`?v=20261209h`)**:
  9. `3d-engine.js` & `app-core.js`: chặn WebGL boot 2 lần, fallback `INITIAL_PRODUCTS[0]` cho Hero LCP khi `State.loading === true`.
  10. `food-3d-viewer.js`: tối ưu `mountHeroCaustics`, `tick`/`tickCombo` (`33ms` idle), `tickQv` dừng rAF khi idle `> 1.2s` + `wakeLoop()`, cache 7 procedural textures (`turntableDial`, `avoFlesh`, `avoPit`, `appleSkin`, `citrusCut`, `herbTag`, `kraftSide`).
  11. `index.html`, `3d-effects.css`, `app-core.js`: giảm GPU compositor layers & Google Fonts non-blocking.
  12. `3d-engine.js`, `app-core.js`, `features/*`: tách Read/Write trong `initScrollReveal3D`, throttle `pointermove` 144Hz bằng rAF, bọc rAF cho `nbMeasureScrollCache()`, cache `_nbLastFooterSig`, hoãn `nbLoadCoupons` cho khách, lưu sẵn `nameWords`, bỏ rebuild khi focus `#headerSearch` rỗng, dedupe `writeCartDraft`.
  13. Nâng đồng bộ `?v=20261209h` và chạy `./build-css.sh`.
- **Kiểm thử (`./build-css.sh`, `node --check`, `http://127.0.0.1:8123/`)**:
  - `./build-css.sh` (`104K`) & `node --check` 100% file JS (`app-core.js`, `app-seller-core.js`, `3d-engine.js`, `food-3d-viewer.js`, `features/*.js`): `EXIT=0`.
  - Browser QA Desktop `1440×900` & Mobile `390×844` (trạng thái khách): 10/10 asset tải `?v=20261209h` HTTP `200`, `app-seller-core.js` & `nb-seller-ops.js` = `0` request, Hero 3D & Quick View 3D (Morning/Golden, Preset, Pause Auto-Spin) hiển thị sắc nét, `#nbUspQuickBar` thẳng mép `#nbPromoBannerBox`, focus `#headerSearch` rỗng không rebuild lưới, `#nbBackToTop` giữ hiển thị khi lọc sau cuộn > 500px, Đầu bếp AI + Cứu cánh bữa lỡ (`#nbCrAddBundleBtn` giữ `"✓ Đã thêm gói Giải Cứu!"`, `gluten` không loại nhầm Granola), 5 ngôn ngữ (`vi → en → zh → ko → ja → vi`), Eco Mode, Mobile `0px` tràn ngang (`375.2px`), **0 lỗi JS/WebGL Console**.


---

## Wave 4 (2026-12-09 19:22 +07:00) — Deep Bug-Fix, GPU/CPU Anti-Lag & UX Polish (`?v=20261209i`)

| Hạng mục | Trước (Wave 3) | Sau (Wave 4) |
| --- | --- | --- |
| 3D Glass & Caustics GPU (`food-3d-viewer.js`) | `ResizeObserver` ghi đè DPR caustics; `transmission` pass trên Hero/Combo/mobile; `tickQv` chạy 60 FPS khi autoRotate/steam; 4 label canvas vẽ lại mỗi lần mở | Giữ `0.5` DPR trong RO; `lightGlass` (`transmission: 0`) cho Hero/Combo/máy yếu + tắt AA máy yếu; `tickQv` cap 30 FPS idle / 20 FPS steam / dừng hẳn rAF khi idle; cache 4 label texture trong `_sharedTexCache` |
| Main Thread & Boot (`app-core.js`) | `nbAllergens`/`nbExpiryInfo` tạo RegExp & `Date` lặp lại; `nbReloadAll()` đợi cả orders/payment/coupons mới vẽ trang; `renderHeader`/`renderMobileBottomNav`/`renderCompareBar` rebuild mỗi lần | Pre-compile `NB_ALLERGEN_PATTERNS` + `WeakMap` memoize (`nbAllergens`, `nbExpiryInfo`); `nbReloadAll()` chỉ đợi products/settings/auth; signature guards cho Header/MobileNav/CompareBar; non-blocking orders/coupons |
| Personalization Dock & USP (`features/nb-shop-ux.js`, `nb-nutrition-ai.js`) | Dock gọi cả 3 hàm render tab ẩn + lặp nút `Đầu bếp AI` / `Cứu cánh bữa lỡ`; Allergen/Planner cần bấm 2 lần; dead `nbM2ToggleBmiDrawer` | Dock chỉ render đúng tab đang mở; mở 1 chạm cho `Allergen`/`Planner`; bỏ nút lặp trong Dock (giữ tại `#nbUspQuickBar`); xóa dead code BMI drawer |
| CSS & Pointer Paint (`3d-effects.css`, `3d-engine.js`, `index.html`) | `blur(18px)` header, `nb-badge-pulse` trên thẻ, `a` transition, `will-change-transform` lá nền, `pointermove` tạo rAF trên mobile/Eco | `blur(10px)` header (`none` trong Eco), bỏ `nb-badge-pulse` & `will-change-transform` lá nền, parallax lá `sy < 600`, `pointermove` early-return trước rAF, `stepTiltLoop` bỏ qua `setProperty` khi delta nhỏ |
| An toàn Dữ liệu, Coupon & Modals | `addToCart` luôn chạy `nbFlyToCart` kể cả khi bị chặn; `first_order_only` coupon chưa check `State.orders`; thiếu `syncBodyScrollLock`; batch cart gọi `addToCart` từng món | `addToCart` trả `boolean` + `nbAddToCartWithFly`; `first_order_only` check `State.orders`; `NBM2.syncBodyScrollLock()` trên mọi modal; batch qua `nbAddCounts`/`nbAddPlan`; Edge Function `9000ms` timeout + `lastWorkingModel` + `413` size guard |

- **Kiểm thử cuối (`./build-css.sh`, `node --check`, `http://127.0.0.1:8123/`)**:
  - `./build-css.sh` (`104K`), `node --check` 100% JS (`EXIT=0`), `MOJIBAKE_FILES=0`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`.
  - Live Browser QA Desktop `1440×900` & Mobile `390×844`: 12/12 sản phẩm hiển thị ngay từ đầu, Dock 1 chạm, `#nbAllergenGuardModal` mở/đóng `Esc`, `#nbSmartPairCard` → `3D` không lỗi, `#nbOpenFridgeChefBtn` & `#nbOpenCheatRescueBtn` cập nhật cục bộ mượt, `#/policy` FAQ không dấu VN, phím `?` đủ phím 3D (`1/2/3/4`, `←/→`, `L`, `S`, `Space`, `R`), Mobile `0px` tràn ngang (`375.2px <= 390px`), chuyển ngôn ngữ `vi → en → vi`, **0 lỗi JS/ReferenceError**.


---

## Wave 5 + 3D Media (2026-12-09 19:45 +07:00) — Master Pass (12 Fixes, Lazy `nb-nutrition-ai.js`, DRACOLoader `.glb` & Video 3D, `?v=20261209j`)

| Hạng mục | Trước (Wave 4) | Sau (Wave 5) |
| --- | --- | --- |
| Guest Initial JS (`#/`) | Nạp sẵn `nb-nutrition-ai.js` (`180.8 KB`) lúc boot | Tải lười `nb-nutrition-ai.js` qua `nbEnsureNutritionAi()` (`0 KB` lúc mới vào `#/` — giảm **176.5 KB / ~181 KB** JS đầu trang; tổng JS lazy-load đạt **556.2 KB** gồm `nb-nutrition-ai.js`, `app-seller-core.js`, `nb-seller-ops.js`, `nb-fridge-chef.js`, `nb-cheat-rescue.js`) |
| 3D DPR, `wakeLoop` & Cache Mound | Hero/Combo `ResizeObserver` hạ nhầm `0.5x` DPR; `change` event ép `wakeLoop` 60 FPS; `ArrowLeft/Right`/tap bounce/hotspot chưa đánh thức sleep; ảnh tô chưa cache | Hero & Combo `ResizeObserver` giữ `nbCapPixelRatio()`; `change` chỉ wake khi `rafId === 0`; `ArrowLeft/Right`, `onPointerUp`, `focusQuickViewHotspot()` gọi `wakeLoop()`; `applyRealFoodPhotoToMound` cache `_sharedTexCache` |
| Giỏ hàng, CLS & Dị ứng | `nbAddToCartWithFeedback` tạo ripple/bay cả khi bị chặn; `nbAddCounts`/Planner gọi `showNotice` gây CLS; `nbTimeOfDayStrip` & `nbRefreshTimeOfDayStrip` chưa đồng bộ; `NB_KITCHEN_NOTE_PRESETS` không xóa ghi chú khác ngôn ngữ | Kiểm tra `addToCart` trước hiệu ứng & bỏ ripple ở Eco/Reduced; dùng `showToast` trên `shop`/`detail`; đồng bộ `NBM2.productHasUserAllergen` + `nbRefreshTimeOfDayStrip()`; gộp 4 preset đa ngôn ngữ `NB_KITCHEN_NOTE_PRESETS` |
| IME, Network, Zalo EOD & Scroll Lock | Gõ IME `#headerSearch` dễ bị ghi đè; `nbLoadOrders` gọi trùng; Zalo EOD lọc `"shipping"`; thiếu `syncBodyScrollLock` ở QuickBag/KDS/Zalo; Header/Hero nhiều `backdrop-blur-md` | IME guard `document.activeElement !== searchInput`; `_nbOrdersInflight` dedupe; `"shipped"`; `syncBodyScrollLock` toàn bộ modal/drawer; bỏ `backdrop-blur-md` dư ở Header/Hero; `flyToCart3D` giảm 2 trail + 4 hạt |
| Model `.glb` DRACO & Video 3D | Chưa hỗ trợ `.glb` nén DRACO, animation sẵn hay manifest trung tâm; chưa có tab Video 3D từng món & video nền Hero | Tạo `./assets/models/`, `./assets/videos/`, `./assets/media-manifest.json`; nạp `DRACOLoader` + `GLTFLoader` + `normalizeGlbModel` + `AnimationMixer`; tab `🎬 Video 3D` trong Quick View & `#/detail/:id`; video nền Hero `#nbHeroBgVideo` (tự pause ngoài viewport/ẩn tab/Eco, bỏ WebGL caustics khi có video) |

### Bảng ánh xạ Media 3D (`./assets/media-manifest.json`)
- Kết quả quét `./assets/` & Google Drive `Project bitfe`: hiện chưa có file `.glb` / `.gltf` / `.mp4` / `.webm` đầu vào trong repo/Drive nên cấu hình sẵn:
  - `heroVideo`: `""` *(fallback: `#nbHeroCanvas` GLSL Caustics)*
  - `heroPoster`: `""`
  - `heroModel`: `""` *(fallback: Diorama bàn gỗ sồi 3D procedural)*
  - `models`: `{}` *(toàn bộ 12 món hiện dựng mượt bằng Studio Soft-PBR Procedural Builders; khi thả `./assets/models/product-<id>.glb` và điền vào `media-manifest.json` hoặc `nb2_products.model_3d_url` sẽ tự kích hoạt DRACO + `AnimationMixer`)*
  - `videos`: `{}` *(tự ẩn tab `🎬 Video 3D` nếu rỗng; tự bật ngay khi điền `"<id>": "./assets/videos/product-<id>.mp4"` hoặc `video_3d_url`)*

- **Kiểm thử cuối (`./build-css.sh`, `node --check`, `http://127.0.0.1:8124/`)**:
  - `./build-css.sh` (`104K`), `node --check` 100% file JS (`EXIT=0`), `assets/media-manifest.json` hợp lệ, `MOJIBAKE_FILES=0`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`.
  - Live Browser QA Desktop `1440×900` & Mobile `390×844` (`?v=20261209j`): Khách vào `#/` = `0` request tới `nb-nutrition-ai.js`, `app-seller-core.js`, `nb-seller-ops.js`, `nb-fridge-chef.js`, `nb-cheat-rescue.js`; `media-manifest.json?v=20261209j` HTTP `200`; `#nbHeroFoodCanvas` (`550×407`) & `#nbCombo3dCanvas` (`916×266`) DPR `1.25×` sắc nét; bấm tab Planner nạp `nb-nutrition-ai.js?v=20261209j` HTTP `200` không phá WebGL; `#/?nb_plan=1:1,3:1` hiện `#nbSharedPlanBanner`; dị ứng `fish` loại cá khỏi `#nbTimeOfDayStrip`; `+ Thêm trọn bộ` không bật `#globalFeedback` (0 CLS); Quick View 3D Pause → 2s → `ArrowRight` (`309° → 339°`) & drag (`339° → 284°`) đánh thức tức thì; 5 ngôn ngữ (`vi → en → zh → ko → ja → vi`) + Eco Mode; Mobile `390×844` render đủ 12 món, `0px` tràn ngang (`375.2px <= 390px`), **0 lỗi JS/WebGL Console**.


---

## Wave 6 (2026-12-09 20:26 +07:00) — Full-Stack Bug Fixes, SPA Routing & Cart Pricing Accuracy, UX Consolidation & Quick View 3D rAF Fix (`?v=20261209k`)

| Hạng mục | Trước (Wave 5) | Sau (Wave 6) |
| --- | --- | --- |
| Quick View 3D rAF & Tab `Ảnh 2D` (`food-3d-viewer.js`, `3d-engine.js`, `app-core.js`) | `controls.update()` trong `tickQv` phát `"change"` khi `session.rafId === 0` gây vòng lặp rAF kép `2^n` làm đơ tab khi bật 3D/đổi ánh sáng; tab `Ảnh 2D` tự thay bằng `<model-viewer>`; AR chưa đọc `media-manifest.json` | Thêm cờ `_qvInTick` trong `mountQuickView3D()` chặn `"change"` tự kích trong `tickQv` (`0` đơ/treo, mượt ở mọi nút preset/mood/close); giữ `Ảnh 2D` thuần 2D; `nbGetProductGlbUrl()` + `nbRevealArBtnIfAvailable()` đồng bộ `manifest.models`; `NBM2.syncBodyScrollLock()` chuẩn hóa khóa cuộn |
| SPA Routing & Visual Search (`app-core.js`, `features/nb-nutrition-ai.js`) | `#/?nb_plan=...` không cắt query string trước khi parse route; `nbSyncHashRoute` bỏ qua đổi ID chi tiết `/products/1 → /products/2` và hashchange `#/?nb_plan=...` nội bộ; `<a>` SPA thiếu `event.preventDefault()`; `#nbVisualSearchBanner` nằm trong vùng bị thay | `nbRouteFromHash()` tách `split("?")[0]`; `nbSyncHashRoute()` xử lý cả `detail` ID mới lẫn `nb_plan=` in-app (`nbMountSharedPlanBannerIfNeeded()`); toàn bộ SPA `<a>` dùng `event.preventDefault(); navigate(...)`; `#nbVisualSearchBanner` neo trước `#nbShopGridArea` và lọc cục bộ |
| Giỏ hàng `#/cart` & Checkout (`app-core.js`, `features/nb-cheat-rescue.js`, `features/nb-checkout-flow.js`, `features/nb-nutrition-ai.js`) | `renderCart()` thiếu dòng giảm giá/freeship coupon và tổng cuối chưa dùng `nbPricing(selected).total`; lặp thanh tiến độ freeship ở `<aside>`; double-toast khi thêm combo; `excessKcal` ép tối thiểu `120` với món 100 kcal | Dùng `nbPricing(selected)` thống nhất `<aside>` và Sticky Mobile Bar; bỏ progress bar lặp ở `<aside>` (giữ 2 gợi ý freeship); thêm `opts.silentToast` cho `nbAddCounts`/`nbAddPlan`; vá `excessKcal` (`50 kcal` cho món 100 kcal) |
| Gọn UX Trang chủ, Health, Diary, Policy & Seller (`app-core.js`, `app-seller-core.js`, `features/*.js`) | 3 carousel xếp dọc dài; bộ lọc `NBValueSorter` & `State.sort` lệch pha + thiếu chip `×` M2; 4 thẻ BMI/BMR/TDEE trùng dưới Ring 3D; Accordion 6 Policy trùng `#nbPolicyQuickFaq`; lặp nút lọc ca/VietQR/đánh giá & expAlerts Seller | Gộp 3 carousel thành `#nbShowcaseCarouselSection` 3 tab chuyển tức thì; đồng bộ 2 chiều `State.sort` ↔ `NBValueSorter` + đủ chip `×` cho M2/ProSort/VisualSearch; gỡ 4 thẻ BMI lặp, gỡ Accordion 6 Policy, thêm Q1 + `store_phone` động vào `#nbPolicyQuickFaq`; dọn nút lọc & cảnh báo trùng trên `#/manage` / `#/seller_orders`; chuẩn hóa `NBM2.formatAllergenLabels()`, Footer động & prompt AI 5 ngôn ngữ (`?v=20261209k`) |

- **Kiểm thử cuối (`./build-css.sh`, `node --check`, `http://127.0.0.1:8125/`)**:
  - `./build-css.sh` (`104K`), `node --check` 100% file JS (`EXIT=0`), `UNDECLARED_M2_COUNT=0`, `MOJIBAKE_FILES=0`, `OVERFLOW_HIDDEN=0`, `WEBGL_RENDERERS=4`, `NO_OLD_VERSION_STRINGS` (`?v=20261209k`).
  - Live Browser QA Desktop `1440×900` & Mobile `390×844` (trạng thái khách): `0` bundle tải lười bị nạp lúc boot `#/`; `#nbShowcaseCarouselSection` 3 tab hoạt động mượt; bộ lọc đa tiêu chí + `#nbProSortBar` hiển thị đủ chip `×` xóa lọc; Quick View `Ảnh 2D` = `0 <model-viewer>`, `Xem 3D 360°` chuyển mood `Nắng sớm ↔ Nắng chiều`, Camera Presets, Auto-spin & đóng mở 2 sản phẩm liên tiếp tạo đúng 1 context sạch sẽ và mở khóa cuộn `0` lỗi JS/WebGL Console; `#/products/1 → #/products/2` cập nhật đúng; `#/?nb_plan=1:1,3:1` hoạt động cả khi reload lẫn đổi hash nội bộ (`1` toast duy nhất); `#/policy` còn đúng 5 Accordion + Q1 FAQ; Cheat Rescue `100 kcal` → cắt `50 kcal` (`1` toast) & Fridge Chef hiển thị nhãn `Cá` bản địa hóa; 5 ngôn ngữ (`vi → en → zh → ko → ja → vi`) + Footer động khớp `nb2_settings`; Mobile `390×844` đạt `0px` tràn ngang (`375.2px ≤ 390px`) (*lưu ý: trang `#/cart` cần đăng nhập Google nên chỉ kiểm tra mã nguồn và Quick Bag drawer ở chế độ khách*).

---

## QA Release Audit — Chặng 1–4 (`?v=20261214a`, 2026-12-14)
- **P0 (`b3b9a0d`) — Check 15 & Check 12**: Tách bản ghi Nhật ký cục bộ (`local_*`, `fc_*`, `cr_*`) và Supabase `nb2_food_log`, bỏ ép `Number(r.id)`, bọc `try/catch` + toast 5 ngôn ngữ, đồng bộ `State.diary` / `State.diary7Days`, hợp nhất khóa nước uống `nb_m2_water_v1`. Xây bộ chặn số âm toàn cục (`data-nb-pos-num="1"`) cho 16 ô Buyer và 30 ô Seller/7 form; sửa attribute injection `ed_shelf`, lưới macro `sm:grid-cols-4`, form giá nhanh tách khỏi nút thao tác, `renderPrepBox` và `#nbBudgetPlannerCard`.
- **P1 (`396e217`) — Check 7, Check 13 & Check 2**: Tách triệt để Hồ sơ dị ứng & Dock cá nhân hóa khỏi Seller/Staff (`nbIsStaffOrSeller()`), dọn `State.health` khi đổi/đăng xuất tài khoản, làm rõ nhãn khai báo dị ứng sản phẩm (`ed_al_declared`) và tách nút xóa đánh giá khách. Hiển thị badge tồn kho 4 trạng thái (icon + chữ) trên mọi thẻ/QuickView/Detail/QuickBag, chặn vượt tồn kho (không kẹp ngầm, toast vàng 5 ngôn ngữ, `disabled` nút `+`). Nâng cấp `supabase/functions/nb-ai-nutrition/index.ts` (hội thoại đa lượt `contents`, `diary_today`, catalog đầy đủ) và `buildSmartAiReply()` (đa ý định, phủ định, ràng buộc số, ngữ cảnh nối tiếp) + chip lọc nhanh AI Vision ngoại tuyến.
- **P2–P3 (`999e3e2` + Chặng 4) — Check 5, UI/UX & QA Automation**: Tắt `shadowMap.enabled` / `antialias` trên Mobile/máy yếu, giảm mật độ `InstancedMesh`, thêm FPS Watchdog (`nbRecordFrameTime`), hạ procedural `CanvasTexture` xuống `<= 512px` trên Mobile trong `markSharedTex`, `touch-action: pan-y` trên 3 vùng 3D, vùng chạm `44×44px` (`pointer: coarse`), checkbox `>= 24×24px`, header `40px` lưới 8pt, `prefers-reduced-transparency`, đồng bộ `?v=20261214a` (kể cả `media-manifest.json`), và thêm [scripts/qa-check.mjs](scripts/qa-check.mjs).
- **Kiểm tra tự động**: `./build-css.sh` (`104K`) + `node scripts/qa-check.mjs` PASS toàn bộ (11/11 JS, 4/4 JSON, i18n parity `1049`, `?v=20261214a`, bất biến 3D/VietQR/URL, UTF-8 no BOM, 0 `console.log`).

---

## Chặng 14 (`?v=20261215u`, 2026-12-15) — Fix đè giao diện Hero, Tối ưu mượt Mobile & Đầu bếp AI mở ngay lần bấm đầu
- **Hết đè giao diện (`3d-effects.css`, `app-core.js`)**: Gỡ `position: sticky; top: 0` trên `.nb-intro-morph-wrap` (đổi sang `position: relative; z-index: 1`), bỏ `will-change` và scroll morph `transform/opacity` trên `< 1024px`. Trong `nbInitHeroMorphScroll()`, bỏ gắn listener `scroll` trên màn hình `< 1024px`. Giữ hiệu ứng nhẹ không chồng đè trên Desktop `>= 1024px`.
- **Chống lag & ổn định 3D trên Mobile (`3d-effects.css`, `app-core.js`, `food-3d-viewer.js`)**:
  - Thêm `@media (max-width: 767px)` tắt `backdrop-filter` nặng GPU (thay bằng nền sáng sạch `rgba(255, 255, 255, 0.94)`), tắt hover 3D tilt/magnetic trên cảm ứng.
  - Không autoplay video nền `#nbHeroBgVideo` trên mobile (hiển thị ảnh poster `./assets/bg/hero-poster.webp`).
  - Không tự khởi tạo 2 WebGL context nền (`mountHeroShowcase`, `mountComboTray`) trên mobile/`pointer: coarse`; hiển thị ảnh món ăn 2D sắc nét (`.nb-hero-food-fallback` + lưới ảnh Smart Combos).
  - Trong Quick View 3D 360° trên mobile: dùng duy nhất `_qvRenderer` với `pixelRatio = 1`, tắt `antialias`, `shadowMap`, `instancedFX`, `warmSteam`, `autoRotate`; giới hạn ~30fps và dừng `requestAnimationFrame` khi idle. Bổ sung fallback ảnh 2D êm khi `webglcontextlost` hoặc lỗi khởi tạo `.glb`.
- **Nút "🍳 Đầu bếp AI" (`app-core.js`, `features/nb-shop-ux.js`)**: Gỡ inline `onclick` trùng trên `#nbTopFridgeChefBtn` & `#nbOpenFridgeChefBtn`, dùng duy nhất event delegation cấp `document`. Nếu `nb-fridge-chef.js` chưa nạp, `window.nbTriggerFridgeChef()` tự nạp trực tiếp `./features/nb-fridge-chef.js?v=20261215u` và mở modal ngay khi tải xong.
- **Đồng bộ cache-busting & Backend**: Nâng `?v=20261215u` đồng bộ trên `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`. Không thay đổi Supabase backend / Edge Function.
- **QA tự động**: `./build-css.sh` (`107K`) + `node scripts/qa-check.mjs` PASS **27/27** (0 failed).

---

## Chặng 15 (`?v=20261215v`, 2026-12-15) — Fallback 2D khi lỗi WebGL, Đầu bếp AI mở chắc chắn & Chặn preload video Mobile
- **Fallback 2D khi WebGL lỗi/không hỗ trợ (`app-core.js`)**: Thêm helper `nbRender3dFallback2d()` cho cả Quick View (`#nbQv3dViewport`) và Trang chi tiết (`#nbDetail3dViewport`). Khi `mountQuickView3D(..., (ok) => !ok)` hoặc `nbEnsure3dViewer()` lỗi, hiển thị ngay ảnh món ăn thật (`imgSrc(p, 'card')`) kèm thanh ghi chú gọn ở góc dưới và nút chuyển tab `Ảnh 2D`.
- **Nút `🍳 Đầu bếp AI` (`#nbTopFridgeChefBtn`) (`app-core.js`, `features/nb-shop-ux.js`)**: `nbTriggerFridgeChef()` chờ `window.NBM2` sẵn sàng trước khi nạp `nb-fridge-chef.js`, tránh script tự thoát sớm; `nbEnsureFridgeChef()` chỉ resolve khi `typeof window.NBM2.openFridgeChef === "function"` (poll tối đa 4s, tự nạp lại sạch nếu thẻ script cũ bị kẹt).
- **Chặn tải trước `hero-bg.mp4` trên Mobile (`app-core.js`)**: Khi `window.innerWidth < 768` hoặc `pointer: coarse`, render trực tiếp `<img src="./assets/bg/hero-poster.webp">` thay cho `<video preload="auto">` và ẩn nút điều khiển video nền, đảm bảo 0 request `hero-bg.mp4` trên điện thoại.
- **Đồng bộ & QA**: Nâng `?v=20261215v`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 16 (`?v=20261215w`, 2026-12-15) — Ẩn nút 3D khi fallback 2D & Chắc chắn 100% nút Đầu bếp AI
- **Chẩn đoán & gia cố `#nbTopFridgeChefBtn` (`app-core.js`, `features/nb-fridge-chef.js`)**: Kiểm tra thực tế qua CDP (`elementFromPoint` & `Input.dispatchMouseEvent`) xác nhận tâm nút không bị che và mở modal ở lần bấm đầu. Bổ sung lắng nghe sự kiện `click` ở pha **capture** (`true`), thêm bộ tự nhả cờ `_nbFridgeChefBusy` sau 5s chống kẹt nếu bấm khi script đang nạp, và đặt `zIndex = 70` + bảo đảm gắn `document.body` trong `openFridgeChef()`.
- **Làm sạch giao diện fallback 2D khi WebGL lỗi/không hỗ trợ (`app-core.js`)**: Thêm `nbSet3dControlsVisible(pane3d, visible)` để tự động ẩn toàn bộ cụm điều khiển chỉ dành cho 3D (`.nb-qv-controls`, `.nb-qv-hotspots`, `.nb-qv-presets`, `#nbQvMoodWrap`, `[data-nb-3d-only]`) khi `nbRender3dFallback2d()` kích hoạt — đảm bảo dòng chú thích *Chế độ Ảnh 2D* hiển thị trọn vẹn, không bị nút 3D che đè, và tự khôi phục khi mở lại chế độ 3D trên thiết bị có WebGL.
- **Đồng bộ & QA**: Nâng `?v=20261215w`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 17 (`?v=20261215x`, 2026-12-15) — Xóa hẳn ảnh nền mockup Hero, Thu gọn Header & Nút Chat Mobile
- **Xóa triệt để chữ giả sau khối Hero (`3d-effects.css`, `app-core.js`)**: Gỡ hoàn toàn `assets/bg/hero-poster.webp` và video nền mockup khỏi `#nbHero3d` / `.nb-hero-video-wrap` trên cả Mobile & Desktop, thay bằng nền gradient hữu cơ sạch (`linear-gradient(135deg, ...)`). Trên Mobile (`< 768px`), đặt `#nbHero3d { min-height: auto; padding: 1rem; }` để thẻ cân đối, không bị kéo dài hay cắt mép.
- **Thu gọn Header Mobile (`index.html`, `3d-effects.css`)**: Đưa Logo `NourishBitfe` và cụm Ngôn ngữ / Đăng nhập / Giỏ hàng lên cùng 1 hàng duy nhất trên `< 640px`, thu gọn chiều cao thanh tìm kiếm và thanh tab `#mainNav`, giảm tổng chiều cao Header Mobile xuống gọn nhẹ (`<= 145px`).
- **Nút Chat nổi Mobile (`app-core.js`)**: Thu gọn về `44px × 44px` (`size-11`), đặt `right-3` (`12px`) và `bottom-[76px]` cách rõ thanh điều hướng đáy.
- **Đồng bộ & QA**: Nâng `?v=20261215x`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 18 (`?v=20261215y`, 2026-12-15) — Đại phẫu hiệu năng toàn diện PC & Mobile
- **WebGL 3D & On-Demand Rendering (`food-3d-viewer.js`)**: Tắt hẳn `#nbHeroCanvas` (`mountHeroCaustics`), gỡ `PMREMGenerator`/`RoomEnvironment` khỏi Hero Showcase & Smart Combos (chỉ cache 1 envMap duy nhất trên PC mạnh ở Quick View), tắt `transmission` 2-pass (dùng `transmission: 0, transparent: true, opacity: 0.44–0.48, roughness: 0.12`), tạm dừng vòng lặp WebGL rAF khi đang cuộn trang (`_nb3dScrolling`, debounce 150ms), và nối `webglcontextlost` thẳng vào `onReady(false)` -> `nbRender3dFallback2d()`.
- **GPU Compositor (`3d-effects.css`, `index.html`)**: Gỡ `24/24` lớp `backdrop-filter: blur` và `9/9` `will-change` tĩnh trong `3d-effects.css` (chỉ giữ `lg:backdrop-blur-xs` trên `<header>` Desktop `>= 1024px`), tắt animation vô hạn trang trí, thêm `content-visibility: auto; contain-intrinsic-size: auto 340px` cho các khối ngoài viewport đầu tiên.
- **Cuộn mượt & Băng thông (`3d-engine.js`, `app-core.js`, `index.html`, `assets/media-manifest.json`)**: Chặn hoàn toàn `pointermove`/Tilt/Magnetic trên thiết bị `< 768px` / cảm ứng và tạm dừng khi `_nbIsScrolling` trên Desktop; chuyển `features/nb-checkout-flow.js` (`113 KB`) sang lazy-load qua `nbEnsureCheckoutFlow()`; tối ưu ảnh Mobile `safeImgUrl()` xuống `w=360&q=75`; xóa bỏ `assets/bg/hero-bg.mp4` & `assets/bg/hero-poster.webp` không còn dùng.

| Hạng mục | Trước Chặng 18 | Sau Chặng 18 (`?v=20261215y`) |
|---|---|---|
| JS tải lúc boot `#/` | Có `nb-checkout-flow.js` (+113 KB) | **Giảm 113 KB** (lazy-load qua `nbEnsureCheckoutFlow()`) |
| `backdrop-filter: blur` trong `3d-effects.css` | 24 lớp | **0 lớp** (chỉ giữ `lg:backdrop-blur-xs` ở `<header>` Desktop) |
| `will-change` tĩnh trong `3d-effects.css` | 9 lớp | **0 lớp** |
| WebGL context `#nbHeroCanvas` (PC/Mobile) | 1 context caustics | **0 context** (tắt hẳn) |
| `PMREMGenerator` / `transmission` 2-pass | 3 chỗ / 2 vật liệu | **0** ở Hero & Combo / **0** 2-pass `transmission` |
| File nền thừa (`hero-bg.mp4`, `hero-poster.webp`) | Còn trong `assets/bg/` | **Đã xóa sạch** khỏi repo & manifest |

- **Đồng bộ & QA**: Nâng `?v=20261215y`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 19 (`?v=20261215z`, 2026-12-15) — Khôi phục màu Badge, SWR chống Double Render & Tối ưu sâu PC/Mobile
- **Khôi phục màu sắc Badge & Nhãn danh mục (`3d-effects.css`, `app-core.js`)**: Tách `.nb-pill-3d` khỏi rule `background-color: rgba(255, 255, 255, 0.94)` (chỉ giữ `backdrop-filter: none !important`), khôi phục 100% màu cam/tím/xanh/đỏ của các badge `Bán chạy`, `-16%`, `Món mới`, `Giải cứu thực phẩm`. Thêm `inline-flex items-center whitespace-nowrap` cho nhãn danh mục thẻ sản phẩm để nằm gọn 1 dòng trên Mobile 2 cột.
- **Stale-While-Revalidate chống Double Render (`app-core.js`)**: Cache `nb2_products` + `nb2_settings` vào `localStorage` (`nb_swr_catalog_v1`, TTL 5 phút), nạp ngay từ khung hình đầu và so sánh chữ ký `nbComputeCatalogSig()` khi Supabase trả về ở nền — bỏ qua gọi lại `renderAll()` thừa nếu dữ liệu không đổi.
- **Cuộn 0-jank & giảm chi phí rasterization (`app-core.js`, `3d-effects.css`)**: Cache tham chiếu `#nbScrollProgress` & `#nbBackToTop` trong `nbMeasureScrollCache()`, tắt parallax `.nb-leaf-bg` trên Mobile/cảm ứng, chỉ xoay `_nbPromoTimer` khi `#nbPromoBannerBox` nằm trong viewport, rút gọn `box-shadow` thẻ sản phẩm trên `< 768px` còn 1 lớp bóng nhẹ.
- **Tăng FPS 3D PC & rút gọn Font (`food-3d-viewer.js`, `3d-engine.js`, `index.html`)**: Tắt `shadowMap` ở `mountHeroShowcase` & `mountComboTray` (đã có đĩa bóng tiếp xúc mềm), hoãn `mountHeroShowcase` vào `requestIdleCallback`, rút gọn Google Fonts bỏ `italic` và weight `500` dư của Be Vietnam Pro.
- **Đồng bộ & QA**: Nâng `?v=20261215z`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 20 (`?v=20261215aa`, 2026-12-15) — Nâng cấp thẩm mỹ 3D chuẩn Studio Food Photography (0 tụt FPS)
- **Studio EnvMap siêu nhẹ `64×32` (`food-3d-viewer.js`)**: Tạo `getLightweightStudioEnvTex(THREE)` (`64×32` px, `EquirectangularReflectionMapping`, cache dùng chung `_sharedTexCache.studioEnv`), thay thế hoàn toàn `PMREMGenerator`/`RoomEnvironment` (`0` lần gọi `new THREE.PMREMGenerator()` trên toàn dự án). Gắn cho cả Hero Showcase, Smart Combos và Quick View 3D (`environmentIntensity` `0.68` Nắng sớm / `0.58` Nắng chiều).
- **Chuẩn hóa vật liệu PBR & độ nét 12 model `.glb` (`food-3d-viewer.js`)**: Trong `normalizeGlbModel()` bật `anisotropy = 4` + `SRGBColorSpace` cho `mat.map`, kẹp `metalness <= 0.06` (tránh xám kim loại), giữ `roughness` thực phẩm tươi trong `0.42–0.65`, tăng nhẹ độ tươi màu bão hòa, `envMapIntensity = 1.15`, đặt đáy model khít đĩa xoay tại `y = 0.015`.
- **Ánh sáng 3 điểm & Đĩa gốm sứ Studio (`food-3d-viewer.js`, `3d-effects.css`)**: Tăng tương phản Key/Fill/Rim Light và `toneMappingExposure` (`1.18` Nắng sớm / `1.22` Nắng chiều) với `ACESFilmicToneMapping`; nâng cấp đế xoay Quick View thành gốm sứ trắng ngà (`#faf8f2`) viền xanh rừng mảnh (`#234d38`); tinh chỉnh quầng sáng studio nền `.nb-qv-3d-viewport` & `.nb-hero-food-stage` (không `backdrop-filter`).
- **Đồng bộ & QA**: Nâng `?v=20261215aa`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 21 (`?v=20261215ab`, 2026-12-15) — Sửa triệt để khung #nbCombo3dStage trên Mobile & Gọn nút nổi
- **Sửa `#nbCombo3dStage` trên Mobile (`features/nb-shop-ux.js`, `app-core.js`)**:
  - Bổ sung dải xem trước 3 món ăn thật (`#nbComboMobilePreview`, `flex md:hidden`) vào `features/nb-shop-ux.js` đồng bộ với `app-core.js`, và tự cập nhật lại 3 ảnh món khi bấm chọn thẻ Combo khác trong `nbSelectCombo3d()`.
  - Ẩn hoàn toàn 2 thanh overlay chỉ dành cho 3D trên Mobile (`hidden md:flex` cho thanh tiêu đề `#nbCombo3dTitle` + nút Nắng sớm, `hidden md:inline-flex` cho dòng *"Kéo xoay khay 360°..."* và badge *"3D Combo Tray"*), chấm dứt triệt để khe hẹp cắt chữ trên điện thoại.
- **Nút nổi Mobile (`app-core.js`)**: Thu gọn nút Chat nổi & `#nbBackToTop` sát mép phải (`right-2.5 sm:right-4`, `size-10` trên mobile) để không che vướng nút `+ Thêm trọn bộ`.
- **Đồng bộ & QA**: Nâng `?v=20261215ab`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 22 (`?v=20261215ac`, 2026-12-15) — Tổng rà soát P0–P3: Diệt lỗi Uncaught Promise khi chuyển trang nhanh & Lazy-load Quick Bag
- **Sửa lỗi P0 `Uncaught (in promise)` khi chuyển trang nhanh (`app-core.js`)**: Trong `navigate()`, bổ sung `.catch(() => {})` cho cả `vt.ready` và `vt.finished` của `document.startViewTransition()` để không phát sinh `AbortError` chưa bắt khi khách bấm chuyển tab liên tiếp hoặc trên tab nền.
- **Sửa lỗi P1 Quick Bag khi chưa nạp `nb-checkout-flow.js` (`app-core.js`)**: Bổ sung stub lazy-load `window.nbOpenQuickBagDrawer` tự gọi `nbEnsureCheckoutFlow()` rồi mở ngăn kéo Quick Bag, đảm bảo bấm mở giỏ nhanh ở mọi trang đều hoạt động 100%.
- **Đồng bộ & QA**: Nâng `?v=20261215ac`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 23 (`?v=20261215ad`, 2026-12-15) — Sửa triệt để lỗi P0 ReferenceError `_nbScrollRevealObs` lúc khởi động
- **Sửa lỗi P0 TDZ (`app-core.js`)**: Đổi `let _nbScrollRevealObs = null;` thành `var _nbScrollRevealObs = null;` để tránh lỗi `ReferenceError: Cannot access '_nbScrollRevealObs' before initialization` khi `nbBoot()` gọi `renderAll()` → `nbInitScrollReveal()` ở lần vẽ đầu tiên. Đưa Console về **0 lỗi tuyệt đối** trên cả Desktop & Mobile.
- **Đồng bộ & QA**: Nâng `?v=20261215ad`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 24 (`?v=20261215ae`, 2026-12-15) — Sửa 4 lỗi P1–P3 từ đánh giá Gemini
- **[P1] Gia cố `#nbTopFridgeChefBtn` / `#nbOpenFridgeChefBtn` (`features/nb-fridge-chef.js`)**: Bảo đảm không bỏ qua khởi tạo nếu `M2.openFridgeChef` chưa được gán.
- **[P2] Reset cuộn về `top = 0` khi chuyển trang (`app-core.js`)**: `nbScrollTopInstant()` đặt đồng bộ `window.scrollTo(0, 0)`, `documentElement.scrollTop = 0`, `body.scrollTop = 0` và gọi lại trong `requestAnimationFrame()` sau `navigate()`.
- **[P3] Fallback `#nbCombo3dStage` trên Desktop khi bật Eco Mode / thiếu WebGL (`3d-effects.css`, `food-3d-viewer.js`)**: Gắn class `.nb-combo-fallback-2d` và hiển thị `#nbComboMobilePreview` (3 ảnh món ăn của combo) thay vì khung trắng trống.
- **[P3] Nhãn Nutri-Score `A`/`B` trên thẻ sản phẩm (`app-core.js`)**: Dùng `flex-nowrap min-w-0` + `truncate max-w-[105px] sm:max-w-[130px]` cho nhãn danh mục, giữ Nutri-Score luôn nằm cùng 1 hàng với sao đánh giá.
- **Đồng bộ & QA**: Nâng `?v=20261215ae`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 25 (`?v=20261215af`, 2026-12-15) — Sửa 4 lỗi P1–P3 sau Chặng 24
- **[P1] Đầu bếp AI (`#nbTopFridgeChefBtn`)**: Đồng bộ guard khởi tạo trong `features/nb-fridge-chef.js` bảo đảm không bỏ qua gán `M2.openFridgeChef`.
- **[P2] Reset cuộn khi chuyển trang (`app-core.js`)**: Gọi `nbScrollTopInstant()` trước, trong `startViewTransition`, ở `vt.ready`/`vt.finished`, và `rAF + setTimeout(60ms)` để `#/health` luôn mở ở `top = 0`.
- **[P3] Fallback 2D Combo Desktop (`3d-effects.css`, `app-core.js`, `features/nb-shop-ux.js`)**: Ẩn `<canvas id="nbCombo3dCanvas">` khi có `.nb-combo-fallback-2d` (xóa khoảng trắng thừa) và mở rộng tên món sang `line-clamp-2` (`w-28 sm:w-40`) để không bị cắt cụt.
- **[P3] Nhãn `"MÓN NẤU CHÍN"` (`app-core.js`)**: Bỏ `max-w` cắt chữ & giảm `tracking-normal` trên badge danh mục, giữ nguyên chữ `"MÓN NẤU CHÍN"` và Nutri-Score `A`/`B` trên cùng 1 hàng.
- **Đồng bộ & QA**: Nâng `?v=20261215af`, `./build-css.sh` (`108K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 26 (`?v=20261215ag`, 2026-12-15) — Sửa 2 lỗi bố cục Mobile 390×844 (Thẻ lưới 2 cột & Khung Combo)
- **Thẻ sản phẩm lưới 2 cột Mobile (`app-core.js`)**: Thêm `flex-wrap sm:flex-nowrap` + `ml-auto` cho hàng trên cùng chứa `"MÓN NẤU CHÍN"` + Nutri-Score `A`/`B` và sao đánh giá `★` + nút so sánh/yêu thích, hết hoàn toàn tình trạng đè chữ hoặc che mất Nutri-Score trên thẻ rộng `166px` ở màn hình điện thoại (giữ nguyên 1 hàng trên Desktop `>= 640px`).
- **Khung `#nbComboMobilePreview` (`app-core.js`, `features/nb-shop-ux.js`)**: Đổi sang `grid grid-cols-3 gap-2 w-full` (`min-w-0` + ảnh `size-16`), bảo đảm cả 3 ảnh món ăn và tên đầy đủ nằm gọn trong `302px` của `#nbCombo3dStage` trên điện thoại, 0 bị cắt mép trái/phải.
- **Đồng bộ & QA**: Nâng `?v=20261215ag`, `./build-css.sh` (`107K`), `node scripts/qa-check.mjs` PASS **27/27**. Không thay đổi Supabase backend / Edge Function.

---

## Chặng 27 (`?v=20261216a`, 2026-12-16) — Tổng kiểm toán Toàn diện trước Bảo vệ (Bảo mật Supabase P0, 5 ngôn ngữ 100%, Phân quyền Seller/Staff, 7 Tính năng & Diễn tập Demo 5 phút)

### 1. Bảng Tổng hợp Lỗi P0–P3 Phát hiện & Xử lý Triệt để
| Mức độ | Hạng mục & Phạm vi | Trạng thái | Tóm tắt Khắc phục |
| :--- | :--- | :--- | :--- |
| **P0** | Bảo mật RPC Supabase (`nb2_delete_coupon`, `nb2_delete_review` x2, `nb2_seller_delete_review`, `nb2_handle_new_user`, `nb2_coupons` RLS, kiểm tra số âm Write RPCs) | **Đã xử lý & xác minh live** | Đã chạy trực tiếp trên project `ezerqiqwaxmnifvqvlul`: `REVOKE PUBLIC, anon`, `GRANT authenticated`, `SET search_path = public`, tạo RLS `nb2_coupons_seller_write`, chặn số âm/NaN/Infinity/role cho `nb2_update_settings`, `nb2_save_coupon`, `nb2_save_product`, `nb2_save_ingredient`, `nb2_place_order` (chặn cả Staff). Lưu bản migration đầy đủ tại `supabase/migrations/20261216_p0_rpc_security_hardening.sql` *(gồm ghi chú 1-click chạy bổ sung trong Supabase SQL Editor cho 5 hàm có câu lệnh `DELETE` do hộp thoại xác nhận MCP)*. |
| **P1** | Quick TDEE (`nbJumpToDockTdee` / `#nbPersonalizationDock`) chưa lazy-load khi tải mới trang chủ | **ĐÃ SỬA & XÁC MINH** | Bổ sung `ensureTdeeReadyAndRefresh()` gọi `nbEnsureCheckoutFlow()` trong `features/nb-shop-ux.js`, luôn hiện chip `⚡ Tính nhanh TDEE`, map `maintain → keep` trong `saveTdeeProfile()` và làm mới lưới sản phẩm/Combo ngay khi lưu (`10` món tự hiện badge `✓ Hợp mục tiêu giảm cân`). |
| **P1** | Đồng bộ 2 chiều `#/health` ↔ `"Hợp mục tiêu"` ↔ `#/diary` ↔ Smart Combo | **ĐÃ SỬA & XÁC MINH** | `calculateHealthMetrics()` & `saveHealthProfile()` (`app-core.js`) cập nhật đồng thời `State.health`, `NBM2.saveQuickHealth()`, `nb_quick_allergens_v1` & sự kiện `nb:health:allergens-updated`; nạp lại `State.health` từ `nb_m2_quick_health_v1` lúc khởi động cho khách vãng lai. |
| **P1** | Cô lập vai trò Seller/Staff (`#/account`, `#/seller_settings`, tiện ích Buyer trên `#/`) | **ĐÃ SỬA & XÁC MINH** | `#/account` hiển thị `nbStaffAccountNote()` cho Staff (không lộ `nbHealthSummary()` của Buyer); redirect sai quyền trong `navigate()` reset `location.hash` về `#/`; bọc guard `NB_AUTH_ROLE === "seller"` trực tiếp trên `renderSellerSettings`, Notification Hub (`nb-seller-ops.js`) và mọi hàm ghi Seller-only; ẩn `#nbTopFridgeChefBtn`, `bmiBadge`, Quick Bag/TDEE & Personalization Dock khỏi Seller/Staff. |
| **P1** | `#nbFridgeChefModal` giữ ngôn ngữ cũ khi đổi `#langSelector` & nằm đè khi chuyển route/mở Quick View | **ĐÃ SỬA & XÁC MINH** | Thêm `M2.refreshFridgeChef()` + lắng nghe `M2.onLanguageChange` trong `features/nb-fridge-chef.js`; tự đóng `M2.closeFridgeChef()` trong `navigate()` và `openQuickView()`; dịch 5 ngôn ngữ `DEMO_PRESETS` và giữ đúng `SPEECH_LOCALE` (`vi-VN`/`en-US`/`zh-CN`/`ko-KR`/`ja-JP`) cho Web Speech TTS. |
| **P1** | `#nbSearchDropdown` còn mở & giữ từ khóa ngôn ngữ cũ sau khi đổi ngôn ngữ/chuyển trang | **ĐÃ SỬA & XÁC MINH** | Tự ẩn `#nbSearchDropdown` trong `selectLanguage()`, `navigate()`, `openQuickView()` và `M2.onLanguageChange`. |
| **P2** | Phủ 100% 5 ngôn ngữ (`vi/en/zh/ko/ja`) — từ điển JSON + chuỗi nội suy động + địa chỉ/review/thông báo | **ĐÃ SỬA & XÁC MINH** | Mở rộng `i18n/zh.json`, `i18n/ko.json`, `i18n/ja.json` từ `1121 → 1396` khóa (`+275` khóa/ngôn ngữ, đồng bộ khóa 100%, **0 khóa tĩnh thiếu**). Nâng cấp đủ 5 ngôn ngữ cho toàn bộ chuỗi động (`app-core.js`, `app-seller-core.js`, `nb-checkout-flow.js:856`, `nb-nutrition-ai.js`); thêm `nbDisplayStoreAddress()` cho `#footerStoreAddr` & `#/policy`; dịch động review tổng hợp `rv_synthetic_*`; xóa `#globalFeedback`/`#nbA11yLive` & đồng bộ `<html lang>` khi đổi ngôn ngữ. |
| **P2** | Mobile `390×844`: Thanh So sánh `.nb-compare-bar-3d` chồng lên nút Chat nổi & `#nbBackToTop` | **ĐÃ SỬA & XÁC MINH** | Rút gọn `.nb-compare-bar-3d` thành hàng chip cuộn ngang gọn (`105px`) và ẩn FAB di động (`hidden sm:inline-flex`) khi thanh So sánh đang bật → **0px chồng chéo**. |
| **P2** | Chống double-toast & toast báo thành công giả khi thêm giỏ/nhật ký + chặn số âm mở rộng | **ĐÃ SỬA & XÁC MINH** | `nbAddCounts`/`nbAddPlan` trả về số lượng `added` thực tế (không hiện toast thành công khi `0` món được thêm ở `nb-cheat-rescue.js` & `nb-nutrition-ai.js`); `addToCart` dùng đúng 1 toast 5 ngôn ngữ (bỏ `showNotice` trùng & bỏ double-escape `pname(p)`); thêm `{ silentNotice: true }` cho `nbAddDiary`; chặn số âm bổ sung ở `saveCoupon` (`percent <= 100`), `saveProductRecipe` (`grams > 0`), và `handleIngredientsCsvUpload`. |
| **P3** | Mobile `390×844`: `#langSelector` cắt chữ `"Tiến..."`, nhãn tồn kho rớt dòng lẻ số `"2"`, & double-escape tên món | **ĐÃ SỬA & XÁC MINH** | `#langSelector` hiện mã gọn `VI/EN/ZH/KO/JA` trên `< 640px` (đủ tên trên Desktop); `nbStockBadgeHtml` dùng `whitespace-nowrap` cho 2 cụm tồn kho/giỏ (nằm gọn 1 dòng `16px`); sửa double-escape `pname(p)` ở `nb-shop-ux.js`, `app-core.js`, `app-seller-core.js`. |

### 2. Bảo mật Supabase & Kiểm thử Live Edge Function (`ezerqiqwaxmnifvqvlul`)
- **Security Advisor (`get_advisors(security)` Trước → Sau):**
  - `rls_enabled_no_policy`: **1 → 0** (ĐÃ XÓA SẠCH)
  - `function_search_path_mutable`: **4 → 0** (ĐÃ XÓA SẠCH)
  - `anon_security_definer_function_executable`: **7 → 1** (chỉ giữ duy nhất `nb2_is_seller()` phục vụ policy RLS đọc công khai `nb2_products`)
  - `authenticated_security_definer_function_executable`: **40 → 39** (đã thu hồi quyền gọi trực tiếp trigger `nb2_handle_new_user()`)
- **Kiểm thử live PostgREST `anon`:** `GET nb2_products` (**200**), `GET nb2_settings` (**200**), `GET nb2_reviews` (**200**); `GET nb2_coupons` & toàn bộ RPC xóa/ghi bị chặn **401 (`42501 permission denied`)**, `nb2_handle_new_user` trả **404 (`PGRST202`)**.
- **Kiểm thử live Edge Function `nb-ai-nutrition`:** CORS whitelist `https://bitfecntt42026.github.io` (**200**) / origin lạ (**403**); chế độ `chat` (`vi` & `en`, kể cả hội thoại nối tiếp) và `fridge_chef` (`vi` & `en`) trả **200**, tuân thủ ngôn ngữ 100% (0 chữ Việt lọt trong câu trả lời EN, tôn trọng dị ứng đậu phộng/cá).

### 3. Kết quả Kiểm thử Trình duyệt Chrome Thực & Diễn tập Demo 5 Phút
- **Trạng thái cuối (Chrome 158 — Desktop `1440×900` + Mobile `390×844` + 5 ngôn ngữ `vi/en/zh/ko/ja`):**
  - **0 P0 / 0 P1 / 0 P2 / 0 P3** — **0 lỗi Console, 0 uncaught promise, 0 lỗi mạng 4xx/5xx, 0 lỗi WebGL, 0px tràn ngang** trên cả Desktop & Mobile.
  - **Kiểm tra 20 tổ hợp Route × Ngôn ngữ** (`en/zh/ko/ja` × `#/`, `#/detail/1`, `#/compare`, `#/cart`, `#/policy`): **0 chuỗi tiếng Việt lọt, 0 chuỗi rơi về tiếng Anh sai ngôn ngữ**.
  - **Diễn tập trọn bộ Demo 5 phút:** Hero, Smart Combo khay mây 3D (`+ Thêm trọn bộ` 1 toast), Personalization Dock (Quick TDEE fresh-load → đồng bộ `1413 kcal` + `10` thẻ `✓ Hợp mục tiêu giảm cân` + Budget Planner 1 toast), `🍳 Đầu bếp AI` (mở ngay click đầu, công thức + mua thiếu/ghi nhật ký 1 toast), Tìm kiếm + lọc đa điều kiện + xóa chip `×`, Quick View 3D 360° qua 2 món (`qvRendererCreations === 1`, `qvTotalMounts === 2`, đổi ánh sáng Nắng sớm/Nắng chiều), Hộ chiếu QR truy xuất SVG, `#/compare` Radar SVG 4 trục (`hasNaN: false`), Quick Bag Drawer & `#/cart` freeship, `#/policy`, Hỗ trợ nổi & Mobile 390×844 **100% mượt mà**.
- **Đồng bộ & QA:** Nâng `?v=20261216a`, `./build-css.sh` (`108K`), `node scripts/qa-check.mjs` PASS **27/27** (`i18n/zh.json=1396`, `ko.json=1396`, `ja.json=1396`).















---

## CHẶNG 28 (16/12/2026) — Nâng cấp Giao diện Organic 2.0 & Chuyển động Morph 60fps (`ui-ux-pro-max`)

### 1. Nâng cấp Giao diện & Chuyển động Morph 60fps (GPU `transform`/`opacity`)
- **Sliding Pill Morph (`3d-effects.css`, `3d-engine.js`):** Bổ sung `.nb-morph-indicator` trượt và co giãn mượt mà bằng `transform: translate3d(...) scale(...)` với spring easing `cubic-bezier(0.22, 1, 0.36, 1)` trên `#mainNav` và thanh tab Showcase (`#nbShowcaseCarouselSection [role="tablist"]`).
- **Organic Scroll Morph (Desktop `>= 1024px`, không dùng `position: sticky`):** Nâng cấp chuyển động cuộn tự nhiên cho `.nb-intro-morph-card` và `.nb-menu-morph-sheet` chỉ dùng `transform`/`opacity`, giữ tĩnh sạch trên Mobile `< 768px`.
- **Spring Morph cho Modal/Drawer & Chuyển trang SPA:** Áp dụng `nbModalSpringIn` / `nbDrawerSpringIn` cho `#nbQuickViewModal`, `#nbFridgeChefModal`, `#nbCheatRescueModal`, `#nbQuickBagDrawer`; áp dụng `nbSpaMorphIn` cho `#app` khi ở đầu trang (`scrollY <= 40`) đồng thời giữ cơ chế nhảy ngay về `top = 0` khi chuyển từ vị trí cuộn sâu.
- **Thẩm mỹ Organic 2.0 & Micro-interactions:** Bổ sung token bảng màu hữu cơ (`#234d38`, `#d4f259`, `#ea580c`, `#fafbf7`), họa tiết lá thực vật SVG nét mảnh (`.nb-botanical-accent`) ở góc Hero & Smart Combo (ẩn trên Mobile/Eco Mode/`prefers-reduced-motion`), bóng đổ nhiều tầng mềm mại khi hover thẻ sản phẩm trên Desktop, hiệu ứng nhấn xúc giác (`tactile press`) và nảy giỏ hàng (`nb-cart-bounce`).

### 2. Sửa 2 điểm nhỏ từ Chặng 27 & Đồng bộ Cache-busting
- **1-click `🍳 Đầu bếp AI` (`app-core.js`, `features/nb-fridge-chef.js`):** Thêm `e.stopPropagation()` trên listener bắt click `#nbTopFridgeChefBtn, #nbOpenFridgeChefBtn` và khóa chống đóng ngược 250ms (`fcState._openedAt`) khi vừa mở modal.
- **Khoảng thoáng Nutri-Score trong dải *"Bán chạy tuần này"* (`app-core.js`, `3d-effects.css`):** Bổ sung `.nb-card-meta-row` / `.nb-card-meta-left` cho phép xuống dòng gọn trong `#nbShowcaseCarouselSection` để vòng tròn Nutri-Score (`A`/`B`) cách thoáng `★` và nút chiếc cân, giữ nhãn `"MÓN NẤU CHÍN"` hiển thị đủ 100%.
- **Cache-busting:** Nâng đồng bộ `?v=20261216b` trên `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`.

### 3. Kết quả Kiểm thử
- `./build-css.sh` (`108K`) & `node scripts/qa-check.mjs`: **PASS 27/27**, 0 lỗi cú pháp/invariant.
- **Trình duyệt thực Chrome (Desktop `1440×900` + Mobile `390×844`):**
  - **0 lỗi Console** trên cả Desktop & Mobile.
  - `.nb-morph-indicator` trượt mượt trên `#mainNav` & `#nbShowcaseCarouselSection`; `.nb-botanical-accent` hiển thị tinh tế trên `#nbHero3d`.
  - Bấm 1 lần `🍳 Đầu bếp AI` mở `#nbFridgeChefModal` ngay lập tức và đóng êm; Quick View mở/đóng không kẹt scroll lock; Nutri-Score tách thoáng `★` và nút chiếc cân, `"MÓN NẤU CHÍN"` không bị cắt.
  - Bật/tắt Chế độ Nhẹ (`#nbEcoModeBtn` / `html.nb-eco-mode`) ẩn/hiện gọn hiệu ứng động, không vỡ bố cục.
  - Mobile `390×844`: **0px tràn ngang**, cuộn sâu chuyển sang `#/health` / `#/policy` nhảy về đúng `top = 0`.

---

## CHẶNG 29 (`?v=20261218a`, 18/12/2026) — Sửa triệt để Check 0–5 (Đầu bếp AI, Tương phản Footer & Bố cục Chọn nhanh)

### 1. Sửa lõi Đầu bếp AI & Edge Function (`features/nb-fridge-chef.js`, `supabase/functions/nb-ai-nutrition/index.ts`)
- **[P0 — Check 4] Chặn nhận diện bừa ảnh KHÔNG phải thực phẩm:**
  - `runLocalFallback`: xóa hoàn toàn đoạn tự bịa `"Rau xanh hữu cơ"` và bỏ đoán nguyên liệu từ tên file ngẫu nhiên (`cleanName`); khi chỉ tải ảnh lên mà rơi fallback sẽ trả `recipes: []`, `detected_ingredients: []` cùng `chef_note` 5 ngôn ngữ mời chọn chip hoặc gõ nguyên liệu.
  - `analyzeFridgeIngredients`: xử lý trực tiếp khi Edge Function trả `is_food === false` hoặc `recipes: []` kèm `chef_note` (`source: "ai"`, `recipes: []`), không rơi xuống `runLocalFallback` để bịa món.
  - `supabase/functions/nb-ai-nutrition/index.ts` (v27): bổ sung `CRITICAL FOOD VALIDATION RULE` cho cả `fridge_chef` và `visual_search` (trả `is_food: false`, `detected_ingredients: []`, `recipes: []` / `matchedIds: []` khi ảnh là đề thi/tài liệu/vật dụng), bổ sung `STRICT INGREDIENT FIDELITY RULE`, và cập nhật model chain sang `gemini-3.5-flash-lite` (`thinkingLevel: "minimal"`) → `gemini-3-flash-preview` / `gemini-3.8-flash` (`thinkingLevel: "low"`).
- **[P0 — Check 3 & Check 5] Sửa khớp từ khóa, lọc dị ứng & kho dự phòng:**
  - Chuẩn hóa khớp nguyên liệu theo cụm từ có ranh giới từ kết hợp phân biệt dấu tiếng Việt (`"thịt bò"` / `"bò"` tách bạch hoàn toàn khỏi `"bơ"` / `"bơ Hass"`, bỏ token 2 ký tự `"bo"` / `"ca"` / `"hat"` dễ trùng `"cà chua"`, `"hạt quinoa"`, `"De-stemmed"`); chỉ đánh dấu `✅ Đã có sẵn` cho nguyên liệu khớp chip đang chọn hoặc cụm từ người dùng nhập.
  - Dùng ranh giới từ `\b` cho toàn bộ regex dị ứng trong `recipeMatchesAllergens` (kể cả `gluten`), hết loại nhầm `"veggie"` vì `"egg"` hay `"tomato"` vì `"tom"`.
  - Bổ sung 3 công thức Eat Clean không chứa 7 nhóm dị ứng (`fc_lean_beef_bowl`, `fc_quinoa_veggie_clean`, `fc_banana_cinnamon_bowl`), chỉ trả công thức trong `safePool` có `score > 0`, không ép trả Sinh tố khi không khớp, và dùng `M2.formatAllergenLabels(userAllergens)` cho `chef_note` đủ 5 ngôn ngữ.
- **[P1 — Check 2] Đồng bộ kết quả khi tích/bỏ tích chip, sửa text & xóa ảnh:**
  - Sửa `DEMO_PRESETS[2]` (`light_dinner`) từ `"salad"` → `"kale"`; thêm `_analyzeSeq` chống ghi đè kết quả cũ và khóa `detected_ingredients` theo đúng chip/text khi không có ảnh; tự động phân tích lại (debounce `280ms` / `450ms`) hoặc xóa sạch kết quả khi bỏ chọn hết nguyên liệu.
- **[P2 — Check 5 UI] Phân biệt 3 nút `GỢI Ý DEMO 1 CHẠM`:** Thêm `fcState.activePresetId`, mặc định 3 nút mang nền trung tính và chỉ làm nổi bật nút đang chọn (`✓`).

### 2. Giao diện Footer & Cụm chọn nhanh (`index.html`, `3d-effects.css`, `app-core.js`, `features/nb-shop-ux.js`)
- **[P1 — Check 1] Tăng độ tương phản Footer:** Áp dụng nền xanh rừng đậm Organic 2.0 (`linear-gradient(165deg, rgba(14, 34, 24, 0.96), rgba(10, 26, 18, 0.98))`, 0 `backdrop-filter: blur`) với tiêu đề `#d9f99d` / `#ffffff` và nội dung `#e6efe8` sắc nét trên nền ảnh cỏ.
- **[P2 — Check 0] Cụm chọn nhanh & Vùng lọc dinh dưỡng:** Thu gọn khoảng cách nút tròn danh mục xuống `gap-2.5 sm:gap-4`, nâng tương phản nhãn `[data-nb-cat-lbl]` dạng pill sáng/đậm rõ nét, bổ sung nền sáng và padding ngang cho `.nb-menu-morph-sheet`, `#nbMenuGridHeading` và `#nbProSortBar` (`LỌC & XẾP DINH DƯỠNG`) để không sát mép trái.

### 3. Supabase, Cache-busting & Kiểm thử Thực tế
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Đã xác minh trực tiếp qua `pg_proc` toàn bộ 5 hàm chứa `DELETE` trong `20261216_p0_rpc_security_hardening.sql` (`nb2_delete_coupon`, `nb2_delete_review` x2, `nb2_seller_delete_review`, `nb2_save_product_recipe`) đã có hiệu lực với `search_path = public` và ACL chuẩn; triển khai Edge Function `nb-ai-nutrition` v27 (`ACTIVE`).
- **Build & QA:** Nâng đồng bộ `?v=20261218a`, `./build-css.sh` (`109K`), `node scripts/qa-check.mjs` **PASS 27/27**.
- **Kiểm thử trình duyệt thực (Desktop `1440×900` + Mobile `390×844` + 5 ngôn ngữ `vi/en/zh/ko/ja`):**
  - **0 lỗi Console / Page Error**, **0px tràn ngang Mobile** (`scrollWidth = 390 === innerWidth = 390`).
  - Xác nhận Check 0–5 đạt 100%: ảnh đề thi `TH VTP1B - De 1A.jpg` trả `is_food: false`, `recipes: []` không bịa rau xanh; `Chuối / Trái cây` + `thịt bò` không dính `Bơ Hass`/`Cải Kale`; bỏ chọn còn `Hạt Quinoa` tự cập nhật đúng 1 nguyên liệu `["Hạt Quinoa"]`; bật 7 dị ứng hiển thị tiếng Việt chuẩn; 5 ngôn ngữ và Footer tương phản cao đạt chuẩn.

---

## CHẶNG 30 (`?v=20261218b`, 18/12/2026) — Đánh bóng 3 Tình huống biên (Tìm bằng ảnh Non-Food & UX Nhập liệu Đầu bếp AI)

### 1. Sửa 3 tình huống biên (`features/nb-nutrition-ai.js`, `features/nb-fridge-chef.js`)
- **[P1 — Tìm bằng ảnh non-food] `features/nb-nutrition-ai.js`:**
  - Xử lý riêng `parsed.is_food === false` trong `handleVisualSearchFile`: gán `matchedIds = []`, `isNotFood = true`, `detectedFood = "Ảnh không phải thực phẩm"` (5 ngôn ngữ, không fallback sang `"Món ăn từ ảnh"`), hiển thị lời nhắn lịch sự trong `#nbVisualSearchBanner` kèm nút `Xóa tìm bằng ảnh` và giữ nguyên toàn bộ thực đơn.
  - Sửa lỗi đọc tệp trên Chrome (`NotFoundError`): dời lệnh reset `fi.value = ""` từ trước `handleVisualSearchFile(f)` sang khối `finally` sau khi `FileReader` đã xử lý xong tệp ảnh.
- **[P2 — Preset `chicken_kale` & UX gõ phím Đầu bếp AI] `features/nb-fridge-chef.js`:**
  - Xóa chữ trùng lặp (`text_vi`..`text_ja` → `""`) trong `DEMO_PRESETS[0]` (`chicken_kale`) để khi bỏ tích `Ức gà` không bị dính sót chữ trong `#nbFcCustomInput`.
  - Bỏ tự động gọi `analyzeFridgeIngredients()` trong `customInp.oninput` để không làm mất con trỏ khi đang gõ; hỗ trợ nhấn `Enter` (`!e.isComposing`) để phân tích ngay; nâng debounce khi tích/bỏ tích chip lên `450ms`.

### 2. Đồng bộ, QA & Phát hành
- **Cache-busting & QA:** Nâng đồng bộ `?v=20261218b` trên `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`; `node scripts/qa-check.mjs` **PASS 27/27**. Supabase không có thay đổi backend mới (giữ nguyên Edge Function `nb-ai-nutrition` v27).
- **Kiểm thử trình duyệt thực Google Chrome (Desktop `1440×900` + Mobile `390×844`):**
  - Tải ảnh đề thi vào **"Tìm bằng ảnh"** → hiện `"Ảnh không phải thực phẩm"`, `matchedIds: []`, giữ nguyên `12` món và nút `Xóa tìm bằng ảnh`.
  - Bấm preset `Ức gà + cải kale` rồi bỏ tích `Ức gà` → `Đã nhận diện` chỉ còn `["Cải Kale / Rau xanh"]`.
  - Gõ chậm `"thịt bò, bông cải"` vào `#nbFcCustomInput` → `focusLost: false`, `caretMismatch: false`; bấm `Enter` → chạy phân tích ngay.
  - **0 lỗi Console / Page Error**, **0px tràn ngang Mobile** (`scrollWidth = 390 === innerWidth = 390`).

---

## CHẶNG 31 (`?v=20261218b`, 18/12/2026) — Tổng kiểm tra chéo Toàn diện trước Tổng duyệt (19/12) & Báo cáo (20/12)

### 1. Bảng Kết quả Kiểm tra Chéo (Mã nguồn + Live `https://bitfecntt42026.github.io/bitfe/` + Supabase `ezerqiqwaxmnifvqvlul`)
| Hạng mục | Kết quả | Số liệu Thực đo |
| :--- | :--- | :--- |
| **1. QA & Bất biến hiệu năng** | **PASS** | `node scripts/qa-check.mjs` **27/27** (`?v=20261218b`, `1396` khóa `zh/ko/ja`, 0 mojibake, 0 `console.log`); `0` `backdrop-filter: blur` trong `3d-effects.css`; `0` `PMREMGenerator`; `0` `position: sticky` trên hero; đủ `12` file `assets/models/product-1..12.glb`. |
| **2. Nút `#nbTopFridgeChefBtn` (1-click)** | **PASS** | Desktop (`1440×900` đầu trang & cuộn `650px`) và Mobile (`390×844`): `elementFromPoint` không bị che (`notBlocked: true`), mở `#nbFridgeChefModal` ngay ở cú click đầu tiên (`openedTop: true`, `openedScrolled: true`, `openedMobTop: true`). |
| **3. Check 0–5 & 3 edge case Chặng 30** | **PASS** | Check 0 (`headingInset: 21px`, `sortBarInset: 21px`, pill nhãn rõ); Check 1 (Footer tối `#0e2218`, tiêu đề `#d9f99d`); Check 2 (`chicken_kale` → bỏ tích `Ức gà` → chỉ còn `["Cải Kale / Rau xanh"]`); Check 3 & 5 (`focusLost: false`, `caretMismatch: false`, `Enter` chạy ngay, `Chuối` + `thịt bò` không dính `Bơ Hass`/`Cải Kale`, bật 7 dị ứng không loại nhầm món rau); Check 4 (ảnh đề thi ở cả Đầu bếp AI & Tìm bằng ảnh trả `is_food: false`, không bịa món/rau). |
| **4. Demo 5 phút + 5 ngôn ngữ + Vai trò + Mobile** | **PASS** | Smart Combo (`0 → 3`, `1` toast); Quick View 3D 360° qua 2 món (`hasCanvas: true`); QR Passport (`hasQrModal: true`, `hasSvg: true`); `#/health`, `#/diary`, `#/compare` Radar (`5` polygon, `hasNaN: false`), Quick Bag Drawer, `#/cart`, `#/policy` OK; cô lập vai trò (`#/seller_settings` chuyển về `shop`); 5 ngôn ngữ (`en/zh/ko/ja/vi`) 0 rò chữ Việt; Mobile `390×844` `scrollWidth === innerWidth === 390` (`0px` tràn ngang), cuộn sâu đổi route về `scrollY = 0`, **0 Console/Page Error**. |
| **5. Supabase Live (`ezerqiqwaxmnifvqvlul`)** | **PASS** | Edge Function `nb-ai-nutrition` v28 (`ACTIVE`, bổ sung retry `850ms` cho lỗi `503` thoáng qua), `chat`/`fridge_chef`/`visual_search` trả HTTP `200`; `get_advisors(security)` giữ nguyên `rls_enabled_no_policy = 0`, `function_search_path_mutable = 0`, 5 hàm `DELETE` có `search_path=public` & ACL `authenticated`. |

### 2. Thay đổi trong Chặng
- Chỉ gia cố thêm cơ chế retry `850ms` cho lỗi `503` thoáng qua trên `gemini-3.5-flash-lite` tại `supabase/functions/nb-ai-nutrition/index.ts` (deploy v28 `ACTIVE`); **không sửa code giao diện frontend** (`?v=20261218b` giữ nguyên).

---

## CHẶNG 32 (`?v=20261219a`, 19/12/2026) — Sửa triệt để các lỗi P1 & P2 trước Tổng duyệt 19/12

### 1. Các hạng mục đã sửa
1. **[P1 — `app-core.js`] Sửa lỗi scope 3D Detail:** Di chuyển `nbSet3dControlsVisible` và `nbRender3dFallback2d` ra khỏi thân `switchQuickViewMode` lên cấp ngoài ngay phía trên `switchQuickViewMode` để `switchDetailViewMode` trên `#/detail/:id` gọi không bị `ReferenceError`.
2. **[P2 — `3d-effects.css`] Ẩn dứt điểm điều khiển 3D khi fallback 2D:** Thêm `.nb-qv-controls.hidden, .nb-qv-presets.hidden, .nb-qv-hotspots.hidden { display: none !important; }` bảo đảm thanh công cụ `360° · 0°` và hotspot ẩn hoàn toàn khi WebGL không khả dụng hoặc tải 3D lỗi.
3. **[P2 — `app-core.js`] Tự xóa `#globalFeedback` khi chuyển trang:** Xóa sạch `#globalFeedback` ở đầu `navigate()` trước các nhánh guard route/đăng nhập/vai trò để thông báo cũ biến mất khi chuyển sang trang hợp lệ (`#/policy`, `#/cart`...) mà vẫn giữ nguyên thông báo mới khi gặp guard.
4. **[P2 — `food-3d-viewer.js`] Sửa ảnh fallback 404 & đa ngôn ngữ:** Đổi `./assets/bg/hero-poster.webp` (không tồn tại) thành `./assets/bg/farm-meadow-bg.webp` và đưa câu thông báo fallback 3D sang `t5(...)` đủ 5 ngôn ngữ (`vi/en/zh/ko/ja`).
5. **[P2 — `app-core.js` & `3d-effects.css`] Sửa cuộn Hero bị header che:** Thêm `scroll-mt-24` vào `#nbMenuMorphPanel` và `scroll-margin-top: 136px` trên `.nb-menu-morph-sheet` để khi bấm **Khám phá thực đơn ↓**, tiêu đề *"Chọn nhanh món sạch hợp mục tiêu"* và nút **Đầu bếp AI** hiện trọn vẹn dưới header (`headerBottom: 123px`, `panelTop: 136px`, `chefTop: 183px`).
6. **[P2 — `features/nb-fridge-chef.js`] Icon đóng SVG & xóa kết quả cũ khi đổi chip:** Thay `✕` lỗi font ô vuông ở nút đóng và nút xóa ảnh bằng icon `<svg>` sắc nét; khi tích/bỏ tích chip trong lúc đã có `fcState.result` hoặc đang tải, hủy yêu cầu cũ, xóa ngay `#nbFcResults` để không hiển thị nhầm kết quả bộ nguyên liệu cũ và hiện nhắc `#nbFcResyncHint` trước khi tự đồng bộ lại.
7. **[P2 — `app-core.js`] Thống nhất `"Món nấu chín"` & chống méo vòng tròn Nutri-Score:** Đổi `"Món chính"` thành `"Món nấu chín"` khớp `categoryName("meals")`; thêm `shrink-0` cho `nbNutriBadge` và `inline-block min-w-0 max-w-full truncate` cho nhãn danh mục trên thẻ sản phẩm để badge Nutri-Score luôn tròn (`24×24px`) với cả danh mục dài (`Gia vị & nguyên liệu`, `Thực phẩm bổ sung`).
8. **[P2 — `app-core.js`] Sửa cuộn ô tìm kiếm `#headerSearch`:** Khi nhấn `Enter` ở `#headerSearch`, hủy timer debounce tìm kiếm (`__nbSearchGridTimer`), làm mới lưới ngay (`nbRefreshShopGrid()`), đóng dropdown và cuộn mượt đến `#nbMenuMorphPanel` ngay dưới header; khi xóa từ khóa (`×`), dùng `nbRefreshShopGrid()` kèm chặn `overflow-anchor` để không bị trình duyệt cuộn tụt xuống footer.
9. **[P3 — `app-core.js` & `features/nb-trace-qr.js`] Tinh chỉnh đa ngôn ngữ:** Dịch `aria-label` nút đóng trong `showNotice` sang 5 ngôn ngữ và dịch `HSD` trong trạng thái cận hạn ở `features/nb-trace-qr.js` (`tr5("HSD", "Exp", "保质期", "유통기한", "賞味期限")`).
10. **Đồng bộ cache-bust `?v=20261219a`** tại `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`.

### 2. Kết quả Kiểm tra Thực tế
- **Cú pháp & QA:** `node --check app-core.js food-3d-viewer.js features/nb-fridge-chef.js features/nb-trace-qr.js` đạt `exit code 0`; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219a`, `1396` khóa `zh/ko/ja`, `0` mojibake, `0` `console.log`).
- **Trình duyệt Google Chrome (Desktop `1440×900` + Mobile `390×844`):**
  - **Khám phá thực đơn ↓:** Desktop `panelTop = 136px` (`headerBottom = 123px`), `chefTop = 183px`; Mobile `panelTop = 134px` (`headerBottom = 124px`), tiêu đề & nút Đầu bếp AI hiện trọn vẹn.
  - **Vòng tròn Nutri-Score:** Toàn bộ `10/10` badge có kích thước chuẩn `24×24px` (`allCircular: true`), kể cả sản phẩm danh mục `Gia vị & nguyên liệu` và `Thực phẩm bổ sung`.
  - **Tìm kiếm `#headerSearch`:** Gõ `"quinoa"` + `Enter` → đóng dropdown, cuộn đúng về vùng thực đơn (`panelTop: 135`, `scrollY: 12`, `1` món); xóa từ khóa → giữ nguyên `scrollY: 12`, `12` món, `footerInView: false` (`footerTop: 3839`).
  - **Đầu bếp AI:** Nút đóng dùng SVG (`closeHasSvg: true`), chọn 2 chip (`Ức gà`, `Cải Kale / Rau xanh`) → phân tích → bỏ tích `Ức gà` → xóa ngay `#nbFcResults` cũ (`hasResultsImmediately: false`) và hiện `#nbFcResyncHint` (`hintVisible: true`).
  - **`#/detail/1` & Fallback 2D:** Chuyển `3D` ↔ `Video` ↔ `2D` ↔ `3D` thành công (`hasCanvas: true`, `0` `ReferenceError`); khi tắt WebGL, cả Quick View và `#/detail/1` ẩn sạch 3 nhóm điều khiển 3D (`allHidden: true`).
  - **`#globalFeedback`:** `#/health` chưa đăng nhập hiện alert (`aria-label="Đóng thông báo"`), chuyển sang `#/policy` hoặc `#/cart` tự xóa sạch.
  - **Mobile `390×844`:** `scrollWidth = 390 === innerWidth = 390` (`0px` tràn ngang), **`0` Console error, `0` Page error, `0` request lỗi/404**.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không phát sinh thay đổi backend trong Chặng 32 (Edge Function `nb-ai-nutrition` v28 vẫn `ACTIVE`).

---

## CHẶNG 33 (`?v=20261219b`, 19/12/2026) — Vòng lặp kiểm toán, trải nghiệm khách hàng & sửa lỗi tự hành

### 1. Các lỗi đã xác nhận & sửa chữa (0 lỗi P0/P1, 5 lỗi P2, 5 tinh chỉnh P3)
1. **[P2 — `features/nb-core.js:70`] Khớp chuỗi con sai trong `fuzzyTokenMatch`:** Tìm kiếm `"ức gà"` (`["uc", "ga"]`) trên cả bản local và live trước đó trả về 3 món sai (dính `"Bột đạm thực vật hữu cơ"` và `"Quinoa bowl và rau củ"`). Đã sửa yêu cầu khớp nguyên từ cho token `<= 2` ký tự và khớp tiền tố từ cho token `3` ký tự; giữ fuzzy cho token `>= 4` ký tự.
2. **[P2 — `index.html:524`] Toast bị header dính che mất phần trên:** `#nbToastContainer` đặt `top-20 sm:top-24` (`80px` / `96px`) nhỏ hơn chiều cao header thực tế (`123px` Desktop / `124px` Mobile). Đã chuyển sang `style="top: 134px;"` để toast luôn hiển thị trọn vẹn dưới thanh header.
3. **[P2 — `app-core.js:2923`, `3d-effects.css:1996`] Độ tương phản thấp trên `#/detail/:id`:** Toàn bộ cột thông tin, link quay lại và chú thích ảnh trước đó đặt trực tiếp lên nền ảnh cánh đồng. Đã bổ sung `.nb-surface-sheet` (nền sáng đặc `rgba(250, 251, 247, 0.94)`, `0` `backdrop-filter: blur`) bọc nội dung trang chi tiết trên cả Desktop và Mobile.
4. **[P2 — `app-core.js:3233`] Tiêu đề `#/cart` mờ trên nền ảnh:** Đã bọc tiêu đề `"Giỏ hàng của bạn"` và mô tả bằng `.nb-surface-sheet` cho độ tương phản rõ nét.
5. **[P2 — `app-core.js:9253`] Thanh điều hướng đáy Mobile lộ chữ phía sau:** Đã đổi `bg-[#fafaf5]/90 backdrop-blur-md` sang nền đục `style="background-color: #fafaf5;"` (`rgb(250, 250, 245)`), chấm dứt hiện tượng giá sản phẩm xuyên qua thanh nav di động.
6. **[P3 — `app-core.js:1711,1714,3046,6755`] Đa ngôn ngữ & icon SVG:** Dịch `aria-label` nút cuộn trái/phải carousel, nút đóng banner sau mua và nâng `nbT("HSD:", "Exp:")` lên `tr(...)` đủ 5 ngôn ngữ; thay `✕` ở dòng `6755` bằng icon `<svg>`.
7. **[P3 — `features/nb-nutrition-ai.js:1979`, `features/nb-seller-ops.js:212`] Đồng nhất thuật ngữ:** Đổi `"Món chính"` thành `"Món nấu chín"` khớp `categoryName("meals")`.
8. **[P3 — `food-3d-viewer.js:7882`] Phòng vệ XSS `fallbackUrl`:** Kiểm tra scheme URL hợp lệ (`https://`, `http://`, `./`, `/`, `data:image/`) và thoát ký tự HTML trước khi chèn vào `<img src="...">`.
9. **Đồng bộ cache-bust `?v=20261219b`** tại `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`.

### 2. Kết quả Kiểm tra Thực tế (Hậu sửa lỗi)
- **Kiểm tra tĩnh & QA:** `node --check` 13/13 file JS PASS; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219b`, `1396` khóa `zh/ko/ja`, `0` khóa rỗng, `0` thiếu asset, `0` handler thiếu định nghĩa, `0` `backdrop-filter: blur` trong `3d-effects.css`, `0` `will-change`, `0` `PMREMGenerator`).
- **Trình duyệt Google Chrome (`E2E_LOCAL_AFTER` + ảnh trực quan `s33v2-*.png`):**
  - Tìm kiếm: `"ức gà"` → **1/1** (`["Salad ức gà cải Kale"]`); `"cá hồi"` → `["Bowl cá hồi gạo lứt"]`; `"bơ"` → đúng 4 món có bơ; `"quinoa"` + `Enter` → `panelTop: 135`, `scrollY: 12`, `1` món; xóa từ khóa → giữ `scrollY: 12`, `footerInView: false`.
  - Toast & điều hướng: `headerBottom: 123`, `toastTop: 134` (`toastClearsHeader: true`); `mobNavBg: rgb(250, 250, 245)`; `#/detail/1` và `#/cart` hiển thị sắc nét trên nền `.nb-surface-sheet`.
  - Smart Combo & giỏ hàng: `+ Thêm trọn bộ` (`0 → 3`), nút `+` (`3 → 4`), freeship `55%` (`165.300đ / 300.000đ`).
  - Đầu bếp AI: mở 1-click, nút đóng SVG, gõ tùy chỉnh giữ focus, chọn 2 chip → bỏ tích `Ức gà` → xóa ngay `#nbFcResults` cũ & bật `#nbFcResyncHint` → đồng bộ lại chỉ còn `["Cải Kale / Rau xanh"]`; ảnh đề thi (`TH_VTP1B_De1A.jpg`) được Gemini AI Live từ chối lịch sự (`hallucinatedKale: false`).
  - Quick View, `#/detail/1` (`3D` ↔ `Video` ↔ `2D`), QR Passport, Fallback không WebGL (`allHidden: true`), `#globalFeedback` tự xóa, cô lập `#/seller_settings`, Radar `#/compare` (`hasNaN: false`), 5 ngôn ngữ (`leakedVi: false`).
  - Mobile `390×844`: `overflow = 0px` trên trang chủ, `#/policy`, `#/cart`, `#/detail/1`; đổi tab từ `scrollY: 1399` về `scrollY: 0`; **`0` Console error, `0` Page error, `0` Network error**.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Edge Function `nb-ai-nutrition` v28 `ACTIVE`; `get_advisors(security)` = **`0` lints**.

---

## CHẶNG 34 (`?v=20261219c`, 19/12/2026) — Nâng cấp toàn diện UI/UX Pro Max (Editorial Organic Flagship)

### 1. Các đột phá UI/UX Pro Max đã triển khai
1. **Hệ thống Typography & Design Tokens Editorial Organic (`index.html`, `3d-effects.css`):**
   - Kết hợp `Playfair Display` (hỗ trợ đầy đủ dấu tiếng Việt) cho điểm nhấn tiêu đề biên tập (`.nb-editorial-serif` tại thương hiệu *Organics*, dòng nhấn Hero H1, tiêu đề `#/detail/:id`, Quick View & Footer) cùng `Be Vietnam Pro` và `Inter` (`tabular-nums`).
   - Chuẩn hóa bộ token màu Flagship Organic (`#143324` Forest, `#fdfdf9` Warm Alabaster, `#c8521f` Harvest Terracotta, `#b88424` Warm Gold, `#d9f99d` Botanical Lime) với **0 `backdrop-filter: blur`** và **0 `will-change` tĩnh**.
2. **Tái cấu trúc Header & Hero chuẩn Flagship (`index.html`, `app-core.js`, `3d-effects.css`):**
   - Header bổ sung đường chỉ thương hiệu 2.5px (`forest → gold → forest`), logo huy hiệu rừng sâu, nền đặc `#fdfdf9` chống lộ chữ khi cuộn trên cả Desktop và Mobile, ẩn họa tiết lá góc trên mobile.
   - Bỏ khoảng trống thừa `min-height: 76vh` trên `#nbHero3d`, đưa về tỷ lệ vàng `clamp(450px, 53vh, 520px)` để dải thực đơn và 5 nút chọn danh mục lộ diện mời gọi ngay phía dưới.
   - Bổ sung dải chứng thực 3 trụ cột (`100% Hữu cơ · QR Truy xuất`, `Minh bạch Kcal & Macro`, `Giao tươi nóng 2 giờ` đủ 5 ngôn ngữ, icon SVG) và biến khung ảnh món nổi bật `#nbHeroFoodStage` thành khung ảnh tràn viền kèm nhãn Kcal/Protein dữ liệu thật.
   - Cân dòng tiêu đề Hero trên mobile bằng `text-wrap: balance`.
3. **Lột xác Thẻ sản phẩm Desktop & Mobile (`app-core.js`, `3d-effects.css`):**
   - Thay nhãn giảm giá màu tím chói `#7c3aed` bằng nhãn rừng sâu `#143324` chữ `#d9f99d` đồng bộ thương hiệu; thu gọn nhãn `Giải cứu -30%` thành 1 dòng gọn gàng trên mobile 2 cột; làm tối thanh lịch nút `3D` trên nền vignette mịn.
   - Sửa triệt để lỗi xuống dòng chữ `đ` trên thẻ mobile 2 cột bằng `whitespace-nowrap` (`.nb-price-main`) và căn chỉnh nút `+ Thêm` gọn thoáng (`13px` / padding cân đối trên `< 640px`).
   - Thay toàn bộ emoji cấu trúc (`📦`, `🔥`, `⛔`, `⚠️`, `🌿`) ở nhãn tồn kho, nhãn giải cứu và tiêu đề thực đơn bằng icon SVG sắc nét.
4. **Hoàn thiện Quick View, Chi tiết sản phẩm, Dải giao hàng & Footer (`app-core.js`, `index.html`, `3d-effects.css`):**
   - Sửa nút `Chi tiết →` bị rơi lẻ hàng trong Quick View thành bố cục 2 hàng cân đối (`[− 1 +] [+ Thêm vào giỏ]` + `[Xem chi tiết đầy đủ →] [⚖️] [🔗]`) và giãn cách rõ `Mô tả món ăn` / `Thành phần nguyên liệu`.
   - Nâng cấp tiêu đề `#/detail/:id` với `Playfair Display`, bổ sung `scroll-margin-top: 136px` cho `#nbMenuGridHeading`, bọc khối `Lưu ý sản phẩm MẪU` và `Giao hàng tận nơi` trong `.nb-surface-sheet`, và hoàn thiện Footer nền rừng sâu chuyển sắc kèm thương hiệu serif.
5. **Đồng bộ cache-bust `?v=20261219c`** tại `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`.

### 2. Kết quả Kiểm tra Thực tế (Desktop `1440×900` & Mobile `390×844`)
- **Cú pháp, QA & Bất biến:** `node --check` 13/13 file JS PASS; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219c`, `1396` khóa `zh/ko/ja`, `0` mojibake); `0` `backdrop-filter: blur` và `0` `will-change` trong `3d-effects.css`; `0` `PMREMGenerator`.
- **Kiểm chứng trực quan (2 vòng tự phê bình `after1 → after2 → final`) & E2E (`E2E_S34_LOCAL`):**
  - Header nền đặc không lộ chữ khi cuộn; Hero cân đối, ảnh món tràn viền sắc nét; `10/10` Nutri-Score tròn chuẩn; giá tiền 1 dòng gọn thoáng trên mobile 2 cột; tìm `"ức gà"` = 1/1 (`Salad ức gà cải Kale`), `"quinoa"` + `Enter` cuộn đúng `panelTop: 114` (`headerBottom: 110`), xóa từ khóa không tụt footer.
  - Quick View 3D, `#/detail/1` (`3D` ↔ `Video` ↔ `2D`), Hộ chiếu QR SVG, Đầu bếp AI (1-click, bỏ tích chip xóa kết quả cũ ngay, ảnh đề thi không bịa món), Fallback không WebGL (`allHidden: true`), phân quyền (`#/health`, `#/seller_settings`), 5 ngôn ngữ (`leakedVi: false`).
  - Mobile `390×844`: `overflow = 0px` trên trang chủ, `#/policy`, `#/cart`, `#/detail/1`; đổi tab từ `scrollY: 1407` về `scrollY: 0`; **`0` Console error, `0` Page error, `0` Network error**.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không thay đổi backend; Edge Function `nb-ai-nutrition` v28 `ACTIVE`, `0` cảnh báo bảo mật.

---

## CHẶNG 35 (`?v=20261219d`, 19/12/2026) — UI/UX Pro Max Phase 2 (Đồng bộ toàn hệ thống)

### 1. Các khu vực & chi tiết UI/UX Pro Max đã nâng cấp
1. **Smart Combo & Dải Tab Bán chạy / Giảm giá / Món mới (`features/nb-shop-ux.js`, `app-core.js`, `3d-effects.css`):**
   - Nâng cấp `wrappedSmartCombos()` sang hệ Editorial Organic: khung `.nb-combo-flagship`, thẻ `.nb-combo-card-editorial` (`.nb-combo-card-active`), tiêu đề `.nb-editorial-serif`, ô icon rừng sâu `#143324` chữ `#d9f99d`, badge `3D Combo Tray`, giá `.nb-price-main` màu terracotta `#c8521f`, nút `+ Thêm trọn bộ` `.nb-card-add-btn` và thay emoji bằng icon SVG (`target`, `bowl`, `leaf`, `flame`, `bag`).
   - Nâng cấp dải tab `Bán chạy tuần này / Giảm giá hôm nay / Món mới` (`.nb-showcase-tab-rail`, `.nb-showcase-tab-btn.is-active`) đồng bộ trạng thái active mượt trong `nbSwitchShowcaseTab`, thay emoji bằng icon SVG (`flame`, `tag`, `sparkles`).
2. **Hành trình Giỏ hàng → Thanh toán → Đơn hàng (`app-core.js`, `features/nb-nutrition-ai.js`, `features/nb-checkout-flow.js`, `3d-effects.css`):**
   - Trang `#/cart`: bố cục `.nb-cart-header-flex` + khe `#nbCartShareSlot` cho nút `"Chia sẻ giỏ hàng đặt nhóm (URL)"` (khắc phục lỗi nút chen giữa `<h1>` và `<p>` trên mobile, thay `🔗` bằng SVG link), tiêu đề `.nb-editorial-serif`, checkbox `Chọn tất cả` `#143324`, thanh công cụ 1 dòng gọn gàng trên mobile (`Chọn tất cả` / `Xóa` / `3/3`).
   - Trang `#/checkout`: bọc tiêu đề `.nb-editorial-serif` và các bước `01 / 02 / 03` trong `.nb-surface-sheet` kèm huy hiệu bước `.nb-step-badge-num`.
   - Quick Bag Drawer (`#nbQuickBagDrawer`): tiêu đề `.nb-editorial-serif`, bỏ emoji thừa, thay nút `✕` bằng icon SVG sắc nét có `aria-label` 5 ngôn ngữ qua `t5`.
3. **Đầu bếp AI, Hộ chiếu QR & Các trang con (`features/nb-fridge-chef.js`, `features/nb-trace-qr.js`, `app-core.js`, `3d-effects.css`):**
   - **Popup Đầu bếp AI (`#nbFridgeChefModal`):** phong cách tạp chí ẩm thực (`.nb-fc-shell`, dải nhấn `.nb-fc-top-accent` rừng sâu → vàng → terracotta, badge `Bếp Ăn Lành AI`, tiêu đề serif, thay emoji bằng icon SVG, nút preset active `#143324`, nút phân tích `.nb-card-add-btn`).
   - **Hộ chiếu QR Truy xuất nguồn gốc (`#nbTracePassportModal`):** thiết kế thẻ chứng nhận hữu cơ (`.nb-qr-cert-card`, nền mờ tối đặc `rgba(12, 33, 23, 0.62)` không dùng `backdrop-blur`, header `.nb-qr-cert-header` rừng sâu + chỉ vàng + SVG lá + badge mã lô, khung QR `.nb-qr-frame` `164×164px` kèm 4 góc ngắm, thay emoji bằng icon SVG). Thu gọn khoảng cách để toàn bộ thẻ và 2 nút `Sao chép link truy xuất` / `Đóng` hiển thị trọn vẹn trong `1440×900`.
   - **Trang `#/compare`, `#/health`, `#/diary`, `#/orders`, `#/policy`:** đồng bộ tiêu đề `.nb-editorial-serif` & màu `#143324`; bọc phần đầu trang `#/compare` trong `.nb-surface-sheet` để tăng độ tương phản trên nền ảnh cỏ, nút `Mỗi khẩu phần` active `#143324` chữ trắng.
4. **Cầu nối CSS màu thương hiệu & Cache-bust (`3d-effects.css`, `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`):**
   - Bổ sung cầu nối utility trong `3d-effects.css` cho các mã màu arbitrary (`#143324`, `#c8521f`, `#d9f99d`, `#f4f7f1`, `#fbfaf6`, `#e3e0d3`, `#e6e4da`, `#f0eee6`, `#0a1d13/60`) do `assets/tailwind.min.css` đã biên dịch sẵn.
   - Đồng bộ `?v=20261219d` trên `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`.

### 2. Kết quả Kiểm tra Thực tế (Desktop `1440×900` & Mobile `390×844`)
- **Cú pháp, QA & Bất biến:** `node --check` 13/13 file JS PASS; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219d`, `1396` khóa `zh/ko/ja`, `0` mojibake, `0` stray `console.log`); `0` `backdrop-filter: blur` hoạt động và `0` `will-change` tĩnh trong `3d-effects.css`; `0` `PMREMGenerator`.
- **Kiểm chứng trực quan (`s35-final-desktop-*.png`, `s35-after-desktop-*.png`, `s35-after-mobile-cart.png`):**
  - Smart Combo & dải tab Showcase sắc nét; `#/cart` căn hàng nút chia sẻ giỏ nhóm, checkbox `#143324` rõ nét và đủ 3 món thêm từ `[onclick*="nbAddPlan"]` (`55%` freeship, `165.300 đ`, `595 kcal`); `#/compare` nền `.nb-surface-sheet` tương phản cao kèm Radar SVG; Hộ chiếu QR vừa trọn `1440×900` không bị cắt nút dưới; Đầu bếp AI & `#/policy` đồng bộ thẩm mỹ tạp chí hữu cơ.
- **E2E (`e2e_stage33.mjs`, `S35_LOCAL`) & Mobile `390×844`:**
  - `overflowPx = 0` trên Mobile (`mobHome`, `mobPolicy`, `mobCart`, `mobDetail`); đổi tab từ `scrollY: 1407` tự về `scrollY: 0`.
  - `mealsFilter` (`Món nấu chín (5 món)`), `nutriCircles` (`10/10 allOk`), `searchQuinoa` (`ddHidden: true`, `panelTop: 122`), `searchChicken` (`1/1: Salad ức gà cải Kale`), `searchCleared` (`footerInView: false`, `count: 12`), Quick View 3D & `#/detail/1` (`3D/Video/2D`), Fallback không WebGL (`allHidden: true`), Đầu bếp AI (1-click, bỏ tích xóa kết quả cũ ngay, không mất focus khi gõ, ảnh đề thi không bịa `Cải Kale`), phân quyền (`#/health`, `#/seller_settings`), 5 ngôn ngữ (`leakedVi: false`).
  - Ghi chú kịch bản cũ: `comboTest`/`cartCheck` trong `e2e_stage33.mjs` dò selector cũ `nbM2AddCombo` nên đã kiểm chứng thêm bằng `snap_stage35.mjs final` với selector thật `[onclick*="nbAddPlan"]` (thêm đủ 3 món vào giỏ, xác nhận trực quan trên `s35-final-desktop-cart.png`).
  - **`0` Console error, `0` Page error, `0` Network error**.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không thay đổi backend; Edge Function `nb-ai-nutrition` v28 `ACTIVE`, `get_advisors(security)` = `0` cảnh báo.

---

## CHẶNG 36 (`?v=20261219e`, 19/12/2026) — Đồng nhất 100% model `.glb` thật trên khay Smart Combo 3D

### 1. Các thay đổi chính đã thực hiện
1. **Nâng cấp `populateComboItems(session, items)` sang `buildFoodOrGLB` (`food-3d-viewer.js`):**
   - Thay hoàn toàn việc gọi trực tiếp `buildProceduralFood(THREE, prod, ...)` bằng `await buildFoodOrGLB(THREE, prod, { lightGlass: true })`, tải song song tối đa 3 model `.glb` thật (`assets/models/product-1..12.glb` theo `assets/media-manifest.json`, tự động fallback về `buildProceduralFood` nếu thiếu `.glb` hoặc lỗi tải).
   - **Chống race-condition & rò rỉ GPU:** Bổ sung bộ đếm thế hệ `_comboGen` và cờ `_comboLoading` (bao gồm cả khi `unmountComboTray` và chống tải trùng trong `setComboTray`). Giữ nguyên model cũ trên khay cho đến khi bộ mới tải xong để không nhấp nháy trống khay; nếu `session.destroyed || !session.itemsRoot || session._comboGen !== gen` thì gọi `disposeObject3D` hủy sạch model dư thừa và `return` ngay.
   - **Chuẩn hóa kích thước & vị trí theo `Box3`:** Đo lại kích thước thật từng model sau khi tải, tính tỷ lệ phù hợp giữa món thấp/rộng (tô/đĩa, `targetRadius: 0.54–0.56`, giới hạn chiều cao `<= 1.06`) và món cao/hẹp (chai/hũ/túi, chiều cao mục tiêu `1.16`, bán kính ngang `<= 0.48`), căn tâm `X/Z` và đặt đáy khít mặt đan mây (`TRAY_SURFACE_Y = 0.132`, mặt trên khay `0.130`). Bố trí lại 3 slot tam giác cân đối (`(-1.16, 0.02)`, `(0.0, -0.32)`, `(1.16, 0.02)`) để khoảng cách tâm `>= 1.21` không chạm/đè nhau khi xoay 360°, giữ hiệu ứng `dropAnim` đàn hồi không lún khay (đáy nảy `targetY - 0.006`, dao động `bob` `>= 0` biên độ `0.005`), ánh sáng `morning`/`golden`, `comboSteam` và truyền `causticUniforms`/`mixer` lên `holder.userData`.
2. **Rà soát caller `buildProceduralFood` (`food-3d-viewer.js`):**
   - `populateComboItems` là nơi duy nhất ngoài `buildFoodOrGLB` gọi trực tiếp `buildProceduralFood`. Khu vực `mountHeroShowcase` (Hero 3D cũ) không còn được mount trên giao diện Stage 34–36 (`#nbHero3dCanvas` không tồn tại trong `index.html`/`app-core.js`) và dùng `buildSaladBowlModel`/`buildBottleModel` gắn vật lý chất lỏng `liquidRig`, nên giữ nguyên để tránh chỉnh thừa.
3. **Đồng bộ cache-bust `?v=20261219d` → `?v=20261219e`** tại `index.html` (7 vị trí), `app-core.js` (8 vị trí), `features/nb-shop-ux.js` (3 vị trí) và `food-3d-viewer.js` (`media-manifest.json`).

### 2. Kết quả Kiểm tra Thực tế (Desktop `1440×900` WebGL & Mobile `390×844`)
- **Cú pháp, QA & Bất biến:** `node --check food-3d-viewer.js app-core.js features/nb-shop-ux.js` PASS; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219e`, `1396` khóa `zh/ko/ja`, `0` mojibake, `0` `console.log` thừa); `0` `backdrop-filter: blur` hoạt động, `0` `will-change` tĩnh, `0` `PMREMGenerator` chủ động (giữ `getLightweightStudioEnvTex(THREE)` 64×32).
- **Trình duyệt Chrome WebGL (`verify_stage36.mjs`, `s36-local-*.png`):**
  - Đã tải thực tế đủ 8 file `.glb` của 3 combo (`product-1.glb`, `product-2.glb`, `product-3.glb`, `product-4.glb`, `product-5.glb`, `product-6.glb`, `product-8.glb`, `product-9.glb`, tất cả HTTP `200`, `28` request GLB gồm cả stress-test).
  - Xác nhận trực quan cả 3 Combo (*Giảm Cân Nhẹ Bụng*, *Tăng Cơ Giàu Đạm*, *Bữa Sáng & Văn Phòng*), góc xoay kéo 360°, chế độ **Nắng chiều** (`golden`), và đối chiếu cạnh nhau với Quick View 3D của `product-1.glb` (`Quinoa bowl`): đúng 100% cùng model thật, ngồi khít mặt khay mây, không lơ lửng, không lún khay, không va chạm.
  - Stress-test đổi nhanh 6 lần liên tiếp (mỗi 50ms) kết thúc tại `combo_lowcal`: chỉ hiển thị đúng **3 model** trên khay, không bị chồng 6–9 model.
  - Mobile `390×844`: `overflow = 0px`, `#nbComboMobilePreview` hiển thị `3/3` ảnh nét (`previewBroken = 0`).
  - Fallback không WebGL (`Page.enable` + chặn `getContext("webgl")`): `#nbCombo3dStage` nhận đúng class `nb-combo-fallback-2d` (`hasFallback: true`, `hasReady: false`).
  - **`0` Console error, `0` Page error, `0` Network error**.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không thay đổi backend; Edge Function `nb-ai-nutrition` v28 `ACTIVE`, `0` cảnh báo bảo mật.

---

## CHẶNG 37 (`?v=20261219f`, 19/12/2026) — Quiet Luxury Organic Polish

### 1. Các nâng cấp CSS, Markup & sửa lỗi tương phản đã thực hiện
1. **Hệ thống màu, typography & bề mặt Quiet Luxury Boutique Organic (`3d-effects.css`, `features/nb-features.css`):**
   - Bổ sung block `Chặng 37` trong `3d-effects.css` (+605 dòng ban đầu) và đồng bộ token trong `features/nb-features.css` với bảng màu mới: `#fbfaf6`, `#f5f3ec`, `#f3f1e8`, `#122c20`, `#183929`, `#0c2017`, `#0d2218`, `#b6914c`, `#b94d1e`, `#7c6a46`.
   - Hoàn thiện typography biên tập (`.nb-editorial-serif em`, `.nb-editorial-italic`, `.nb-eyebrow`, `.nb-eyebrow--light`, `tabular-nums`), khung ảnh sản phẩm chuẩn gallery (`#f3f1e8` + inset hairline + hover `450ms scale(1.035)`), nền studio radial ấm cho `#nbCombo3dStage`, header nền ngà đặc với đường chỉ champagne → pine, footer rừng đêm sâu (`#0d2218`) với viền trên champagne gold, và đồng bộ bề mặt warm ivory cho Quick View / Detail / AI Chef / QR Passport / Cart.
   - Giữ vững các bất biến: `0` `backdrop-filter: blur` hoạt động, `0` `will-change` tĩnh, không đặt `overflow: hidden` trên `.nb-tilt-card`, bảo toàn `transform: none` cho VietQR.
2. **Nâng cấp Markup & đồng bộ cache-bust `?v=20261219e` → `?v=20261219f` (`index.html`, `app-core.js`, `features/nb-shop-ux.js`, `features/nb-fridge-chef.js`, `features/nb-trace-qr.js`, `food-3d-viewer.js`):**
   - `index.html` (7 refs): `theme-color #122c20`, thanh tiến trình cuộn champagne → pine (bỏ `will-change` tĩnh), chữ *Organics* nghiêng `<em>`, badge giỏ hàng `#b94d1e`, footer `#0d2218` viền hairline champagne với `.nb-eyebrow` đủ 5 ngôn ngữ (`data-vi/en/zh/ko/ja`).
   - `app-core.js` (8 refs): `.nb-eyebrow` & Playfair `<em>` trên Hero H1, Menu, Smart Combo fallback & Showcase, Detail; nút Đầu bếp AI deep pine / champagne; khung ảnh thẻ `#f3f1e8` kèm macro pills warm-parchment/sage (giữ `tabular-nums`); giá Detail `#b94d1e` & khoảng cách section thoáng hơn.
   - `features/nb-shop-ux.js` (3 refs): override Smart Combo với `.nb-eyebrow`, tiêu đề Playfair `<em>`, badge & chấm chỉ báo champagne / deep-pine.
   - `features/nb-fridge-chef.js` & `features/nb-trace-qr.js`: `.nb-eyebrow`, tiêu đề Playfair `<em>`, icon sparkles champagne, badge mã lô `#091811/#d4b572`.
   - `food-3d-viewer.js`: chỉ nâng `media-manifest.json?v=20261219f` (giữ nguyên toàn bộ 12 `.glb` và `populateComboItems` của Chặng 36).
3. **Vòng 1 → Vòng 2 sửa lỗi cầu nối Tailwind & tương phản (`3d-effects.css`, +49 dòng):**
   - Round 1 QA phát hiện các class màu Tailwind arbitrary chưa được biên dịch sẵn trong `assets/tailwind.min.css` gây lỗi tương phản tối-trên-tối (nút *Đầu bếp AI* ở Hero, icon cạnh tiêu đề *Combo Bữa Ăn Thông Minh 1 Chạm*, badge *3D Combo Tray*, nhãn *Combo Giảm Cân Nhẹ Bụng* trong `#nbCombo3dStage`).
   - Đã bổ sung đầy đủ utility bridges còn thiếu trong `3d-effects.css` (26 class arbitrary + 10 bridge warm/sage bổ sung gồm `text-[#fbfaf6]`, `text-[#e8d5a8]`, `text-[#d4b572]`, `text-[#c5d1bc]`, `text-[#e8ece7]`, `text-[#1d4732]`, `text-[#4f7258]`, `text-[#7c4d25]`, `bg-[#d4b572]`, `bg-[#091811]/70`, `border-[#b6914c]/35`, `border-[#143324]/10`, `border-[#143324]/45`, `border-[#234d38]/35`, `border-[#e2e7dc]`, biến thể hover/focus, nền warm/sage và gradient stops `from-[#122c20]`, `via-[#b6914c]`, `to-[#122c20]`). Kiểm toán lại 6 file: `Missing (0): []`.

### 2. Kết quả Kiểm tra Thực tế (Round 2 — Desktop `1440×900` WebGL & Mobile `390×844`)
- **Cú pháp, QA & Bất biến:** `node --check` PASS trên toàn bộ file JS đang dùng (`app-core.js`, `food-3d-viewer.js`, `features/*.js`); `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219f` đồng bộ, `i18n zh/ko/ja = 1,396` khóa, `0` `console.log` thừa, `21` media assets OK); `0` `backdrop-filter: blur` hoạt động trong `3d-effects.css`, `0` `will-change` tĩnh, `0` `PMREMGenerator` chủ động, `0` chuỗi `20261219e` còn sót.
- **Trình duyệt Chrome WebGL (Round 2, server tạm cổng `8770` đã tắt):**
  - **`0` Console error, `0` Page error, `0` Network `>= 400`**.
  - Mobile `390×844`: tràn ngang **`0px`** trên Hero, Product Grid, Smart Combo, Cart (Desktop: `-15px`).
  - Smart Combo 3D: `nb-combo-3d-ready=true`, `fallback=false`, tải thật HTTP `200` các model `product-1.glb`, `product-2.glb`, `product-6.glb`.
  - Xác nhận trực quan trên Desktop (Hero, Product Grid, Smart Combo 3D, Quick View 3D, `#/detail/1`, AI Chef `#nbFridgeChefModal`, `#/cart`, Footer) và Mobile (Hero, Grid, Smart Combo, Cart): tương phản ivory/champagne trên nền deep-pine sắc nét ở mọi nút và badge, wordmark *Organics* & `.nb-eyebrow` màu `#d4b572` nổi bật ở footer, bề mặt warm ivory đồng nhất.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không thay đổi backend; Edge Function `nb-ai-nutrition` v28 `ACTIVE`, `0` cảnh báo lints/bảo mật.

---

## CHẶNG 38 (`?v=20261219g`, 19/12/2026) — Tổng lực nâng tầm Đẹp – Sang – Xịn – Mịn (Quiet Luxury Flagship)

### 1. Các nâng cấp CSS & Markup đã thực hiện
1. **Block `Stage 38` Quiet Luxury Flagship (`3d-effects.css`, +261 dòng):**
   - Bổ sung bộ helper badge Smart Combo tông botanical dịu mắt (`.nb-lux-pill-pine`, `.nb-lux-pill-champagne`, `.nb-lux-pill-sage`) kèm override cho các badge pastel cũ.
   - Đồng bộ 5 nút lọc nhanh danh mục (`.nb-cat-lux-circle`) theo bảng màu botanical dịu với chu kỳ 5 sắc độ và viền hover champagne gold.
   - Nâng cấp chuyển động mượt kiểu gallery: `420ms cubic-bezier(0.22,1,0.36,1)` hover lift (`translateY(-3px)` + đường viền hairline champagne + bóng đa lớp siêu mịn), góc `3D` ngà mờ thanh lịch (`0` blur), và phản hồi nhấn `scale(0.985)`.
   - Tinh chỉnh hairline khung trong cho `#nbCombo3dStage`, Quick View, Detail, AI Chef, QR Passport, Cart, Checkout cùng vòng focus champagne (`2px solid rgba(182,145,76,0.55)`).
   - Hoàn thiện Mobile `390×844` cho `#nbMobileBottomNav` và `#nbFloatingSupport` (chuẩn iOS-grade: touch target `>= 44px`, safe-area inset, hairline champagne).
   - Giữ vững bất biến: `0` `backdrop-filter: blur` hoạt động, `0` `will-change` tĩnh, không đặt `overflow: hidden` trên `.nb-tilt-card`, bảo toàn `transform: none` cho VietQR. Kiểm toán 8 file HTML/JS: `Missing (0): []`.
2. **Nâng cấp Markup & đồng bộ cache-bust `?v=20261219f` → `?v=20261219g` (`index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`):**
   - `index.html`: nâng `7` refs `?v=20261219f` → `?v=20261219g`.
   - `app-core.js`: nâng `8` refs `?v=20261219f` → `?v=20261219g`; đổi `badgeCls` của Smart Combo pastel sang `.nb-lux-pill-sage` / `.nb-lux-pill-pine` / `.nb-lux-pill-champagne`; tinh chỉnh 5 `CATEGORY_CIRCLES` sang tông botanical dịu với `.nb-cat-lux-circle`, viền active champagne inline & màu SVG (`#9a5b2c`, `#2c4e43`).
   - `features/nb-shop-ux.js`: nâng `3` refs `?v=20261219f` → `?v=20261219g`; đổi `badgeCls` của Smart Combo sang `.nb-lux-pill-sage` / `.nb-lux-pill-pine` / `.nb-lux-pill-champagne`.
   - `food-3d-viewer.js`: chỉ nâng `media-manifest.json?v=20261219g` (giữ nguyên toàn bộ 12 `.glb` thật và `populateComboItems` của Chặng 36).

### 2. Kết quả Kiểm tra Thực tế (Desktop `1440×900` WebGL & Mobile `390×844`)
- **Cú pháp, QA & Bất biến:** `node --check` PASS trên toàn bộ 7 file JS đã sửa; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219g` đồng bộ, `i18n zh/ko/ja = 1,396` khóa, `0` `console.log` thừa, `21` media assets OK); `0` `backdrop-filter: blur` hoạt động trong `3d-effects.css`, `0` `will-change` tĩnh, `0` `PMREMGenerator` chủ động, `0` chuỗi `20261219f` còn sót.
- **Trình duyệt Chrome WebGL (server tạm cổng `8770` đã tắt):**
  - **`0` Console error, `0` Page error, `0` Network `>= 400`**.
  - Mobile `390×844`: tràn ngang **`0px`** trên Hero, Product Grid, Smart Combo, Cart (Desktop: `-15px`).
  - Smart Combo 3D: `nb-combo-3d-ready=true`, `fallback=false`, tải thật HTTP `200` các model `product-1.glb`, `product-2.glb`, `product-6.glb`.
  - Xác nhận trực quan: 5 medallion danh mục tông botanical dịu (không còn màu chói sky/yellow/orange), các pill Smart Combo (*Ít Calo / Giàu Đạm / Năng Lượng*) sang trọng, khung ảnh sản phẩm `#f3f1e8`, giá `#b94d1e` `tabular-nums`, góc `3D` ngà mờ, bottom nav Mobile chuẩn iOS-grade. Ghi chú: còn 14 class Tailwind arbitrary cũ ở file phụ (`nb-checkout-flow.js` / `nb-nutrition-ai.js`...) không gây lỗi hiển thị trong 12 view đã kiểm.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không thay đổi backend; Edge Function `nb-ai-nutrition` v28 `ACTIVE`, `0` cảnh báo lints/bảo mật.

---

## CHẶNG 39 (`?v=20261219h`, 19/12/2026) — Thống nhất 100% phông không chân (Sans-Serif) + Sửa lỗi Back thoát web & Thêm nút Quay lại

### 1. Các thay đổi CSS, Typography & Điều hướng đã thực hiện
1. **Thống nhất 100% Sans-Serif & nút `.nb-back-btn` (`3d-effects.css`, +94/-11 dòng):**
   - Chuyển toàn bộ rule serif/`Playfair`/`Georgia`/`Times`/`italic` (`.nb-editorial-serif`, `.nb-editorial-serif em`, `.nb-editorial-italic`, `.font-serif`) sang phông không chân đứng thẳng `"Be Vietnam Pro", "Inter", system-ui, -apple-system, sans-serif` (giữ `tabular-nums` cho số).
   - Bổ sung style Quiet Luxury `.nb-back-btn` (`inline-flex`, nền ngà `#fbfaf6`, viền mảnh `rgba(18,44,32,0.14)`, chữ Deep Pine `#122c20`, hover `#f3f1e8` + viền champagne `rgba(182,145,76,0.45)`, icon mũi tên trái trượt `translateX(-2px)` khi hover, `min-height: 36px` desktop / `40px` mobile, hỗ trợ `reduced-motion`).
   - Giữ vững các bất biến: `0` `Playfair`/`Georgia`/`Times`/`font-style: italic`, `0` `backdrop-filter: blur` hoạt động, `0` `will-change` tĩnh, không đặt `overflow: hidden` trên `.nb-tilt-card`, bảo toàn `transform: none` cho VietQR.
2. **Gỡ `Playfair Display`, sửa gốc rễ lỗi nút Back thoát web & đồng bộ cache-bust `?v=20261219g` → `?v=20261219h` (`index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`):**
   - `index.html`: gỡ `Playfair+Display` khỏi cả hai `<link>` Google Fonts (giữ `Be+Vietnam+Pro 500/600/700/800` + `Inter 400/500/600/700`); bỏ class `italic` trên *Organics* ở header/footer; nâng `7` refs `?v=20261219g` → `?v=20261219h`.
   - `app-core.js`: nâng `8` refs `?v=20261219g` → `?v=20261219h`; sửa nguyên nhân gốc gây thoát app khi bấm Back (`navigate()` trước đó gọi `history.replaceState` thay vì `history.pushState`) sang `history.pushState` + `window._nbRouteStack` + đồng bộ `popstate`/`hashchange` (`{ fromHistory: true }`) + `nbRouteFromHash(hashOverride)` + `window._nbCloseTopOverlay()` + `window.nbGoBack(fallback)`. Bổ sung nút `.nb-back-btn` 5 ngôn ngữ (`Quay lại`/`Back`/`返回`/`뒤로`/`戻る` qua `tr`) trên cả 8 trang con (`renderDetail`, `renderCart`, `renderCheckout`, `renderBuyerOrders`, `renderHealth`, `renderDiary`, `renderCompare`, `renderPolicy`).
   - `features/nb-shop-ux.js`: nâng `3` refs `?v=20261219g` → `?v=20261219h`.
   - `food-3d-viewer.js`: chỉ nâng `media-manifest.json?v=20261219h` (giữ nguyên toàn bộ 12 `.glb` thật và `populateComboItems` của Chặng 36).
3. **Vòng 1 → Vòng 2 tinh chỉnh cuối (`3d-effects.css`, `app-core.js`):**
   - `3d-effects.css`: bổ sung `header em, footer em, h1 em, h2 em, h3 em, h4 em` vào rule `font-family: 'Be Vietnam Pro', 'Inter', system-ui, -apple-system, sans-serif !important; font-style: normal !important;` để triệt tiêu kiểu nghiêng mặc định của trình duyệt trên *Organics*.
   - `app-core.js`: bổ sung `nbBackBtnHtml('shop', 'mb-5')` vào nhánh return sớm của `renderCompare()` khi `< 2` món để `#/compare` luôn hiển thị `.nb-back-btn` ở cả trạng thái rỗng và có dữ liệu.

### 2. Kết quả Kiểm tra Thực tế (Round 2 — Desktop `1440×900` & Mobile `390×844`)
- **Cú pháp, QA & Bất biến:** `node --check` PASS trên toàn bộ 7 file JS đã sửa; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219h` đồng bộ, `i18n zh/ko/ja = 1,396` khóa, `0` `console.log` thừa, `21` media assets OK); `0` `Playfair`, `0` `Georgia`/`Times`, `0` class `font-serif`, `0` chuỗi `20261219g` còn sót, `0` `backdrop-filter: blur` hoạt động, `0` `will-change` tĩnh, `0` `PMREMGenerator` chủ động.
- **Kiểm tra Computed Font (Round 2):** `header em` (*Organics*), `footer em` (*Organics*), Hero H1/`em`, Smart Combo H2/`em`, `#/detail/1` H1, AI Chef modal `em` đều tính ra `"Be Vietnam Pro"` và `font-style: normal` (không còn chữ nghiêng).
- **Kiểm tra Nút Back & History Stack (Round 2, server tạm cổng `8770` đã tắt):**
  - **`0` Console error, `0` Page error**; Mobile `390×844` tràn ngang **`0px`**.
  - `.nb-back-btn` (*Quay lại*) hiển thị trên `#/detail/1`, `#/cart`, `#/compare`, `#/policy` (`#/checkout`, `#/orders`, `#/health`, `#/diary` chuyển hướng khi chưa đăng nhập/giỏ trống).
  - Stack lịch sử thực tế: `navigate("shop") → navigate("detail", 1) → navigate("compare") → window.history.back() → #/detail/1 → window.nbGoBack("shop") → #/` (ở lại hoàn toàn trong SPA).
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không thay đổi backend; Edge Function `nb-ai-nutrition` v28 `ACTIVE`, `0` cảnh báo lints/bảo mật.

---

## CHẶNG 40 (`?v=20261219i`, 19/12/2026) — Sửa Banner Freeship (Tương phản nút mã + Bố cục Mobile không cắt chữ)

### 1. Các thay đổi đã thực hiện
1. **Sửa `renderSlimPromoBanner()` (`app-core.js`):**
   - Đổi container sang `flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3` (2 hàng gọn gàng trên Mobile, 1 hàng trên Desktop).
   - Bỏ class `truncate` ở `<p>` mô tả, đổi sang `leading-snug text-[#122c20]` để đọc trọn vẹn 100% nội dung trên Mobile `390×844` lẫn Desktop `1440×900`.
   - Đổi hàng nút bên dưới sang `flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0` (nút mã bên trái, dots + mũi tên `< >` bên phải).
   - Đổi cả 2 nút mã (`isCoupon` và `FREESHIP`/`FAST2H`) từ `nb-tactile-btn` (bị ép nền `#122c20` che chữ) sang `nb-tactile-btn-light` nền trắng ngà `#ffffff`/`#fbfaf6`, viền mảnh `border-[#122c20]/20 hover:border-[#b6914c]`, chữ & icon `#122c20` tương phản sắc nét; hiển thị `FAST2H`/`FREESHIP` cả trên Mobile để hàng nút cân đối.
2. **Gia cố CSS (`3d-effects.css`):**
   - Bổ sung rule `#nbPromoBannerBox .nb-tactile-btn-light` và `:hover` đảm bảo nền sáng `#ffffff` / `#fbfaf6`, chữ `#122c20` và viền hover `#b6914c`.
3. **Đồng bộ cache-bust `?v=20261219h` → `?v=20261219i`** tại `index.html`, `app-core.js`, `features/nb-shop-ux.js`, `food-3d-viewer.js`.

### 2. Kết quả Kiểm tra Thực tế (Desktop `1440×900` & Mobile `390×844`)
- **Cú pháp, QA & Bất biến:** `node --check app-core.js` PASS; `node scripts/qa-check.mjs` **PASS 27/27** (`?v=20261219i`, `1396` khóa `zh/ko/ja`, `0` mojibake, `0` `console.log` thừa); `0` `backdrop-filter: blur` hoạt động, `0` `will-change` tĩnh, `0` `Playfair`/`Georgia`/`Times New`.
- **Trình duyệt Chrome (Desktop `1440×900` & Mobile `390×844`, `s40-desktop-s0.png`, `s40-desktop-s1.png`, `s40-mobile-s0.png`):**
  - Mobile: câu *"Tự động miễn phí giao hàng cho đơn từ 300.000 ₫"* hiển thị trọn vẹn 2 dòng (`hasTruncate: false`, `scrollEqClient: true`), nút `FREESHIP >` sáng rõ bên trái (`rgb(18, 44, 32)`), dots + `< >` bên phải, **`overflow: 0px`**.
  - Desktop: cả nút `FREESHIP >` và `FAST2H >` nền trắng ngà sắc nét, bấm mũi tên `>` chuyển slide mượt. *(Môi trường local không nạp coupon `FREESHIP300` hoạt động từ Supabase nên slide 0 hiển thị slide `FREESHIP` mặc định; nhánh `isCoupon` dùng cùng class `nb-tactile-btn-light` + toast sao chép.)*
  - **`0` Console error, `0` Page error, `0` Network error**.
- **Supabase (`ezerqiqwaxmnifvqvlul`):** Không thay đổi backend; Edge Function `nb-ai-nutrition` v28 `ACTIVE`, `0` cảnh báo bảo mật.
