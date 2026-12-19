// === features/nb-smart-checkout.js ===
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

  let _lastDraftSig = "";
  let _lastDraftAt = 0;

  // ---- 1. Smart Cart Draft Persistence & Cross-Tab Sync ---------------------
  function writeCartDraft(source) {
    if (!window.State) return;
    const items = getAllCartItems();
    const itemCount = items.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
    const subtotal = items.filter(i => i.selected).reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    const payload = {
      cart: Object.assign({}, State.cart || {}),
      cartSelection: Object.assign({}, State.cartSelection || {}),
      cartNotes: Object.assign({}, State.cartNotes || {}),
      paymentMethod: State.paymentMethod || "cod",
      deliverySlot: State.deliverySlot || "lunch",
      itemCount,
      subtotal
    };
    const sig = JSON.stringify(payload);
    const now = Date.now();
    if (sig === _lastDraftSig && (now - _lastDraftAt) < 80) return;
    _lastDraftSig = sig;
    _lastDraftAt = now;
    const draft = Object.assign(payload, { updatedAt: now });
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
        if (!State.loading) {
          if (State.route === "shop" || State.route === "detail") {
            if (typeof window.renderHeader === "function") window.renderHeader();
            if (typeof window.renderMobileBottomNav === "function") window.renderMobileBottomNav();
            if (typeof window.nbRefreshLiveCartBar === "function") window.nbRefreshLiveCartBar();
            if (document.getElementById("nbQuickBagDrawer") && typeof window.nbOpenQuickBagDrawer === "function") {
              window.nbOpenQuickBagDrawer();
            }
          } else if (typeof window.renderAll === "function") {
            window.renderAll();
          }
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

    const hasNonCancelledOrder = ((window.State && Array.isArray(State.orders)) ? State.orders : []).some(o => o && o.status !== "cancelled");

    return active.map(c => {
      const minSub = Number(c.min_subtotal) || 0;
      const blockedFirstOrder = !!(c.first_order_only && hasNonCancelledOrder);
      const eligible = !blockedFirstOrder && subtotal >= minSub && subtotal > 0;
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
        if (typeof window.nbSyncCheckoutDraftFromDom === "function") window.nbSyncCheckoutDraftFromDom();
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
    if (typeof window.nbSyncCheckoutDraftFromDom === "function") window.nbSyncCheckoutDraftFromDom();
    if (typeof window.renderAll === "function") window.renderAll();
  };

  // ---- 3b. Allergen Safety Guard & Cart Macro Summary -----------------------
  const ALLERGEN_KEYWORDS = {
    fish: /(ca hoi|salmon|ca ngu|tuna|fish|\bca\b)/i,
    shellfish: /(tom|shrimp|prawn|crab|cua|muc|shellfish|hai san)/i,
    seafood: /(ca hoi|salmon|tom|shrimp|hai san|seafood|fish|crab|cua|muc)/i,
    nuts: /(hanh nhan|almond|oc cho|walnut|hat dieu|cashew|dau phong|peanut|nut)/i,
    dairy: /(sua|milk|pho mai|cheese|bo sua|butter|whey|yogurt|dairy)/i,
    gluten: /(lua mi|wheat|gluten|banh mi|bread|barley)/i,
    soy: /(dau nanh|soy|tofu|dau hu|edamame)/i,
    egg: /(trung|egg)/i
  };

  function inspectCartAllergens(selectedItems) {
    let rawUser = [];
    if (typeof window.nbUserAllergens === "function") {
      try { rawUser = window.nbUserAllergens() || []; } catch (_) {}
    } else if (typeof M2.getMergedAllergens === "function") {
      rawUser = M2.getMergedAllergens() || [];
    } else {
      const h = M2.getHealthMetrics();
      rawUser = Array.isArray(h.allergens) ? h.allergens : [];
    }
    const userAllergens = typeof M2.normalizeAllergenList === "function"
      ? M2.normalizeAllergenList(rawUser)
      : rawUser;
    if (!userAllergens.length) return [];

    const items = selectedItems || getSelectedCartItems();
    const flagged = [];
    items.forEach(item => {
      const matched = [];
      let itemAllergens = [];
      if (typeof window.nbAllergens === "function") {
        try {
          const res = window.nbAllergens(item);
          if (Array.isArray(res)) itemAllergens = res;
        } catch (_) {}
      }
      if (!itemAllergens.length && Array.isArray(item.allergens_declared)) {
        itemAllergens = item.allergens_declared;
      }
      const normItemAllergens = typeof M2.normalizeAllergenList === "function"
        ? M2.normalizeAllergenList(itemAllergens)
        : itemAllergens.map(x => String(x || "").toLowerCase());
      const textNorm = M2.stripVN(`${item.name_vi || ""} ${item.name_en || ""} ${item.ingredients_vi || ""} ${item.ingredients_en || ""}`);
      userAllergens.forEach(a => {
        if (normItemAllergens.includes(a) || (ALLERGEN_KEYWORDS[a] && ALLERGEN_KEYWORDS[a].test(textNorm))) {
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
    if (typeof window.nbSyncCheckoutDraftFromDom === "function") window.nbSyncCheckoutDraftFromDom();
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
          ${flagged.map(f => `<li><b>${M2.escHtml(f.name)}</b> (${M2.escHtml(typeof M2.formatAllergenLabels === "function" ? M2.formatAllergenLabels(f.allergens) : f.allergens.join(", "))})</li>`).join("")}
        </ul>
      </div>`;
  }

  const KITCHEN_NOTE_PRESETS = [
    { id: "less_sauce", vi: "Ít sốt", en: "Less sauce", zh: "少酱", ko: "소스 적게", ja: "ソース少なめ" },
    { id: "sauce_side", vi: "Để riêng sốt", en: "Sauce on side", zh: "酱料分装", ko: "소스 따로", ja: "ソース別添え" },
    { id: "no_onion", vi: "Không hành/tỏi", en: "No onion/garlic", zh: "去葱蒜", ko: "파/마늘 제외", ja: "ネギ・ニンニク抜き" },
    { id: "no_cutlery", vi: "Không lấy dao nĩa nhựa", en: "No plastic cutlery", zh: "不用塑料餐具", ko: "일회용품 제외", ja: "プラスチックカトラリー不要" }
  ];

  window.nbM2ApplyKitchenNotePreset = function (presetId) {
    const presetList = Array.isArray(window.NB_KITCHEN_NOTE_PRESETS) ? window.NB_KITCHEN_NOTE_PRESETS : KITCHEN_NOTE_PRESETS;
    const preset = presetList.find(x => x.id === presetId);
    if (!preset || !window.State) return;
    const selected = getSelectedCartItems();
    if (!selected.length) return;
    if (!State.cartNotes) State.cartNotes = {};
    const label = M2.tr5(preset.vi, preset.en, preset.zh, preset.ko, preset.ja);
    const variants = [preset.vi, preset.en, preset.zh, preset.ko, preset.ja, "Light dressing", "Không lấy muỗng nhựa", "不要一次性餐具", "일회용 수저 제외", "カトラリー不要"].filter(Boolean);
    let applied = 0;
    selected.forEach(item => {
      const prev = String(State.cartNotes[item.id] || "").trim();
      let parts = prev ? prev.split(/\s*(?:,|·)\s*/).filter(Boolean) : [];
      const hasAny = parts.some(part => variants.includes(part));
      if (hasAny) parts = parts.filter(part => !variants.includes(part));
      else parts.push(label);
      if (parts.length) State.cartNotes[item.id] = parts.join(", ");
      else delete State.cartNotes[item.id];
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
    if (typeof window.nbSyncCheckoutDraftFromDom === "function") window.nbSyncCheckoutDraftFromDom();
    if (typeof window.renderAll === "function") window.renderAll();
  };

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
    const counts = {};
    const ids = [];
    favs.forEach(({ product }) => {
      counts[product.id] = (counts[product.id] || 0) + 1;
      ids.push(product.id);
    });
    if (typeof window.nbAddCounts === "function") {
      window.nbAddCounts(counts, { silentToast: true });
    } else if (typeof window.addToCart === "function") {
      ids.forEach((pid) => window.addToCart(pid, 1));
    }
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
    const coupons = evaluateBestCoupons(subtotal);
    const best = coupons.find(c => c.eligible && c.saving > 0);
    const stockIssues = inspectCartStock(selected);
    const allergenFlags = inspectCartAllergens(selected);
    const draft = readCartDraft();
    const syncTime = draft && draft.updatedAt
      ? new Date(draft.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "";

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

    return `
      <div id="nbM2CheckoutGuard" class="mb-4 space-y-2.5">
        ${issues.length ? buildStockAlertBox(issues) : ""}
        ${buildAllergenAlertBox(allergenFlags)}
        ${errBanner}
        ${payStatus}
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
        if (window.NBM2 && typeof window.NBM2._maybeAutoApplyBestCoupon === "function") {
          window.NBM2._maybeAutoApplyBestCoupon();
        }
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

    // 3. Enhance renderCheckout with Live Stock + VietQR/COD Validation Guard banner + Best Coupon bar
    if (typeof window.renderCheckout === "function" && !window.renderCheckout.__m2Patched) {
      const origRenderCheckout = window.renderCheckout;
      const wrappedRenderCheckout = function () {
        if (window.NBM2 && typeof window.NBM2._maybeAutoApplyBestCoupon === "function") {
          window.NBM2._maybeAutoApplyBestCoupon();
        }
        let html = origRenderCheckout.apply(this, arguments) || "";
        if (html.indexOf("nbBestCouponAutoBar") === -1 && window.NBM2 && typeof window.NBM2._buildBestCouponAutoBarHtml === "function") {
          const bar = window.NBM2._buildBestCouponAutoBarHtml();
          if (bar) {
            const h1End = html.indexOf("</h1>");
            html = h1End !== -1 ? (html.slice(0, h1End + 5) + "\n" + bar + html.slice(h1End + 5)) : (bar + html);
          }
        }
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
          if (typeof window.nbSyncCheckoutDraftFromDom === "function") window.nbSyncCheckoutDraftFromDom();
          if (typeof window.renderAll === "function") window.renderAll();
          check.errors.forEach(errItem => {
            const fEl = document.getElementById(errItem.field);
            if (fEl) fEl.classList.add("nb-m2-field-err");
          });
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
            const stockErrMsg = M2.tr5(
              `Không thể chốt đơn: ${issues[0].name} chỉ còn ${issues[0].available} sản phẩm trong kho.`,
              `Cannot place order: ${issues[0].name} only has ${issues[0].available} left in stock.`,
              `无法提交订单：${issues[0].name} 当前库存仅剩 ${issues[0].available} 件。`,
              `주문 불가: ${issues[0].name}의 재고가 ${issues[0].available}개뿐입니다.`,
              `注文できません：${issues[0].name}の在庫は残り${issues[0].available}点です。`
            );
            window.showNotice(stockErrMsg, stockErrMsg, true);
          }
          if (typeof window.nbSyncCheckoutDraftFromDom === "function") window.nbSyncCheckoutDraftFromDom();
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


// === features/nb-cart-macro-restock.js ===
/* ============================================================================
 * NourishBitfe Organics — Sprint 8: Live Shop Cart Nutrition & Freeship Bar
 * + Guest Quick-Bag Drawer + Seller 1-Tap Smart Restock & Expiry Action Hub
 * (nb-cart-macro-restock.js)
 *
 * Plug-and-play module — preserves Supabase nb2_* RPCs, 3D system, Auth gates,
 * and 5 languages (vi, en, zh, ko, ja).
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbCartRestockLoaded) return;
  window.__nbCartRestockLoaded = true;

  const getState = () => (window.NBM2 && window.NBM2.getState ? window.NBM2.getState() : window.State);

  const escHtml = (v) => window.NBM2.escHtml(v);

  const t5 = (vi, en, zh, ko, ja) => window.NBM2.tr5(vi, en, zh, ko, ja);

  const fmtMoney = (v) => window.NBM2.fmtMoney(v);

  const prodName = (p) => (window.NBM2 && window.NBM2.prodName ? window.NBM2.prodName(p) : (window.pname ? window.pname(p) : (p && (p.name_vi || p.name_en)) || ""));

  function prodImg(p) {
    if (typeof window.safeImgUrl === "function") return window.safeImgUrl(p && p.image_url, "thumb");
    return (p && p.image_url) || "";
  }

  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "info");
  }

  function getCartSummary() {
    const items = typeof window.getCartItems === "function" ? window.getCartItems() : [];
    const st = getState();
    const freeMin = Number((st && st.settings && st.settings.free_shipping_min) ?? 300000);
    let units = 0, subtotal = 0, kcal = 0, protein = 0, carbs = 0, fat = 0;

    items.forEach(it => {
      const q = Math.max(0, Number(it.quantity) || 0);
      if (!q) return;
      units += q;
      subtotal += (Number(it.price_vnd) || 0) * q;
      kcal += (Number(it.calories_kcal) || 0) * q;
      protein += (Number(it.protein_g) || 0) * q;
      carbs += (Number(it.carbohydrate_g ?? it.carbs_g) || 0) * q;
      fat += (Number(it.fat_g) || 0) * q;
    });

    const gap = Math.max(0, freeMin - subtotal);
    const pct = freeMin > 0 ? Math.min(100, Math.round((subtotal / freeMin) * 100)) : 100;
    return {
      items,
      units,
      subtotal: Math.round(subtotal),
      kcal: Math.round(kcal),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      freeMin,
      gap: Math.round(gap),
      pct
    };
  }

  // ---- 1. Live Shop Cart Nutrition & Freeship Progress Strip ----------------
  function buildLiveCartMacroBarHtml() {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return "";
    const s = getCartSummary();
    if (!s.units) return "";

    const shipText = s.gap > 0
      ? t5(
          `Thêm ${fmtMoney(s.gap)} để Miễn phí giao hàng`,
          `Add ${fmtMoney(s.gap)} more for Free Delivery`,
          `再买 ${fmtMoney(s.gap)} 即享免配送费`,
          `${fmtMoney(s.gap)} 추가 시 무료배송`,
          `あと${fmtMoney(s.gap)}で送料無料`
        )
      : t5(
          "🎉 Đã đạt Miễn phí giao hàng!",
          "🎉 Unlocked Free Delivery!",
          "🎉 已享免配送费！",
          "🎉 무료배송 달성!",
          "🎉 送料無料を達成！"
        );

    return `
      <section id="nbLiveCartMacroBar" class="mb-5 rounded-2xl border border-[#c6dcc8] bg-gradient-to-r from-[#eef7ef] via-[#fafaf5] to-[#fff6ec] p-3.5 sm:p-4 shadow-2xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1.5 min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
              <span class="font-extrabold text-[#173727]">🛍️ ${t5("Giỏ dinh dưỡng của bạn", "Your Nutrition Bag", "您的营养购物袋", "내 영양 장바구니", "栄養バッグ")}:</span>
              <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">${s.units} ${t5("món", "items", "件", "개", "点")}</span>
              <span class="font-bold text-[#ea580c] tabular-nums">🔥 ${s.kcal} kcal</span>
              <span class="font-bold text-[#234d38] tabular-nums">💪 ${s.protein}g P</span>
              <span class="font-extrabold text-[#173727] tabular-nums">· ${fmtMoney(s.subtotal)}</span>
            </div>
            <div class="flex items-center gap-2.5">
              <div class="h-2 flex-1 max-w-sm overflow-hidden rounded-full bg-[#dce6d8]">
                <div class="h-full rounded-full transition-all duration-300 ${s.gap === 0 ? "bg-[#234d38]" : "bg-[#ea580c]"}" style="width:${s.pct}%"></div>
              </div>
              <span class="text-[11px] font-semibold ${s.gap === 0 ? "text-[#234d38]" : "text-[#9a3412]"}">${escHtml(shipText)}</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button id="nbOpenQuickBagBtn" type="button" onclick="nbOpenQuickBagDrawer()"
              class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#234d38]/30 bg-white px-4 py-2 text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">
              👁️ ${t5("Xem nhanh giỏ", "Quick Bag", "快速查看", "빠른 장바구니", "クイック確認")}
            </button>
            <button type="button" onclick="navigate('cart')"
              class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#234d38] px-4 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
              ${t5("Thanh toán", "Checkout", "去结算", "결제하기", "レジへ")} →
            </button>
          </div>
        </div>
      </section>`;
  }

  // ---- 2. Guest-Friendly Quick Bag Nutrition Drawer (`#nbQuickBagDrawer`) ---
  function renderQuickBagDrawerContent() {
    const drawer = document.getElementById("nbQuickBagDrawer");
    if (!drawer) return;
    const s = getCartSummary();

    drawer.innerHTML = `
      <div class="ml-auto flex h-full w-full max-w-md flex-col bg-[#fafaf5] shadow-2xl border-l border-[#dce2d4]">
        <div class="flex items-center justify-between border-b border-[#e2eadc] bg-white px-5 py-4">
          <div>
            <h3 class="nb-editorial-serif text-lg font-bold text-[#143324]">${t5("Giỏ dinh dưỡng nhanh", "Quick Nutrition Bag", "快捷营养购物袋", "빠른 영양 장바구니", "クイック栄養バッグ")}</h3>
            <p class="text-xs text-[#526348] tabular-nums">${s.units} ${t5("món", "items", "件", "개", "点")} · ${s.kcal} kcal · ${s.protein}g ${t5("Đạm", "Protein", "蛋白", "단백질", "P")}</p>
          </div>
          <button type="button" onclick="nbCloseQuickBagDrawer()" aria-label="${t5("Đóng", "Close", "关闭", "닫기", "閉じる")}"
            class="inline-flex size-10 items-center justify-center rounded-full border border-[#dce2d4] bg-[#fafaf5] text-[#143324] hover:bg-[#e8f5e9] cursor-pointer"><svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
        </div>

        <!-- Macro Summary Pills -->
        <div class="grid grid-cols-3 gap-2 border-b border-[#e8eee2] bg-[#f4f8f1] px-5 py-3 text-center tabular-nums">
          <div class="rounded-xl bg-white border border-[#dce2d4] py-2 px-1">
            <p class="text-[10.5px] font-bold text-[#234d38]">${t5("Đạm", "Protein", "蛋白", "단백질", "P")}</p>
            <p class="text-sm font-extrabold text-[#173727]">${s.protein}g</p>
          </div>
          <div class="rounded-xl bg-white border border-[#f5dec9] py-2 px-1">
            <p class="text-[10.5px] font-bold text-[#c2410c]">${t5("Tinh bột", "Carbs", "碳水", "탄수화물", "C")}</p>
            <p class="text-sm font-extrabold text-[#9a3412]">${s.carbs}g</p>
          </div>
          <div class="rounded-xl bg-white border border-[#f3e8b5] py-2 px-1">
            <p class="text-[10.5px] font-bold text-[#a16207]">${t5("Chất béo", "Fat", "脂肪", "지방", "F")}</p>
            <p class="text-sm font-extrabold text-[#854d0e]">${s.fat}g</p>
          </div>
        </div>

        <!-- Item List -->
        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          ${s.items.length ? s.items.map(it => {
            const stock = Math.max(0, Number(it.stock_quantity) || 0);
            const atCap = it.quantity >= stock;
            const stockLbl = stock <= 0
              ? t5("⛔ Hết hàng", "⛔ Out of stock", "⛔ 已售罄", "⛔ 품절", "⛔ 在庫切れ")
              : atCap
                ? t5(`⚠️ Tối đa (${it.quantity}/${stock})`, `⚠️ Max (${it.quantity}/${stock})`, `⚠️ 上限 (${it.quantity}/${stock})`, `⚠️ 최대 (${it.quantity}/${stock})`, `⚠️ 上限 (${it.quantity}/${stock})`)
                : stock <= 5
                  ? t5(`🔥 Sắp hết · còn ${stock}`, `🔥 Low · ${stock} left`, `🔥 仅剩 ${stock}`, `🔥 품절 임박 · ${stock}`, `🔥 残り ${stock}`)
                  : t5(`📦 Còn ${stock} phần`, `📦 ${stock} left`, `📦 剩余 ${stock} 份`, `📦 재고 ${stock}개`, `📦 残り${stock}点`);
            return `
            <div class="flex items-center gap-3 rounded-2xl border border-[#dce2d4] bg-white p-3">
              <img src="${escHtml(prodImg(it))}" alt="${escHtml(prodName(it))}" loading="lazy" decoding="async"
                onclick="nbCloseQuickBagDrawer();navigate('detail', ${it.id})" class="size-14 shrink-0 rounded-xl object-cover cursor-pointer">
              <div class="min-w-0 flex-1">
                <p class="truncate text-xs sm:text-sm font-bold text-[#173727]">${escHtml(prodName(it))}</p>
                <p class="text-[11px] text-[#526348] tabular-nums">${Math.round((Number(it.calories_kcal) || 0) * it.quantity)} kcal · ${Math.round((Number(it.protein_g) || 0) * it.quantity * 10) / 10}g P</p>
                <p class="text-[10.5px] font-semibold ${atCap || stock <= 5 ? "text-amber-800" : "text-[#2f5b42]"} tabular-nums">${stockLbl}</p>
                <p class="text-xs font-extrabold text-[#ea580c] mt-0.5 tabular-nums">${fmtMoney(it.price_vnd * it.quantity)}</p>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" onclick="nbQuickBagAdjust(${it.id}, -1)" aria-label="Decrease"
                  class="inline-flex size-9 items-center justify-center rounded-full border border-[#dce2d4] bg-[#fafaf5] text-sm font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">−</button>
                <span class="w-6 text-center text-xs font-extrabold text-[#173727] tabular-nums">${it.quantity}</span>
                <button type="button" onclick="nbQuickBagAdjust(${it.id}, 1)" aria-label="Increase" ${atCap ? "disabled" : ""}
                  class="inline-flex size-9 items-center justify-center rounded-full border border-[#dce2d4] bg-[#fafaf5] text-sm font-bold text-[#234d38] hover:bg-[#e8f5e9] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer">+</button>
              </div>
            </div>`;
          }).join("") : `
            <div class="rounded-2xl border border-dashed border-[#cfd9c7] bg-white p-8 text-center text-sm text-[#526348]">
              ${t5("Giỏ hàng của bạn đang trống.", "Your bag is currently empty.", "您的购物袋为空。", "장바구니가 비어 있습니다.", "バッグは空です。")}
            </div>`}
        </div>

        <!-- Footer Totals -->
        <div class="border-t border-[#dce2d4] bg-white px-5 py-4 space-y-3">
          <div class="flex items-center justify-between text-sm">
            <span class="font-semibold text-[#526348]">${t5("Tạm tính", "Subtotal", "小计", "소계", "小計")}</span>
            <span class="text-lg font-extrabold text-[#ea580c] tabular-nums">${fmtMoney(s.subtotal)}</span>
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="nbCloseQuickBagDrawer()" class="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[#d8dfcf] bg-[#fafaf5] px-4 text-xs font-bold text-[#234d38] cursor-pointer">
              ${t5("Xem tiếp", "Keep browsing", "继续浏览", "계속 보기", "買い物を続ける")}
            </button>
            <button type="button" onclick="nbCloseQuickBagDrawer();navigate('cart')" class="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#234d38] px-4 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
              ${t5("Mở giỏ & Thanh toán", "Go to Cart", "前往结算", "장바구니 이동", "カートへ進む")} →
            </button>
          </div>
        </div>
      </div>`;
  }

  window.nbOpenQuickBagDrawer = function () {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return;
    let drawer = document.getElementById("nbQuickBagDrawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "nbQuickBagDrawer";
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.className = "fixed inset-0 z-[86] flex bg-black/45 backdrop-blur-xs";
      drawer.addEventListener("click", (e) => { if (e.target === drawer) window.nbCloseQuickBagDrawer(); });
      document.body.appendChild(drawer);
    }
    renderQuickBagDrawerContent();
    if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") window.NBM2.syncBodyScrollLock();
  };

  window.nbCloseQuickBagDrawer = function () {
    const drawer = document.getElementById("nbQuickBagDrawer");
    if (drawer) drawer.remove();
    if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") window.NBM2.syncBodyScrollLock();
  };

  window.nbQuickBagAdjust = function (pid, delta) {
    if (typeof window.updateCartQty === "function") {
      window.updateCartQty(Number(pid), Number(delta));
    }
    if (document.getElementById("nbQuickBagDrawer")) {
      renderQuickBagDrawerContent();
    }
  };

  // ---- 3. Buyer Weekly Meal Subscription Picker moved from nb-seller-ops.js ---
  const SUB_KEY = "nb_weekly_sub_v1";
  const SUB_TAG_RE = /\[LỊCH ĐỊNH KỲ:[^\]]*\]\s*/g;
  const SUB_PLANS = [
    { id: "once", icon: "🥗", tagVi: "", mealsPerWeek: 1, vi: "Đặt 1 lần", en: "One-time", zh: "单次订购", ko: "1회 주문", ja: "1回のみ", subVi: "Giao hôm nay", subEn: "Today only", subZh: "仅限今日", subKo: "오늘 1회", subJa: "本日のみ" },
    { id: "mwf", icon: "📅", tagVi: "Thứ 2-4-6", mealsPerWeek: 3, vi: "Thứ 2-4-6", en: "Mon-Wed-Fri", zh: "周一/三/五", ko: "월·수·금", ja: "月・水・金", subVi: "3 bữa/tuần", subEn: "3 meals/wk", subZh: "每周3餐", subKo: "주 3식", subJa: "週3食" },
    { id: "weekdays", icon: "💼", tagVi: "Thứ 2–Thứ 6 (Văn phòng)", mealsPerWeek: 5, vi: "Thứ 2–6 Văn phòng", en: "Mon–Fri Office", zh: "周一至五办公餐", ko: "평일 직장인", ja: "平日オフィス", subVi: "5 bữa/tuần", subEn: "5 meals/wk", subZh: "每周5餐", subKo: "주 5식", subJa: "週5食" },
    { id: "daily", icon: "🔥", tagVi: "Cả tuần (T2–CN)", mealsPerWeek: 7, vi: "Cả tuần (T2–CN)", en: "Daily (Mon–Sun)", zh: "每日配送(周一至日)", ko: "매일 (월~일)", ja: "毎日 (月〜日)", subVi: "7 bữa/tuần", subEn: "7 meals/wk", subZh: "每周7餐", subKo: "주 7식", subJa: "週7食" }
  ];

  function loadSubState() {
    try {
      const raw = localStorage.getItem(SUB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            plan: SUB_PLANS.some(p => p.id === parsed.plan) ? parsed.plan : "once",
            weeks: [1, 2, 4].includes(Number(parsed.weeks)) ? Number(parsed.weeks) : 2,
            userNote: typeof parsed.userNote === "string" ? parsed.userNote : ""
          };
        }
      }
    } catch (_) {}
    return { plan: "once", weeks: 2, userNote: "" };
  }

  let subState = loadSubState();

  function saveSubState() {
    try { localStorage.setItem(SUB_KEY, JSON.stringify(subState)); } catch (_) {}
  }

  function currentSlotViLabel() {
    const st = getState();
    const slotId = (st && st.deliverySlot) || "lunch";
    if (slotId === "morning") return "Ca Sáng (08-10h)";
    if (slotId === "evening") return "Ca Chiều tối (17-19h)";
    return "Ca Trưa (11-13h)";
  }

  function buildSubTag() {
    const planObj = SUB_PLANS.find(p => p.id === subState.plan);
    if (!planObj || planObj.id === "once") return "";
    return `[LỊCH ĐỊNH KỲ: ${planObj.tagVi} · ${subState.weeks} tuần · ${currentSlotViLabel()}]`;
  }

  function syncSubscriptionToNotesInput() {
    const inp = document.getElementById("ck_notes");
    if (!inp) return;
    const rawVal = inp.value || "";
    const cleaned = rawVal.replace(SUB_TAG_RE, "").trim();
    if (cleaned || rawVal) subState.userNote = cleaned;
    const tag = buildSubTag();
    const nextVal = [tag, subState.userNote].filter(Boolean).join(" ").slice(0, 500);
    if (inp.value !== nextVal) inp.value = nextVal;
    saveSubState();
  }

  function buildWeeklySubCardHtml() {
    const curPlan = SUB_PLANS.find(p => p.id === subState.plan) || SUB_PLANS[0];
    const isRecurring = curPlan.id !== "once";
    const totalMeals = curPlan.mealsPerWeek * subState.weeks;
    const tagPreview = buildSubTag();
    return `
      <div id="nbWeeklySubCard" class="sm:col-span-2 rounded-2xl border border-[#cfe0cf] bg-gradient-to-br from-[#f6faf3] to-[#fafaf5] p-3.5 sm:p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="inline-flex size-7 items-center justify-center rounded-xl bg-[#234d38] text-white text-xs">🔄</span>
            <div>
              <p class="text-xs sm:text-sm font-bold text-[#173727]">${t5("Lịch giao ăn định kỳ theo tuần", "Weekly Meal Subscription Schedule", "每周定期送餐计划", "주간 정기 식단 배송", "週次定期デリバリー設定")}</p>
              <p class="text-[11px] text-[#526348]">${t5("Giữ suất Eat Clean tươi mới mỗi ngày · Tạm dừng linh hoạt qua Zalo", "Fresh Eat Clean meals reserved daily · Pause anytime via Zalo", "每日预留新鲜轻食 · 支持随时通过 Zalo 暂停", "매일 신선한 식단 예약 · 언제든 변경 가능", "毎日新鮮なお食事を確保・いつでも変更可能")}</p>
            </div>
          </div>
          ${isRecurring ? `<span class="inline-flex items-center rounded-full bg-[#e8f5e9] border border-[#b7d6bd] px-2.5 py-0.5 text-[11px] font-bold text-[#234d38] tabular-nums">${t5(`${totalMeals} bữa / ${subState.weeks} tuần`, `${totalMeals} meals / ${subState.weeks} wks`, `${subState.weeks}周共${totalMeals}餐`, `${subState.weeks}주 총 ${totalMeals}식`, `${subState.weeks}週間・計${totalMeals}食`)}</span>` : ""}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          ${SUB_PLANS.map(p => {
            const active = p.id === subState.plan;
            return `
              <button type="button" data-nb-sub-plan="${p.id}" onclick="nbSelectWeeklySub('${p.id}')"
                class="flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${active ? "border-[#234d38] bg-[#234d38] text-white shadow-xs" : "border-[#dce2d4] bg-white text-[#234d38] hover:border-[#648358]"}">
                <span class="text-xs font-bold leading-snug">${p.icon} ${t5(p.vi, p.en, p.zh, p.ko, p.ja)}</span>
                <span class="text-[10.5px] mt-0.5 ${active ? "text-[#d9ead8]" : "text-[#526348]"}">${t5(p.subVi, p.subEn, p.subZh, p.subKo, p.subJa)}</span>
              </button>`;
          }).join("")}
        </div>
        ${isRecurring ? `
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#e2eadc]">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[11px] font-semibold text-[#526348]">${t5("Thời hạn:", "Duration:", "周期:", "기간:", "期間:")}</span>
              ${[1, 2, 4].map(w => `
                <button type="button" data-nb-sub-weeks="${w}" onclick="nbSelectWeeklySubWeeks(${w})"
                  class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${subState.weeks === w ? "border-[#ea580c] bg-[#ea580c] text-white" : "border-[#d8dfcf] bg-white text-[#234d38] hover:bg-[#f2f6ee]"}">
                  ${t5(`${w} tuần`, `${w} wk${w > 1 ? "s" : ""}`, `${w}周`, `${w}주`, `${w}週間`)}
                </button>`).join("")}
            </div>
            <span class="text-[11px] font-medium text-[#234d38] bg-white border border-[#dce2d4] rounded-lg px-2 py-0.5 truncate max-w-full">${escHtml(tagPreview)}</span>
          </div>` : ""}
      </div>`;
  }

  window.nbSelectWeeklySub = function (planId) {
    if (!SUB_PLANS.some(p => p.id === planId)) return;
    const inp = document.getElementById("ck_notes");
    if (inp) subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
    subState.plan = planId;
    saveSubState();
    const card = document.getElementById("nbWeeklySubCard");
    if (card) card.outerHTML = buildWeeklySubCardHtml();
    syncSubscriptionToNotesInput();
  };

  window.nbSelectWeeklySubWeeks = function (weeks) {
    if (![1, 2, 4].includes(Number(weeks))) return;
    const inp = document.getElementById("ck_notes");
    if (inp) subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
    subState.weeks = Number(weeks);
    saveSubState();
    const card = document.getElementById("nbWeeklySubCard");
    if (card) card.outerHTML = buildWeeklySubCardHtml();
    syncSubscriptionToNotesInput();
  };

  function bindCheckoutNotesListener() {
    const inp = document.getElementById("ck_notes");
    if (!inp) return;
    if (!inp.__nbSubBound) {
      inp.__nbSubBound = true;
      inp.addEventListener("input", () => {
        subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
        saveSubState();
      });
    }
    syncSubscriptionToNotesInput();
  }

  window.nbRefreshLiveCartBar = function () {
    const existing = document.getElementById("nbLiveCartMacroBar");
    const barHtml = buildLiveCartMacroBarHtml();
    if (existing) {
      if (barHtml) existing.outerHTML = barHtml;
      else existing.remove();
      return;
    }
    if (!barHtml) return;
    const gridArea = document.getElementById("nbShopGridArea");
    const target = (gridArea && gridArea.parentNode) ? gridArea : document.getElementById("nbMenuGridHeading");
    if (target && target.parentNode) {
      const wrap = document.createElement("div");
      wrap.innerHTML = barHtml;
      if (wrap.firstElementChild) target.parentNode.insertBefore(wrap.firstElementChild, target);
    }
  };

  // ---- 4. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    if (typeof window.renderShop === "function" && !window.renderShop.__nbCartBarPatched) {
      const origShop = window.renderShop;
      const wrappedShop = function () {
        const html = origShop.apply(this, arguments) || "";
        const bar = buildLiveCartMacroBarHtml();
        if (!bar) return html;
        const gridAnchor = '<div id="nbShopGridArea"';
        let idx = html.indexOf(gridAnchor);
        if (idx === -1) idx = html.indexOf('<div id="nbMenuGridHeading"');
        if (idx !== -1) {
          return html.slice(0, idx) + bar + "\n" + html.slice(idx);
        }
        return bar + html;
      };
      wrappedShop.__nbCartBarPatched = true;
      window.renderShop = wrappedShop;
    }

    if (typeof window.renderCheckout === "function" && !window.renderCheckout.__nbSubPatched) {
      const origRenderCheckout = window.renderCheckout;
      const wrappedRenderCheckout = function () {
        const html = origRenderCheckout.apply(this, arguments) || "";
        if (html.indexOf("nbWeeklySubCard") !== -1) return html;
        const anchor = '<div class="sm:col-span-2"><div><label class="mb-1 block text-xs font-medium">';
        const notesPos = html.indexOf('id="ck_notes"');
        if (notesPos !== -1) {
          const wrapStart = html.lastIndexOf('<div class="sm:col-span-2">', notesPos);
          if (wrapStart !== -1) {
            setTimeout(bindCheckoutNotesListener, 0);
            return html.slice(0, wrapStart) + buildWeeklySubCardHtml() + "\n" + html.slice(wrapStart);
          }
        }
        if (html.includes(anchor)) {
          setTimeout(bindCheckoutNotesListener, 0);
          return html.replace(anchor, buildWeeklySubCardHtml() + "\n" + anchor);
        }
        return html;
      };
      wrappedRenderCheckout.__nbSubPatched = true;
      window.renderCheckout = wrappedRenderCheckout;
    }

    if (typeof window.submitCheckout === "function" && !window.submitCheckout.__nbSubPatched) {
      const origSubmit = window.submitCheckout;
      const wrappedSubmit = async function () {
        syncSubscriptionToNotesInput();
        const beforeOrders = ((getState() && getState().orders) || []).length;
        const res = await origSubmit.apply(this, arguments);
        const afterOrders = ((getState() && getState().orders) || []).length;
        if (afterOrders > beforeOrders) {
          subState = { plan: "once", weeks: 2, userNote: "" };
          saveSubState();
        }
        return res;
      };
      wrappedSubmit.__nbSubPatched = true;
      window.submitCheckout = wrappedSubmit;
    }

    if (!window.__nbQuickBagEscBound) {
      window.__nbQuickBagEscBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && document.getElementById("nbQuickBagDrawer")) {
          window.nbCloseQuickBagDrawer();
        }
      });
    }
  }

  window.NBWeeklySub = {
    getState: () => Object.assign({}, subState),
    setWeeklyPlan: (plan, weeks) => {
      if (plan) window.nbSelectWeeklySub(plan);
      if (weeks) window.nbSelectWeeklySubWeeks(weeks);
      return buildSubTag();
    },
    buildSubTag
  };
  if (!window.NBSubKds) {
    window.NBSubKds = Object.assign({}, window.NBWeeklySub);
  }

  window.NBCartMacroRestock = {
    getCartSummary,
    openQuickBag: () => window.nbOpenQuickBagDrawer(),
    closeQuickBag: () => window.nbCloseQuickBagDrawer()
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();


// === features/nb-coupon-quick-tdee.js ===
/* ============================================================================
 * NourishBitfe Organics — Sprint 9: Guest Instant BMI/TDEE Quick Calculator
 * (Asia-Pacific BMI + Mifflin-St Jeor -> 1-Tap Apply to Meal Planner)
 * + Best-Coupon Auto-Apply Engine on Cart & Checkout
 * (nb-coupon-quick-tdee.js)
 *
 * Plug-and-play module — preserves Supabase nb2_* RPCs, 3D system, Auth gates,
 * and 5 languages (vi, en, zh, ko, ja).
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbCouponTdeeLoaded) return;
  window.__nbCouponTdeeLoaded = true;

  const TDEE_KEY = "nb_guest_tdee_v1";
  const AUTO_COUPON_KEY = "nb_auto_coupon_v1";

  const getState = () => (window.NBM2 && window.NBM2.getState ? window.NBM2.getState() : window.State);

  const escHtml = (v) => window.NBM2.escHtml(v);

  const t5 = (vi, en, zh, ko, ja) => window.NBM2.tr5(vi, en, zh, ko, ja);

  const fmtMoney = (v) => window.NBM2.fmtMoney(v);

  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "info");
  }

  // ---- 1. Guest Instant BMI / TDEE Calculator -------------------------------
  function loadTdeeProfile() {
    try {
      const raw = localStorage.getItem(TDEE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && Number(p.height) > 0 && Number(p.weight) > 0) return p;
      }
    } catch (_) {}
    return { gender: "female", age: 26, height: 162, weight: 56, activity: 1.375, goal: "lose" };
  }

  let tdeeForm = loadTdeeProfile();

  function computeMetrics(cfg) {
    const h = Math.min(230, Math.max(120, Number(cfg.height) || 165));
    const w = Math.min(220, Math.max(30, Number(cfg.weight) || 60));
    const age = Math.min(95, Math.max(14, Number(cfg.age) || 26));
    const act = Number(cfg.activity) || 1.375;
    const isMale = cfg.gender === "male";

    const bmi = Math.round((w / Math.pow(h / 100, 2)) * 10) / 10;
    const bmr = Math.round(10 * w + 6.25 * h - 5 * age + (isMale ? 5 : -161));
    const tdee = Math.round(bmr * act);

    let targetKcal = tdee;
    let proteinFactor = 1.6;
    if (cfg.goal === "lose") {
      targetKcal = Math.max(1200, tdee - 350);
      proteinFactor = 1.8;
    } else if (cfg.goal === "gain") {
      targetKcal = tdee + 300;
      proteinFactor = 2.0;
    }
    const targetProtein = Math.round(w * proteinFactor);

    // WHO Asia-Pacific BMI classification
    let bmiCat;
    if (bmi < 18.5) {
      bmiCat = { color: "text-sky-700 bg-sky-50 border-sky-200", label: t5("Thiếu cân", "Underweight", "偏瘦", "저체중", "低体重") };
    } else if (bmi < 23) {
      bmiCat = { color: "text-[#234d38] bg-[#e8f5e9] border-[#b7d9bc]", label: t5("Cân đối lý tưởng", "Healthy (Ideal)", "标准健康", "정상 체중", "適正体重") };
    } else if (bmi < 25) {
      bmiCat = { color: "text-amber-800 bg-amber-50 border-amber-200", label: t5("Hơi thừa cân", "Slightly Overweight", "轻度超重", "과체중 주의", "やや過体重") };
    } else {
      bmiCat = { color: "text-red-700 bg-red-50 border-red-200", label: t5("Cần giảm mỡ", "Fat-Loss Focus", "建议减脂", "체지방 감량 권장", "減量推奨") };
    }

    return { h, w, age, bmi, bmr, tdee, targetKcal, targetProtein, bmiCat };
  }

  function saveTdeeProfile(cfg) {
    const m = computeMetrics(cfg);
    tdeeForm = Object.assign({}, cfg, { tdee_kcal: m.tdee, target_kcal: m.targetKcal, bmi: m.bmi });
    try { localStorage.setItem(TDEE_KEY, JSON.stringify(tdeeForm)); } catch (_) {}
    const st = getState();
    if (st && st.profile) {
      st.profile.tdee_kcal = m.tdee;
      st.profile.target_kcal = m.targetKcal;
    }
    if (window.NBM2 && typeof window.NBM2.saveQuickHealth === "function") {
      const mappedGoal = cfg.goal === "maintain" ? "keep" : (cfg.goal || "keep");
      window.NBM2.saveQuickHealth({
        height: m.h, weight: m.w, activity: Number(cfg.activity) || 1.375,
        bmi: m.bmi, bmr: m.bmr, tdee: m.tdee, goal: mappedGoal, target: m.targetKcal
      });
    }
    return m;
  }

  function buildQuickTdeeBannerHtml() {
    const m = computeMetrics(tdeeForm);
    const hasSaved = !!(tdeeForm && tdeeForm.tdee_kcal);
    return `
      <div id="nbQuickTdeeStrip" class="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#d4e2cf] bg-gradient-to-r from-[#f4faf3] via-[#fafaf5] to-[#fff8ee] px-4 py-3 shadow-2xs">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#234d38] text-white text-sm">⚡</span>
          <div class="min-w-0">
            <p class="text-xs sm:text-sm font-extrabold text-[#173727]">
              ${t5("Tính nhanh BMI & TDEE trong 5 giây (Không cần đăng nhập)", "5-Second BMI & TDEE Quick Calculator (No Sign-In Needed)", "5秒快速测算 BMI 与 TDEE（无需登录）", "5초 BMI & TDEE 빠른 계산기 (로그인 불필요)", "5秒BMI・TDEEクイック計算（ログイン不要）")}
            </p>
            <p class="text-[11px] text-[#526348] tabular-nums">
              ${hasSaved
                ? t5(`Hồ sơ nhanh của bạn: BMI ${m.bmi} (${m.bmiCat.label}) · Mục tiêu ${m.targetKcal} kcal/ngày · ${m.targetProtein}g Đạm`, `Your quick profile: BMI ${m.bmi} (${m.bmiCat.label}) · Target ${m.targetKcal} kcal/day · ${m.targetProtein}g Protein`, `您的速算档案：BMI ${m.bmi} · 目标 ${m.targetKcal} kcal/天 · ${m.targetProtein}g 蛋白`, `내 프로필: BMI ${m.bmi} · 목표 ${m.targetKcal} kcal/일 · 단백질 ${m.targetProtein}g`, `あなたの設定：BMI ${m.bmi}・目標 ${m.targetKcal} kcal/日・P ${m.targetProtein}g`)
                : t5("Nhập chiều cao & cân nặng để biết ngay lượng Kcal/Đạm phù hợp và tự ghép bữa ăn sạch", "Enter height & weight to get your daily Kcal/Protein target and auto-plan meals", "输入身高体重即可获取每日热量与蛋白建议并一键配餐", "키와 몸무게를 입력해 일일 권장 칼로리와 맞춤 식단을 받아보세요", "身長・体重から1日の目標カロリーとおすすめ食事を提案")}
            </p>
          </div>
        </div>
        <button id="nbOpenQuickTdeeBtn" type="button" onclick="nbOpenQuickTdeeModal()"
          class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#234d38] px-4 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
          🧮 ${hasSaved ? t5("Xem / Chỉnh TDEE", "Edit BMI/TDEE", "查看/修改", "수정하기", "確認・編集") : t5("Tính BMI & TDEE ngay", "Calculate Now", "立即测算", "지금 계산하기", "今すぐ計算")}
        </button>
      </div>`;
  }

  function renderQuickTdeeModalContent() {
    const modal = document.getElementById("nbQuickTdeeModal");
    if (!modal) return;
    const m = computeMetrics(tdeeForm);
    const mealSlotKcal = Math.min(1200, Math.max(550, Math.round(m.targetKcal * 0.55)));

    modal.innerHTML = `
      <div class="w-full max-w-lg rounded-2xl border border-[#dce2d4] bg-[#fafaf5] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between gap-2 border-b border-[#e4eadc] pb-3">
          <div>
            <h3 class="text-base sm:text-lg font-extrabold text-[#173727]">🧮 ${t5("Tính nhanh BMI & TDEE (Mifflin-St Jeor)", "Quick BMI & TDEE Calculator", "快速 BMI & TDEE 计算器", "빠른 BMI & TDEE 계산기", "クイック BMI・TDEE 計算")}</h3>
            <p class="text-xs text-[#526348]">${t5("Chuẩn BMI Châu Á WHO · Tự đồng bộ vào Lập thực đơn", "WHO Asia-Pacific BMI · Syncs with Smart Meal Planner", "WHO 亚太 BMI 标准 · 一键同步至配餐", "WHO 아시아태평양 기준 · 식단 플래너 연동", "WHOアジア基準・ミールプランナー連携")}</p>
          </div>
          <button type="button" onclick="nbCloseQuickTdeeModal()" aria-label="Close"
            class="inline-flex size-10 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-sm font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">✕</button>
        </div>

        <!-- Form inputs -->
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Giới tính", "Gender", "性别", "성별", "性別")}</label>
            <select id="nbQtGender" onchange="nbUpdateQuickTdeeField('gender', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm text-[#173727]">
              <option value="female" ${tdeeForm.gender === "female" ? "selected" : ""}>${t5("Nữ", "Female", "女", "여성", "女性")}</option>
              <option value="male" ${tdeeForm.gender === "male" ? "selected" : ""}>${t5("Nam", "Male", "男", "남성", "男性")}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Tuổi", "Age", "年龄", "나이", "年齢")}</label>
            <input id="nbQtAge" type="number" min="14" max="95" step="1" inputmode="numeric" data-nb-pos-num="1" value="${escHtml(tdeeForm.age)}" oninput="nbUpdateQuickTdeeField('age', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm tabular-nums">
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Chiều cao (cm)", "Height (cm)", "身高 (cm)", "키 (cm)", "身長 (cm)")}</label>
            <input id="nbQtHeight" type="number" min="120" max="230" step="1" inputmode="numeric" data-nb-pos-num="1" value="${escHtml(tdeeForm.height)}" oninput="nbUpdateQuickTdeeField('height', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm tabular-nums">
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Cân nặng (kg)", "Weight (kg)", "体重 (kg)", "체중 (kg)", "体重 (kg)")}</label>
            <input id="nbQtWeight" type="number" min="30" max="220" step="0.1" inputmode="decimal" data-nb-pos-num="1" value="${escHtml(tdeeForm.weight)}" oninput="nbUpdateQuickTdeeField('weight', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm tabular-nums">
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Mức vận động", "Activity Level", "运动强度", "활동량", "活動レベル")}</label>
            <select id="nbQtActivity" onchange="nbUpdateQuickTdeeField('activity', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-xs sm:text-sm text-[#173727]">
              <option value="1.2" ${Number(tdeeForm.activity) === 1.2 ? "selected" : ""}>${t5("Ít vận động (Văn phòng)", "Sedentary (Office)", "久坐办公", "좌식 생활", "デスクワーク")}</option>
              <option value="1.375" ${Number(tdeeForm.activity) === 1.375 ? "selected" : ""}>${t5("Nhẹ (1–3 buổi/tuần)", "Light (1–3 days/wk)", "轻度运动", "가벼운 운동", "軽い運動")}</option>
              <option value="1.55" ${Number(tdeeForm.activity) === 1.55 ? "selected" : ""}>${t5("Vừa (3–5 buổi/tuần)", "Moderate (3–5 days/wk)", "中度运动", "보통 운동", "中程度の運動")}</option>
              <option value="1.725" ${Number(tdeeForm.activity) === 1.725 ? "selected" : ""}>${t5("Năng động (6–7 buổi)", "Active (6–7 days/wk)", "高强度运动", "활동적", "活発")}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Mục tiêu", "Goal", "目标", "목표", "目標")}</label>
            <select id="nbQtGoal" onchange="nbUpdateQuickTdeeField('goal', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-xs sm:text-sm text-[#173727]">
              <option value="lose" ${tdeeForm.goal === "lose" ? "selected" : ""}>${t5("Giảm cân nhẹ (−350 kcal)", "Fat Loss (−350 kcal)", "轻度减脂", "체중 감량", "ダイエット")}</option>
              <option value="maintain" ${tdeeForm.goal === "maintain" ? "selected" : ""}>${t5("Giữ dáng cân bằng", "Maintain Weight", "保持体形", "체중 유지", "現状維持")}</option>
              <option value="gain" ${tdeeForm.goal === "gain" ? "selected" : ""}>${t5("Tăng cơ (+300 kcal)", "Lean Muscle (+300 kcal)", "增肌塑形", "근육 증가", "筋力アップ")}</option>
            </select>
          </div>
        </div>

        <!-- Live Validation Message -->
        <p id="nbQtValidationErr" class="hidden rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"></p>

        <!-- Live Result Card -->
        <div id="nbQtResultBox" class="rounded-2xl border border-[#c6dcc8] bg-white p-4 space-y-3 tabular-nums">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-xs text-[#526348]">BMI:</span>
              <span id="nbQtBmiVal" class="ml-1 text-xl font-black text-[#173727]">${m.bmi}</span>
            </div>
            <span id="nbQtBmiCat" class="rounded-full border px-3 py-1 text-xs font-bold ${m.bmiCat.color}">${escHtml(m.bmiCat.label)}</span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl bg-[#f4f8f1] p-2.5">
              <p class="text-[10.5px] font-semibold text-[#526348]">TDEE</p>
              <p id="nbQtTdeeVal" class="text-sm sm:text-base font-extrabold text-[#173727]">${m.tdee}</p>
              <p class="text-[10px] text-[#6b7c63]">${t5("kcal/ngày", "kcal/day", "千卡/天", "kcal/일", "kcal/日")}</p>
            </div>
            <div class="rounded-xl bg-[#fff7ed] p-2.5 border border-[#fed7aa]">
              <p class="text-[10.5px] font-semibold text-[#c2410c]">${t5("Mục tiêu", "Target", "目标", "목표", "目標")}</p>
              <p id="nbQtTargetKcal" class="text-sm sm:text-base font-extrabold text-[#ea580c]">${m.targetKcal}</p>
              <p class="text-[10px] text-[#9a3412]">${t5("kcal/ngày", "kcal/day", "千卡/天", "kcal/일", "kcal/日")}</p>
            </div>
            <div class="rounded-xl bg-[#e8f5e9] p-2.5 border border-[#c8e6c9]">
              <p class="text-[10.5px] font-semibold text-[#234d38]">${t5("Đạm gợi ý", "Protein", "推荐蛋白", "권장 단백질", "推奨P")}</p>
              <p id="nbQtProteinVal" class="text-sm sm:text-base font-extrabold text-[#173727]">${m.targetProtein}g</p>
              <p class="text-[10px] text-[#43684f]">${t5("/ ngày", "/ day", "/ 天", "/ 일", "/ 日")}</p>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap justify-end gap-2 pt-1">
          <button type="button" onclick="nbCloseQuickTdeeModal()" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#d8dfcf] bg-white px-4 text-xs font-bold text-[#526348] cursor-pointer">
            ${t5("Đóng", "Close", "关闭", "닫기", "閉じる")}
          </button>
          <button id="nbApplyTdeeToPlannerBtn" type="button" onclick="nbApplyQuickTdeeToPlanner(${mealSlotKcal})"
            class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#ea580c] px-5 text-xs font-extrabold text-white hover:bg-[#c2410c] cursor-pointer">
            ✨ ${t5(`Áp vào Lập thực đơn (~${mealSlotKcal} kcal)`, `Apply to Meal Planner (~${mealSlotKcal} kcal)`, `应用至智能配餐 (~${mealSlotKcal} kcal)`, `식단 플래너에 적용 (~${mealSlotKcal} kcal)`, `プランナーに適用 (~${mealSlotKcal} kcal)`)}
          </button>
        </div>
      </div>`;
  }

  window.nbOpenQuickTdeeModal = function () {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return;
    let modal = document.getElementById("nbQuickTdeeModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "nbQuickTdeeModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Quick BMI & TDEE Calculator");
      modal.className = "fixed inset-0 z-[87] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs";
      modal.addEventListener("click", (e) => { if (e.target === modal) window.nbCloseQuickTdeeModal(); });
      document.body.appendChild(modal);
    }
    renderQuickTdeeModalContent();
    if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") window.NBM2.syncBodyScrollLock();
  };

  window.nbCloseQuickTdeeModal = function () {
    const modal = document.getElementById("nbQuickTdeeModal");
    if (modal) modal.remove();
    if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") window.NBM2.syncBodyScrollLock();
    const st = getState();
    if (st && st.route === "shop") {
      if (typeof window.nbRefreshShopGrid === "function") {
        window.nbRefreshShopGrid();
      }
      const dock = document.getElementById("nbPersonalizationDock");
      if (dock && typeof window.nbBuildPersonalizationDockHtml === "function") {
        dock.outerHTML = window.nbBuildPersonalizationDockHtml();
      }
    }
  };

  window.nbUpdateQuickTdeeField = function (field, val) {
    const rawStr = String(val ?? "").trim();
    const numVal = Number(rawStr);
    const bounds = {
      age: { min: 14, max: 95, id: "nbQtAge", label: t5("Tuổi (14–95)", "Age (14–95)", "年龄 (14–95)", "나이 (14–95)", "年齢 (14–95)") },
      height: { min: 120, max: 230, id: "nbQtHeight", label: t5("Chiều cao (120–230 cm)", "Height (120–230 cm)", "身高 (120–230 cm)", "키 (120–230 cm)", "身長 (120–230 cm)") },
      weight: { min: 30, max: 220, id: "nbQtWeight", label: t5("Cân nặng (30–220 kg)", "Weight (30–220 kg)", "体重 (30–220 kg)", "체중 (30–220 kg)", "体重 (30–220 kg)") }
    };
    const errEl = document.getElementById("nbQtValidationErr");
    const errMsgs = [];

    if (field === "gender" || field === "goal") {
      tdeeForm[field] = String(val);
    } else if (field === "activity") {
      tdeeForm[field] = Number(val) || 1.375;
    } else if (bounds[field]) {
      const b = bounds[field];
      const inp = document.getElementById(b.id);
      if (!rawStr || !Number.isFinite(numVal) || numVal < b.min || numVal > b.max) {
        if (inp) inp.classList.add("nb-m2-field-err");
        errMsgs.push(t5(
          `${b.label} không hợp lệ — đang tạm tính theo giới hạn an toàn.`,
          `${b.label} is out of range — preview uses safe bounds.`,
          `${b.label} 超出有效范围，当前按安全边界估算。`,
          `${b.label} 범위가 올바르지 않아 안전 범위로 임시 계산합니다.`,
          `${b.label} が範囲外のため安全範囲で試算しています。`
        ));
      } else {
        if (inp) inp.classList.remove("nb-m2-field-err");
        tdeeForm[field] = numVal;
      }
    }
    if (errEl) {
      if (errMsgs.length) {
        errEl.textContent = errMsgs[0];
        errEl.classList.remove("hidden");
      } else {
        errEl.textContent = "";
        errEl.classList.add("hidden");
      }
    }
    saveTdeeProfile(tdeeForm);
    // Re-render only result box & apply button to keep input focus intact
    const m = computeMetrics(tdeeForm);
    const mealSlotKcal = Math.min(1200, Math.max(550, Math.round(m.targetKcal * 0.55)));
    const bmiEl = document.getElementById("nbQtBmiVal");
    const catEl = document.getElementById("nbQtBmiCat");
    const tdeeEl = document.getElementById("nbQtTdeeVal");
    const targetEl = document.getElementById("nbQtTargetKcal");
    const protEl = document.getElementById("nbQtProteinVal");
    const btnEl = document.getElementById("nbApplyTdeeToPlannerBtn");
    if (bmiEl) bmiEl.textContent = String(m.bmi);
    if (catEl) {
      catEl.textContent = m.bmiCat.label;
      catEl.className = `rounded-full border px-3 py-1 text-xs font-bold ${m.bmiCat.color}`;
    }
    if (tdeeEl) tdeeEl.textContent = String(m.tdee);
    if (targetEl) targetEl.textContent = String(m.targetKcal);
    if (protEl) protEl.textContent = `${m.targetProtein}g`;
    if (btnEl) {
      btnEl.setAttribute("onclick", `nbApplyQuickTdeeToPlanner(${mealSlotKcal})`);
      btnEl.textContent = `✨ ${t5(`Áp vào Lập thực đơn (~${mealSlotKcal} kcal)`, `Apply to Meal Planner (~${mealSlotKcal} kcal)`, `应用至智能配餐 (~${mealSlotKcal} kcal)`, `식단 플래너에 적용 (~${mealSlotKcal} kcal)`, `プランナーに適用 (~${mealSlotKcal} kcal)`)}`;
    }
  };

  window.nbApplyQuickTdeeToPlanner = async function (kcalForPlanner) {
    const m = saveTdeeProfile(tdeeForm);
    window.nbCloseQuickTdeeModal();
    if (typeof window.nbEnsureNutritionAi === "function") {
      try { await window.nbEnsureNutritionAi(); } catch (_) {}
    }
    const goalMap = { lose: "lose", maintain: "keep", gain: "gain" };
    if (typeof window.nbApplyMealPlannerPreset === "function") {
      window.nbApplyMealPlannerPreset({
        kcalTarget: Number(kcalForPlanner) || 900,
        goal: goalMap[tdeeForm.goal] || "keep",
        open: true
      });
    } else if (typeof window.nbUpdateMealPlanner === "function") {
      window.nbUpdateMealPlanner("kcalTarget", Number(kcalForPlanner) || 900);
      window.nbUpdateMealPlanner("goal", goalMap[tdeeForm.goal] || "keep");
    }
    if (typeof window.nbOpenPersonalizationTab === "function") {
      window.nbOpenPersonalizationTab("planner");
    }
    if (typeof window.renderAll === "function") {
      window.renderAll();
    }
    const plannerEl = document.getElementById("nbBudgetPlannerCard");
    if (plannerEl && plannerEl.scrollIntoView) {
      plannerEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    toast(t5(`Đã lưu BMI ${m.bmi} · Mục tiêu ${m.targetKcal} kcal/ngày vào Lập thực đơn!`, `Saved BMI ${m.bmi} · Target ${m.targetKcal} kcal/day to Meal Planner!`, `已保存 BMI ${m.bmi} · 目标 ${m.targetKcal} kcal/天！`, `BMI ${m.bmi} · 목표 ${m.targetKcal} kcal 저장 완료!`, `BMI ${m.bmi}・目標 ${m.targetKcal} kcal を保存しました！`), "success");
  };

  // ---- 2. Best-Coupon Auto-Apply Engine on Cart & Checkout ------------------
  function isAutoCouponEnabled() {
    try { return localStorage.getItem(AUTO_COUPON_KEY) !== "0"; } catch (_) { return true; }
  }

  function findBestCouponForSubtotal(subtotal) {
    const st = getState();
    if (!st || subtotal <= 0) return null;
    const deleted = st.deletedCoupons || [];
    const active = (st.coupons || []).filter(c => c && c.active && !deleted.includes(c.code));
    const shipFee = Number((st.settings && st.settings.shipping_fee) ?? 30000);
    const freeMin = Number((st.settings && st.settings.free_shipping_min) ?? 300000);

    const hasNonCancelledOrder = (Array.isArray(st.orders) ? st.orders : []).some(o => o && o.status !== "cancelled");

    let best = null;
    active.forEach(c => {
      if (c.first_order_only && hasNonCancelledOrder) return;
      const minSub = Number(c.min_subtotal) || 0;
      if (subtotal < minSub) return;
      let saving = 0;
      if (c.kind === "freeship") saving = subtotal >= freeMin ? 0 : shipFee;
      else if (c.kind === "percent") saving = Math.min(subtotal, Math.round(subtotal * (Number(c.value) || 0) / 100));
      else if (c.kind === "fixed") saving = Math.min(subtotal, Number(c.value) || 0);
      if (saving > 0 && (!best || saving > best.saving)) {
        best = { code: c.code, kind: c.kind, saving, coupon: c };
      }
    });
    return best;
  }

  function buildBestCouponAutoBarHtml() {
    const st = getState();
    const items = typeof window.getCartItems === "function" ? window.getCartItems().filter(i => i.selected) : [];
    const subtotal = items.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    const best = findBestCouponForSubtotal(subtotal);
    if (!best) return "";
    const alreadyBest = st && st.coupon === best.code && st.couponInfo && st.couponInfo.ok;
    const autoOn = isAutoCouponEnabled();

    return `
      <div id="nbBestCouponAutoBar" class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#b7d9bc] bg-[#eef8ef] px-4 py-3 text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-base">🎟️</span>
          <div>
            <p class="font-extrabold text-[#173727]">
              ${alreadyBest
                ? t5(`Đang áp mã tốt nhất: ${best.code} (Tiết kiệm ${fmtMoney(best.saving)})`, `Best coupon active: ${best.code} (Save ${fmtMoney(best.saving)})`, `已应用最优券：${best.code}（省 ${fmtMoney(best.saving)}）`, `최적 쿠폰 적용 중: ${best.code} (${fmtMoney(best.saving)} 절약)`, `最適クーポン適用中：${best.code}（${fmtMoney(best.saving)}お得）`)
                : t5(`Tìm thấy mã tốt nhất: ${best.code} — Tiết kiệm ${fmtMoney(best.saving)}`, `Best coupon found: ${best.code} — Save ${fmtMoney(best.saving)}`, `发现最优券：${best.code} — 省 ${fmtMoney(best.saving)}`, `최적 쿠폰 발견: ${best.code} — ${fmtMoney(best.saving)} 절약`, `最適クーポン：${best.code}（${fmtMoney(best.saving)}お得）`)}
            </p>
            <label class="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-[#526348] cursor-pointer">
              <input type="checkbox" ${autoOn ? "checked" : ""} onchange="nbToggleAutoBestCoupon(this.checked)" class="size-3.5 accent-[#234d38]">
              <span>${t5("Tự động chọn mã giảm cao nhất", "Auto-apply highest discount coupon", "自动应用最高立减优惠券", "최대 할인 쿠폰 자동 적용", "最大割引クーポンを自動適用")}</span>
            </label>
          </div>
        </div>
        ${!alreadyBest ? `
          <button type="button" onclick="nbApplyBestCouponNow('${escHtml(best.code)}')"
            class="inline-flex min-h-[40px] items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
            ✨ ${t5(`Áp mã ${best.code}`, `Apply ${best.code}`, `使用 ${best.code}`, `${best.code} 적용`, `${best.code}を適用`)}
          </button>` : `<span class="rounded-full bg-[#234d38] px-3 py-1 text-[11px] font-bold text-white">✓ ${t5("Tối ưu", "Optimal", "最优", "최적", "最適")}</span>`}
      </div>`;
  }

  window.nbToggleAutoBestCoupon = function (checked) {
    try { localStorage.setItem(AUTO_COUPON_KEY, checked ? "1" : "0"); } catch (_) {}
    if (checked) {
      if (typeof window.nbSyncCheckoutDraftFromDom === "function") window.nbSyncCheckoutDraftFromDom();
      if (typeof window.renderAll === "function") window.renderAll();
    }
  };

  window.nbApplyBestCouponNow = function (code) {
    if (typeof window.nbM2ApplyBestCoupon === "function") {
      window.nbM2ApplyBestCoupon(code);
      return;
    }
    const st = getState();
    const c = ((st && st.coupons) || []).find(x => x && x.code === code);
    if (c && st) {
      st.coupon = c.code;
      st.couponInfo = Object.assign({ ok: true }, c);
      if (typeof window.renderAll === "function") window.renderAll();
    }
  };

  function maybeAutoApplyBestCoupon() {
    if (!isAutoCouponEnabled()) return;
    const st = getState();
    if (!st || (st.route !== "cart" && st.route !== "checkout")) return;
    const items = typeof window.getCartItems === "function" ? window.getCartItems().filter(i => i.selected) : [];
    const subtotal = items.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    const hasNonCancelledOrder = (Array.isArray(st.orders) ? st.orders : []).some(o => o && o.status !== "cancelled");
    const shipFee = Number((st.settings && st.settings.shipping_fee) ?? 30000);
    const freeMin = Number((st.settings && st.settings.free_shipping_min) ?? 300000);
    let currentSaving = 0;
    if (st.coupon && st.couponInfo && st.couponInfo.ok) {
      const ci = st.couponInfo;
      const minSub = Number(ci.min_subtotal) || 0;
      const stillValid = subtotal > 0 && subtotal >= minSub && !(ci.first_order_only && hasNonCancelledOrder);
      if (!stillValid) {
        st.coupon = null;
        st.couponInfo = null;
      } else {
        if (ci.kind === "freeship") currentSaving = subtotal >= freeMin ? 0 : shipFee;
        else if (ci.kind === "percent") currentSaving = Math.min(subtotal, Math.round(subtotal * (Number(ci.value) || 0) / 100));
        else if (ci.kind === "fixed") currentSaving = Math.min(subtotal, Number(ci.value) || 0);
      }
    }
    const best = findBestCouponForSubtotal(subtotal);
    if (best && best.coupon && (!st.coupon || best.saving > currentSaving)) {
      st.coupon = best.code;
      st.couponInfo = Object.assign({ ok: true }, best.coupon);
    }
  }

  // ---- 3. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    // Hydrate saved guest TDEE into guest profile once if empty
    if (tdeeForm && tdeeForm.tdee_kcal) {
      const st = getState();
      if (st && st.profile && !st.profile.tdee_kcal) {
        st.profile.tdee_kcal = tdeeForm.tdee_kcal;
        st.profile.target_kcal = tdeeForm.target_kcal;
      }
    }

    if (window.NBM2) {
      window.NBM2._renderQuickTdeeTab = buildQuickTdeeBannerHtml;
      window.NBM2._maybeAutoApplyBestCoupon = maybeAutoApplyBestCoupon;
      window.NBM2._buildBestCouponAutoBarHtml = buildBestCouponAutoBarHtml;
    }

    if (!window.__nbQuickTdeeEscBound) {
      window.__nbQuickTdeeEscBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && document.getElementById("nbQuickTdeeModal")) {
          window.nbCloseQuickTdeeModal();
        }
      });
    }
  }

  window.NBCouponQuickTdee = {
    computeMetrics,
    openTdeeModal: () => window.nbOpenQuickTdeeModal(),
    closeTdeeModal: () => window.nbCloseQuickTdeeModal(),
    findBestCouponForSubtotal
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
