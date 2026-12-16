-- ============================================================================
-- NourishBitfe Organics — P0 RPC Security & Write-Validation Hardening
-- File: supabase/migrations/20261216_p0_rpc_security_hardening.sql
-- Project: ezerqiqwaxmnifvqvlul
--
-- HƯỚNG DẪN CHẠY TRÊN SUPABASE SQL EDITOR (Idempotent — an toàn chạy lại):
--   Phần REVOKE/GRANT, search_path, RLS nb2_coupons và 5 write RPCs không chứa
--   DELETE (nb2_update_settings, nb2_save_coupon, nb2_save_product,
--   nb2_save_ingredient, nb2_place_order) đã được áp dụng trực tiếp trên DB.
--   Dán toàn bộ file này vào Supabase Dashboard -> SQL Editor -> Run (1 lần)
--   để hoàn tất thân hàm kiểm tra quyền nội bộ cho 5 RPC có câu lệnh DELETE
--   (nb2_delete_coupon, nb2_delete_review x2, nb2_seller_delete_review,
--   nb2_save_product_recipe).
--
-- Fixes confirmed P0/P1 backend security & validation gaps without breaking
-- table schemas or frontend contracts:
--   1. nb2_delete_coupon(text): add nb2_is_seller() guard, SET search_path,
--      REVOKE PUBLIC/anon, GRANT authenticated.
--   2. nb2_delete_review(bigint, bigint): add auth.uid() + ownership
--      (buyer_id = auth.uid() OR nb2_is_seller()) guard, SET search_path,
--      REVOKE PUBLIC/anon, GRANT authenticated.
--   3. nb2_delete_review(bigint): fix broken user_id -> buyer_id column,
--      add SET search_path, REVOKE PUBLIC/anon, GRANT authenticated.
--   4. nb2_seller_delete_review(bigint): add Seller-only nb2_is_seller() guard
--      (matches app-core.js & app-seller-core.js), SET search_path,
--      REVOKE PUBLIC/anon, GRANT authenticated.
--   5. nb2_handle_new_user(): trigger function — REVOKE PUBLIC, anon,
--      authenticated (triggers still run as owner).
--   6. Conditional safe REVOKE PUBLIC/anon on nb2_is_seller() &
--      nb2_is_staff_or_seller() when no public/anon RLS policy references them.
--   7. Add Seller-only RLS policy on public.nb2_coupons (clears
--      rls_enabled_no_policy while denying direct anon/buyer/staff access).
--   8. Harden write RPCs against negative numbers, out-of-range values & role
--      bypass: nb2_update_settings, nb2_save_coupon, nb2_save_product,
--      nb2_save_ingredient, nb2_save_product_recipe, nb2_place_order.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. public.nb2_delete_coupon(p_code text) — Seller-only + fixed search_path
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_delete_coupon(p_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_code text;
begin
  if not public.nb2_is_seller() then
    raise exception 'nb2:forbidden';
  end if;

  v_code := upper(btrim(coalesce(p_code, '')));
  if v_code = '' then
    raise exception 'nb2:bad_coupon';
  end if;

  delete from public.nb2_coupons
  where upper(code) = v_code;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_delete_coupon(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_delete_coupon(text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. public.nb2_delete_review(p_order_id bigint, p_product_id bigint)
--    Owner (buyer_id = auth.uid()) or Seller moderation + fixed search_path
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_delete_review(p_order_id bigint, p_product_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
begin
  if auth.uid() is null then
    raise exception 'nb2:auth_required';
  end if;

  delete from public.nb2_reviews
  where order_id = p_order_id
    and product_id = p_product_id
    and (buyer_id = auth.uid() or public.nb2_is_seller());

  if not found then
    raise exception 'nb2:forbidden';
  end if;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_delete_review(bigint, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_delete_review(bigint, bigint) TO authenticated;

-- ----------------------------------------------------------------------------
-- 3. public.nb2_delete_review(p_review_id bigint)
--    Fix nonexistent user_id -> buyer_id + fixed search_path + ACL
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_delete_review(p_review_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
begin
  if auth.uid() is null then
    raise exception 'nb2:auth_required';
  end if;

  delete from public.nb2_reviews
  where id = p_review_id
    and (buyer_id = auth.uid() or public.nb2_is_seller());

  if not found then
    raise exception 'nb2:forbidden';
  end if;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_delete_review(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_delete_review(bigint) TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. public.nb2_seller_delete_review(p_review_id bigint)
--    Strictly Seller-only (matches app-core.js:5457 & app-seller-core.js:1800)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_seller_delete_review(p_review_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
begin
  if not public.nb2_is_seller() then
    raise exception 'nb2:forbidden';
  end if;

  delete from public.nb2_reviews
  where id = p_review_id;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_seller_delete_review(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_seller_delete_review(bigint) TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. public.nb2_handle_new_user() — Trigger-only, revoke all client roles
-- ----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.nb2_handle_new_user() FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. Conditionally revoke anon EXECUTE on nb2_is_seller() / nb2_is_staff_or_seller()
--    ONLY when no public/anon RLS policy calls them (prevents breaking guest SELECT)
-- ----------------------------------------------------------------------------
DO $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and (roles && array['public'::name, 'anon'::name])
      and (
        position('nb2_is_seller' in lower(coalesce(qual, '') || ' ' || coalesce(with_check, ''))) > 0
      )
  ) then
    revoke all on function public.nb2_is_seller() from public, anon;
    grant execute on function public.nb2_is_seller() to authenticated;
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and (roles && array['public'::name, 'anon'::name])
      and (
        position('nb2_is_staff_or_seller' in lower(coalesce(qual, '') || ' ' || coalesce(with_check, ''))) > 0
      )
  ) then
    revoke all on function public.nb2_is_staff_or_seller() from public, anon;
    grant execute on function public.nb2_is_staff_or_seller() to authenticated;
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. public.nb2_coupons — Seller-only RLS policy (anon/buyer/staff denied direct access)
-- ----------------------------------------------------------------------------
ALTER TABLE public.nb2_coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nb2_coupons_seller_write" ON public.nb2_coupons;
CREATE POLICY "nb2_coupons_seller_write"
  ON public.nb2_coupons
  FOR ALL
  TO authenticated
  USING (public.nb2_is_seller())
  WITH CHECK (public.nb2_is_seller());

-- ----------------------------------------------------------------------------
-- 8. public.nb2_update_settings(p jsonb) — Block negative & out-of-range values
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_update_settings(p jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_shipping_fee integer;
  v_free_shipping_min integer;
  v_commission_bps integer;
begin
  if not public.nb2_is_seller() then
    raise exception 'nb2:forbidden';
  end if;

  v_shipping_fee := nullif(btrim(p ->> 'shipping_fee'), '')::integer;
  v_free_shipping_min := nullif(btrim(p ->> 'free_shipping_min'), '')::integer;
  v_commission_bps := nullif(btrim(p ->> 'commission_bps'), '')::integer;

  if (v_shipping_fee is not null and (v_shipping_fee < 0 or v_shipping_fee > 10000000))
     or (v_free_shipping_min is not null and (v_free_shipping_min < 0 or v_free_shipping_min > 100000000))
     or (v_commission_bps is not null and (v_commission_bps < 0 or v_commission_bps > 10000)) then
    raise exception 'nb2:bad_action';
  end if;

  update public.nb2_settings
     set shipping_fee = coalesce(v_shipping_fee, shipping_fee),
         free_shipping_min = coalesce(v_free_shipping_min, free_shipping_min),
         commission_bps = coalesce(v_commission_bps, commission_bps),
         store_phone = left(coalesce(p ->> 'store_phone', store_phone), 40),
         store_email = left(coalesce(p ->> 'store_email', store_email), 120),
         store_address = left(coalesce(p ->> 'store_address', store_address), 300),
         updated_at = now()
   where id = 1;

  update public.nb2_payment_info
     set bank_name = left(coalesce(p ->> 'bank_name', bank_name), 100),
         bank_account_no = left(coalesce(p ->> 'bank_account_no', bank_account_no), 40),
         bank_account_holder = left(coalesce(p ->> 'bank_account_holder', bank_account_holder), 100)
   where id = 1;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_update_settings(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_update_settings(jsonb) TO authenticated;

-- ----------------------------------------------------------------------------
-- 9. public.nb2_save_coupon(p jsonb) — Block negative values, invalid kind, >100%
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_save_coupon(p jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_code text;
  v_kind text;
  v_value integer;
  v_min_subtotal integer;
  v_max_uses integer;
begin
  if not public.nb2_is_seller() then
    raise exception 'nb2:forbidden';
  end if;

  v_code := upper(btrim(coalesce(p ->> 'code', '')));
  if v_code !~ '^[A-Z0-9_-]{3,30}$' then
    raise exception 'nb2:bad_coupon';
  end if;

  v_kind := coalesce(nullif(btrim(p ->> 'kind'), ''), 'percent');
  v_value := coalesce(nullif(btrim(p ->> 'value'), '')::integer, 0);
  v_min_subtotal := coalesce(nullif(btrim(p ->> 'min_subtotal'), '')::integer, 0);
  v_max_uses := nullif(btrim(p ->> 'max_uses'), '')::integer;

  if v_kind not in ('percent', 'fixed', 'freeship')
     or v_value < 0
     or (v_kind = 'percent' and v_value > 100)
     or (v_kind = 'fixed' and v_value > 50000000)
     or v_min_subtotal < 0
     or v_min_subtotal > 500000000
     or (v_max_uses is not null and v_max_uses < 0) then
    raise exception 'nb2:bad_coupon';
  end if;

  insert into public.nb2_coupons
    (code, kind, value, min_subtotal, max_uses, first_order_only, active, ends_at)
  values (
    v_code,
    v_kind,
    v_value,
    v_min_subtotal,
    v_max_uses,
    coalesce((p ->> 'first_order_only')::boolean, false),
    coalesce((p ->> 'active')::boolean, true),
    nullif(p ->> 'ends_at', '')::timestamptz
  )
  on conflict (code) do update
    set kind = excluded.kind,
        value = excluded.value,
        min_subtotal = excluded.min_subtotal,
        max_uses = excluded.max_uses,
        first_order_only = excluded.first_order_only,
        active = excluded.active,
        ends_at = excluded.ends_at;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_save_coupon(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_save_coupon(jsonb) TO authenticated;

-- ----------------------------------------------------------------------------
-- 10. public.nb2_save_product(p jsonb) — Validate non-negative nutrition/shelf JSONB
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_save_product(p jsonb)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_id bigint;
  v_uid uuid := auth.uid();
  v_email text := '';
  v_name text;
  v_cat text;
  v_price integer;
  v_orig integer;
  v_stock integer;
  v_img text;
  v_active boolean;
  v_data jsonb;
  v_mfg date;
  v_exp date;
  v_near_days integer;
  v_near_pct integer;
  v_near_en boolean;
  v_num_key text;
  v_num_val numeric;
begin
  if not public.nb2_is_seller() then
    raise exception 'nb2:forbidden';
  end if;

  select email into v_email from public.nb2_profiles where id = v_uid;

  v_id := nullif(p ->> 'id', '')::bigint;
  v_name := btrim(coalesce(p ->> 'name_vi', ''));
  v_cat := coalesce(p ->> 'category', 'meals');
  v_price := (p ->> 'price_vnd')::integer;
  v_orig := nullif(p ->> 'original_price_vnd', '')::integer;
  v_stock := coalesce(nullif(p ->> 'stock_quantity', '')::integer, 0);
  v_img := btrim(coalesce(p ->> 'image_url', ''));
  v_active := coalesce((p ->> 'is_active')::boolean, true);
  v_data := coalesce(p -> 'data', '{}'::jsonb);

  v_mfg := nullif(p ->> 'manufactured_at', '')::date;
  v_exp := nullif(p ->> 'expires_at', '')::date;
  v_near_days := coalesce(nullif(p ->> 'near_expiry_days', '')::integer, 2);
  v_near_pct := coalesce(nullif(p ->> 'near_expiry_discount_pct', '')::integer, 20);
  v_near_en := coalesce((p ->> 'near_expiry_discount_enabled')::boolean, true);

  if char_length(v_name) = 0 or char_length(v_name) > 200
     or v_cat not in ('meals', 'snacks', 'supplements', 'ingredients')
     or v_price is null or v_price < 0 or v_price > 50000000
     or v_stock < 0
     or (v_orig is not null and (v_orig < 0 or v_orig > 50000000))
     or (v_img <> '' and v_img !~* '^https://')
     or jsonb_typeof(v_data) <> 'object'
     or char_length(v_data::text) > 30000
     or v_near_days < 0 or v_near_days > 365
     or v_near_pct < 0 or v_near_pct > 90 then
    raise exception 'nb2:bad_product';
  end if;

  -- Reject negative or non-numeric nutrition & shelf-life metrics inside data jsonb
  for v_num_key in
    select unnest(array[
      'serving_size_g', 'calories_kcal', 'protein_g', 'carbohydrate_g',
      'fat_g', 'fiber_g', 'sugar_g', 'sodium_mg', 'shelf_life_days'
    ])
  loop
    if v_data ? v_num_key
       and jsonb_typeof(v_data -> v_num_key) <> 'null'
       and btrim(coalesce(v_data ->> v_num_key, '')) <> '' then
      begin
        v_num_val := (v_data ->> v_num_key)::numeric;
      exception when invalid_text_representation then
        raise exception 'nb2:bad_product';
      end;
      if not (v_num_val >= 0 and v_num_val <= 1000000) then
        raise exception 'nb2:bad_product';
      end if;
    end if;
  end loop;

  if v_id is null then
    insert into public.nb2_products
      (name_vi, name_en, category, price_vnd, original_price_vnd,
       stock_quantity, is_active, image_url, data,
       manufactured_at, expires_at, near_expiry_days, near_expiry_discount_pct, near_expiry_discount_enabled)
    values
      (v_name, coalesce(p ->> 'name_en', ''), v_cat, v_price, v_orig,
       v_stock, v_active, v_img, v_data,
       v_mfg, v_exp, v_near_days, v_near_pct, v_near_en)
    returning id into v_id;

    if v_stock > 0 then
      insert into public.nb2_stock_logs (
        product_id, kind, delta_qty, before_qty, after_qty, reason, actor_id, actor_email
      ) values (
        v_id, 'import', v_stock, 0, v_stock, 'Tồn kho ban đầu khi tạo món', v_uid, coalesce(v_email, '')
      );
    end if;
  else
    update public.nb2_products
       set name_vi = v_name,
           name_en = coalesce(p ->> 'name_en', ''),
           category = v_cat,
           price_vnd = v_price,
           original_price_vnd = v_orig,
           is_active = v_active,
           image_url = v_img,
           data = v_data,
           manufactured_at = v_mfg,
           expires_at = v_exp,
           near_expiry_days = v_near_days,
           near_expiry_discount_pct = v_near_pct,
           near_expiry_discount_enabled = v_near_en,
           updated_at = now()
     where id = v_id;
    if not found then
      raise exception 'nb2:not_found';
    end if;
  end if;
  return v_id;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_save_product(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_save_product(jsonb) TO authenticated;

-- ----------------------------------------------------------------------------
-- 11. public.nb2_save_ingredient(p jsonb) — Reject negative nutrition values
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_save_ingredient(p jsonb)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_id bigint;
  v_name text;
  v_pid bigint;
  v_kcal numeric;
  v_pro numeric;
  v_fat numeric;
  v_carb numeric;
  v_fib numeric;
  v_sug numeric;
  v_sod numeric;
begin
  if auth.uid() is null or not exists (
    select 1 from public.nb2_profiles where id = auth.uid() and role = 'seller'
  ) then
    raise exception 'nb2:forbidden';
  end if;

  v_id := nullif(p ->> 'id', '')::bigint;
  v_name := btrim(coalesce(p ->> 'name_vi', ''));
  if char_length(v_name) = 0 or char_length(v_name) > 200 then
    raise exception 'nb2:bad_product';
  end if;

  v_kcal := coalesce(nullif(btrim(p ->> 'kcal_100g'), '')::numeric, 0);
  v_pro  := coalesce(nullif(btrim(p ->> 'protein_100g'), '')::numeric, 0);
  v_fat  := coalesce(nullif(btrim(p ->> 'fat_100g'), '')::numeric, 0);
  v_carb := coalesce(nullif(btrim(p ->> 'carb_100g'), '')::numeric, 0);
  v_fib  := coalesce(nullif(btrim(p ->> 'fiber_100g'), '')::numeric, 0);
  v_sug  := coalesce(nullif(btrim(p ->> 'sugar_100g'), '')::numeric, 0);
  v_sod  := coalesce(nullif(btrim(p ->> 'sodium_100g'), '')::numeric, 0);

  if not (v_kcal >= 0 and v_kcal <= 1000000)
     or not (v_pro >= 0 and v_pro <= 1000000)
     or not (v_fat >= 0 and v_fat <= 1000000)
     or not (v_carb >= 0 and v_carb <= 1000000)
     or not (v_fib >= 0 and v_fib <= 1000000)
     or not (v_sug >= 0 and v_sug <= 1000000)
     or not (v_sod >= 0 and v_sod <= 1000000) then
    raise exception 'nb2:bad_product';
  end if;

  if v_id is null then
    insert into public.nb2_ingredients (
      name_vi, name_en, kcal_100g, protein_100g, fat_100g, carb_100g,
      fiber_100g, sugar_100g, sodium_100g, source, is_verified
    ) values (
      v_name,
      btrim(coalesce(p ->> 'name_en', '')),
      v_kcal, v_pro, v_fat, v_carb, v_fib, v_sug, v_sod,
      btrim(coalesce(p ->> 'source', '')),
      coalesce((p ->> 'is_verified')::boolean, false)
    ) returning id into v_id;
  else
    update public.nb2_ingredients
       set name_vi = v_name,
           name_en = btrim(coalesce(p ->> 'name_en', '')),
           kcal_100g = v_kcal,
           protein_100g = v_pro,
           fat_100g = v_fat,
           carb_100g = v_carb,
           fiber_100g = v_fib,
           sugar_100g = v_sug,
           sodium_100g = v_sod,
           source = btrim(coalesce(p ->> 'source', '')),
           is_verified = coalesce((p ->> 'is_verified')::boolean, false),
           updated_at = now()
     where id = v_id;
    if not found then
      raise exception 'nb2:not_found';
    end if;
    for v_pid in select distinct product_id from public.nb2_product_ingredients where ingredient_id = v_id loop
      perform public.nb2_recalc_product_nutrition(v_pid);
    end loop;
  end if;
  return v_id;
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_save_ingredient(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_save_ingredient(jsonb) TO authenticated;

-- ----------------------------------------------------------------------------
-- 12. public.nb2_save_product_recipe(p_product_id bigint, p_items jsonb)
--     Reject negative grams instead of silently ignoring
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_save_product_recipe(p_product_id bigint, p_items jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_item jsonb;
  v_ing_id bigint;
  v_grams numeric;
begin
  if auth.uid() is null or not exists (
    select 1 from public.nb2_profiles where id = auth.uid() and role = 'seller'
  ) then
    raise exception 'nb2:forbidden';
  end if;
  if not exists (select 1 from public.nb2_products where id = p_product_id) then
    raise exception 'nb2:not_found';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'nb2:bad_items';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_grams := nullif(btrim(v_item ->> 'grams'), '')::numeric;
    if v_grams is not null and not (v_grams >= 0 and v_grams <= 1000000) then
      raise exception 'nb2:bad_items';
    end if;
  end loop;

  delete from public.nb2_product_ingredients where product_id = p_product_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_ing_id := (v_item ->> 'ingredient_id')::bigint;
    v_grams := nullif(btrim(v_item ->> 'grams'), '')::numeric;
    if v_ing_id is not null and v_grams is not null and v_grams > 0 then
      insert into public.nb2_product_ingredients (product_id, ingredient_id, grams)
      values (p_product_id, v_ing_id, v_grams)
      on conflict (product_id, ingredient_id) do update set grams = excluded.grams;
    end if;
  end loop;

  perform public.nb2_recalc_product_nutrition(p_product_id);
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_save_product_recipe(bigint, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_save_product_recipe(bigint, jsonb) TO authenticated;

-- ----------------------------------------------------------------------------
-- 13. public.nb2_place_order(...) — Block Staff+Seller, block negative per-line qty,
--     and enforce non-negative unit price / fee / discount / total
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.nb2_place_order(
  p_items jsonb,
  p_ship jsonb,
  p_contact text,
  p_notes text,
  p_method text,
  p_coupon text DEFAULT NULL::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_uid uuid := auth.uid();
  v_set public.nb2_settings%rowtype;
  v_line record;
  v_prod public.nb2_products%rowtype;
  v_coupon public.nb2_coupons%rowtype;
  v_lines jsonb := '[]'::jsonb;
  v_subtotal bigint := 0;
  v_fee integer := 0;
  v_discount integer := 0;
  v_total integer;
  v_coupon_code text := null;
  v_prior integer;
  v_order_id bigint;
  v_number text;
  v_name text;
  v_phone text;
  v_line1 text;
  v_ward text;
  v_district text;
  v_city text;
  v_postal text;
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_unit_price integer;
begin
  if v_uid is null then
    raise exception 'nb2:auth_required';
  end if;
  if public.nb2_is_staff_or_seller() then
    raise exception 'nb2:seller_cannot_buy';
  end if;
  if p_method is null or p_method not in ('cod', 'bank_transfer') then
    raise exception 'nb2:bad_method';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'nb2:bad_items';
  end if;

  -- Reject negative, zero, or out-of-range quantity on any individual input line
  if exists (
    select 1
    from jsonb_to_recordset(p_items) as x(id bigint, qty integer)
    where x.id is null or x.qty is null or x.qty < 1 or x.qty > 99
  ) then
    raise exception 'nb2:bad_items';
  end if;

  v_name := btrim(coalesce(p_ship ->> 'name', ''));
  v_phone := regexp_replace(coalesce(p_ship ->> 'phone', ''), '[ .-]', '', 'g');
  v_line1 := btrim(coalesce(p_ship ->> 'line1', ''));
  v_ward := btrim(coalesce(p_ship ->> 'ward', ''));
  v_district := btrim(coalesce(p_ship ->> 'district', ''));
  v_city := btrim(coalesce(p_ship ->> 'city', ''));
  v_postal := btrim(coalesce(p_ship ->> 'postal', ''));

  if char_length(v_name) < 2 or char_length(v_name) > 100
     or v_phone !~ '^(0|\+84)[0-9]{9,10}$'
     or char_length(v_line1) < 3 or char_length(v_line1) > 200
     or char_length(v_ward) < 1 or char_length(v_ward) > 100
     or char_length(v_district) < 1 or char_length(v_district) > 100
     or char_length(v_city) < 1 or char_length(v_city) > 100
     or char_length(v_postal) > 10 then
    raise exception 'nb2:bad_shipping';
  end if;

  select * into v_set from public.nb2_settings where id = 1;

  for v_line in
    select x.id as pid, sum(x.qty)::integer as qty
    from jsonb_to_recordset(p_items) as x(id bigint, qty integer)
    group by x.id
    order by x.id
  loop
    if v_line.pid is null or v_line.qty is null or v_line.qty < 1 or v_line.qty > 99 then
      raise exception 'nb2:bad_items';
    end if;

    select * into v_prod from public.nb2_products where id = v_line.pid for update;
    if not found
       or not v_prod.is_active
       or coalesce(v_prod.data ->> 'nutrition_notes_en', '') ilike '%SAMPLE INVENTORY%' then
      raise exception 'nb2:product_unavailable:%', coalesce(v_prod.name_vi, v_line.pid::text);
    end if;
    if v_prod.expires_at is not null and v_prod.expires_at < v_today then
      raise exception 'nb2:product_expired:%', v_prod.name_vi;
    end if;
    if v_prod.stock_quantity < v_line.qty then
      raise exception 'nb2:out_of_stock:%', v_prod.name_vi;
    end if;

    v_unit_price := public.nb2_effective_unit_price(v_prod);
    if v_unit_price is null or v_unit_price < 0 then
      raise exception 'nb2:bad_items';
    end if;

    update public.nb2_products
       set stock_quantity = stock_quantity - v_line.qty,
           updated_at = now()
     where id = v_prod.id;

    v_subtotal := v_subtotal + (v_unit_price::bigint * v_line.qty);
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', v_prod.id,
      'name_vi', v_prod.name_vi,
      'name_en', v_prod.name_en,
      'image_url', v_prod.image_url,
      'unit_price', v_unit_price,
      'quantity', v_line.qty
    ));
  end loop;

  if v_subtotal > 1000000000 then
    raise exception 'nb2:bad_items';
  end if;

  if v_subtotal >= v_set.free_shipping_min then
    v_fee := 0;
  else
    v_fee := greatest(0, coalesce(v_set.shipping_fee, 0));
  end if;

  if p_coupon is not null and btrim(p_coupon) <> '' then
    select * into v_coupon
    from public.nb2_coupons
    where code = upper(btrim(p_coupon))
    for update;
    if not found or not v_coupon.active then
      raise exception 'nb2:coupon_invalid';
    end if;
    if (v_coupon.starts_at is not null and now() < v_coupon.starts_at)
       or (v_coupon.ends_at is not null and now() > v_coupon.ends_at) then
      raise exception 'nb2:coupon_invalid';
    end if;
    if v_coupon.max_uses is not null and v_coupon.used_count >= v_coupon.max_uses then
      raise exception 'nb2:coupon_used_up';
    end if;
    if v_subtotal < v_coupon.min_subtotal then
      raise exception 'nb2:coupon_min:%', v_coupon.min_subtotal;
    end if;
    if v_coupon.first_order_only then
      select count(*) into v_prior
      from public.nb2_orders o
      where o.buyer_id = v_uid and o.status <> 'cancelled';
      if v_prior > 0 then
        raise exception 'nb2:coupon_first_order';
      end if;
    end if;

    if v_coupon.kind = 'percent' then
      v_discount := greatest(0, least(v_subtotal, round(v_subtotal * greatest(0, least(100, v_coupon.value)) / 100.0)))::integer;
    elsif v_coupon.kind = 'fixed' then
      v_discount := greatest(0, least(v_subtotal, greatest(0, v_coupon.value)::bigint))::integer;
    elsif v_coupon.kind = 'freeship' then
      v_fee := 0;
    end if;

    v_coupon_code := v_coupon.code;
    update public.nb2_coupons set used_count = used_count + 1 where code = v_coupon.code;
  end if;

  v_total := greatest(0, (v_subtotal + v_fee - v_discount)::integer);

  loop
    v_number := 'NB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    begin
      insert into public.nb2_orders (
        number, buyer_id, status, payment_method, payment_status,
        subtotal, discount, shipping_fee, total, coupon_code, commission_bps,
        ship_name, ship_phone, ship_line1, ship_ward, ship_district, ship_city,
        ship_postal, contact_email, notes
      ) values (
        v_number, v_uid, 'pending', p_method, 'unpaid',
        v_subtotal::integer, v_discount, v_fee, v_total, v_coupon_code, v_set.commission_bps,
        v_name, v_phone, v_line1, v_ward, v_district, v_city,
        nullif(v_postal, ''),
        left(btrim(coalesce(p_contact, '')), 200),
        left(btrim(coalesce(p_notes, '')), 500)
      )
      returning id into v_order_id;
      exit;
    exception when unique_violation then
      null;
    end;
  end loop;

  insert into public.nb2_order_items
    (order_id, product_id, name_vi, name_en, image_url, unit_price, quantity)
  select
    v_order_id, x.product_id, x.name_vi, x.name_en, x.image_url, x.unit_price, x.quantity
  from jsonb_to_recordset(v_lines) as x(
    product_id bigint, name_vi text, name_en text,
    image_url text, unit_price integer, quantity integer
  );

  insert into public.nb2_order_events (order_id, action, status, payment_status, actor_role)
  values (v_order_id, 'created', 'pending', 'unpaid', 'buyer');

  return public.nb2_order_json(v_order_id);
end;
$function$;

REVOKE ALL ON FUNCTION public.nb2_place_order(jsonb, jsonb, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nb2_place_order(jsonb, jsonb, text, text, text, text) TO authenticated;
