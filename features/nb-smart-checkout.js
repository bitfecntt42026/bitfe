/* ============================================================================
 * NourishBitfe Organics — Cycle 3: Smart Cart Sync, Freeship & Best-Coupon
 * Optimizer, Strict VietQR/COD Validator & Pre-Order Stock Guard
 * (nb-smart-checkout.js)
 *
 * Plug-and-play module that upgrades:
 *   1. Smart Cart localStorage draft + cross-tab real-time sync (storage event)
 *   2. Freeship progress optimizer + 1-click gap-filler item + automatic
 *      best-coupon evaluator (integrates with nb2_check_coupon RPC)
 *   3. Strict VietQR & COD Checkout Validation (VN phone, full address,
 *      email, VietQR bank/account check — zero distortion on .nb-vietqr-reveal-3d)
 *   4. Automatic Pre-Order Inventory Verification (stock_quantity + expiry)
 *      with 1-click auto-adjust before calling nb2_place_order
 *   5. CustomEvents: nb:cart:synced, nb:checkout:validated, nb:checkout:stock-checked
 * ============================================================================ */
(function () {
  "use strict";

  const M2 = window.NBM2;
  if (!M2 || M2.modules.smartCheckout) return;
  M2.modules.smartCheckout = true;

  const DRAFT_KEY = "nb_m2_cart_draft_v1";
  let lastValidationErrors = [];
  let lastStockIssues = [];

  function getSelectedCartItems() {
    if (typeof window.getCartItems === "function") {
      return window.getCartItems().filter(i => i.selected);
    }
    return [];
  }

  function getAllCartItems() {
    if (typeof window.getCartItems === "function") {
      return window.getCartItems();
    }
    return [];
  }

  // ---- 1. Smart Cart Draft Persistence & Cross-Tab Sync ---------------------
  function writeCartDraft(source) {
    if (!window.State) return;
    const items = getAllCartItems();
    const itemCount = items.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
    const subtotal = items.filter(i => i.selected).reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    const draft = {
      cart: Object.assign({}, State.cart || {}),
      cartSelection: Object.assign({}, State.cartSelection || {}),
      cartNotes: Object.assign({}, State.cartNotes || {}),
      paymentMethod: State.paymentMethod || "cod",
      deliverySlot: State.deliverySlot || "lunch",
      itemCount,
      subtotal,
      updatedAt: Date.now()
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (_) {}
    M2.emit3DEvent("nb:cart:synced", { itemCount, subtotal, source: source || "local", updatedAt: draft.updatedAt });
  }

  function readCartDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function setupCrossTabSync() {
    window.addEventListener("storage", (e) => {
      if (e.key !== DRAFT_KEY || !e.newValue || !window.State) return;
      try {
        const draft = JSON.parse(e.newValue);
        if (!draft || typeof draft.cart !== "object") return;
        State.cart = Object.assign({}, draft.cart);
        State.cartSelection = Object.assign({}, draft.cartSelection || {});
        State.cartNotes = Object.assign({}, draft.cartNotes || {});
        if (window.NB3D && typeof window.NB3D.pulseCartVisual === "function") {
          window.NB3D.pulseCartVisual();
        }
        M2.emit3DEvent("nb:cart:synced", {
          itemCount: draft.itemCount || 0,
          subtotal: draft.subtotal || 0,
          source: "cross-tab"
        });
        if (typeof window.renderAll === "function" && !State.loading) {
          window.renderAll();
        }
      } catch (_) {}
    });

    // Listen to Machine 1's official nb:cart-added event
    window.addEventListener("nb:cart-added", () => {
      writeCartDraft("nb:cart-added");
    });
  }

  // ---- 2. Freeship & Best-Coupon Evaluator ----------------------------------
  function evaluateBestCoupons(subtotal) {
    const deleted = (window.State && State.deletedCoupons) || [];
    const active = ((window.State && State.coupons) || []).filter(c => c && c.active && !deleted.includes(c.code));
    const shipFee = Number((State.settings && State.settings.shipping_fee) ?? 30000);
    const freeMin = Number((State.settings && State.settings.free_shipping_min) ?? 300000);

    return active.map(c => {
      const minSub = Number(c.min_subtotal) || 0;
      const eligible = subtotal >= minSub && subtotal > 0;
      let saving = 0;
      if (eligible) {
        if (c.kind === "freeship") {
          saving = subtotal >= freeMin ? 0 : shipFee;
        } else if (c.kind === "percent") {
          saving = Math.min(subtotal, Math.round(subtotal * (Number(c.value) || 0) / 100));
        } else if (c.kind === "fixed") {
          saving = Math.min(subtotal, Number(c.value) || 0);
        }
      }
      return {
        code: c.code,
        kind: c.kind,
        value: Number(c.value) || 0,
        minSub,
        eligible,
        needMore: Math.max(0, minSub - subtotal),
        saving
      };
    }).sort((a, b) => (b.eligible - a.eligible) || (b.saving - a.saving));
  }

  function pickFreeshipBooster(gapVnd) {
    const inCartIds = new Set(getAllCartItems().map(i => Number(i.id)));
    const avail = ((window.State && State.products) || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (typeof window.nbExpiryInfo !== "function" || window.nbExpiryInfo(p).status !== "expired") &&
      !inCartIds.has(Number(p.id))
    );
    if (!avail.length) return null;
    // Prefer item with price >= gapVnd (closest above gap), else highest value small item
    const covers = avail.filter(p => M2.effectivePrice(p) >= gapVnd)
      .sort((a, b) => M2.effectivePrice(a) - M2.effectivePrice(b));
    if (covers.length) return covers[0];
    return [...avail].sort((a, b) => M2.effectivePrice(a) - M2.effectivePrice(b))[0];
  }

  window.nbM2ApplyBestCoupon = async function (code) {
    if (!code) return;
    const inp = document.getElementById("cp_code");
    if (inp) {
      inp.value = code;
      if (typeof window.applyCoupon === "function") {
        await window.applyCoupon();
        return;
      }
    }
    // Fallback if not currently on checkout/cart with #cp_code input
    if (window.State) {
      const c = (State.coupons || []).find(x => x && x.code === code);
      if (c) {
        State.coupon = c.code;
        State.couponInfo = Object.assign({ ok: true }, c);
        if (typeof window.showToast === "function") {
          window.showToast(
            M2.tr5(`Đã chọn mã ${c.code}!`, `Selected coupon ${c.code}!`, `已选用优惠码 ${c.code}！`, `쿠폰 ${c.code} 적용됨!`, `クーポン ${c.code} を選択しました！`),
            "success"
          );
        }
        if (typeof window.renderAll === "function") window.renderAll();
      }
    }
  };

  // ---- 3. Stock Verification Engine -----------------------------------------
  function inspectCartStock(selectedItems) {
    const items = selectedItems || getSelectedCartItems();
    const products = (window.State && State.products) || [];
    const issues = [];

    items.forEach(item => {
      const live = products.find(p => Number(p.id) === Number(item.id));
      const reqQty = Number(item.quantity) || 1;
      const name = typeof window.pname === "function" ? window.pname(live || item) : (item.name_vi || `#${item.id}`);
      if (!live || !live.is_active) {
        issues.push({ id: item.id, name, requested: reqQty, available: 0, reason: "unavailable" });
        return;
      }
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(live).status === "expired") {
        issues.push({ id: item.id, name, requested: reqQty, available: 0, reason: "expired" });
        return;
      }
      const avail = Math.max(0, Number(live.stock_quantity) || 0);
      if (avail <= 0) {
        issues.push({ id: item.id, name, requested: reqQty, available: 0, reason: "out_of_stock" });
      } else if (reqQty > avail) {
        issues.push({ id: item.id, name, requested: reqQty, available: avail, reason: "insufficient" });
      }
    });

    lastStockIssues = issues;
    M2.emit3DEvent("nb:checkout:stock-checked", {
      ok: issues.length === 0,
      itemCount: items.length,
      issues
    });
    return issues;
  }

  window.nbM2AutoFixCartStock = function () {
    const issues = inspectCartStock();
    if (!issues.length || !window.State) return;
    issues.forEach(iss => {
      if (iss.available <= 0) {
        State.cartSelection[iss.id] = false;
      } else {
        State.cart[iss.id] = iss.available;
      }
    });
    if (typeof window.saveStorage === "function") window.saveStorage();
    writeCartDraft("stock-autofix");
    if (window.NB3D && typeof window.NB3D.pulseCartVisual === "function") {
      window.NB3D.pulseCartVisual();
    }
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5("Đã tự động điều chỉnh giỏ hàng khớp tồn kho thực tế!", "Cart auto-adjusted to live stock!", "已自动按实时库存调整购物车！", "실시간 재고에 맞게 장바구니를 자동 조정했습니다!", "現在の在庫数に合わせてカートを自動調整しました！"),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  // ---- 3b. Allergen Safety Guard & Cart Macro Summary -----------------------
  const ALLERGEN_KEYWORDS = {
    seafood: /(ca hoi|salmon|tom|shrimp|hai san|seafood|fish|crab|cua|muc)/i,
    nuts: /(hanh nhan|almond|oc cho|walnut|hat dieu|cashew|dau phong|peanut|nut)/i,
    dairy: /(sua|milk|pho mai|cheese|bo sua|butter|whey|yogurt|dairy)/i,
    gluten: /(lua mi|wheat|gluten|banh mi|bread|barley)/i,
    soy: /(dau nanh|soy|tofu|dau hu|edamame)/i,
    egg: /(trung|egg)/i
  };

  function inspectCartAllergens(selectedItems) {
    const health = M2.getHealthMetrics();
    const userAllergens = Array.isArray(health.allergens) ? health.allergens : [];
    if (!userAllergens.length) return [];
    const items = selectedItems || getSelectedCartItems();
    const flagged = [];
    items.forEach(item => {
      const matched = [];
      const decl = Array.isArray(item.allergens_declared) ? item.allergens_declared : [];
      const textNorm = M2.stripVN(`${item.name_vi || ""} ${item.name_en || ""} ${item.ingredients_vi || ""} ${item.ingredients_en || ""}`);
      userAllergens.forEach(a => {
        if (decl.includes(a) || (ALLERGEN_KEYWORDS[a] && ALLERGEN_KEYWORDS[a].test(textNorm))) {
          matched.push(a);
        }
      });
      if (matched.length) {
        const name = typeof window.pname === "function" ? window.pname(item) : (item.name_vi || `#${item.id}`);
        flagged.push({ id: item.id, name, allergens: matched });
      }
    });
    M2.emit3DEvent("nb:cart:allergen-check", { flaggedIds: flagged.map(f => f.id), allergenCount: flagged.length });
    return flagged;
  }

  window.nbM2UncheckAllergens = function () {
    const flagged = inspectCartAllergens();
    if (!flagged.length || !window.State) return;
    flagged.forEach(f => { State.cartSelection[f.id] = false; });
    if (typeof window.saveStorage === "function") window.saveStorage();
    writeCartDraft("allergen-uncheck");
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(`Đã bỏ chọn ${flagged.length} món có thành phần dị ứng!`, `Unchecked ${flagged.length} item(s) matching your allergens!`, `已取消勾选 ${flagged.length} 件含过敏原商品！`, `알레르기 유발 ${flagged.length}개 메뉴를 선택 해제했습니다!`, `アレルゲンを含む${flagged.length}品の選択を解除しました！`),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function buildAllergenAlertBox(flagged) {
    if (!flagged || !flagged.length) return "";
    return `
      <div id="nbM2AllergenAlert" class="nb-m2-alert-card nb-m2-alert-warn">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-bold">🛡️ ${M2.tr5(`Cảnh báo dị ứng: ${flagged.length} món trùng hồ sơ dị ứng của bạn`, `Allergen Guard: ${flagged.length} item(s) match your allergy profile`, `过敏原预警：${flagged.length} 件餐品含您标注的过敏原`, `알레르기 경고: ${flagged.length}개 메뉴가 알레르기 프로필과 일치합니다`, `アレルゲン警告：${flagged.length}品がアレルギー設定に該当します`)}</p>
          <button type="button" onclick="nbM2UncheckAllergens()" class="rounded-full bg-amber-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-amber-800 cursor-pointer">
            ${M2.tr5("Bỏ chọn món gây dị ứng", "Uncheck allergen items", "取消勾选过敏餐品", "알레르기 메뉴 제외", "該当商品を除外")}
          </button>
        </div>
        <ul class="mt-1 list-disc pl-5 text-xs space-y-0.5">
          ${flagged.map(f => `<li><b>${M2.escHtml(f.name)}</b> (${M2.escHtml(f.allergens.join(", "))})</li>`).join("")}
        </ul>
      </div>`;
  }

  function buildCartMacroStrip(selected) {
    if (!selected || !selected.length) return "";
    const tot = selected.reduce((a, i) => {
      const m = M2.getProductMacros(i);
      const q = Number(i.quantity) || 1;
      a.kcal += m.kcal * q; a.p += m.protein * q; a.c += m.carbs * q; a.f += m.fat * q;
      return a;
    }, { kcal: 0, p: 0, c: 0, f: 0 });
    const target = M2.getHealthMetrics().target || 1800;
    const pct = Math.min(200, Math.round((tot.kcal / target) * 100));
    return `
      <div id="nbM2CartMacroBar" class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dce2d4] bg-[#fafcf7] px-3.5 py-2.5 text-xs tabular-nums">
        <span class="font-bold text-[#173727]">🥗 ${M2.tr5("Tổng dinh dưỡng giỏ đã chọn:", "Selected Bag Nutrition:", "已选餐品总营养：", "선택 상품 총 영양:", "選択カートの総栄養:")}</span>
        <span class="text-[#526348]"><b>${Math.round(tot.kcal)} kcal</b> (${pct}% TDEE) · <b class="text-[#234d38]">${Math.round(tot.p)}g P</b> · <b>${Math.round(tot.c)}g C</b> · <b>${Math.round(tot.f)}g F</b></span>
      </div>`;
  }

  const KITCHEN_NOTE_PRESETS = [
    { id: "less_sauce", vi: "Ít sốt", en: "Light dressing", zh: "少酱", ko: "소스 적게", ja: "ソース少なめ" },
    { id: "sauce_side", vi: "Để riêng sốt", en: "Sauce on side", zh: "酱料分装", ko: "소스 따로", ja: "ソース別添え" },
    { id: "no_onion", vi: "Không hành/tỏi", en: "No onion/garlic", zh: "不放葱蒜", ko: "양파/마늘 제외", ja: "ねぎ・ニンニク抜き" },
    { id: "no_cutlery", vi: "Không lấy muỗng nhựa", en: "No plastic cutlery", zh: "不要一次性餐具", ko: "일회용 수저 제외", ja: "カトラリー不要" }
  ];

  window.nbM2ApplyKitchenNotePreset = function (presetId) {
    const preset = KITCHEN_NOTE_PRESETS.find(x => x.id === presetId);
    if (!preset || !window.State) return;
    const selected = getSelectedCartItems();
    if (!selected.length) return;
    if (!State.cartNotes) State.cartNotes = {};
    const label = M2.tr5(preset.vi, preset.en, preset.zh, preset.ko, preset.ja);
    let applied = 0;
    selected.forEach(item => {
      const prev = String(State.cartNotes[item.id] || "").trim();
      const parts = prev ? prev.split(" · ").filter(Boolean) : [];
      const existsIdx = parts.indexOf(label);
      if (existsIdx >= 0) parts.splice(existsIdx, 1);
      else parts.push(label);
      State.cartNotes[item.id] = parts.join(" · ");
      applied++;
    });
    if (typeof window.saveStorage === "function") window.saveStorage();
    writeCartDraft("note-preset");
    M2.emit3DEvent("nb:cart:note-preset", { preset: presetId, label, appliedCount: applied });
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(`Đã cập nhật ghi chú bếp "${label}" cho ${applied} món!`, `Updated kitchen note "${label}" for ${applied} item(s)!`, `已为 ${applied} 道餐品更新厨房备注“${label}”！`, `${applied}개 메뉴에 주방 요청 "${label}" 적용 완료!`, `${applied}品にキッチンメモ「${label}」を反映しました！`),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function buildKitchenNotePresetBar(selected) {
    if (!selected || !selected.length) return "";
    const activeNotes = selected.map(i => (window.State && State.cartNotes && State.cartNotes[i.id]) || "").join(" · ");
    return `
      <div id="nbM2KitchenNotePresets" class="rounded-2xl border border-[#dce2d4] bg-white p-3.5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="font-bold text-[#173727]">👩‍🍳 ${M2.tr5("Ghi chú bếp nhanh (1 chạm cho các món đã chọn):", "Quick Kitchen Notes (1-tap for selected items):", "快捷厨房备注（一键应用已选餐品）：", "빠른 주방 요청사항 (선택 메뉴 일괄 적용):", "ワンタップ調理メモ（選択商品に一括適用）:")}</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${KITCHEN_NOTE_PRESETS.map(p => {
            const lbl = M2.tr5(p.vi, p.en, p.zh, p.ko, p.ja);
            const active = activeNotes.includes(lbl);
            return `<button type="button" onclick="nbM2ApplyKitchenNotePreset('${p.id}')" data-active="${active}" class="nb-m2-chip text-[11px]">${active ? "✓ " : "+ "}${M2.escHtml(lbl)}</button>`;
          }).join("")}
        </div>
      </div>`;
  }

  // ---- 4. Strict VietQR / COD Form Validator --------------------------------
  function normalizeVnPhone(raw) {
    let s = String(raw || "").replace(/[\s.\-()]/g, "");
    if (s.startsWith("+84")) s = "0" + s.slice(3);
    else if (s.startsWith("84") && s.length >= 10) s = "0" + s.slice(2);
    return s;
  }

  function validateCheckoutForm() {
    const errors = [];
    const clearErr = (id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove("nb-m2-field-err");
    };
    const markErr = (id, msg) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("nb-m2-field-err");
      errors.push({ field: id, message: msg });
    };

    ["ck_name", "ck_phone", "ck_email", "ck_addr", "ck_ward", "ck_dist", "ck_city"].forEach(clearErr);

    const val = (id) => ((document.getElementById(id) || {}).value || "").trim();
    const name = val("ck_name");
    const phoneRaw = val("ck_phone");
    const phone = normalizeVnPhone(phoneRaw);
    const email = val("ck_email");
    const addr = val("ck_addr");
    const ward = val("ck_ward");
    const dist = val("ck_dist");
    const city = val("ck_city");

    if (name.length < 2 || /^\d+$/.test(name)) {
      markErr("ck_name", M2.tr5("Họ và tên cần ít nhất 2 ký tự hợp lệ.", "Full name must be at least 2 valid characters.", "收货人姓名至少需要 2 个有效字符。", "받는 분 성함은 2자 이상 입력해 주세요.", "お名前は2文字以上で入力してください。"));
    }

    if (!/^0(3|5|7|8|9)\d{8}$/.test(phone) && !/^02\d{9}$/.test(phone)) {
      markErr("ck_phone", M2.tr5("Số điện thoại Việt Nam không hợp lệ (cần 10 số, vd: 09xx xxx xxx).", "Invalid Vietnam phone number (10 digits, e.g. 09xx xxx xxx).", "越南手机号格式无效（需10位，如 09xxxxxxxx）。", "유효한 베트남 전화번호를 입력해 주세요 (10자리, 예: 09xxxxxxxx).", "有効なベトナムの電話番号を入力してください（10桁・例：09xxxxxxxx）。"));
    } else {
      const phEl = document.getElementById("ck_phone");
      if (phEl && phone !== phoneRaw) phEl.value = phone;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      markErr("ck_email", M2.tr5("Email nhận thông báo chưa đúng định dạng.", "Invalid contact email format.", "联系邮箱格式不正确。", "이메일 형식이 올바르지 않습니다.", "メールアドレスの形式が正しくありません。"));
    }

    if (addr.length < 4) {
      markErr("ck_addr", M2.tr5("Vui lòng nhập số nhà & tên đường rõ ràng (≥ 4 ký tự).", "Please enter a clear street address (≥ 4 chars).", "请填写详细街道地址（至少4个字符）。", "상세 주소를 4자 이상 입력해 주세요.", "番地・通り名を4文字以上で入力してください。"));
    }
    if (ward.length < 2) {
      markErr("ck_ward", M2.tr5("Vui lòng nhập Phường / Xã.", "Please enter Ward / Commune.", "请填写坊/社。", "동/면을 입력해 주세요.", "区・町を入力してください。"));
    }
    if (dist.length < 2) {
      markErr("ck_dist", M2.tr5("Vui lòng nhập Quận / Huyện.", "Please enter District.", "请填写郡/县。", "군/구를 입력해 주세요.", "郡・区を入力してください。"));
    }
    if (city.length < 2) {
      markErr("ck_city", M2.tr5("Vui lòng nhập Tỉnh / Thành phố.", "Please enter Province / City.", "请填写省/市。", "시/도를 입력해 주세요.", "省・市を入力してください。"));
    }

    const method = (window.State && State.paymentMethod === "bank_transfer") ? "bank_transfer" : "cod";
    const selected = getSelectedCartItems();
    const pricing = typeof window.nbPricing === "function" ? window.nbPricing(selected) : { total: 0 };

    if (method === "bank_transfer") {
      const payInfo = (window.State && State.payInfo) || {};
      const qrOk = !!(payInfo.bank_name && payInfo.bank_account_no &&
        (typeof window.nbVietQRUrl !== "function" || window.nbVietQRUrl(payInfo.bank_name, payInfo.bank_account_no, pricing.total, "NBCHECK", payInfo.bank_account_holder)));
      if (!qrOk) {
        errors.push({
          field: "payment",
          message: M2.tr5(
            "Tài khoản nhận VietQR của cửa hàng chưa được cấu hình đầy đủ. Vui lòng chọn COD hoặc liên hệ cửa hàng.",
            "Store VietQR bank details are not configured yet. Please select COD or contact the store.",
            "店铺 VietQR 收款账户尚未配置完整，请选择货到付款 (COD) 或联系客服。",
            "매장 VietQR 계좌 정보가 아직 설정되지 않았습니다. COD를 선택하거나 매장에 문의해 주세요.",
            "店舗のVietQR口座情報が未設定です。代金引換（COD）を選択するかお問い合わせください。"
          )
        });
      }
      if ((pricing.total || 0) <= 0) {
        errors.push({
          field: "payment",
          message: M2.tr5("Giá trị thanh toán VietQR phải lớn hơn 0đ.", "VietQR payment total must be greater than 0 VND.", "VietQR 支付金额需大于 0。", "VietQR 결제 금액은 0원보다 커야 합니다.", "VietQR決済金額は0より大きい必要があります。")
        });
      }
    }

    lastValidationErrors = errors;
    M2.emit3DEvent("nb:checkout:validated", { ok: errors.length === 0, method, errorCount: errors.length });
    return { ok: errors.length === 0, errors, method, pricing };
  }

  // ---- 5. Smart Reorder Predictor (from past orders + live stock check) -----
  function getFrequentReorderItems() {
    const orders = (window.State && State.orders) || [];
    const products = (window.State && State.products) || [];
    const freq = {};
    orders.forEach(o => {
      if (!o || o.status === "cancelled") return;
      (o.items || []).forEach(it => {
        const pid = Number(it.id || it.product_id);
        if (!pid) return;
        freq[pid] = (freq[pid] || 0) + (Number(it.qty || it.quantity) || 1);
      });
    });
    return Object.keys(freq)
      .map(id => {
        const p = products.find(x => Number(x.id) === Number(id));
        if (!p || !p.is_active) return null;
        if (typeof window.isSample === "function" && window.isSample(p)) return null;
        if (Number(p.stock_quantity || 0) <= 0) return null;
        if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") return null;
        return { product: p, count: freq[id] };
      })
      .filter(Boolean)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  }

  window.nbM2SmartReorderAll = function () {
    const favs = getFrequentReorderItems();
    if (!favs.length) return;
    const ids = [];
    favs.forEach(({ product }) => {
      if (typeof window.addToCart === "function") {
        window.addToCart(product.id, 1);
        ids.push(product.id);
      }
    });
    if (window.NB3D && typeof window.NB3D.pulseCartVisual === "function") {
      window.NB3D.pulseCartVisual();
    }
    M2.emit3DEvent("nb:cart:smart-reorder", { productIds: ids, count: ids.length });
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(`Đã thêm ${ids.length} món hay mua vào giỏ hàng!`, `Added ${ids.length} frequent favorites to bag!`, `已将 ${ids.length} 款常购商品加入购物车！`, `자주 구매한 ${ids.length}개 메뉴를 장바구니에 담았습니다!`, `よく買う${ids.length}品をカートに追加しました！`),
        "success"
      );
    }
  };

  function buildSmartReorderWidget() {
    const favs = getFrequentReorderItems();
    if (!favs.length) return "";
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);
    return `
      <div id="nbM2SmartReorderPanel" class="nb-m2-panel mb-5 p-4 sm:p-5">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 class="text-sm font-bold text-[#173727]">🔁 ${M2.tr5("Đặt lại thông minh (Món bạn hay dùng)", "Smart Reorder (Your Frequent Picks)", "智能复购（您的常购清单）", "스마트 재주문 (자주 찾은 메뉴)", "スマート再注文（お気に入り履歴）")}</h3>
            <p class="text-[11px] text-[#526348]">${M2.tr5("Tự động lọc món còn hàng & hạn sử dụng tốt từ lịch sử đơn của bạn", "Filtered for in-stock, fresh items from your order history", "已自动筛选历史订单中的现货新鲜商品", "주문 내역에서 재고가 있는 신선한 메뉴만 자동 선별했습니다", "注文履歴から在庫あり・新鮮な商品のみを抽出しました")}</p>
          </div>
          <button type="button" onclick="nbM2SmartReorderAll()" class="nb-m2-chip nb-m2-chip-active text-[11px]">
            + ${M2.tr5("Đặt lại tất cả", "Reorder all", "一键全部复购", "전체 다시 담기", "まとめて再注文")} (${favs.length})
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          ${favs.map(({ product, count }) => `
            <div class="flex items-center justify-between gap-2 rounded-2xl border border-[#dce2d4] bg-white p-3 text-xs">
              <div class="min-w-0">
                <p class="font-bold text-[#173727] truncate">${M2.escHtml(nameOf(product))}</p>
                <p class="text-[11px] text-[#526348] tabular-nums">${M2.fmtMoney(M2.effectivePrice(product))} · ${M2.tr5(`Đã đặt ${count}x`, `Ordered ${count}x`, `已购 ${count}次`, `${count}회 주문`, `${count}回購入`)}</p>
              </div>
              <button type="button" onclick="addToCart(${product.id}, 1)" class="shrink-0 rounded-xl bg-[#234d38] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#173727] cursor-pointer">+ ${M2.tr5("Giỏ", "Bag", "加购", "담기", "追加")}</button>
            </div>`).join("")}
        </div>
      </div>`;
  }

  // ---- 5b. Buyer Unpaid VietQR Reminder & Order History CSV Export ----------
  window.nbM2CopyBuyerOrderTransfer = function (orderId) {
    const o = ((window.State && State.orders) || []).find(x => Number(x.id) === Number(orderId));
    const pay = (window.State && State.payInfo) || {};
    if (!o) return;
    const text = `${pay.bank_name || "VietQR"} · STK: ${pay.bank_account_no || "—"} · ${M2.fmtMoney(o.total)} · ND: ${o.number || ("NB-" + o.id)}`;
    if (typeof window.nbCopyText === "function") {
      window.nbCopyText(text, "thông tin chuyển khoản VietQR", "VietQR transfer details");
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  window.exportBuyerOrdersCsv = function () {
    const orders = (window.State && State.orders) || [];
    if (!orders.length) return;
    const csvCell = v => {
      let s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = [
      [M2.tr5("Mã đơn", "Order #", "订单号", "주문번호", "注文番号"), M2.tr5("Ngày đặt", "Date", "日期", "날짜", "日付"), M2.tr5("Trạng thái", "Status", "状态", "상태", "状態"), M2.tr5("Thanh toán", "Payment", "支付", "결제", "支払"), M2.tr5("Tổng tiền (VND)", "Total (VND)", "总金额", "총액", "合計")],
      ...orders.map(o => [o.number || `#${o.id}`, (o.created_at || "").slice(0, 10), o.status || "", `${o.method || ""} (${o.payment || ""})`, Number(o.total) || 0])
    ];
    const blob = new Blob(["\uFEFF" + rows.map(r => r.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nourishbitfe_my_orders_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5("Đã xuất lịch sử đơn hàng cá nhân CSV!", "Exported your order history CSV!", "已导出个人订单历史 CSV！", "내 주문 내역 CSV 내보내기 완료!", "注文履歴CSVを出力しました！"),
        "success"
      );
    }
  };

  function buildBuyerOrderSummaryWidget() {
    const orders = (window.State && State.orders) || [];
    if (!orders.length) return "";
    const active = orders.filter(o => o && o.status !== "cancelled");
    const unpaidQr = active.filter(o => o.method === "bank_transfer" && o.payment === "unpaid");
    const totalSpent = active.reduce((s, o) => s + (Number(o.total) || 0), 0);
    M2.emit3DEvent("nb:orders:buyer-summary", { totalOrders: orders.length, unpaidVietQrCount: unpaidQr.length, totalSpent });

    return `
      <div id="nbM2BuyerOrderSummary" class="nb-m2-panel mb-5 p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-bold text-[#173727]">🧾 ${M2.tr5("Tổng quan Đơn hàng của bạn:", "Your Order Summary:", "您的订单概览：", "내 주문 요약:", "ご注文サマリー:")}</span>
            <span class="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 font-bold text-[#234d38]">${orders.length} ${M2.tr5("đơn", "orders", "单", "건", "件")}</span>
            <span class="font-extrabold text-[#ea580c]">${M2.fmtMoney(totalSpent)}</span>
          </div>
          <button type="button" onclick="exportBuyerOrdersCsv()" class="nb-m2-chip text-[11px]">↓ ${M2.tr5("Xuất lịch sử CSV", "Export Orders CSV", "导出订单CSV", "주문 내역 CSV", "注文履歴CSV")}</button>
        </div>
        ${unpaidQr.length ? `
          <div id="nbM2BuyerQrAlert" class="nb-m2-alert-card nb-m2-alert-warn space-y-1.5 text-xs">
            <p class="font-bold">⏰ ${M2.tr5(`Bạn có ${unpaidQr.length} đơn VietQR đang chờ chuyển khoản:`, `You have ${unpaidQr.length} unpaid VietQR order(s):`, `您有 ${unpaidQr.length} 笔 VietQR 订单待付款：`, `입금 대기 중인 VietQR 주문이 ${unpaidQr.length}건 있습니다:`, `未入金のVietQR注文が${unpaidQr.length}件あります:`)}</p>
            ${unpaidQr.slice(0, 3).map(o => `
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 border border-amber-200 px-3 py-2">
                <span class="font-semibold text-[#173727] tabular-nums"><b>${M2.escHtml(o.number || ("#" + o.id))}</b> · <b class="text-[#ea580c]">${M2.fmtMoney(o.total)}</b></span>
                <button type="button" onclick="nbM2CopyBuyerOrderTransfer(${o.id})" class="rounded-full bg-[#234d38] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#173727] cursor-pointer">📋 ${M2.tr5("Chép STK & ND", "Copy Transfer Info", "复制转账信息", "계좌/메모 복사", "振込情報コピー")}</button>
              </div>`).join("")}
          </div>` : ""}
      </div>`;
  }

  // ---- UI Widgets injected into renderCart() & renderCheckout() -------------
  function buildSmartCartWidget() {
    const selected = getSelectedCartItems();
    const subtotal = selected.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 1), 0);
    const freeMin = Number((State.settings && State.settings.free_shipping_min) ?? 300000);
    const gap = Math.max(0, freeMin - subtotal);
    const pct = freeMin > 0 ? Math.min(100, Math.round((subtotal / freeMin) * 100)) : 100;
    const booster = gap > 0 ? pickFreeshipBooster(gap) : null;
    const coupons = evaluateBestCoupons(subtotal);
    const best = coupons.find(c => c.eligible && c.saving > 0);
    const stockIssues = inspectCartStock(selected);
    const allergenFlags = inspectCartAllergens(selected);
    const draft = readCartDraft();
    const syncTime = draft && draft.updatedAt
      ? new Date(draft.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "";
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);

    return `
      <div id="nbM2SmartCartPanel" class="nb-m2-panel mb-6 p-4 sm:p-5 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#e8f5e9] text-[#234d38] text-xs font-bold">✓</span>
            <span class="text-xs font-bold text-[#173727]">
              ${M2.tr5("Giỏ hàng thông minh · Tự động lưu nháp & đồng bộ đa tab", "Smart Cart · Auto-Draft & Cross-Tab Sync", "智能购物车 · 自动草稿与多标签页同步", "스마트 장바구니 · 자동 저장 및 탭 동기화", "スマートカート・自動下書き＆マルチタブ同期")}
            </span>
          </div>
          ${syncTime ? `<span class="text-[11px] font-medium text-[#526348] tabular-nums">${M2.tr5("Đã đồng bộ lúc", "Synced at", "同步于", "동기화:", "同期時刻:")} ${syncTime}</span>` : ""}
        </div>

        <!-- Freeship Progress & Booster -->
        <div class="rounded-2xl border border-[#dce2d4] bg-white p-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            ${gap === 0 && subtotal > 0
              ? `<span class="font-bold text-emerald-700">🎉 ${M2.tr5("Bạn đã đạt Miễn phí vận chuyển (Freeship)!", "Free Shipping unlocked!", "已解锁免费配送！", "무료 배송 혜택이 적용되었습니다!", "送料無料を達成しました！")}</span>`
              : `<span class="text-[#173727]">${M2.tr5(`Mua thêm <b class="text-[#ea580c]">${M2.fmtMoney(gap)}</b> để được <b>Miễn phí giao hàng</b>`, `Add <b class="text-[#ea580c]">${M2.fmtMoney(gap)}</b> more for <b>Free Shipping</b>`, `再购 <b class="text-[#ea580c]">${M2.fmtMoney(gap)}</b> 即享<b>免费包邮</b>`, `<b class="text-[#ea580c]">${M2.fmtMoney(gap)}</b> 추가 시 <b>무료 배송</b>`, `あと <b class="text-[#ea580c]">${M2.fmtMoney(gap)}</b> で<b>送料無料</b>`)}</span>`}
            <span class="font-bold text-[#234d38] tabular-nums">${pct}%</span>
          </div>
          <div class="nb-m2-progress-track">
            <div class="nb-m2-progress-fill" style="width:${pct}%"></div>
          </div>
          ${booster ? `
            <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f7faf3] px-3 py-2 text-xs">
              <span class="text-[#30382e] truncate">
                ${M2.tr5("Gợi ý ghép nhanh:", "Quick add to unlock:", "凑单推荐：", "무료배송 추천:", "あと一品おすすめ:")}
                <b class="text-[#173727]">${M2.escHtml(nameOf(booster))}</b> (${M2.fmtMoney(M2.effectivePrice(booster))})
              </span>
              <button type="button" onclick="addToCart(${booster.id}, 1)" class="nb-m2-chip nb-m2-chip-active text-[11px]">
                + ${M2.tr5("Thêm ngay", "Add now", "立即加入", "바로 담기", "今すぐ追加")}
              </button>
            </div>` : ""}
        </div>

        <!-- Best Coupon Optimizer -->
        ${coupons.length ? `
          <div class="rounded-2xl border border-[#dce2d4] bg-white p-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-[#173727]">🏷️ ${M2.tr5("Tự động tìm mã giảm giá tốt nhất", "Auto Best-Coupon Finder", "智能优选最佳优惠码", "최적 할인 쿠폰 자동 추천", "最適クーポン自動提案")}</span>
              ${best ? `<span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">${M2.tr5(`Tiết kiệm tối đa ${M2.fmtMoney(best.saving)}`, `Save up to ${M2.fmtMoney(best.saving)}`, `最高省 ${M2.fmtMoney(best.saving)}`, `최대 ${M2.fmtMoney(best.saving)} 할인`, `最大 ${M2.fmtMoney(best.saving)} お得`)}</span>` : ""}
            </div>
            <div class="flex flex-wrap gap-2">
              ${coupons.slice(0, 3).map(c => {
                const isApplied = State.coupon === c.code;
                return `
                  <button type="button" ${c.eligible ? `onclick="nbM2ApplyBestCoupon('${M2.escHtml(c.code)}')"` : "disabled"} class="nb-m2-chip ${isApplied ? "nb-m2-chip-active" : ""} ${!c.eligible ? "opacity-60 cursor-not-allowed" : ""}">
                    <b>${M2.escHtml(c.code)}</b>
                    <span>${c.eligible ? (c.saving > 0 ? `-${M2.fmtMoney(c.saving)}` : "Freeship") : M2.tr5(`thiếu ${M2.fmtMoney(c.needMore)}`, `need ${M2.fmtMoney(c.needMore)}`, `差 ${M2.fmtMoney(c.needMore)}`, `${M2.fmtMoney(c.needMore)} 부족`, `あと ${M2.fmtMoney(c.needMore)}`)}</span>
                  </button>`;
              }).join("")}
            </div>
          </div>` : ""}

        <!-- Selected Bag Macro & Allergen Safety Guard -->
        ${buildCartMacroStrip(selected)}
        ${buildKitchenNotePresetBar(selected)}
        ${buildAllergenAlertBox(allergenFlags)}

        <!-- Live Stock Guard Alert -->
        ${stockIssues.length ? buildStockAlertBox(stockIssues) : ""}
      </div>`;
  }

  function buildStockAlertBox(issues) {
    return `
      <div id="nbM2StockAlert" class="nb-m2-alert-card nb-m2-alert-danger">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-bold">⚠️ ${M2.tr5(`Phát hiện ${issues.length} món vượt tồn kho hoặc hết hàng`, `${issues.length} item(s) exceed available stock`, `发现 ${issues.length} 件商品超出实时库存或售罄`, `${issues.length}개 상품의 재고가 부족하거나 품절되었습니다`, `${issues.length}件の商品が在庫不足または売り切れです`)}</p>
          <button type="button" onclick="nbM2AutoFixCartStock()" class="rounded-full bg-red-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-red-800 cursor-pointer">
            ${M2.tr5("Tự động khớp tồn kho", "Auto-fix stock", "自动匹配库存", "재고 자동 맞춤", "在庫に自動調整")}
          </button>
        </div>
        <ul class="mt-1.5 list-disc pl-5 text-xs space-y-0.5">
          ${issues.map(i => `<li><b>${M2.escHtml(i.name)}</b>: ${M2.tr5(`chọn ${i.requested}, hiện còn ${i.available}`, `selected ${i.requested}, available ${i.available}`, `已选 ${i.requested}，仅剩 ${i.available}`, `선택 ${i.requested}개 / 재고 ${i.available}개`, `選択 ${i.requested}点・在庫 ${i.available}点`)}</li>`).join("")}
        </ul>
      </div>`;
  }

  window.nbM2CopyVietQRBank = function () {
    const payInfo = (window.State && State.payInfo) || {};
    const acc = String(payInfo.bank_account_no || "").trim();
    if (!acc) return;
    if (typeof window.nbCopyText === "function") {
      window.nbCopyText(acc, "STK VietQR", "VietQR account");
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(acc).catch(() => {});
    }
  };

  function buildCheckoutEtaBanner() {
    const slot = (window.State && State.deliverySlot) || "lunch";
    const slotEta = {
      morning: M2.tr5("Khung Sáng (08:00 – 10:00) · Chế biến lúc 07:15, giao tươi nóng trong 45–60 phút", "Morning Slot (08:00 – 10:00) · Freshly prepped at 07:15, delivered in 45–60 mins", "早间时段 (08:00–10:00) · 07:15 现做，45–60 分钟鲜达", "오전 (08:00–10:00) · 07:15 조리 시작, 45~60분 내 신선 배송", "午前枠 (08:00–10:00)・07:15調理開始、45〜60分でお届け"),
      lunch: M2.tr5("Khung Trưa (11:00 – 13:00) · Chế biến tươi trong buổi sáng, giữ ấm nguyên dinh dưỡng", "Lunch Slot (11:00 – 13:00) · Fresh morning prep, thermal-packed to preserve nutrients", "午间时段 (11:00–13:00) · 当日现做保温锁鲜配送", "점심 (11:00–13:00) · 당일 신선 조리 및 보온 배송", "昼枠 (11:00–13:00)・当日手作り・保温パックでお届け"),
      evening: M2.tr5("Khung Chiều tối (17:00 – 19:00) · Bếp chuẩn bị lúc 16:00, giao đúng giờ ăn tối", "Evening Slot (17:00 – 19:00) · Prepped at 16:00, right on time for dinner", "晚间时段 (17:00–19:00) · 16:00 现做，准时送达晚餐", "저녁 (17:00–19:00) · 16:00 조리 시작, 저녁 시간에 맞춰 배송", "夕方枠 (17:00–19:00)・16:00調理開始、夕食に合わせてお届け")
    }[slot] || "";
    return `<div id="nbM2CheckoutSlotTip" class="rounded-2xl border border-[#dce2d4] bg-[#fafcf7] px-3.5 py-2 text-xs text-[#30382e]">🚚 <b>${M2.tr5("Dự kiến bếp & giao hàng:", "Kitchen & Delivery ETA:", "备餐与送达预计：", "조리 및 배송 예정:", "調理・お届け目安:")}</b> ${slotEta}</div>`;
  }

  function buildCheckoutGuardBanner() {
    const selected = getSelectedCartItems();
    const issues = inspectCartStock(selected);
    const allergenFlags = inspectCartAllergens(selected);
    const pm = (window.State && State.paymentMethod === "bank_transfer") ? "bank_transfer" : "cod";
    const payInfo = (window.State && State.payInfo) || {};
    const pricing = typeof window.nbPricing === "function" ? window.nbPricing(selected) : { total: 0 };
    const qrReady = !!(payInfo.bank_name && payInfo.bank_account_no);

    const errBanner = lastValidationErrors.length ? `
      <div id="nbM2CheckoutErrBox" class="nb-m2-alert-card nb-m2-alert-danger mb-4">
        <p class="font-bold">⚠️ ${M2.tr5("Vui lòng kiểm tra lại thông tin thanh toán:", "Please review these checkout fields:", "请核对以下结账信息：", "결제 정보를 다시 확인해 주세요:", "お支払い情報をご確認ください:")}</p>
        <ul class="mt-1 list-disc pl-5 text-xs space-y-0.5">
          ${lastValidationErrors.map(e => `<li>${M2.escHtml(e.message)}</li>`).join("")}
        </ul>
      </div>` : "";

    const payStatus = pm === "bank_transfer"
      ? (qrReady
        ? `<div class="nb-m2-alert-card nb-m2-alert-ok mb-4 text-xs flex flex-wrap items-center justify-between gap-2"><div><b>✓ VietQR Ready:</b> ${M2.escHtml(payInfo.bank_name)} · ${M2.escHtml(payInfo.bank_account_no)} (${M2.fmtMoney(pricing.total)}). ${M2.tr5("Mã VietQR chuẩn không biến dạng sẽ hiển thị ngay sau khi chốt đơn.", "Distortion-free VietQR code will appear right after placing the order.", "下单后将展示无畸变高清 VietQR 付款码。", "주문 완료 즉시 스캔용 VietQR 코드가 표시됩니다.", "注文確定後にスキャン用VietQRコードが表示されます。")}</div><button type="button" onclick="nbM2CopyVietQRBank()" class="shrink-0 rounded-full border border-emerald-700/30 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-50 cursor-pointer">📋 ${M2.tr5("Chép STK", "Copy Account", "复制账号", "계좌 복사", "口座コピー")}</button></div>`
        : `<div class="nb-m2-alert-card nb-m2-alert-warn mb-4 text-xs"><b>! VietQR:</b> ${M2.tr5("Cửa hàng chưa cấu hình ngân hàng VietQR. Khuyên dùng COD.", "Store VietQR bank is not configured yet. COD is recommended.", "店铺尚未配置 VietQR 银行账户，建议改用 COD。", "매장 VietQR 계좌가 미설정 상태입니다. COD를 권장합니다.", "店舗のVietQR口座が未設定のためCODを推奨します。")}</div>`)
      : `<div class="nb-m2-alert-card nb-m2-alert-ok mb-4 text-xs"><b>✓ COD:</b> ${M2.tr5(`Thanh toán ${M2.fmtMoney(pricing.total)} khi nhận hàng · Hệ thống sẽ tự động kiểm tra tồn kho thực tế trước khi gửi đơn.`, `Pay ${M2.fmtMoney(pricing.total)} on delivery · Live stock is automatically verified before placing order.`, `货到付款 ${M2.fmtMoney(pricing.total)} · 下单前将自动校验实时库存。`, `수령 시 ${M2.fmtMoney(pricing.total)} 결제 · 주문 전 실시간 재고를 자동 확인합니다.`, `代金引換 ${M2.fmtMoney(pricing.total)}・注文確定前にリアルタイム在庫を自動検証します。`)}</div>`;

    const subtotal = selected.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 1), 0);
    const eligibleCoupons = evaluateBestCoupons(subtotal).filter(c => c.eligible);
    if (eligibleCoupons.length) {
      M2.emit3DEvent("nb:checkout:coupon-ready", { bestCode: eligibleCoupons[0].code, maxSaving: eligibleCoupons[0].saving });
    }
    const checkoutCouponBar = eligibleCoupons.length ? `
      <div id="nbM2CheckoutCouponBar" class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dce2d4] bg-white px-3.5 py-2.5 text-xs">
        <span class="font-bold text-[#173727]">🏷️ ${M2.tr5("Mã giảm giá dùng ngay tại thanh toán:", "Instant Checkout Coupons:", "结账立减优惠码：", "결제 즉시 적용 쿠폰:", "今すぐ使えるクーポン:")}</span>
        <div class="flex flex-wrap gap-1.5">
          ${eligibleCoupons.slice(0, 3).map(c => {
            const isApplied = State.coupon === c.code;
            return `<button type="button" onclick="nbM2ApplyBestCoupon('${M2.escHtml(c.code)}')" class="nb-m2-chip ${isApplied ? "nb-m2-chip-active" : ""} text-[11px]"><b>${M2.escHtml(c.code)}</b> <span>${c.saving > 0 ? `-${M2.fmtMoney(c.saving)}` : "Freeship"}</span></button>`;
          }).join("")}
        </div>
      </div>` : "";

    return `
      <div id="nbM2CheckoutGuard" class="mb-4 space-y-2.5">
        ${issues.length ? buildStockAlertBox(issues) : ""}
        ${buildAllergenAlertBox(allergenFlags)}
        ${errBanner}
        ${payStatus}
        ${checkoutCouponBar}
        ${buildCheckoutEtaBanner()}
      </div>`;
  }

  function installCheckoutHooks() {
    setupCrossTabSync();

    // 1. Wrap saveStorage to keep Smart Cart Draft in sync
    if (typeof window.saveStorage === "function" && !window.saveStorage.__m2Patched) {
      const origSaveStorage = window.saveStorage;
      const wrappedSaveStorage = function () {
        const res = origSaveStorage.apply(this, arguments);
        writeCartDraft("saveStorage");
        return res;
      };
      wrappedSaveStorage.__m2Patched = true;
      window.saveStorage = wrappedSaveStorage;
    }

    // 2. Enhance renderCart with Smart Cart Draft + Freeship + Best Coupon + Stock Guard + Smart Reorder
    if (typeof window.renderCart === "function" && !window.renderCart.__m2Patched) {
      const origRenderCart = window.renderCart;
      const wrappedRenderCart = function () {
        const html = origRenderCart.apply(this, arguments) || "";
        const reorder = buildSmartReorderWidget();
        if (!getAllCartItems().length) return html + (reorder ? `<div class="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-16 pb-8">${reorder}</div>` : "");
        const widget = buildSmartCartWidget();
        const anchor = 'id="nbCartVisual3d"';
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          const lineStart = html.lastIndexOf("<div", idx);
          if (lineStart !== -1) {
            return html.slice(0, lineStart) + widget + "\n" + html.slice(lineStart);
          }
        }
        return widget + html;
      };
      wrappedRenderCart.__m2Patched = true;
      window.renderCart = wrappedRenderCart;
    }

    // 2b. Enhance renderBuyerOrders with Buyer VietQR Alert + Spending Summary + Smart Reorder Predictor
    if (typeof window.renderBuyerOrders === "function" && !window.renderBuyerOrders.__m2Patched) {
      const origBuyerOrders = window.renderBuyerOrders;
      const wrappedBuyerOrders = function () {
        const html = origBuyerOrders.apply(this, arguments) || "";
        const summary = buildBuyerOrderSummaryWidget();
        const reorder = buildSmartReorderWidget();
        const combined = [summary, reorder].filter(Boolean).join("\n");
        if (!combined) return html;
        const h1End = html.indexOf("</h1>");
        if (h1End !== -1) {
          return html.slice(0, h1End + 5) + "\n<div class='mt-4'>" + combined + "</div>" + html.slice(h1End + 5);
        }
        return combined + html;
      };
      wrappedBuyerOrders.__m2Patched = true;
      window.renderBuyerOrders = wrappedBuyerOrders;
    }

    // 3. Enhance renderCheckout with Live Stock + VietQR/COD Validation Guard banner
    if (typeof window.renderCheckout === "function" && !window.renderCheckout.__m2Patched) {
      const origRenderCheckout = window.renderCheckout;
      const wrappedRenderCheckout = function () {
        const html = origRenderCheckout.apply(this, arguments) || "";
        if (!getSelectedCartItems().length) return html;
        const guard = buildCheckoutGuardBanner();
        const formAnchor = '<form onsubmit="submitCheckout(event)"';
        const idx = html.indexOf(formAnchor);
        if (idx !== -1) {
          return html.slice(0, idx) + guard + "\n" + html.slice(idx);
        }
        return guard + html;
      };
      wrappedRenderCheckout.__m2Patched = true;
      window.renderCheckout = wrappedRenderCheckout;
    }

    // 4. Wrap submitCheckout with Strict VietQR/COD Validation + Pre-Order Live Stock Check
    if (typeof window.submitCheckout === "function" && !window.submitCheckout.__m2Patched) {
      const origSubmitCheckout = window.submitCheckout;
      const wrappedSubmitCheckout = async function (e) {
        if (e && e.preventDefault) e.preventDefault();
        if (State.busy) return;

        // Step A: Strict VietQR / COD & Address / VN Phone validation
        const check = validateCheckoutForm();
        if (!check.ok) {
          if (typeof window.showNotice === "function") {
            window.showNotice(check.errors[0].message, check.errors[0].message, true);
          }
          if (typeof window.renderAll === "function") window.renderAll();
          const firstField = document.getElementById(check.errors[0].field);
          if (firstField && firstField.focus) firstField.focus();
          return;
        }

        // Step B: Refresh live stock from Supabase if online before placing order
        if (typeof window.nbLoadProducts === "function" && window.NB_SUPABASE_READY) {
          try { await window.nbLoadProducts(); } catch (_) {}
        }

        const issues = inspectCartStock(getSelectedCartItems());
        if (issues.length) {
          if (typeof window.showNotice === "function") {
            window.showNotice(
              M2.tr5(
                `Không thể chốt đơn: ${issues[0].name} chỉ còn ${issues[0].available} sản phẩm trong kho.`,
                `Cannot place order: ${issues[0].name} only has ${issues[0].available} left in stock.`,
                `无法提交订单：${issues[0].name} 当前库存仅剩 ${issues[0].available} 件。`,
                `주문 불가: ${issues[0].name}의 재고가 ${issues[0].available}개뿐입니다.`,
                `注文できません：${issues[0].name}の在庫は残り${issues[0].available}点です。`
              ),
              `Stock shortage on ${issues[0].name}`,
              true
            );
          }
          if (typeof window.renderAll === "function") window.renderAll();
          return;
        }

        lastValidationErrors = [];
        lastStockIssues = [];
        const errBox = document.getElementById("nbM2CheckoutErrBox");
        if (errBox) errBox.remove();
        return origSubmitCheckout.apply(this, arguments);
      };
      wrappedSubmitCheckout.__m2Patched = true;
      window.submitCheckout = wrappedSubmitCheckout;
    }
  }

  // ---- 6. Policy & Support Contact Quick Topics + Strict Validator ----------
  const POLICY_TOPICS = [
    {
      id: "order",
      subject: "order",
      label: () => M2.tr5("📦 Tra cứu đơn / VietQR", "📦 Order / VietQR Status", "📦 查询订单 / VietQR", "📦 주문 / VietQR 문의", "📦 注文・VietQR確認"),
      msg: () => M2.tr5(
        "Xin chào shop, mình muốn kiểm tra tình trạng giao hàng / xác nhận chuyển khoản VietQR cho đơn hàng mã: #...",
        "Hello, I would like to check delivery status / VietQR payment confirmation for order #...",
        "您好，我想查询订单配送进度或确认 VietQR 转账状态，订单号：#...",
        "안녕하세요, 주문 배송 현황 또는 VietQR 입금 확인을 문의드립니다. 주문번호: #...",
        "こんにちは。注文の配送状況またはVietQRの入金確認をお願いします。注文番号：#..."
      )
    },
    {
      id: "nutrition",
      subject: "nutrition",
      label: () => M2.tr5("🥗 Tư vấn thực đơn BMI/TDEE", "🥗 BMI/TDEE Menu Advice", "🥗 BMI/TDEE 饮食咨询", "🥗 BMI/TDEE 식단 상담", "🥗 BMI/TDEEメニュー相談"),
      msg: () => {
        const h = M2.getHealthMetrics();
        const ctx = h.hasProfile ? ` (BMI ${h.bmi || "—"}, ${h.target} kcal/ngày)` : "";
        return M2.tr5(
          `Xin chào chuyên gia dinh dưỡng, nhờ shop gợi ý thực đơn hữu cơ theo tuần phù hợp mục tiêu của mình${ctx}.`,
          `Hi nutrition team, please suggest a weekly organic meal plan tailored to my goal${ctx}.`,
          `您好，请根据我的健康目标${ctx}推荐一周有机轻食菜单。`,
          `안녕하세요, 제 식단 목표${ctx}에 맞는 주간 유기농 메뉴를 추천해 주세요.`,
          `こんにちは。私の目標${ctx}に合った週間オーガニックメニューをご提案ください。`
        );
      }
    },
    {
      id: "refund",
      subject: "refund",
      label: () => M2.tr5("🔄 Hỗ trợ chất lượng / Đổi trả", "🔄 Quality / Return Support", "🔄 品质反馈 / 退换售后", "🔄 품질 / 교환 환불 문의", "🔄 品質・返品サポート"),
      msg: () => M2.tr5(
        "Mình cần hỗ trợ kiểm tra chất lượng / đổi mới sản phẩm trong đơn hàng #..., tình trạng cụ thể:",
        "I need assistance with product quality / replacement for order #..., details:",
        "我需要反馈订单 #... 的餐品品质或申请售后处理，具体情况如下：",
        "주문 #... 의 상품 품질 확인 및 교환/환불 지원을 요청드립니다. 상세 내용:",
        "注文 #... の品質確認・交換サポートをお願いします。詳細："
      )
    },
    {
      id: "partnership",
      subject: "partnership",
      label: () => M2.tr5("🏢 Suất ăn văn phòng / Sỉ", "🏢 Corporate / Bulk Meals", "🏢 企业团餐 / 合作", "🏢 기업 단체 식단 문의", "🏢 法人・まとめ買い相談"),
      msg: () => M2.tr5(
        "Công ty mình cần đặt suất ăn hữu cơ định kỳ cho khoảng ... người/ngày vào khung giờ trưa, nhờ shop gửi báo giá ưu đãi nhé!",
        "Our team is looking for recurring organic lunch boxes for ~... people/day — please share bulk pricing!",
        "我们团队希望预订每日约 ... 份有机工作餐，请提供企业团餐报价！",
        "팀 점심용으로 매일 약 ...인분 유기농 정기 식단을 문의드립니다. 견적 부탁드립니다!",
        "法人向けに毎日約…名分のオーガニックランチ定期配送を検討中です。お見積りをお願いします。"
      )
    }
  ];

  window.nbM2SelectPolicyTopic = function (topicId) {
    const t = POLICY_TOPICS.find(x => x.id === topicId);
    if (!t) return;
    const sub = document.getElementById("ct_subject");
    const msg = document.getElementById("ct_msg");
    if (sub) sub.value = t.subject;
    if (msg) {
      msg.value = t.msg();
      msg.focus();
    }
    M2.emit3DEvent("nb:support:topic-selected", { topicId, language: M2.lang() });
    if (typeof window.showToast === "function") {
      window.showToast(M2.tr5("Đã điền sẵn mẫu liên hệ nhanh!", "Pre-filled quick support template!", "已自动填充快捷咨询模板！", "빠른 문의 템플릿이 입력되었습니다!", "お問い合わせテンプレートを入力しました！"), "success");
    }
  };

  function installPolicyHooks() {
    if (typeof window.renderPolicy === "function" && !window.renderPolicy.__m2Patched) {
      const origPolicy = window.renderPolicy;
      const wrappedPolicy = function () {
        const html = origPolicy.apply(this, arguments) || "";
        const anchor = '<form onsubmit="handleContactSubmit(event)"';
        const idx = html.indexOf(anchor);
        if (idx === -1) return html;
        const bar = `
          <div id="nbM2PolicyQuickTopics" class="max-w-2xl mx-auto mb-4 rounded-2xl border border-[#dce2d4] bg-[#fafcf7] p-3.5 text-xs">
            <p class="font-bold text-[#173727] mb-2">⚡ ${M2.tr5("Chọn nhanh chủ đề để điền sẵn mẫu (5 ngôn ngữ):", "Quick Support Topics (1-tap prefill):", "一键选择咨询主题（自动填表）：", "빠른 문의 주제 선택 (자동 입력):", "お問い合わせ内容クイック入力:")}</p>
            <div class="flex flex-wrap gap-1.5">
              ${POLICY_TOPICS.map(t => `<button type="button" onclick="nbM2SelectPolicyTopic('${t.id}')" class="nb-m2-chip text-[11px]">${t.label()}</button>`).join("")}
            </div>
          </div>`;
        return html.slice(0, idx) + bar + "\n" + html.slice(idx);
      };
      wrappedPolicy.__m2Patched = true;
      window.renderPolicy = wrappedPolicy;
    }

    if (typeof window.handleContactSubmit === "function" && !window.handleContactSubmit.__m2Patched) {
      const origContact = window.handleContactSubmit;
      const wrappedContact = function (e) {
        if (e && e.preventDefault) e.preventDefault();
        const phoneEl = document.getElementById("ct_phone");
        const emailEl = document.getElementById("ct_email");
        if (phoneEl) phoneEl.classList.remove("nb-m2-field-err");
        if (emailEl) emailEl.classList.remove("nb-m2-field-err");

        const phone = normalizeVnPhone(phoneEl ? phoneEl.value : "");
        if (!/^0(3|5|7|8|9)\d{8}$/.test(phone) && !/^02\d{9}$/.test(phone)) {
          if (phoneEl) { phoneEl.classList.add("nb-m2-field-err"); phoneEl.focus(); }
          if (typeof window.showToast === "function") {
            window.showToast(
              M2.tr5("Số điện thoại liên hệ cần đúng định dạng VN (10 số, vd: 09xx xxx xxx).", "Please enter a valid 10-digit Vietnam phone number.", "请输入有效的 10 位越南联系电话。", "유효한 10자리 베트남 전화번호를 입력해 주세요.", "有効な10桁のベトナム電話番号を入力してください。"),
              "error"
            );
          }
          return;
        }
        if (phoneEl) phoneEl.value = phone;

        const email = emailEl ? String(emailEl.value || "").trim() : "";
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          if (emailEl) { emailEl.classList.add("nb-m2-field-err"); emailEl.focus(); }
          if (typeof window.showToast === "function") {
            window.showToast(M2.tr5("Email liên hệ chưa đúng định dạng.", "Invalid email address format.", "邮箱格式无效。", "이메일 형식이 올바르지 않습니다.", "メールアドレスの形式が正しくありません。"), "error");
          }
          return;
        }
        return origContact.apply(this, arguments);
      };
      wrappedContact.__m2Patched = true;
      window.handleContactSubmit = wrappedContact;
    }
  }

  // Expose validator helpers for testing & external hooks
  M2.checkout = {
    validateCheckoutForm,
    inspectCartStock,
    evaluateBestCoupons,
    normalizeVnPhone,
    writeCartDraft
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      installCheckoutHooks();
      installPolicyHooks();
    });
  } else {
    installCheckoutHooks();
    installPolicyHooks();
  }
})();
