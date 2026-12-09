# 3D Hooks & Integration Contract for Máy 2 (`3d_hooks_for_m2.md`)

> **Nguồn chính thức từ Máy 1 (Primary Master — Đồ họa 3D & Google Drive `Project bitfe`)**  
> **Cập nhật gần nhất:** `2026-12-06 18:10 (+07:00)` (Sau Master Loop #55 — Photorealistic Food Rendering & `.glb` Admin URL · Điểm thẩm mỹ `10 / 10` · 0 lỗi Console/WebGL · Đã kiểm thử Desktop `1440px`, Mobile `390px` & đủ 5 ngôn ngữ)  
> Tài liệu này liệt kê toàn bộ **DOM IDs**, **CSS Classes / Data Attributes**, **Global JS APIs** và **`CustomEvent` Bus** để Máy 2 đọc và phát triển tính năng nghiệp vụ tương thích 100% mà không xung đột với lớp 3D.

---

## 1. Live `CustomEvent` Bus (Lắng nghe trên `window`)

Mọi sự kiện đều phát an toàn bằng `window.dispatchEvent(new CustomEvent(name, { detail }))`:

| Tên sự kiện | Nơi phát | `event.detail` Schema | Công dụng cho Máy 2 |
| --- | --- | --- | --- |
| `nb:products-rendered` | `index.html` (`renderAll`) | `{ route: string, count: number, language: "vi"\|"en"\|"zh"\|"ko"\|"ja" }` | Gắn widget, lọc phụ, thống kê sau mỗi lần SPA re-render view/ngôn ngữ |
| `nb:quickview-open` | `index.html` (`openQuickView`) | `{ productId: number, mode: "2d"\|"3d", product: Object }` | Theo dõi lượt xem món, gợi ý bán kèm hoặc chèn badge vào Quick View |
| `nb:quickview-close` | `index.html` (`closeQuickView`) | `{ productId: number \| null }` | Dọn trạng thái tạm khi người dùng đóng modal Quick View |
| `nb:cart-added` | `index.html` (`nbAddToCartWithFeedback`) | `{ productId: number, quantity: number }` | Cập nhật gợi ý combo, tracking chuyển đổi hoặc đồng bộ giỏ hàng phụ |
| `nb:mood-changed` | `food-3d-viewer.js` (`setLightingMood`) | `{ mood: "morning" \| "golden" }` | Đồng bộ sắc thái UI phụ theo chế độ ánh sáng Studio 3D |
| `nb:3d-preset-change` | `food-3d-viewer.js` (`setQuickViewPreset`) | `{ preset: "front"\|"closeup"\|"top"\|"back" }` | Phản hồi khi người dùng đổi góc máy 3D (hoặc nhấn phím `1/2/3/4`) |
| `nb:3d-ready` | `food-3d-viewer.js` (`mountQuickView3D`) | `{ scope: "quickview", productId: number \| null }` | Biết chính xác thời điểm sân khấu 3D đã mount xong và sẵn sàng tương tác |
| `nb:3d-snapshot` | `food-3d-viewer.js` (`captureQuickViewSnapshot`) | `{ productId: number \| null, mood: "morning"\|"golden" }` | Ghi nhận khi người dùng lưu ảnh Studio 3D PNG `1080×1080` |

### Ví dụ tích hợp nhanh cho Máy 2
```js
window.addEventListener("nb:products-rendered", (e) => {
  const { route, count, language } = e.detail;
  // Gắn module bổ trợ của Máy 2 khi route === "shop" hoặc "detail"
});

window.addEventListener("nb:cart-added", (e) => {
  console.log("Added product:", e.detail.productId, "qty:", e.detail.quantity);
});
```

---

## 2. DOM Anchor IDs (Điểm neo WebGL & UI 3D — KHÔNG xóa/đổi tên)

| DOM ID | File | Vai trò |
| --- | --- | --- |
| `#nbHero3d` | `index.html` | Khung Hero chính chứa nền GLSL Caustics & lớp `.nb-hero-golden` |
| `#nbHeroCanvas` | `index.html` | Canvas WebGL 1 — Custom GLSL Dappled Sunlight Caustics (`DPR <= 1.25`) |
| `#nbHeroFoodStage` / `#nbHeroFoodCanvas` | `index.html` | Canvas WebGL 2 — Hero 3D Oak-Board Diorama (kéo xoay 360° + scroll storytelling) |
| `#nbCombo3dStage` / `#nbCombo3dCanvas` | `index.html` | Canvas WebGL 3 — Smart Combos 3D Woven Rattan Tray (lazy-init khi cuộn gần) |
| `#nbQuickViewModal` / `#nbQvModalBox` | `index.html` | Modal Quick View 2D/3D (hiệu ứng vào/ra `.nb-modal-3d`) |
| `#nbQv3dViewport` / `#nbQvHotspotsLayer` | `index.html` | Sân khấu WebGL 4 (Singleton `_qvRenderer`) + 2 nút 3D Floating Hotspots tương tác |
| `#nbDetail3dPanel` / `#nbDetail3dViewport` / `#nbDetailHotspotsLayer` | `index.html` | Sân khấu 3D 360° trên trang Chi tiết (`#/products/:id`, tái dùng Singleton `_qvRenderer`) |
| `#nbCartVisual3d` | `index.html` | Túi tote 3D phản hồi số món, Kcal & tiến độ Freeship ở trang Giỏ hàng |
| `#headerCartButton` | `index.html` | Đích đến quỹ đạo parabol của `NB3D.flyToCart3D()` & huy hiệu `+1` |
| `#nbSearchDropdown` / `#langSelector` | `index.html` | Hộp tìm kiếm kính mờ & bộ chọn 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`) |

---

## 3. CSS Classes & Data Attributes 3D (Dùng lại trực tiếp trên UI mới của Máy 2)

| Class / Attribute | Hiệu ứng | Lưu ý quan trọng |
| --- | --- | --- |
| `data-nb-tilt` + `.nb-tilt-card` | Nghiêng 3D rAF-lerp theo chuột (tự tắt trên cảm ứng) | **KHÔNG** đặt `overflow: hidden` lên phần tử `.nb-tilt-card` ngoài cùng (sẽ làm phẳng `preserve-3d`); bọc ảnh trong `.nb-tilt-media-crop`. |
| `data-nb-magnetic` + `.nb-tactile-btn` | Nút nam châm hút nhẹ theo chuột + độ lún vật lý | Dùng cho CTA chính; tự động tắt khi `prefers-reduced-motion`. |
| `.nb-glass-card` + `.nb-specular-edge` | Kính mờ hữu cơ kèm đường viền phản quang hairline | Đảm bảo tương phản chữ `#173727` / `#234d38` đạt WCAG AA/AAA. |
| `.nb-metric-card-3d` / `.nb-pill-3d` | Thẻ chỉ số dinh dưỡng / huy hiệu nổi khối nhẹ | Phù hợp cho BMI/TDEE, Food Diary, Account, Compare. |
| `.nb-reveal-3d` (`style="--nb-stagger:0..3"`) | Hiệu ứng hiện dần 3D khi cuộn vào màn hình | Tự kích hoạt lại sau `NB3D.onRouteRender(route)`. |
| `.nb-stage-golden` / `.nb-hero-golden` | Đồng bộ sắc nền ấm khi chuyển ánh sáng `golden` | Tự toggle qua `NBFood3D.setLightingMood("golden" \| "morning")`. |
| `.nb-vietqr-reveal-3d` | Lật 3D lúc hiện mã VietQR | Kết thúc tuyệt đối ở `transform: none` để quét mã QR chính xác 100%. |
| `.nb-scroll-progress-bar` | Thanh tiến trình cuộn hairline xanh–cam dưới sticky header (đổi sắc vàng hổ phách `.nb-progress-golden` theo `nb:mood-changed`) | Tự động chèn 1 lần vào `<header>` bởi `3d-engine.js`. |
| `.nb-combo-card-active` | Viền phát sáng ngọc bích + bóng nâng chiều sâu cho Combo đang chọn | Tự động bật trên thẻ Smart Combo tương ứng với khay mây 3D. |
| `.nb-footer-3d` | Viền phản quang hairline không gian cho `<footer>` | Đã căn `pb-32 sm:pb-14` và `pr-16 sm:pr-20` tránh nút Chat FAB & thanh đáy Mobile. |
| `.nb-card-3d-pill` (`[data-nb-open-3d]`) | Nút kính mờ 1 chạm trên mọi thẻ sản phẩm, hộp tìm kiếm `#nbSearchDropdown`, gợi ý dùng kèm `#/detail`, thanh so sánh `#compareBar` & trang `#/compare` | Gọi thẳng `openQuickView(id, '3d')` mở sân khấu 3D 360°; nhấp đúp canvas đặt lại góc máy. |
| `.nb-compare-bar-3d` / `.nb-quick-chip-3d` | Thanh so sánh nổi đáy có hiệu ứng trượt lên & chip tìm nhanh 5 ngôn ngữ | Có guardrail `prefers-reduced-motion` và focus ring WCAG `:focus-visible`. |
| `[data-nb-qv-deg]` / `[data-nb-qv-spin]` / `[data-nb-qv-snap]` | La bàn góc quay `360° · 0°..359°`, nút Play/Pause (`Space`), nút chụp PNG `1080×1080` | Tự động cập nhật thời gian thực bởi `food-3d-viewer.js`; 4 nút góc máy `1/2/3/4` gọn 1 hàng trên cả 5 ngôn ngữ; thanh `<kbd>` Desktop trên `#/detail`. |

---

## 4. Global JS APIs (`window.NBFood3D`, `window.NB3D`, `window.State`)

### `window.NBFood3D` (`food-3d-viewer.js`)
- `hasWebGL()` → `boolean`
- `classifyFood(product)` → `{ type, subtype }` *(chỉ đọc `name_vi`, `name_en`, `category` — KHÔNG đọc `description_vi`)*
- `mountHeroShowcase(stageEl, canvasEl, heroProduct)` / `unmountHeroShowcase()`
- `mountComboTray(stageEl, canvasEl, comboId, items)` / `setComboTray(comboId, items)` / `unmountComboTray()`
- `mountQuickView3D(containerEl, product, onReady, opts)` / `unmountQuickView3D()`
- `setQuickViewPreset("front" | "closeup" | "top" | "back")` *(nội suy quỹ đạo cầu `THREE.Spherical`, hỗ trợ phím `1/2/3/4` + `←/→` xoay từng 30° chuẩn A11y)*
- `focusQuickViewHotspot(0 | 1)` *(0 → `closeup`, 1 → `top` + spring bounce)*
- `resetQuickView3D()` *(phím `R`)* · `toggleQuickViewAutoRotate()` *(phím `Space`)*
- `captureQuickViewSnapshot()` *(phím `S` · xuất ảnh Studio 3D PNG `1080×1080`)*
- `setLightingMood("morning" | "golden")` *(phím `L`)* / `getLightingMood()`
- `getStats()` → `{ qvRendererCreations, qvTotalMounts, hasHero, hasCaustics, hasComboTray, lightingMood }`

### `window.NB3D` (`3d-engine.js`)
- `onRouteRender(route)` — Gọi sau khi thay DOM của route để khởi tạo lại Scroll Reveal, Hero/Combo 3D và dọn WebGL cũ.
- `flyToCart3D(sourceEl, imgUrl, onLand)` — Hiệu ứng bay parabol 3D + ripple + 8 tia sáng + huy hiệu `+1`.
- `spawnOrganicConfetti3D()` — Pháo lá hữu cơ xoay 3D khi đặt hàng thành công (tự hủy sau ~3s).
- `pulseCartVisual()` — Rung lò xo túi tote 3D `#nbCartVisual3d` khi đổi số lượng giỏ hàng.
- `nbAnimateNumber(el, targetValue, formatFn)` — Đếm số mượt rAF.

---

## 5. Ràng buộc Bắt Buộc Khi Máy 2 Tích Hợp
1. **Hỗ trợ AR thật & Quản lý `.glb` (`#ed_model_3d_url`)**: Chủ shop có thể dán trực tiếp link `https://.../model.glb` vào ô `#ed_model_3d_url` trong trang Quản lý sản phẩm (`renderManage` → lưu `data.model_3d_url` qua `nb2_save_product`, đọc qua `nbFlattenProduct`); `GLTFLoader` tự bật bóng, `SRGBColorSpace` & `envMapIntensity >= 1.32` và tự mở nút AR `<model-viewer>` (5 ngôn ngữ). Khi chưa có `.glb`, các tô/đĩa tự động chiếu ảnh chụp thật (`image_url`) lên bề mặt cong 3D có `bumpMap + clearcoat`.
2. **Không tạo thêm `WebGLRenderer`**: Hệ thống đã chạm đúng ngân sách tối đa `4` contexts đồng thời (`qvRendererCreations === 1`).
3. **Không dùng `overflow-x: hidden` trên `html, body`**: Chỉ dùng `overflow-x: clip` để giữ nguyên `position: sticky` của `<header>`.
4. **Tailwind Play CDN**: Chỉ dùng opacity chuẩn (`/95`, `/90`, `/85`, `/80`) — tránh các mức lẻ như `/92` bị CDN bỏ qua.
