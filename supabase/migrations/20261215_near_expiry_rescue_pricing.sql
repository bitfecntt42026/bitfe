-- ============================================================================
-- NourishBitfe Organics — Near-Expiry Rescue Pricing (Server-side RPC Helper)
-- File: supabase/migrations/20261215_near_expiry_rescue_pricing.sql
-- (Idempotent: chạy lặp lại nhiều lần không báo lỗi)
--
-- HƯỚNG DẪN CHẠY THỦ CÔNG TRÊN SUPABASE SQL EDITOR:
-- 1. Đăng nhập Supabase Dashboard -> chọn project `ezerqiqwaxmnifvqvlul`.
-- 2. Mở mục "SQL Editor" -> "New query".
-- 3. Dán toàn bộ nội dung file này -> bấm "Run".
-- 4. Kiểm tra 2 câu SELECT ở cuối file:
--    - Câu kiểm chứng đơn giá: `pct_1day = 30`, `pct_4days = 15`,
--      `pct_expired = 0`, `pct_badge_only = 30`.
--    - Bảng sản phẩm: khớp 100% với hàm `nbGetRescueDiscount(p)` ở `app-core.js`.
-- 5. Cập nhật RPC `nb2_place_order`:
--    - Vào Database -> Functions -> `nb2_place_order` -> Edit.
--    - Tìm đoạn tính `v_unit_price` trong vòng lặp `for v_line in ... loop`.
--    - Thay toàn bộ đoạn tính giá cũ bằng đúng 1 dòng:
--        v_unit_price := public.nb2_effective_unit_price(v_prod);
--    - Bấm "Save" để tổng tiền đơn hàng lưu trên DB luôn khớp với frontend.
-- ============================================================================

-- 1. Helper tính phần trăm giảm giá giải cứu thực phẩm cận hạn
CREATE OR REPLACE FUNCTION public.nb2_rescue_discount_pct(
  p_expires_at date,
  p_tag_badge text DEFAULT NULL,
  p_discount_enabled boolean DEFAULT true
)
RETURNS integer
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
  v_days_left integer;
BEGIN
  IF COALESCE(p_discount_enabled, true) = false THEN
    RETURN 0;
  END IF;

  IF p_expires_at IS NOT NULL THEN
    v_days_left := p_expires_at - v_today;
    IF v_days_left < 0 THEN
      -- Sản phẩm đã hết hạn: không giảm giá (RPC đặt hàng cần chặn riêng)
      RETURN 0;
    END IF;
    IF v_days_left <= 2 THEN
      RETURN 30;
    ELSIF v_days_left <= 5 THEN
      RETURN 15;
    END IF;
  END IF;

  IF COALESCE(p_tag_badge, '') = 'near_expiry' THEN
    RETURN 30;
  END IF;

  RETURN 0;
END;
$$;

-- 2. Helper tính đơn giá thực tế sau giảm giá giải cứu cận hạn
CREATE OR REPLACE FUNCTION public.nb2_effective_unit_price(p_product public.nb2_products)
RETURNS integer
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT ROUND(
    p_product.price_vnd * (
      100 - public.nb2_rescue_discount_pct(
        p_product.expires_at,
        COALESCE(to_jsonb(p_product)->>'tag_badge', to_jsonb(p_product)->'data'->>'tag_badge', ''),
        COALESCE((to_jsonb(p_product)->>'near_expiry_discount_enabled')::boolean, true)
      )
    ) / 100.0
  )::integer;
$$;

-- 3. Kiểm chứng nhanh công thức giảm giá (phải ra 30 / 15 / 0 / 30)
SELECT
  public.nb2_rescue_discount_pct((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 1, NULL, true) AS pct_1day,
  public.nb2_rescue_discount_pct((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 4, NULL, true) AS pct_4days,
  public.nb2_rescue_discount_pct((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 1, 'near_expiry', true) AS pct_expired,
  public.nb2_rescue_discount_pct(NULL, 'near_expiry', true) AS pct_badge_only;

-- 4. Kiểm tra nhanh trên danh sách sản phẩm hiện có (Audit SELECT)
SELECT
  id,
  name_vi,
  price_vnd,
  expires_at,
  public.nb2_rescue_discount_pct(
    expires_at,
    COALESCE(to_jsonb(nb2_products)->>'tag_badge', to_jsonb(nb2_products)->'data'->>'tag_badge', ''),
    COALESCE((to_jsonb(nb2_products)->>'near_expiry_discount_enabled')::boolean, true)
  ) AS rescue_discount_pct,
  public.nb2_effective_unit_price(nb2_products) AS effective_price_vnd
FROM public.nb2_products
ORDER BY id;
