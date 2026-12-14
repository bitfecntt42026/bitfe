# NourishBitfe Organics — Kịch bản Kiểm thử E2E (`qa_e2e_checklist.md`)

> Phiên bản mã nguồn: `?v=20261214a` · Kiểm thử tự động tĩnh: `node scripts/qa-check.mjs` (`23/23 PASS`)

## Luồng 1 — Khách vãng lai (Guest), Đa ngôn ngữ & Quick View 3D
- **Môi trường:** Desktop `1440×900` (chưa đăng nhập Google).
- [ ] Tải `#/`: Hero 3D & Smart Combos 3D hiển thị mượt, không nạp sẵn `app-seller-core.js`, `nb-seller-ops.js`, `nb-nutrition-ai.js`.
- [ ] Chuyển lần lượt `vi → en → zh → ko → ja → vi`: toàn bộ tiêu đề, nút, footer, cảnh báo và nhãn tồn kho đổi ngôn ngữ đầy đủ.
- [ ] Mở **Quick View 3D**: thử nút góc máy (`1/2/3/4`), đổi ánh sáng (`Morning ↔ Golden`), nút tạm dừng xoay (`Space`), chụp ảnh PNG (`1080×1080`), đóng mở 2 món liên tiếp → xác nhận `NBFood3D.getStats().qvRendererCreations === 1`, 0 lỗi Console/WebGL.

## Luồng 2 — Buyer lọc TDEE/Dị ứng, Tồn kho & Checkout VietQR
- **Môi trường:** Desktop `1440×900` (tài khoản Buyer).
- [ ] Chọn chất dị ứng (VD: `Cá`) trong `#nbPersonalizationDock` hoặc `#/account` → xác nhận món chứa cá bị loại khỏi gợi ý Combo và cảnh báo khi bấm `+ Thêm`.
- [ ] Chọn món có tồn kho thấp (VD: còn `2`, trong giỏ đã có `1`): cố thêm `2` (tổng `3`) → xác nhận **KHÔNG kẹp âm thầm** kèm toast xanh; hiện cảnh báo **màu vàng** đủ 5 ngôn ngữ nêu rõ số tồn kho/trong giỏ/tối đa được thêm, nút `+` bị `disabled`.
- [ ] Vào `#/checkout`: nhập sai SĐT/địa chỉ → xác nhận inline validation `.nb-m2-field-err`, tự xóa lỗi khi sửa đúng, dữ liệu không mất khi submit lỗi.
- [ ] Đặt đơn VietQR: xác nhận nút submit khóa chống bấm đúp (`State.busy = true`), mã VietQR kết thúc phẳng tại `transform: none`.

## Luồng 3 — Buyer sử dụng Nhật ký ăn uống (`#/diary`)
- [ ] Thêm món mới ở form (thử gõ/dán `-50` hoặc `1e-5` → bị chặn ngay).
- [ ] Bấm `−0.5`, `+0.5`, `Xóa` trên cả bản ghi Supabase lẫn bản ghi cục bộ (`local_*`, `fc_*`, `cr_*`) → không hiện lỗi `NaN` hay lỗi `nb2_food_log`.
- [ ] Bấm `"Sao chép từ hôm qua"`, chỉnh nước uống `+250ml` / `−250ml` (reload trang xác nhận giữ nguyên trên khóa `nb_m2_water_v1`).
- [ ] Đổi ngày trên biểu đồ 7 ngày và bấm `"Xuất CSV"`.

## Luồng 4 — Trợ lý Dinh dưỡng AI & AI Vision
- [ ] Gửi câu chào kèm yêu cầu: *"Chào shop, hôm nay mình đã ăn 1100 kcal, gợi ý bữa tối thuần chay không đường dưới 75k"* → không trả về lời chào rỗng.
- [ ] Gửi câu nối tiếp: *"Món nào nhiều đạm hơn?"* → nhớ ngữ cảnh lượt trước.
- [ ] Thử tìm kiếm bằng ảnh khi AI Vision ngoại tuyến → hiện thông báo minh bạch và 4 chip chọn nhanh danh mục (`Món chính`, `Ăn nhẹ`, `Bổ sung`, `Nguyên liệu`).

## Luồng 5 — Seller / Staff Phân quyền & Quản trị (`#/manage`)
- **Môi trường:** Tài khoản `seller` hoặc `staff`.
- [ ] Trên `#/` và `#/account`: xác nhận **không còn** `#nbPersonalizationDock`, `#nbAllergenShieldBar`, `nbFitBadge`, chip `"Hợp TDEE & An toàn của tôi"` hay thẻ sức khỏe cá nhân.
- [ ] Vào `#/manage`: xác nhận khung dị ứng ghi rõ **"Khai báo chất gây dị ứng của sản phẩm (hiển thị cho khách mua)"**.
- [ ] Thử gõ/dán số âm vào 7 form quản trị (Nguyên liệu, Sản phẩm gồm `ed_shelf`, Giá vốn nhanh, Công thức, Coupon, Cài đặt, Điều chỉnh kho) → bị chặn toàn bộ.
- [ ] Kiểm tra lưới dinh dưỡng `sm:grid-cols-4`, form sửa giá nhanh nằm dưới nút thao tác, và nút **"Xóa đánh giá khách"** tách biệt khỏi **"Phản hồi của Shop"**.

## Luồng 6 — Mobile (`390×844`) & Hiệu năng 3D
- [ ] Vuốt cuộn dọc qua Hero 3D & Smart Combos 3D: cuộn mượt (`touch-action: pan-y`), **0 px tràn ngang** ở đủ 5 ngôn ngữ.
- [ ] Kiểm tra vùng chạm `>= 44×44 px` cho nút `-0.5/+0.5`, `.nb-qv-spin-btn`, chip lọc, checkbox `>= 24×24 px`.
- [ ] Bật/tắt **Chế độ Nhẹ (Eco Mode)** ở Footer (hoặc kiểm tra FPS Watchdog khi máy chậm): 3D nền tạm dừng, chữ & tương phản rõ ràng (`prefers-reduced-transparency`).
