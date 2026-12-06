# NourishBitfe Organics — 3D Design System & Architecture Guide (`GEMINI.md`)

> Tài liệu chuẩn hóa kiến trúc **Spatial / Tactile 3D UI** và **Studio Soft-PBR WebGL** cho ứng dụng thương mại điện tử thực phẩm hữu cơ **NourishBitfe Organics**. Mọi đóng góp giao diện, mô hình 3D hoặc tính năng mới cần tuân thủ các nguyên tắc dưới đây để đảm bảo **60fps**, **0 rò rỉ WebGL**, **đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`)** và **100% bảo toàn nghiệp vụ Supabase (`nb2_*`)**.

---

## 1. Kiến trúc Module Đồ họa 3D (Zero-Bundler ESM)

Dự án chạy thuần HTML/CSS/JS (không cần bundler), nạp Three.js r170 qua `<script type="importmap">` trong `<head>` của `index.html`:

| File | Vai trò | Phạm vi trách nhiệm |
| --- | --- | --- |
| `index.html` | Ứng dụng lõi + Import Map | Toàn bộ nghiệp vụ Supabase (`nb2_*`), Auth/Role (Buyer/Seller/Staff), VietQR/COD, Food Diary, AI Nutrition, i18n 5 ngôn ngữ và các điểm neo DOM 3D (`#nbHero3d`, `#nbHeroFoodStage`, `#nbCombo3dStage`, `#nbQuickViewModal`, `#nbDetail3dViewport`, `#nbCartVisual3d`). |
| `3d-effects.css` | Hệ thống CSS 3D & Chiều sâu không gian | Token Z-depth (`--nb-z-1..4`), đổ bóng đa lớp ambient + directional, hairline specular glass, Magnetic 3D buttons, 3D Tilt Cards, Scroll Reveal 3D, Cart 3D Tote, Tactile Payment Cards, VietQR 3D Reveal, Mobile/Touch & `prefers-reduced-motion` guardrails. |
| `3d-engine.js` | Động cơ chuyển động UI 3D (`window.NB3D`) | Event delegation rAF-lerp cho 3D Tilt Cards & Magnetic Buttons, Scroll Reveal 3D, Sticky Header scroll depth, Hero parallax fallback, `flyToCart3D` (quỹ đạo parabol + ripple + 8 tia sáng), `spawnOrganicConfetti3D` (2D Canvas 3D-tumbling confetti tự hủy sau 3s), `pulseCartVisual`, `nbAnimateNumber`, lazy-loader `<model-viewer>`. |
| `food-3d-viewer.js` | Động cơ 3D Thực phẩm Studio PBR (`window.NBFood3D`) | Procedural PBR Textures (`bumpMap`, `roughnessMap`), Studio 3-Point + Golden Rim Lighting, **Lighting Mood Switcher** (`morning` ↔ `golden` đồng bộ `.nb-stage-golden`), Custom GLSL `ShaderMaterial` Dappled Sunlight Caustics (`#nbHeroCanvas`), Volumetric Halo Glow & Rising Warm Steam (`createWarmSteamFX`), Hero 3D Oak-Board Diorama (kéo xoay đàn hồi + Scroll Storytelling), Smart Combos 3D Woven Rattan Tray (xoay 360° quán tính + spring drop-bounce), Quick View & Detail 360° Pro (đĩa xoay khắc 72 vạch độ, `OrbitControls`, `toggleQuickViewAutoRotate`, `captureQuickViewSnapshot` xuất PNG 1080×1080, phím tắt `1/2/3/Space/R`, Camera Presets, 3D Floating Hotspots, Sloshing Liquid Physics, `GLTFLoader`). |

---

## 2. Hệ thống Chiều sâu, Đổ bóng & Tương phản (CSS Tokens)

