/* ============================================================================
 * NourishBitfe Organics — Sprint 11: Interactive Delivery Fee & Slot Estimator
 * + Searchable Policy FAQ Accordion (on #/policy)
 * + Daily Hydration Tracker (weight × 35 ml, on #/diary & #/policy)
 * (nb-hydration-policy-tools.js)
 *
 * Plug-and-play module — wraps renderPolicy & renderDiary safely.
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbHydrationPolicyLoaded) return;
  window.__nbHydrationPolicyLoaded = true;

  const HYDRATION_PREFIX = "nb_hydration_";
  const TDEE_KEY = "nb_guest_tdee_v1";

  let estZone = "inner_hcm"; // inner_hcm | outer_hcm | nationwide
  let estSubtotal = 220000;
  let faqQuery = "";

  function getState() {
    try { return typeof State !== "undefined" ? State : window.State; } catch (_) { return window.State; }
  }

  function escHtml(v) {
    if (typeof window.esc === "function") return window.esc(v);
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function t5(vi, en, zh, ko, ja) {
    try { if (typeof tr === "function") return tr(vi, en, zh, ko, ja); } catch (_) {}
    const st = getState();
    const lang = (st && st.language) || "vi";
    if (lang === "en") return en || vi;
    if (lang === "zh") return zh || en || vi;
    if (lang === "ko") return ko || en || vi;
    if (lang === "ja") return ja || en || vi;
    return vi;
  }

  function fmtMoney(v) {
    if (typeof window.money === "function") return window.money(v);
    return `${Math.round(Number(v) || 0).toLocaleString("vi-VN")} ₫`;
  }

  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "info");
  }

  function vnDateStr() {
    const vn = new Date(Date.now() + 7 * 3600 * 1000);
    return vn.toISOString().slice(0, 10);
  }

  function vnHourNow() {
    const vn = new Date(Date.now() + 7 * 3600 * 1000);
    return vn.getUTCHours();
  }

  // ---- 1. Daily Hydration Tracker (weight * 35 ml) --------------------------
  function getHydrationGoalMl() {
    try {
      const raw = localStorage.getItem(TDEE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const w = Number(p && p.weight);
        if (w >= 35 && w <= 180) return Math.round((w * 35) / 50) * 50;
      }
    } catch (_) {}
    const st = getState();
    const profW = Number(st && st.profile && st.profile.weight_kg);
    if (profW >= 35 && profW <= 180) return Math.round((profW * 35) / 50) * 50;
    return 2000;
  }

  function getTodayWaterMl() {
    try {
      const val = Number(localStorage.getItem(HYDRATION_PREFIX + vnDateStr()));
      return Number.isFinite(val) && val >= 0 ? val : 0;
    } catch (_) {
      return 0;
    }
  }

  function setTodayWaterMl(ml) {
    const clamped = Math.max(0, Math.min(6000, Math.round(ml)));
    try { localStorage.setItem(HYDRATION_PREFIX + vnDateStr(), String(clamped)); } catch (_) {}
    return clamped;
  }

  function buildHydrationCardHtml() {
    const cur = getTodayWaterMl();
    const goal = getHydrationGoalMl();
    const pct = Math.min(100, Math.round((cur / Math.max(1, goal)) * 100));
    const cups = Math.round((cur / 250) * 10) / 10;
    const reached = cur >= goal;

    return `
      <section id="nbHydrationWidget" class="mb-8 rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-[#eef8ef] p-5 sm:p-6 shadow-2xs space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="inline-flex size-10 items-center justify-center rounded-2xl bg-sky-600 text-lg text-white">💧</span>
            <div>
              <h2 class="text-base sm:text-lg font-extrabold text-[#173727]">${t5("Theo dõi Lượng nước uống hôm nay", "Daily Hydration Tracker", "今日饮水打卡", "오늘의 수분 섭취 기록", "本日の水分補給トラッカー")}</h2>
              <p class="text-xs text-[#526348] tabular-nums">
                ${t5(`Mục tiêu theo thể trạng: ${goal.toLocaleString("vi-VN")} ml (~${Math.ceil(goal / 250)} ly 250ml)`, `Body-weight goal: ${goal.toLocaleString("en-US")} ml (~${Math.ceil(goal / 250)} cups)`, `建议饮水目标：${goal} ml`, `권장 수분 목표: ${goal} ml`, `1日の目標水分量：${goal} ml`)}
              </p>
            </div>
          </div>
          <span id="nbHydrationSummaryPill" class="rounded-full border px-3 py-1 text-xs font-extrabold tabular-nums ${reached ? "border-[#234d38] bg-[#234d38] text-white" : "border-sky-200 bg-white text-sky-800"}">
            ${cur.toLocaleString("vi-VN")} / ${goal.toLocaleString("vi-VN")} ml (${pct}%)
          </span>
        </div>

        <div class="h-3 w-full overflow-hidden rounded-full bg-sky-100">
          <div id="nbHydrationBarFill" class="h-full rounded-full transition-all duration-300 ${reached ? "bg-[#234d38]" : "bg-sky-500"}" style="width:${pct}%"></div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-medium text-[#526348] tabular-nums">
            ${reached
              ? t5("🎉 Tuyệt vời! Bạn đã uống đủ nước hôm nay để hỗ trợ trao đổi chất.", "🎉 Awesome! You hit today's hydration target.", "🎉 太棒了！今日饮水已达标。", "🎉 훌륭해요! 오늘 수분 목표를 달성했습니다.", "🎉 素晴らしい！本日の水分目標を達成しました。")
              : t5(`Đã uống ${cups} ly · Còn thiếu ${(goal - cur).toLocaleString("vi-VN")} ml`, `${cups} cups logged · ${(goal - cur).toLocaleString("en-US")} ml remaining`, `已喝 ${cups} 杯 · 还差 ${goal - cur} ml`, `${cups}컵 기록 · ${goal - cur} ml 남음`, `${cups}杯記録・残り${goal - cur} ml`)}
          </span>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-nb-water-add="250" onclick="nbAdjustWater(250)" class="inline-flex min-h-[44px] items-center rounded-full bg-sky-600 px-4 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer">+250ml</button>
            <button type="button" data-nb-water-add="500" onclick="nbAdjustWater(500)" class="inline-flex min-h-[44px] items-center rounded-full bg-[#234d38] px-4 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">+500ml</button>
            <button type="button" onclick="nbAdjustWater(-250)" class="inline-flex min-h-[44px] items-center rounded-full border border-[#d8dfcf] bg-white px-3.5 text-xs font-bold text-[#526348] hover:bg-[#f4f7ef] cursor-pointer">−250ml</button>
            <button type="button" onclick="nbResetWater()" class="inline-flex min-h-[44px] items-center rounded-full border border-[#d8dfcf] bg-white px-3.5 text-xs font-semibold text-[#526348] hover:bg-red-50 hover:text-red-700 cursor-pointer">${t5("Đặt lại", "Reset", "重置", "초기화", "リセット")}</button>
          </div>
        </div>
      </section>`;
  }

  function refreshHydrationWidgetInDom() {
    const el = document.getElementById("nbHydrationWidget");
    if (el) el.outerHTML = buildHydrationCardHtml();
  }

  window.nbAdjustWater = function (delta) {
    const prev = getTodayWaterMl();
    const goal = getHydrationGoalMl();
    const next = setTodayWaterMl(prev + Number(delta || 0));
    refreshHydrationWidgetInDom();
    if (prev < goal && next >= goal) {
      toast(t5("💧 Chúc mừng! Bạn đã hoàn thành mục tiêu uống nước hôm nay!", "💧 Congrats! You reached today's hydration goal!", "💧 恭喜！今日饮水目标已达成！", "💧 축하합니다! 오늘 수분 목표 달성!", "💧 おめでとうございます！水分目標を達成しました！"), "success");
    }
  };

  window.nbResetWater = function () {
    setTodayWaterMl(0);
    refreshHydrationWidgetInDom();
  };

  // ---- 2. Interactive Delivery Fee & Slot Estimator (#/policy) --------------
  function computeDeliveryEstimate(zone, subtotal) {
    const st = getState();
    const baseFee = Number((st && st.settings && st.settings.shipping_fee) ?? 30000);
    const freeMin = Number((st && st.settings && st.settings.free_shipping_min) ?? 300000);
    const sub = Math.max(0, Number(subtotal) || 0);
    const isFree = sub >= freeMin;

    let fee = isFree ? 0 : baseFee;
    let eta = t5("45–90 phút (Giữ nhiệt nóng/lạnh)", "45–90 mins (Insulated fresh bag)", "45–90 分钟（恒温保鲜送达）", "45–90분 (보온/보냉 배송)", "45〜90分（保冷・保温配送）");
    if (zone === "outer_hcm") {
      fee = isFree ? 0 : baseFee + 10000;
      eta = t5("90–120 phút (Giao theo ca tươi)", "90–120 mins (Scheduled fresh shift)", "90–120 分钟（按时段新鲜配送）", "90–120분 (시간대별 배송)", "90〜120分（シフト配送）");
    } else if (zone === "nationwide") {
      fee = isFree ? 0 : baseFee + 15000;
      eta = t5("1–3 ngày (Áp dụng Granola, hạt, bột đạm, đồ khô)", "1–3 days (Granola, nuts, protein & dry goods)", "1–3 天（适用麦片、坚果、蛋白粉等干货）", "1–3일 (그래놀라·견과류·단백질 파우더)", "1〜3日（グラノーラ・ナッツ・プロテイン等）");
    }

    const h = vnHourNow();
    let nextSlot;
    if (zone === "nationwide") {
      nextSlot = t5("Đóng gói gửi chuyển phát nhanh trong ngày", "Packed & dispatched via express courier today", "当日打包发出快递", "당일 포장 및 택배 발송", "本日中に宅配便で発送");
    } else if (h < 10) {
      nextSlot = t5("☀️ Ca Trưa hôm nay (11:00–13:00)", "☀️ Today Lunch Slot (11:00–13:00)", "☀️ 今日午间 (11:00–13:00)", "☀️ 오늘 점심 슬롯 (11:00–13:00)", "☀️ 本日昼枠 (11:00–13:00)");
    } else if (h < 16) {
      nextSlot = t5("🌙 Ca Chiều tối hôm nay (17:00–19:00)", "🌙 Today Evening Slot (17:00–19:00)", "🌙 今日晚间 (17:00–19:00)", "🌙 오늘 저녁 슬롯 (17:00–19:00)", "🌙 本日夕方枠 (17:00–19:00)");
    } else {
      nextSlot = t5("🌅 Ca Sáng mai (08:00–10:00)", "🌅 Tomorrow Morning (08:00–10:00)", "🌅 明日早间 (08:00–10:00)", "🌅 내일 오전 슬롯 (08:00–10:00)", "🌅 翌朝枠 (08:00–10:00)");
    }

    const gap = Math.max(0, freeMin - sub);
    return { fee, isFree, freeMin, gap, eta, nextSlot };
  }

  function buildDeliveryEstimatorHtml() {
    const est = computeDeliveryEstimate(estZone, estSubtotal);
    const zones = [
      { id: "inner_hcm", vi: "Nội thành TP.HCM", en: "Central HCMC", zh: "胡志明市中心", ko: "호치민 도심", ja: "ホーチミン中心部" },
      { id: "outer_hcm", vi: "Ngoại thành / Thủ Đức", en: "Outer HCMC / Thu Duc", zh: "胡志明近郊/守德", ko: "호치민 외곽/투득", ja: "ホーチミン郊外" },
      { id: "nationwide", vi: "Tỉnh thành khác", en: "Nationwide (Dry goods)", zh: "越南全国（干货）", ko: "전국 배송 (건식품)", ja: "全国配送（乾物）" }
    ];

    return `
      <section id="nbDeliveryEstimatorCard" class="mb-8 rounded-3xl border border-[#cfe0cf] bg-gradient-to-br from-[#f6faf3] via-white to-[#fff8ee] p-5 sm:p-6 shadow-2xs space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-base sm:text-lg font-extrabold text-[#173727]">🚚 ${t5("Ước tính Phí giao & Ca nhận hàng sớm nhất", "Delivery Fee & Earliest Slot Estimator", "运费与最早配送时段估算", "배송비 및 최단 배송 시간 계산", "配送料・最短お届け枠シミュレーター")}</h2>
            <p class="text-xs text-[#526348]">${t5(`Tự động tính theo giờ Việt Nam (UTC+7) · Miễn phí ship từ ${fmtMoney(est.freeMin)}`, `Calculated in Vietnam Time (UTC+7) · Free delivery from ${fmtMoney(est.freeMin)}`, `按越南时间实时计算 · 满 ${fmtMoney(est.freeMin)} 包邮`, `베트남 현지 시간 기준 · ${fmtMoney(est.freeMin)} 이상 무료배송`, `ベトナム時間基準・${fmtMoney(est.freeMin)}以上で送料無料`)}</p>
          </div>
          <button type="button" onclick="nbEstimatorUseCartSubtotal()" class="inline-flex min-h-[40px] items-center rounded-full border border-[#234d38]/30 bg-white px-3.5 text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">
            🛍️ ${t5("Lấy từ giỏ hàng", "Use My Cart Total", "使用购物车金额", "내 장바구니 금액 적용", "カート金額を反映")}
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-2">
            <p class="text-xs font-bold text-[#526348]">${t5("1. Khu vực nhận hàng", "1. Delivery Zone", "1. 配送区域", "1. 배송 지역", "1. 配送エリア")}</p>
            <div class="flex flex-wrap gap-1.5">
              ${zones.map(z => `
                <button type="button" data-nb-est-zone="${z.id}" onclick="nbSetEstZone('${z.id}')"
                  class="inline-flex min-h-[44px] items-center rounded-xl border px-3 text-xs font-bold transition-colors cursor-pointer ${estZone === z.id ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#234d38] hover:border-[#648358]"}">
                  ${t5(z.vi, z.en, z.zh, z.ko, z.ja)}
                </button>`).join("")}
            </div>
          </div>

          <div class="space-y-2">
            <p class="text-xs font-bold text-[#526348]">${t5("2. Giá trị đơn dự kiến (₫)", "2. Estimated Order Subtotal", "2. 预计订单金额", "2. 예상 주문 금액", "2. 予定注文金額")}</p>
            <div class="flex flex-wrap items-center gap-1.5">
              ${[150000, 220000, 320000].map(v => `
                <button type="button" data-nb-est-sub="${v}" onclick="nbSetEstSubtotal(${v})"
                  class="inline-flex min-h-[44px] items-center rounded-xl border px-3 text-xs font-bold tabular-nums cursor-pointer ${estSubtotal === v ? "border-[#ea580c] bg-[#ea580c] text-white" : "border-[#dce2d4] bg-white text-[#234d38] hover:bg-[#f4f7ef]"}">
                  ${fmtMoney(v)}
                </button>`).join("")}
            </div>
          </div>
        </div>

        <div id="nbEstResultBox" class="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-[#dce2d4] bg-white p-4 text-xs tabular-nums">
          <div>
            <p class="text-[#526348] font-semibold">${t5("Phí giao hàng dự kiến", "Estimated Fee", "预计运费", "예상 배송비", "予想配送料")}</p>
            <p id="nbEstFeeVal" class="mt-1 text-base font-extrabold ${est.isFree ? "text-[#234d38]" : "text-[#ea580c]"}">
              ${est.isFree ? t5("0 ₫ (Miễn phí)", "0 ₫ (Free!)", "0 ₫（包邮）", "0 ₫ (무료)", "0 ₫（無料）") : fmtMoney(est.fee)}
            </p>
            ${est.gap > 0 ? `<p class="text-[11px] text-[#526348] mt-0.5">${t5(`Thêm ${fmtMoney(est.gap)} để Freeship`, `Add ${fmtMoney(est.gap)} for Free`, `再加 ${fmtMoney(est.gap)} 免运费`, `${fmtMoney(est.gap)} 추가 시 무료`, `あと${fmtMoney(est.gap)}で無料`)}</p>` : ""}
          </div>
          <div>
            <p class="text-[#526348] font-semibold">${t5("Ca nhận sớm nhất", "Earliest Slot", "最早送达时段", "가장 빠른 배송", "最短お届け枠")}</p>
            <p id="nbEstSlotVal" class="mt-1 text-sm font-extrabold text-[#173727]">${escHtml(est.nextSlot)}</p>
          </div>
          <div>
            <p class="text-[#526348] font-semibold">${t5("Thời gian vận chuyển", "Transit Time", "配送时效", "배송 소요", "配送目安")}</p>
            <p class="mt-1 text-xs font-bold text-[#234d38]">${escHtml(est.eta)}</p>
          </div>
        </div>
      </section>`;
  }

  function refreshEstimatorInDom() {
    const el = document.getElementById("nbDeliveryEstimatorCard");
    if (el) el.outerHTML = buildDeliveryEstimatorHtml();
  }

  window.nbSetEstZone = function (z) {
    estZone = z || "inner_hcm";
    refreshEstimatorInDom();
  };

  window.nbSetEstSubtotal = function (v) {
    estSubtotal = Math.max(0, Number(v) || 0);
    refreshEstimatorInDom();
  };

  window.nbEstimatorUseCartSubtotal = function () {
    const items = typeof window.getCartItems === "function" ? window.getCartItems() : [];
    const sub = items.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    if (sub <= 0) {
      toast(t5("Giỏ hàng đang trống — chọn mức tiền mẫu bên dưới nhé!", "Your cart is empty — pick a preset amount below!", "购物车为空，请选择下方预设金额！", "장바구니가 비어 있습니다.", "カートは空です。"), "info");
      return;
    }
    estSubtotal = Math.round(sub);
    refreshEstimatorInDom();
    toast(t5(`Đã áp tổng giỏ hàng (${fmtMoney(estSubtotal)}) vào công cụ ước tính!`, `Applied cart total (${fmtMoney(estSubtotal)}) to estimator!`, `已应用购物车金额！`, `장바구니 금액 적용 완료!`, `カート合計を反映しました！`), "success");
  };

  // ---- 3. Searchable Policy Quick FAQ Accordion (#/policy) ------------------
  const FAQ_ITEMS = [
    {
      qVi: "Món Eat Clean nấu chín bảo quản được bao lâu?",
      qEn: "How long do freshly cooked Eat Clean meals stay fresh?",
      qZh: "现做轻食可以保存多久？",
      qKo: "조리된 잇클린 식단은 얼마나 보관할 수 있나요?",
      qJa: "調理済みミールの消費期限は？",
      aVi: "Món nấu chín được chế biến ngay trước ca giao, không chất bảo quản. Ngon nhất khi dùng trong 4 giờ hoặc bảo quản ngăn mát 2–4°C tối đa 24 giờ và hâm nóng 60–90 giây.",
      aEn: "Cooked fresh right before your shift with zero preservatives. Best enjoyed within 4 hours, or refrigerated at 2–4°C for up to 24 hours and reheated 60–90s.",
      aZh: "配送前现做，无防腐剂。建议4小时内食用，或 2–4°C 冷藏保存24小时内加热食用。",
      aKo: "방부제 없이 배송 직전 조리합니다. 4시간 이내 섭취 또는 2~4°C 냉장 최대 24시간 보관 후 데워 드세요.",
      aJa: "保存料不使用で配達直前に調理。4時間以内、または冷蔵2〜4°Cで24時間以内にお召し上がりください。"
    },
    {
      qVi: "Làm sao thanh toán bằng VietQR nhanh và chính xác?",
      qEn: "How does instant VietQR payment work?",
      qZh: "如何使用 VietQR 快捷转账付款？",
      qKo: "VietQR 즉시 결제는 어떻게 하나요?",
      qJa: "VietQR決済の手順は？",
      aVi: "Chọn 'Chuyển khoản ngân hàng' ở bước Thanh toán. Sau khi bấm Đặt hàng, mã VietQR chuẩn phẳng (không bị méo) kèm số tiền & nội dung chuyển khoản sẽ hiện ngay trong mục Đơn mua.",
      aEn: "Choose Bank Transfer at Checkout. After placing your order, a crisp undistorted VietQR code with exact amount and reference note appears immediately in Your Orders.",
      aZh: "结算时选择银行转账，下单后订单页即刻显示清晰 VietQR 码及准确金额与备注。",
      aKo: "결제 시 계좌이체를 선택하면 주문 내역에 정확한 금액과 메모가 담긴 VietQR 코드가 즉시 표시됩니다.",
      aJa: "銀行振込を選択すると、注文履歴に金額・メモ入りの鮮明なVietQRコードが表示されます。"
    },
    {
      qVi: "Tôi bị dị ứng hải sản, hạt hoặc sữa — làm sao tránh đặt nhầm?",
      qEn: "I have seafood, nut, or dairy allergies — how can I avoid them?",
      qZh: "我对海鲜、坚果或乳制品过敏怎么办？",
      qKo: "해산물·견과류·유제품 알레르기가 있는데 어떻게 피하나요?",
      qJa: "アレルギー食材を避ける方法は？",
      aVi: "Bật ngay 'Lá chắn Dị ứng chủ động' ở đầu trang Cửa hàng. Hệ thống sẽ gắn cảnh báo lên món chứa chất bạn tránh và bật hộp thoại xác nhận trước khi thêm vào giỏ.",
      aEn: "Enable the Proactive Allergen Shield at the top of the Shop page. Dishes containing your avoided allergens are flagged and guarded with a confirmation prompt before adding to bag.",
      aZh: "在商店顶部开启「过敏原防护」，含过敏成分的餐品会自动标示并在加购前弹出确认提示。",
      aKo: "스토어 상단의 알레르기 방패를 켜면 해당 메뉴에 경고가 표시되고 장바구니 추가 전 확인창이 뜹니다.",
      aJa: "ショップ上部のアレルゲンシールドをONにすると、該当メニューに警告と確認ダイアログが表示されます。"
    },
    {
      qVi: "Có thể đặt gói giao định kỳ Thứ 2-4-6 hoặc Thứ 2–Thứ 6 không?",
      qEn: "Can I schedule recurring Mon-Wed-Fri or weekday office meals?",
      qZh: "可以预订周一三五或工作日定期送餐吗？",
      qKo: "월·수·금 또는 평일 정기 배송을 신청할 수 있나요?",
      qJa: "週次定期デリバリーは可能ですか？",
      aVi: "Hoàn toàn được! Ở bước Thanh toán, chọn gói Lịch giao định kỳ (Thứ 2-4-6, Thứ 2–6 Văn phòng, hoặc Cả tuần) và thời hạn 1–4 tuần. Bạn có thể tạm dừng/đổi món linh hoạt qua Zalo.",
      aEn: "Yes! At Checkout, pick a Weekly Meal Subscription (Mon-Wed-Fri, Mon-Fri Office, or Daily) for 1–4 weeks. Pause or swap dishes anytime via Zalo.",
      aZh: "可以！在结算页选择每周定期配送计划（1–4周），可随时通过 Zalo 暂停或换菜。",
      aKo: "네! 결제 단계에서 주간 정기 식단(1~4주)을 선택할 수 있으며 Zalo로 언제든 변경 가능합니다.",
      aJa: "はい、レジ画面で1〜4週間の定期プランを選択でき、Zaloからいつでも変更可能です。"
    },
    {
      qVi: "Chính sách đổi trả trong 24 giờ áp dụng thế nào?",
      qEn: "How does the 24-hour freshness guarantee work?",
      qZh: "24小时新鲜保障与退换政策如何执行？",
      qKo: "24시간 신선도 보장 교환/환불은 어떻게 되나요?",
      qJa: "24時間鮮度保証の内容は？",
      aVi: "Nếu món ăn không đạt độ tươi, sai món hoặc đổ vỡ khi vận chuyển, chụp ảnh gửi Zalo 0987.654.321 trong vòng 24 giờ — NourishBitfe đổi mới miễn phí hoặc hoàn tiền 100%.",
      aEn: "If any item arrives damaged, incorrect, or below freshness standards, send a photo via Zalo within 24 hours for a free replacement or 100% refund.",
      aZh: "如遇餐品损坏、错发或不新鲜，24小时内拍照发至 Zalo 即可免费补发或全额退款。",
      aKo: "파손·오배송·신선도 문제 시 24시간 내 사진 전송으로 무료 재배송 또는 100% 환불해 드립니다.",
      aJa: "破損・誤配・品質不良の場合は24時間以内に写真をお送りいただければ無料交換または全額返金します。"
    }
  ];

  function buildPolicyFaqHtml() {
    const q = faqQuery.trim().toLowerCase();
    const list = FAQ_ITEMS.filter(it => {
      if (!q) return true;
      const hay = `${it.qVi} ${it.qEn} ${it.aVi} ${it.aEn}`.toLowerCase();
      return hay.includes(q);
    });

    return `
      <section id="nbPolicyQuickFaq" class="mb-10 rounded-3xl border border-[#dce2d4] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-base sm:text-lg font-extrabold text-[#173727]">❓ ${t5("Hỏi đáp nhanh (FAQ)", "Quick FAQ Search", "常见问题速查", "자주 묻는 질문 (FAQ)", "よくある質問 (FAQ)")}</h2>
            <p class="text-xs text-[#526348]">${t5("Gõ từ khóa như 'VietQR', 'bảo quản', 'dị ứng', 'định kỳ' để lọc ngay", "Type keywords like 'VietQR', 'fresh', 'allergy', 'weekly' to filter", "输入关键词快速筛选解答", "키워드로 빠르게 검색하세요", "キーワードで素早く検索")}</p>
          </div>
          <input id="nbPolicyFaqSearchInput" type="search" value="${escHtml(faqQuery)}" oninput="nbFilterPolicyFaq(this.value)"
            placeholder="${escHtml(t5("Tìm câu hỏi nhanh...", "Search FAQ...", "搜索问题...", "질문 검색...", "質問を検索..."))}"
            class="min-h-[44px] w-full sm:w-64 rounded-full border border-[#d4decb] bg-[#fafaf5] px-4 text-xs sm:text-sm text-[#173727] focus:border-[#234d38] focus:outline-none">
        </div>

        <div id="nbPolicyFaqList" class="divide-y divide-[#ebf0e4] rounded-2xl border border-[#e3eadc] bg-[#fafaf5]/70">
          ${list.length ? list.map((it, idx) => `
            <details class="group p-4" ${idx === 0 && !q ? "open" : ""}>
              <summary class="flex min-h-[32px] cursor-pointer list-none items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#173727]">
                <span>${escHtml(t5(it.qVi, it.qEn, it.qZh, it.qKo, it.qJa))}</span>
                <span class="shrink-0 text-[#234d38] transition-transform group-open:rotate-180">▾</span>
              </summary>
              <p class="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#526348]">${escHtml(t5(it.aVi, it.aEn, it.aZh, it.aKo, it.aJa))}</p>
            </details>`).join("") : `
            <p class="p-6 text-center text-xs text-[#526348]">${t5("Không tìm thấy câu hỏi khớp từ khóa — vui lòng nhắn Zalo 0987.654.321 để được hỗ trợ ngay.", "No matching FAQ found — message us on Zalo for instant help.", "未找到匹配问题，请直接联系客服。", "일치하는 질문이 없습니다.", "該当する質問が見つかりませんでした。")}</p>`}
        </div>
      </section>`;
  }

  window.nbFilterPolicyFaq = function (val) {
    faqQuery = String(val || "");
    const listEl = document.getElementById("nbPolicyFaqList");
    if (!listEl) return;
    const tmp = document.createElement("div");
    tmp.innerHTML = buildPolicyFaqHtml();
    const freshList = tmp.querySelector("#nbPolicyFaqList");
    if (freshList) listEl.innerHTML = freshList.innerHTML;
  };

  // ---- 4. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    if (typeof window.renderPolicy === "function" && !window.renderPolicy.__nbPolicyToolsPatched) {
      const origPolicy = window.renderPolicy;
      const wrappedPolicy = function () {
        const html = origPolicy.apply(this, arguments) || "";
        const anchor = "<!-- Khối Thông tin liên hệ & Bản đồ Google Maps -->";
        const toolsHtml = buildDeliveryEstimatorHtml() + "\n" + buildPolicyFaqHtml() + "\n" + buildHydrationCardHtml();
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          return html.slice(0, idx) + toolsHtml + "\n" + html.slice(idx);
        }
        return html + toolsHtml;
      };
      wrappedPolicy.__nbPolicyToolsPatched = true;
      window.renderPolicy = wrappedPolicy;
    }

    if (typeof window.renderDiary === "function" && !window.renderDiary.__nbHydrationPatched) {
      const origDiary = window.renderDiary;
      const wrappedDiary = function () {
        const html = origDiary.apply(this, arguments) || "";
        const h1End = html.indexOf("</h1>");
        const hyd = buildHydrationCardHtml();
        if (h1End !== -1) return html.slice(0, h1End + 5) + "\n<div class='mt-5'>" + hyd + "</div>" + html.slice(h1End + 5);
        return hyd + html;
      };
      wrappedDiary.__nbHydrationPatched = true;
      window.renderDiary = wrappedDiary;
    }
  }

  window.NBHydrationPolicy = {
    getTodayWaterMl,
    getHydrationGoalMl,
    adjustWater: (d) => window.nbAdjustWater(d),
    computeDeliveryEstimate
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
