-- ============================================================================
-- NourishBitfe Organics — P0 Security & RLS Audit Migration
-- File: supabase/migrations/20261214_p0_security_rls_audit.sql
--
-- HƯỚNG DẪN CHẠY THỦ CÔNG TRÊN SUPABASE SQL EDITOR:
-- 1. Đăng nhập Supabase Dashboard -> chọn project `ezerqiqwaxmnifvqvlul`.
-- 2. Mở mục "SQL Editor" ở thanh bên trái -> bấm "New query".
-- 3. Sao chép TOÀN BỘ nội dung file này và dán vào editor.
-- 4. Bấm "Run" (hoặc Ctrl+Enter).
-- 5. Kiểm tra kết quả 2 câu SELECT ở cuối file:
--    - Cột `rowsecurity` phải là `true` trên TẤT CẢ 5 bảng (`nb2_profiles`,
--      `nb2_settings`, `nb2_coupons`, `nb2_orders`, `nb2_stock_logs`).
--    - Xác nhận không có policy nào cho phép `anon`/`authenticated` không phải
--      seller ghi/sửa/xóa `nb2_settings`, `nb2_coupons`, `nb2_stock_logs`.
-- 6. Khuyến nghị test lại sau khi chạy:
--    - Đăng nhập Buyer -> vào `#/account` lưu tên/SĐT/địa chỉ (phải THÀNH CÔNG).
--    - Thử UPDATE `nb2_profiles SET role = 'seller'` qua browser console (phải BỊ CHẶN).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. Helper functions (SECURITY DEFINER để tránh đệ quy RLS vô hạn)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_current_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role FROM public.nb2_profiles WHERE id = auth.uid()),
    'buyer'
  );
$$;

CREATE OR REPLACE FUNCTION public.nb2_is_seller()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.nb2_current_role() = 'seller';
$$;

CREATE OR REPLACE FUNCTION public.nb2_is_staff_or_seller()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.nb2_current_role() IN ('seller', 'staff');
$$;

-- ----------------------------------------------------------------------------
-- 1. Chặn tự nâng quyền cột `role` trên public.nb2_profiles từ trình duyệt
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_prevent_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    -- Chỉ cho phép service_role / postgres (SQL Editor / backend admin) đổi vai trò
    IF current_setting('role', true) NOT IN ('service_role', 'postgres', 'supabase_admin')
       AND COALESCE(auth.role(), '') <> 'service_role' THEN
      RAISE EXCEPTION 'Forbidden: role cannot be modified from client requests.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.nb2_prevent_role_escalation() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_nb2_prevent_role_escalation ON public.nb2_profiles;
CREATE TRIGGER trg_nb2_prevent_role_escalation
  BEFORE UPDATE ON public.nb2_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.nb2_prevent_role_escalation();

-- Đảm bảo RLS bật trên nb2_profiles
ALTER TABLE public.nb2_profiles ENABLE ROW LEVEL SECURITY;

-- Đảm bảo policy UPDATE của user chỉ cập nhật được hồ sơ của chính mình
-- (Trigger ở trên sẽ chặn mọi nỗ lực đổi cột `role` ngay cả trên dòng của chính mình)
DROP POLICY IF EXISTS "nb2_profiles_update_own" ON public.nb2_profiles;
CREATE POLICY "nb2_profiles_update_own"
  ON public.nb2_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. Khóa chặt RLS trên public.nb2_settings (Chỉ seller được ghi/sửa/xóa)
-- ----------------------------------------------------------------------------
ALTER TABLE public.nb2_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nb2_settings_public_read" ON public.nb2_settings;
CREATE POLICY "nb2_settings_public_read"
  ON public.nb2_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "nb2_settings_seller_write" ON public.nb2_settings;
CREATE POLICY "nb2_settings_seller_write"
  ON public.nb2_settings
  FOR ALL
  TO authenticated
  USING (public.nb2_is_seller())
  WITH CHECK (public.nb2_is_seller());

-- ----------------------------------------------------------------------------
-- 3. Khóa chặt RLS trên public.nb2_coupons (Chỉ seller được ghi/sửa/xóa)
-- ----------------------------------------------------------------------------
ALTER TABLE public.nb2_coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nb2_coupons_auth_read" ON public.nb2_coupons;
CREATE POLICY "nb2_coupons_auth_read"
  ON public.nb2_coupons
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "nb2_coupons_seller_write" ON public.nb2_coupons;
CREATE POLICY "nb2_coupons_seller_write"
  ON public.nb2_coupons
  FOR ALL
  TO authenticated
  USING (public.nb2_is_seller())
  WITH CHECK (public.nb2_is_seller());

-- ----------------------------------------------------------------------------
-- 4. Khóa chặt RLS trên public.nb2_stock_logs (Chỉ staff/seller được đọc & ghi)
-- ----------------------------------------------------------------------------
ALTER TABLE public.nb2_stock_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nb2_stock_logs_staff_seller_select" ON public.nb2_stock_logs;
CREATE POLICY "nb2_stock_logs_staff_seller_select"
  ON public.nb2_stock_logs
  FOR SELECT
  TO authenticated
  USING (public.nb2_is_staff_or_seller());

DROP POLICY IF EXISTS "nb2_stock_logs_staff_seller_insert" ON public.nb2_stock_logs;
CREATE POLICY "nb2_stock_logs_staff_seller_insert"
  ON public.nb2_stock_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (public.nb2_is_staff_or_seller());

DROP POLICY IF EXISTS "nb2_stock_logs_seller_delete" ON public.nb2_stock_logs;
CREATE POLICY "nb2_stock_logs_seller_delete"
  ON public.nb2_stock_logs
  FOR DELETE
  TO authenticated
  USING (public.nb2_is_seller());

-- ----------------------------------------------------------------------------
-- 5. Kiểm tra & bảo vệ public.nb2_orders (Khách không thể sửa/xóa đơn người khác)
-- ----------------------------------------------------------------------------
ALTER TABLE public.nb2_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nb2_orders_select_own_or_staff" ON public.nb2_orders;
CREATE POLICY "nb2_orders_select_own_or_staff"
  ON public.nb2_orders
  FOR SELECT
  TO authenticated
  USING (
    buyer_id = auth.uid()
    OR public.nb2_is_staff_or_seller()
  );

DROP POLICY IF EXISTS "nb2_orders_update_staff_seller" ON public.nb2_orders;
CREATE POLICY "nb2_orders_update_staff_seller"
  ON public.nb2_orders
  FOR UPDATE
  TO authenticated
  USING (public.nb2_is_staff_or_seller())
  WITH CHECK (public.nb2_is_staff_or_seller());

DROP POLICY IF EXISTS "nb2_orders_delete_seller_only" ON public.nb2_orders;
CREATE POLICY "nb2_orders_delete_seller_only"
  ON public.nb2_orders
  FOR DELETE
  TO authenticated
  USING (public.nb2_is_seller());

-- ----------------------------------------------------------------------------
-- 6. Truy vấn kiểm toán sau khi chạy (Audit Queries)
-- ----------------------------------------------------------------------------
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('nb2_profiles', 'nb2_settings', 'nb2_coupons', 'nb2_orders', 'nb2_stock_logs')
ORDER BY tablename;

SELECT tablename, policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('nb2_profiles', 'nb2_settings', 'nb2_coupons', 'nb2_orders', 'nb2_stock_logs')
ORDER BY tablename, cmd, policyname;