### Các quy tắc CSS 3D bắt buộc
1. **Sticky Header (`overflow-x: clip`)**: `html, body` **CHỈ** dùng `overflow-x: clip`. **TUYỆT ĐỐI KHÔNG** dùng `overflow-x: hidden` vì sẽ phá vỡ `position: sticky` của `<header>`.
2. **Bảo toàn `transform-style: preserve-3d`**: Không đặt `overflow: hidden` lên phần tử `.nb-tilt-card` ngoài cùng (sẽ làm phẳng các lớp con `translateZ(...)`). Mọi cắt khung ảnh phải đặt ở lớp bọc media bên trong (`.nb-tilt-media-crop { position: absolute !important; inset: 0 !important; }`).
3. **Tailwind Play CDN**: Chỉ sử dụng các mức opacity chuẩn (`/90`, `/95`, `/85`, `/80`) hoặc định nghĩa tường minh trong `3d-effects.css` (tránh các mức không chuẩn như `/92` bị Play CDN bỏ qua).
4. **Độ tương phản WCAG AA/AAA**:
   - Màu chữ tiêu đề chính: `#173727` / `#234d38` trên nền sáng kem–xanh (`#fafaf5` / `#f4f7f0`).
   - GLSL Caustics Shader nền Hero giữ dải màu sáng dịu (độ trong `0.82`) để chữ Hero đạt tương phản > 9:1 ở cả hai chế độ **Nắng sớm** và **Nắng chiều**.
5. **VietQR không bao giờ bị méo khi quét**: Hiệu ứng `.nb-vietqr-reveal-3d` chỉ chạy lúc xuất hiện (`560ms`) và **kết thúc tuyệt đối ở `transform: none`** để camera điện thoại quét mã VietQR chính xác 100%.

---

## 3. Quy tắc Vòng đời WebGL & Chống Rò rỉ Bộ nhớ GPU

Mỗi trình duyệt giới hạn tối đa ~16 WebGL contexts đồng thời. Dự án áp dụng giới hạn nghiêm ngặt **≤ 4 contexts hoạt động cùng lúc**:
1. **Hero GLSL Caustics (`#nbHeroCanvas`)**: 1 context, 2 tam giác, `pixelRatio <= 1.25`, không shadow map. Tự tạm dừng khi cuộn khỏi viewport (`IntersectionObserver`) hoặc chuyển tab (`visibilitychange`).
2. **Hero 3D Diorama (`#nbHeroFoodCanvas`)**: 1 context, tự unmount hoàn toàn khi rời trang `shop`.
3. **Smart Combos 3D Tray (`#nbCombo3dCanvas`)**: 1 context, chỉ lazy-boot khi người dùng cuộn gần tới mục Smart Combos (`rootMargin: "180px 0px"`), tự dừng rAF khi khuất tầm nhìn.
4. **Quick View 360° (`_qvRenderer`)**: **Dùng duy nhất 1 singleton `WebGLRenderer`** được tái sử dụng qua mọi lần mở/đóng modal (`NBFood3D.getStats().qvRendererCreations === 1`).

### Luật giải phóng bộ nhớ (`.dispose()`)
Mọi đối tượng 3D bị thay thế hoặc unmount **PHẢI** đi qua `disposeObject3D(root)`:
- Giải phóng `obj.geometry.dispose()`
- Giải phóng toàn bộ texture maps (`map`, `bumpMap`, `normalMap`, `roughnessMap`, `alphaMap`, `emissiveMap`)
- Giải phóng `material.dispose()` (xử lý cả mảng vật liệu)
- Hủy `cancelAnimationFrame`, `IntersectionObserver.disconnect()`, `ResizeObserver.disconnect()`, `OrbitControls.dispose()` và gỡ toàn bộ event listeners.

### Ngân sách hiệu năng GPU (`InstancedMesh`)
- Mọi tập hạt lặp lại (giọt nước đọng trên chai lạnh, hạt quinoa/mè trong tô salad, hạt phấn nắng, cánh lá bay) **PHẢI** gộp vào `THREE.InstancedMesh` (1 draw call duy nhất).
- Giới hạn `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))` (và `1.25` cho shader nền).

---

