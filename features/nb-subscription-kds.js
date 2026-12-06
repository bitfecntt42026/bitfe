/* ============================================================================
 * NourishBitfe Organics — Sprint 4: Weekly Meal Subscription Picker at Checkout,
 * Seller Kitchen Display System (KDS) & 1-Tap Zalo End-of-Day Report
 * (nb-subscription-kds.js)
 *
 * Plug-and-play module — 100% compatible with Supabase nb2_* RPCs, 3D system,
 * VietQR (transform: none), and 5 languages (vi, en, zh, ko, ja).
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbSubKdsLoaded) return;
  window.__nbSubKdsLoaded = true;

  const SUB_KEY = "nb_weekly_sub_v1";
  const KDS_DONE_PREFIX = "nb_kds_done_";
  const SUB_TAG_RE = /\[LỊCH ĐỊNH KỲ:[^\]]*\]\s*/g;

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
    if (typeof window.tr === "function") return window.tr(vi, en, zh, ko, ja);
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

  function vnTodayStr() {
    const now = new Date();
    const vn = new Date(now.getTime() + 7 * 3600 * 1000);
    return vn.toISOString().slice(0, 10);
  }

  function isTodayVN(iso) {
    if (!iso) return false;
    try {
      const d = new Date(iso);
      const vn = new Date(d.getTime() + 7 * 3600 * 1000);
      return vn.toISOString().slice(0, 10) === vnTodayStr();
    } catch (_) {
      return false;
    }
  }

  function stripVN(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  // ---- 1. Recurring Weekly Meal Subscription Picker -------------------------
  const PLANS = [
    {
      id: "once",
      icon: "🥗",
      tagVi: "",
      mealsPerWeek: 1,
      vi: "Đặt 1 lần",
      en: "One-time",
      zh: "单次订购",
      ko: "1회 주문",
      ja: "1回のみ",
      subVi: "Giao hôm nay",
      subEn: "Today only",
      subZh: "仅限今日",
      subKo: "오늘 1회",
      subJa: "本日のみ"
    },
    {
      id: "mwf",
      icon: "📅",
      tagVi: "Thứ 2-4-6",
      mealsPerWeek: 3,
      vi: "Thứ 2-4-6",
      en: "Mon-Wed-Fri",
      zh: "周一/三/五",
      ko: "월·수·금",
      ja: "月・水・金",
      subVi: "3 bữa/tuần",
      subEn: "3 meals/wk",
      subZh: "每周3餐",
      subKo: "주 3식",
      subJa: "週3食"
    },
    {
      id: "weekdays",
      icon: "💼",
      tagVi: "Thứ 2–Thứ 6 (Văn phòng)",
      mealsPerWeek: 5,
      vi: "Thứ 2–6 Văn phòng",
      en: "Mon–Fri Office",
      zh: "周一至五办公餐",
      ko: "평일 직장인",
      subVi: "5 bữa/tuần",
      subEn: "5 meals/wk",
      subZh: "每周5餐",
      subKo: "주 5식",
      subJa: "週5食",
      ja: "平日オフィス"
    },
    {
      id: "daily",
      icon: "🔥",
      tagVi: "Cả tuần (T2–CN)",
      mealsPerWeek: 7,
      vi: "Cả tuần (T2–CN)",
      en: "Daily (Mon–Sun)",
      zh: "每日配送(周一至日)",
      ko: "매일 (월~일)",
      ja: "毎日 (月〜日)",
      subVi: "7 bữa/tuần",
      subEn: "7 meals/wk",
      subZh: "每周7餐",
      subKo: "주 7식",
      subJa: "週7食"
    }
  ];

  function loadSubState() {
    try {
      const raw = localStorage.getItem(SUB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            plan: PLANS.some(p => p.id === parsed.plan) ? parsed.plan : "once",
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
    const planObj = PLANS.find(p => p.id === subState.plan);
    if (!planObj || planObj.id === "once") return "";
    return `[LỊCH ĐỊNH KỲ: ${planObj.tagVi} · ${subState.weeks} tuần · ${currentSlotViLabel()}]`;
  }

  function syncSubscriptionToNotesInput() {
    const inp = document.getElementById("ck_notes");
    if (!inp) return;
    const rawVal = inp.value || "";
    const cleaned = rawVal.replace(SUB_TAG_RE, "").trim();
    if (cleaned || rawVal) {
      subState.userNote = cleaned;
    }
    const tag = buildSubTag();
    const nextVal = [tag, subState.userNote].filter(Boolean).join(" ").slice(0, 500);
    if (inp.value !== nextVal) {
      inp.value = nextVal;
    }
    saveSubState();
  }

  function buildWeeklySubCardHtml() {
    const curPlan = PLANS.find(p => p.id === subState.plan) || PLANS[0];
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
          ${PLANS.map(p => {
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
    if (!PLANS.some(p => p.id === planId)) return;
    const inp = document.getElementById("ck_notes");
    if (inp) subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
    subState.plan = planId;
    saveSubState();
    const card = document.getElementById("nbWeeklySubCard");
    if (card) {
      card.outerHTML = buildWeeklySubCardHtml();
    }
    syncSubscriptionToNotesInput();
  };

  window.nbSelectWeeklySubWeeks = function (weeks) {
    if (![1, 2, 4].includes(Number(weeks))) return;
    const inp = document.getElementById("ck_notes");
    if (inp) subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
    subState.weeks = Number(weeks);
    saveSubState();
    const card = document.getElementById("nbWeeklySubCard");
    if (card) {
      card.outerHTML = buildWeeklySubCardHtml();
    }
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

  // ---- 2. Seller Kitchen Display System (KDS) & Zalo End-of-Day Report ------
  let kdsShiftFilter = "all"; // all | morning | lunch | evening
  let zaloScope = "today"; // today | all
  let kdsClockTimer = null;

  function detectOrderShift(o) {
    const txt = stripVN(`${o && (o.delivery_notes || o.notes || "")}`);
    if (/(sang|08[\s:-]?10|08:00|morning)/.test(txt)) return "morning";
    if (/(chieu|toi|17[\s:-]?19|17:00|evening)/.test(txt)) return "evening";
    return "lunch";
  }

  function extractRecurringTag(o) {
    const raw = String((o && (o.delivery_notes || o.notes)) || "");
    const m = raw.match(/\[LỊCH ĐỊNH KỲ:([^\]]+)\]/);
    return m ? m[1].trim() : "";
  }

  function extractKitchenNote(o) {
    const raw = String((o && (o.delivery_notes || o.notes)) || "");
    const m = raw.match(/\[Bếp:([^\]]+)\]/);
    return m ? m[1].trim() : "";
  }

  function loadKdsDoneMap() {
    try {
      const raw = localStorage.getItem(KDS_DONE_PREFIX + vnTodayStr());
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveKdsDoneMap(map) {
    try { localStorage.setItem(KDS_DONE_PREFIX + vnTodayStr(), JSON.stringify(map)); } catch (_) {}
  }

  function getActiveOrdersForKds(shift) {
    const st = getState();
    const all = ((st && st.orders) || []).filter(o => o && (o.status === "pending" || o.status === "confirmed"));
    if (!shift || shift === "all") return all;
    return all.filter(o => detectOrderShift(o) === shift);
  }

  function aggregateKdsItems(orders) {
    const st = getState();
    const products = (st && st.products) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi || p.name_en || `#${p.id}`);
    const map = {};
    let totalUnits = 0;

    orders.forEach(o => {
      (o.items || []).forEach(it => {
        const pid = String(it.id || it.product_id || it.name || "item");
        const qty = Math.max(1, Number(it.qty || it.quantity) || 1);
        const p = products.find(x => String(x.id) === pid);
        const name = p ? nameOf(p) : (it.name || `#${pid}`);
        if (!map[pid]) map[pid] = { id: pid, name, qty: 0, orderCount: 0 };
        map[pid].qty += qty;
        map[pid].orderCount += 1;
        totalUnits += qty;
      });
    });

    const skus = Object.values(map).sort((a, b) => b.qty - a.qty);
    return { skus, totalUnits };
  }

  function shiftBadgeLabel(shift) {
    if (shift === "morning") return t5("🌅 Sáng 08–10h", "🌅 Morning 08–10", "🌅 早间 08–10", "🌅 오전 08–10", "🌅 午前 08–10");
    if (shift === "evening") return t5("🌙 Chiều tối 17–19h", "🌙 Evening 17–19", "🌙 晚间 17–19", "🌙 저녁 17–19", "🌙 夕方 17–19");
    return t5("☀️ Trưa 11–13h", "☀️ Lunch 11–13", "☀️ 午间 11–13", "☀️ 점심 11–13", "☀️ 昼 11–13");
  }

  function renderKdsModalContent() {
    const modal = document.getElementById("nbKdsModal");
    if (!modal) return;

    const allActive = getActiveOrdersForKds("all");
    const counts = { all: allActive.length, morning: 0, lunch: 0, evening: 0 };
    allActive.forEach(o => { counts[detectOrderShift(o)] += 1; });

    const filtered = getActiveOrdersForKds(kdsShiftFilter);
    const agg = aggregateKdsItems(filtered);
    const doneMap = loadKdsDoneMap();
    const nowTime = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    const st = getState();
    const products = (st && st.products) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi || `#${p.id}`);

    modal.innerHTML = `
      <div class="flex h-full w-full flex-col bg-[#0f1f17] text-[#f5f8f2]">
        <!-- Top KDS Header -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#254233] bg-[#14291f] px-4 py-3 sm:px-6">
          <div class="flex items-center gap-3">
            <span class="inline-flex size-10 items-center justify-center rounded-xl bg-[#ea580c] text-xl font-bold text-white shadow-sm">🍳</span>
            <div>
              <h2 class="text-base sm:text-xl font-extrabold tracking-tight text-white">
                ${t5("MÀN HÌNH BẾP KDS — NOURISHBITFE", "KITCHEN DISPLAY (KDS) — NOURISHBITFE", "厨房备餐大屏 (KDS)", "주방 디스플레이 (KDS)", "キッチンディスプレイ (KDS)")}
              </h2>
              <p class="text-xs text-[#b7cfb9] tabular-nums">
                <span id="nbKdsClock">${escHtml(nowTime)}</span> · ${filtered.length} ${t5("đơn đang chờ/xác nhận", "active orders", "笔待备单", "건 진행중", "件進行中")} · <b class="text-[#fbbf24]">${agg.totalUnits} ${t5("suất cần ra bếp", "portions to prep", "份待出餐", "인분 조리", "食準備")}</b>
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="nbKdsRefresh()" class="rounded-xl border border-[#365e48] bg-[#1d3b2c] px-3 py-2 text-xs font-bold text-white hover:bg-[#274f3b] cursor-pointer">
              🔄 ${t5("Làm mới", "Refresh", "刷新", "새로고침", "更新")}
            </button>
            <button type="button" onclick="nbKdsToggleFullscreen()" class="rounded-xl border border-[#365e48] bg-[#1d3b2c] px-3 py-2 text-xs font-bold text-white hover:bg-[#274f3b] cursor-pointer hidden sm:inline-flex">
              ⛶ ${t5("Toàn màn hình", "Fullscreen", "全屏", "전체화면", "全画面")}
            </button>
            <button type="button" onclick="nbCloseKdsMode()" class="rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#c2410c] cursor-pointer">
              ✕ ${t5("Đóng (Esc)", "Close (Esc)", "关闭", "닫기", "閉じる")}
            </button>
          </div>
        </div>

        <!-- Shift Tabs -->
        <div class="flex flex-wrap items-center gap-2 border-b border-[#213b2d] bg-[#12241b] px-4 py-2.5 sm:px-6">
          ${[
            { id: "all", label: `${t5("Tất cả ca", "All Shifts", "全部时段", "전체", "全シフト")} (${counts.all})` },
            { id: "morning", label: `${shiftBadgeLabel("morning")} (${counts.morning})` },
            { id: "lunch", label: `${shiftBadgeLabel("lunch")} (${counts.lunch})` },
            { id: "evening", label: `${shiftBadgeLabel("evening")} (${counts.evening})` }
          ].map(tab => `
            <button type="button" onclick="nbKdsSetShift('${tab.id}')"
              class="rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${kdsShiftFilter === tab.id ? "bg-[#fbbf24] text-[#17281e]" : "bg-[#1d3528] text-[#d5e6d7] hover:bg-[#294938]"}">
              ${tab.label}
            </button>`).join("")}
        </div>

        <!-- Main KDS Split Grid -->
        <div class="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] gap-5">
          <!-- Column 1: Big-Text Dish Prep Board -->
          <section class="rounded-2xl border border-[#294a38] bg-[#152b20] p-4 space-y-3 h-fit">
            <div class="flex items-center justify-between border-b border-[#294a38] pb-2.5">
              <h3 class="text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#fbbf24]">
                🔥 ${t5("Tổng số lượng từng món", "Total Portions by Dish", "各菜品总份数", "메뉴별 총 수량", "メニュー別合計数")}
              </h3>
              <span class="text-xs font-bold text-[#a7c4aa] tabular-nums">${agg.skus.length} SKU</span>
            </div>

            ${agg.skus.length ? `
              <div class="space-y-2.5">
                ${agg.skus.map(s => {
                  const doneKey = `${kdsShiftFilter}:${s.id}`;
                  const isDone = !!doneMap[doneKey];
                  return `
                    <button type="button" onclick="nbKdsToggleSkuDone('${escHtml(doneKey)}')"
                      class="w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer ${isDone ? "border-[#2f6f4f] bg-[#173526] opacity-60 line-through" : "border-[#315843] bg-[#1b3628] hover:border-[#fbbf24]"}">
                      <div class="min-w-0 flex-1">
                        <p class="text-base sm:text-lg font-extrabold text-white leading-snug break-words">${escHtml(s.name)}</p>
                        <p class="text-xs text-[#a9c4ac] mt-0.5">${s.orderCount} ${t5("đơn có món này", "orders", "单包含", "개 주문", "件の注文")}</p>
                      </div>
                      <span class="shrink-0 inline-flex min-w-[58px] items-center justify-center rounded-xl ${isDone ? "bg-[#2f7d4f] text-white" : "bg-[#ea580c] text-white"} px-3 py-1.5 text-xl sm:text-2xl font-black tabular-nums">
                        ${isDone ? "✓" : `×${s.qty}`}
                      </span>
                    </button>`;
                }).join("")}
              </div>` : `
              <div class="rounded-xl border border-dashed border-[#345945] p-6 text-center text-sm text-[#a7c4aa]">
                ✅ ${t5("Không còn món chờ chuẩn bị trong ca này!", "No pending dishes in this shift!", "该时段暂无待备菜品！", "이 시간대에 대기 중인 메뉴가 없습니다!", "この枠に準備待ちの料理はありません！")}
              </div>`}
          </section>

          <!-- Column 2: Order Ticket Cards -->
          <section class="space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#9ce0a8]">
              🧾 ${t5("Chi tiết phiếu đơn theo ca", "Order Tickets by Shift", "分时段订单卡片", "시간대별 주문 티켓", "シフト別注文チケット")} (${filtered.length})
            </h3>
            ${filtered.length ? `
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                ${filtered.map(o => {
                  const shift = detectOrderShift(o);
                  const recTag = extractRecurringTag(o);
                  const kitchenNote = extractKitchenNote(o);
                  const timeStr = o.created_at ? new Date(o.created_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "--:--";
                  return `
                    <article class="rounded-2xl border ${o.status === "pending" ? "border-[#f59e0b]/60" : "border-[#34d399]/40"} bg-[#172f23] p-4 space-y-2.5 shadow-sm">
                      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#284a39] pb-2">
                        <div>
                          <span class="text-base font-black text-white tabular-nums">#${escHtml(o.number || o.id)}</span>
                          <span class="ml-2 text-xs text-[#b5cfb8] tabular-nums">${escHtml(timeStr)}</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5">
                          <span class="rounded-full px-2 py-0.5 text-[11px] font-bold ${o.status === "pending" ? "bg-[#f59e0b] text-[#17261d]" : "bg-[#22c55e] text-[#102617]"}">
                            ${o.status === "pending" ? t5("Chờ duyệt", "Pending", "待确认", "대기", "保留") : t5("Đã xác nhận", "Confirmed", "已确认", "확정", "確定")}
                          </span>
                          <span class="rounded-full bg-[#244534] px-2 py-0.5 text-[11px] font-semibold text-[#d9eedc]">
                            ${shiftBadgeLabel(shift)}
                          </span>
                        </div>
                      </div>

                      ${recTag ? `<div class="rounded-lg bg-[#2a4a21] border border-[#4d853a] px-2.5 py-1 text-xs font-bold text-[#d8f8b0]">🔄 ${escHtml(recTag)}</div>` : ""}

                      <ul class="space-y-1.5">
                        ${(o.items || []).map(it => {
                          const pid = String(it.id || it.product_id || "");
                          const p = products.find(x => String(x.id) === pid);
                          const dName = p ? nameOf(p) : (it.name || `#${pid}`);
                          const qty = Math.max(1, Number(it.qty || it.quantity) || 1);
                          return `<li class="flex items-center justify-between gap-2 text-sm sm:text-base"><span class="font-bold text-[#f3f8f3]">${escHtml(dName)}</span><span class="shrink-0 rounded-lg bg-[#254937] px-2 py-0.5 font-black text-[#fbbf24] tabular-nums">×${qty}</span></li>`;
                        }).join("")}
                      </ul>

                      ${kitchenNote ? `<div class="rounded-lg bg-[#3b2914] border border-[#b45309] px-2.5 py-1.5 text-xs font-semibold text-[#fde68a]">📝 ${escHtml(kitchenNote)}</div>` : ""}

                      <div class="flex items-center justify-between pt-1.5 border-t border-[#254534] text-xs text-[#b6d0b9]">
                        <span>${escHtml((o.shipping && o.shipping.name) || o.buyer_name || "Khách hàng")}</span>
                        <span class="font-bold ${o.method === "bank_transfer" ? "text-[#93c5fd]" : "text-[#fcd34d]"}">
                          ${o.method === "bank_transfer" ? "VietQR" : "COD"} · ${fmtMoney(o.total)}
                        </span>
                      </div>
                    </article>`;
                }).join("")}
              </div>` : `
              <div class="rounded-2xl border border-dashed border-[#345945] bg-[#14291f] p-8 text-center text-sm text-[#a7c4aa]">
                ${t5("Chưa có phiếu đơn nào đang chờ chế biến.", "No order tickets waiting for prep.", "暂无待制作订单。", "대기 중인 주문 티켓이 없습니다.", "準備待ちの注文チケットはありません。")}
              </div>`}
          </section>
        </div>
      </div>`;
  }

  window.nbOpenKdsMode = function () {
    let modal = document.getElementById("nbKdsModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "nbKdsModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.className = "fixed inset-0 z-[90] overflow-hidden";
      document.body.appendChild(modal);
    }
    renderKdsModalContent();
    if (kdsClockTimer) clearInterval(kdsClockTimer);
    kdsClockTimer = setInterval(() => {
      const el = document.getElementById("nbKdsClock");
      if (!el) { clearInterval(kdsClockTimer); kdsClockTimer = null; return; }
      el.textContent = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }, 1000);
  };

  window.nbCloseKdsMode = function () {
    if (kdsClockTimer) { clearInterval(kdsClockTimer); kdsClockTimer = null; }
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    const modal = document.getElementById("nbKdsModal");
    if (modal) modal.remove();
  };

  window.nbKdsSetShift = function (shift) {
    kdsShiftFilter = shift || "all";
    renderKdsModalContent();
  };

  window.nbKdsToggleSkuDone = function (doneKey) {
    const map = loadKdsDoneMap();
    map[doneKey] = !map[doneKey];
    saveKdsDoneMap(map);
    renderKdsModalContent();
  };

  window.nbKdsRefresh = async function () {
    if (typeof window.nbLoadOrders === "function") {
      try { await window.nbLoadOrders(); } catch (_) {}
    }
    renderKdsModalContent();
    toast(t5("Đã làm mới dữ liệu Bếp KDS!", "Kitchen Display refreshed!", "已刷新厨房大屏！", "주방 화면 새로고침 완료!", "キッチン画面を更新しました！"), "success");
  };

  window.nbKdsToggleFullscreen = function () {
    const el = document.getElementById("nbKdsModal") || document.documentElement;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  // ---- 3. 1-Tap Zalo End-of-Day Summary Export ------------------------------
  function buildZaloEodSummaryText(scope) {
    const st = getState();
    const rawOrders = (st && st.orders) || [];
    const useScope = scope || zaloScope;
    const todayOrders = rawOrders.filter(o => o && isTodayVN(o.created_at));
    const orders = (useScope === "today" && todayOrders.length) ? todayOrders : rawOrders;
    const effectiveLabel = (useScope === "today" && todayOrders.length)
      ? `${t5("Hôm nay", "Today", "今日", "오늘", "本日")} (${vnTodayStr()})`
      : `${t5("Tổng hợp toàn bộ đơn đã tải", "All loaded orders", "全部已加载订单", "전체 주문 요약", "読み込み済み全注文")} (${vnTodayStr()})`;

    const valid = orders.filter(o => o && o.status !== "cancelled");
    const cancelled = orders.filter(o => o && o.status === "cancelled").length;
    const delivered = valid.filter(o => o.status === "delivered").length;
    const active = valid.filter(o => o.status === "pending" || o.status === "confirmed" || o.status === "shipping").length;

    let totalRev = 0, paidRev = 0, vietqr = 0, cod = 0, recurringCount = 0;
    const slots = { morning: 0, lunch: 0, evening: 0 };
    const dishCounts = {};
    const products = (st && st.products) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi || `#${p.id}`);

    valid.forEach(o => {
      const amt = Number(o.total) || 0;
      totalRev += amt;
      if (o.payment === "paid") paidRev += amt;
      if (o.method === "bank_transfer") vietqr++; else cod++;
      slots[detectOrderShift(o)]++;
      if (extractRecurringTag(o)) recurringCount++;
      (o.items || []).forEach(it => {
        const pid = String(it.id || it.product_id || it.name || "item");
        const q = Math.max(1, Number(it.qty || it.quantity) || 1);
        const p = products.find(x => String(x.id) === pid);
        const name = p ? nameOf(p) : (it.name || `#${pid}`);
        dishCounts[name] = (dishCounts[name] || 0) + q;
      });
    });

    const topDishes = Object.entries(dishCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const aov = valid.length ? Math.round(totalRev / valid.length) : 0;

    const lines = [
      `🌿 BÁO CÁO CUỐI NGÀY — NOURISHBITFE ORGANICS`,
      `📅 ${effectiveLabel}`,
      `────────────────────`,
      `📦 Tổng đơn hợp lệ: ${valid.length} đơn (Hoàn tất: ${delivered} · Đang xử lý: ${active} · Hủy: ${cancelled})`,
      `💰 Doanh thu hợp lệ: ${fmtMoney(totalRev)} (Đã thu tiền: ${fmtMoney(paidRev)})`,
      `📊 Giá trị đơn TB (AOV): ${fmtMoney(aov)}`,
      `💳 Thanh toán: VietQR ${vietqr} đơn · COD ${cod} đơn`,
      `🕒 Ca giao: Sáng ${slots.morning} · Trưa ${slots.lunch} · Chiều tối ${slots.evening}${recurringCount ? ` · 🔄 Định kỳ: ${recurringCount}` : ""}`,
      `────────────────────`,
      `🔥 Top món bán chạy:`,
      ...(topDishes.length
        ? topDishes.map(([n, q], idx) => `  ${idx + 1}. ${n}: ×${q}`)
        : ["  (Chưa có món phát sinh)"]),
      `────────────────────`,
      `✅ Xuất từ NourishBitfe KDS & Ops Toolkit`
    ];
    return lines.join("\n");
  }

  function renderZaloModal() {
    let modal = document.getElementById("nbZaloEodModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "nbZaloEodModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.className = "fixed inset-0 z-[88] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs";
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    }
    const text = buildZaloEodSummaryText(zaloScope);
    modal.innerHTML = `
      <div class="w-full max-w-lg rounded-2xl border border-[#dce2d4] bg-[#fafaf5] p-5 shadow-2xl space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-base font-extrabold text-[#173727]">💬 ${t5("Báo cáo cuối ngày chuẩn Zalo", "Zalo End-of-Day Summary", "Zalo 日结报表", "Zalo 일일 마감 리포트", "Zalo 1日締めレポート")}</h3>
          <button type="button" onclick="document.getElementById('nbZaloEodModal')?.remove()" class="inline-flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-xs font-bold text-[#234d38] cursor-pointer">✕</button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" onclick="nbSetZaloEodScope('today')" class="rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${zaloScope === "today" ? "bg-[#234d38] text-white" : "border border-[#d8dfcf] bg-white text-[#234d38]"}">${t5("Đơn hôm nay", "Today's Orders", "今日订单", "오늘 주문", "本日の注文")}</button>
          <button type="button" onclick="nbSetZaloEodScope('all')" class="rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${zaloScope === "all" ? "bg-[#234d38] text-white" : "border border-[#d8dfcf] bg-white text-[#234d38]"}">${t5("Tất cả đơn đang tải", "All Loaded Orders", "全部订单", "전체 주문", "全注文")}</button>
        </div>
        <textarea id="nbZaloEodTextarea" readonly rows="12" class="w-full rounded-xl border border-[#d8dfcf] bg-white p-3 font-mono text-xs leading-relaxed text-[#173727]">${escHtml(text)}</textarea>
        <div class="flex flex-wrap justify-end gap-2">
          <button type="button" onclick="document.getElementById('nbZaloEodModal')?.remove()" class="rounded-full border border-[#d8dfcf] bg-white px-4 py-2 text-xs font-semibold text-[#526348] cursor-pointer">${t5("Đóng", "Close", "关闭", "닫기", "閉じる")}</button>
          <button type="button" onclick="nbCopyZaloEodSummary(true)" class="rounded-full bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">📋 ${t5("Chép dán vào Zalo ngay", "Copy for Zalo", "一键复制", "Zalo용 복사", "コピーする")}</button>
        </div>
      </div>`;
  }

  window.nbSetZaloEodScope = function (scope) {
    zaloScope = scope === "all" ? "all" : "today";
    renderZaloModal();
  };

  window.nbCopyZaloEodSummary = function (fromModal) {
    const txt = buildZaloEodSummaryText(zaloScope);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    } else {
      const ta = document.getElementById("nbZaloEodTextarea");
      if (ta) { ta.select(); try { document.execCommand("copy"); } catch (_) {} }
    }
    toast(t5("Đã chép báo cáo cuối ngày — sẵn sàng dán vào nhóm Zalo!", "Copied End-of-Day report — ready to paste into Zalo!", "已复制日结报表，可直接粘贴至 Zalo！", "일일 마감 리포트 복사 완료!", "日次レポートをコピーしました！"), "success");
    if (!fromModal) renderZaloModal();
  };

  function buildSellerKdsOpsBar() {
    const activeCount = getActiveOrdersForKds("all").length;
    return `
      <div id="nbKdsOpsBar" class="mt-3 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#234d38]/20 bg-gradient-to-r from-[#173727] to-[#234d38] px-4 py-3 text-white shadow-xs">
        <div class="flex items-center gap-2.5">
          <span class="inline-flex size-8 items-center justify-center rounded-xl bg-[#ea580c] text-sm">📺</span>
          <div>
            <p class="text-xs sm:text-sm font-bold">${t5("Vận hành Bếp trực tiếp & Báo cáo cuối ngày", "Live Kitchen Display (KDS) & Zalo EOD", "厨房大屏 (KDS) 与 Zalo 日结", "주방 KDS & Zalo 일일 마감", "キッチンKDS＆Zalo日次報告")}</p>
            <p class="text-[11px] text-[#cce2cf]">${t5(`Hiện có ${activeCount} đơn đang chờ/xác nhận cần chuẩn bị theo ca`, `${activeCount} active orders queued for shift prep`, `当前有 ${activeCount} 笔待备餐订单`, `현재 ${activeCount}건의 조리 대기 주문`, `現在${activeCount}件の調理待ち注文`)}</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="nbOpenKdsMode()" class="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#fbbf24] px-3.5 py-1.5 text-xs font-extrabold text-[#17281e] hover:bg-[#f59e0b] cursor-pointer">
            📺 ${t5("Mở Màn hình Bếp KDS", "Open Kitchen KDS", "打开厨房大屏", "주방 KDS 열기", "キッチンKDSを開く")}
          </button>
          <button type="button" onclick="nbCopyZaloEodSummary()" class="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20 cursor-pointer">
            💬 ${t5("Xuất Zalo cuối ngày", "Zalo EOD Report", "导出 Zalo 日报", "Zalo 마감 리포트", "Zalo日次出力")}
          </button>
        </div>
      </div>`;
  }

  // ---- 4. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    // Wrap renderCheckout to inject #nbWeeklySubCard right above #ck_notes
    if (typeof window.renderCheckout === "function" && !window.renderCheckout.__nbSubPatched) {
      const origRenderCheckout = window.renderCheckout;
      const wrappedRenderCheckout = function () {
        const html = origRenderCheckout.apply(this, arguments) || "";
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

    // Wrap submitCheckout to ensure subscription tag is synced before submit and reset after success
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

    // Wrap renderSellerOrders to inject KDS & Zalo EOD bar
    if (typeof window.renderSellerOrders === "function" && !window.renderSellerOrders.__nbKdsPatched) {
      const origSellerOrders = window.renderSellerOrders;
      const wrappedSellerOrders = function () {
        const html = origSellerOrders.apply(this, arguments) || "";
        const bar = buildSellerKdsOpsBar();
        const h1End = html.indexOf("</h1>");
        if (h1End !== -1) {
          const divAfter = html.indexOf("</div>", h1End);
          if (divAfter !== -1) {
            return html.slice(0, divAfter + 6) + "\n" + bar + html.slice(divAfter + 6);
          }
        }
        return bar + html;
      };
      wrappedSellerOrders.__nbKdsPatched = true;
      window.renderSellerOrders = wrappedSellerOrders;
    }

    // Escape key closes KDS or Zalo EOD modal cleanly
    if (!window.__nbSubKdsEscBound) {
      window.__nbSubKdsEscBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (document.getElementById("nbKdsModal")) {
          window.nbCloseKdsMode();
        } else if (document.getElementById("nbZaloEodModal")) {
          document.getElementById("nbZaloEodModal").remove();
        }
      });
    }
  }

  window.NBSubKds = {
    getState: () => Object.assign({}, subState),
    setWeeklyPlan: (plan, weeks) => {
      if (plan) window.nbSelectWeeklySub(plan);
      if (weeks) window.nbSelectWeeklySubWeeks(weeks);
      return buildSubTag();
    },
    buildSubTag,
    openKds: () => window.nbOpenKdsMode(),
    closeKds: () => window.nbCloseKdsMode(),
    buildZaloEodText: buildZaloEodSummaryText,
    copyZaloEod: () => window.nbCopyZaloEodSummary()
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