## 4. Guardrails cho Mobile / Touch & `prefers-reduced-motion`

- **Thiết bị cảm ứng (`@media (hover: none), (pointer: coarse)`)**:
  - Tự động tắt 3D Tilt Cards, Magnetic Buttons và lớp glare chuột để cuộn chạm mượt 60fps.
  - Hero scroll parallax chỉ kích hoạt ở màn hình rộng (`@media (min-width: 1024px)`) để tránh đè chữ/badge khi xếp dọc trên mobile.
- **Giảm chuyển động (`@media (prefers-reduced-motion: reduce)`)**:
  - Tắt mọi animation lơ lửng, confetti 3D, fly-to-cart parabol và vòng lặp rAF liên tục.
  - Vẫn render 1 khung hình 3D tĩnh sắc nét (và cập nhật 1 khung hình ngay khi người dùng đổi ánh sáng Morning/Golden hoặc góc máy).

---

## 5. Hướng dẫn Mở rộng (Thêm Mô hình 3D hoặc File `.glb` AR)

### A. Thêm sản phẩm có file `.glb` / `.gltf` thật (Hỗ trợ AR)
Khi thêm hoặc cập nhật sản phẩm trong cơ sở dữ liệu Supabase, chỉ cần điền đường dẫn HTTPS hợp lệ vào một trong các trường:
- `model_3d_url` *(khuyên dùng)*, hoặc `model_url`, hoặc `glb_url`

Hệ thống sẽ tự động:
1. Tải mô hình thật bằng `GLTFLoader`, tự căn tâm & chuẩn hóa tỉ lệ bằng `Box3` (giữ chiều cao mục tiêu chuẩn studio), bật đổ bóng `castShadow`/`receiveShadow`.
2. Tự động hiển thị nút **5 ngôn ngữ "Xem AR trên bàn ăn"** trong Quick View 3D; khi bấm sẽ lazy-load `<model-viewer ar ar-modes="webxr scene-viewer quick-look">` mà không làm chậm trang lúc mới tải.
3. Nếu chưa có link `.glb`, nút AR sẽ **tự ẩn hoàn toàn** và bộ `Procedural Food Builders` tự dựng mô hình 3D chất lượng studio ngay lập tức.

### B. Thêm một Procedural Food Builder mới trong `food-3d-viewer.js`
1. **Phân loại từ khóa (`classifyFood(product)`)**:
   - **QUAN TRỌNG**: Chỉ phân loại dựa trên `name_vi`, `name_en` và `category`. **KHÔNG** quét `description_vi` để tránh nhận nhầm từ khóa phụ (ví dụ granola có chữ "mật ong" trong mô tả).
2. **Xây dựng hình học & vật liệu**:
   - Dùng `LatheGeometry` / `ExtrudeGeometry` / `MeshPhysicalMaterial` kết hợp `createPBRSurfaceMaps(THREE, mode)` (`"pebble"`, `"citrus"`, `"wood"`, `"kraft"`).
   - Lưu ý UV: `ExtrudeGeometry` sinh UV theo tọa độ thế giới — luôn chuẩn hóa UV về `[0..1]` bằng `computeBoundingBox()` trước khi gắn `CanvasTexture`.
   - Với `LatheGeometry` nửa vỏ phía sau (`-Z`), dùng `phiStart = Math.PI / 2, phiLength = Math.PI`.
   - Cuối hàm builder luôn gọi `applyShadows(group)` và trả về `group` có đáy chạm mặt phẳng `y = 0`.
3. **Kiểm tra trước khi hoàn tất**:
   - Chạy `node --check food-3d-viewer.js` và `node --check 3d-engine.js`.
   - Kiểm tra 0 lỗi Console / WebGL và mở/đóng Quick View nhiều lần xác nhận `NBFood3D.getStats().qvRendererCreations === 1`.
   - Kiểm tra đủ 5 ngôn ngữ (`vi`, `en`, `zh`, `ko`, `ja`) trên cả Desktop (`1440px`) và Mobile (`390px`).
