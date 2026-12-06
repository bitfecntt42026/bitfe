/* ============================================================================
 * NourishBitfe Organics — Smart Budget & TDEE Meal Planner + Group URL Share
 * File: ./features/nb-meal-planner.js (Sprint 1 — Plug-and-Play Module)
 * Features:
 *   1. Smart Daily Budget & Calorie Meal Planner: enter daily budget (e.g. 150k,
 *      180k, 250k) + Kcal target + Goal (Lose / Maintain / Muscle) -> builds
 *      optimal 2-3 dish combo from live `State.products` (in-stock, non-expired,
 *      allergen-safe) with Reroll, 3D preview, 1-tap Add All to Cart.
 *   2. Shareable Group Meal / Cart URL Hash (`#/?nb_plan=id:qty,...`): copy
 *      link to share with coworkers/friends; opening the link shows a Spatial
 *      Glass Shared Plan banner with 1-tap "Add all to bag".
 * Guardrails:
 *   - 0 extra WebGL contexts, 0 edits to 3D files, 100% 5-language & esc() safe
 * ============================================================================ */
(function () {
  "use strict";

  if (window.NBMealPlanner && window.NBMealPlanner.__loaded) return;

  const STORAGE_KEY = "nb_meal_planner_pref_v1";

  function getState() {
    try { return typeof State !== "undefined" ? State : window.State || null; } catch (_) { return window.State || null; }
  }

  function getLang() {
    const st = getState();
    return (st && st.language) || localStorage.getItem("nourish_language") || "vi";
  }

  function tr5(vi, en, zh, ko, ja) {
    if (window.NBM2 && typeof window.NBM2.tr5 === "function") {
      return window.NBM2.tr5(vi, en, zh, ko, ja);
    }
    const l = getLang();
    if (l === "ja") return ja || en || vi;
    if (l === "ko") return ko || en || vi;
    if (l === "zh") return zh || en || vi;
    if (l === "en") return en || vi;
    return vi;
  }

  function escHtml(s) {
    if (typeof window.esc === "function") return window.esc(s);
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtMoney(v) {
    if (typeof window.money === "function") return window.money(v);
    return Number(v || 0).toLocaleString("vi-VN") + " ₫";
  }

  function prodName(p) {
    if (!p) return "";
    if (typeof window.pname === "function") return window.pname(p);
    const l = getLang();
    return p["name_" + l] || p.name_en || p.name_vi || "";
  }

  function prodImg(p) {
    if (!p) return "";
    if (typeof window.imgSrc === "function") return window.imgSrc(p, "card");
    return p.image_url || "";
  }

  function effectivePrice(p) {
    if (!p) return 0;
    if (typeof window.nbExpiryInfo === "function") {
      return Number(window.nbExpiryInfo(p).effectivePrice) || Number(p.price_vnd) || 0;
    }
    return Number(p.price_vnd) || 0;
  }

  function userAllergens() {
    try {
      if (typeof window.nbUserAllergens === "function") {
        const list = window.nbUserAllergens();
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function loadPrefs() {
    const fallback = { open: false, budget: 200000, kcalTarget: 900, goal: "keep", variant: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          open: !!raw.open,
          budget: Math.max(50000, Math.min(2000000, Number(raw.budget) || 200000)),
          kcalTarget: Math.max(300, Math.min(4000, Number(raw.kcalTarget) || 900)),
          goal: ["lose", "keep", "gain"].includes(raw.goal) ? raw.goal : "keep",
          variant: Number(raw.variant) || 0
        };
      }
    } catch (_) {}
    return fallback;
  }

  let _prefs = loadPrefs();
  let _sharedPlan = null; // { items: [{ id, qty }], dismissed: false }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_prefs));
    } catch (_) {}
  }

  function getEligibleProducts() {
    const st = getState();
    const list = (st && Array.isArray(st.products)) ? st.products : [];
    const avoid = new Set(userAllergens());
    return list.filter((p) => {
      if (!p || p.is_active === false) return false;
      if (typeof window.isSample === "function" && window.isSample(p)) return false;
      if (Number(p.stock_quantity) <= 0) return false;
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") return false;
      if (avoid.size && typeof window.nbAllergens === "function") {
        const al = window.nbAllergens(p) || [];
        if (al.some((k) => avoid.has(k))) return false;
      }
      return effectivePrice(p) > 0;
    });
  }

  // Combinatorial optimizer picking best 2-3 dish plan within budget & near Kcal target
  function computeMealPlan(budget, kcalTarget, goal, variantIdx) {
    const pool = getEligibleProducts();
    if (!pool.length) return { items: [], totalCost: 0, totalKcal: 0, totalPro: 0, totalFiber: 0 };

    const candidates = [];
    const n = Math.min(pool.length, 16);

    function scoreCombo(arr) {
      let cost = 0, kcal = 0, pro = 0, fiber = 0;
      const cats = new Set();
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i];
        cost += effectivePrice(p);
        kcal += Number(p.calories_kcal) || 0;
        pro += Number(p.protein_g) || 0;
        fiber += Number(p.fiber_g) || 0;
        if (p.category) cats.add(p.category);
      }
      if (cost > budget) return null;

      const kcalDiffRatio = Math.abs(kcal - kcalTarget) / Math.max(250, kcalTarget);
      let score = 100 - kcalDiffRatio * 48;
      // Reward using budget efficiently (65%..100%)
      const budgetUtil = cost / Math.max(1, budget);
      score += budgetUtil * 16;
      // Reward dish count (2 or 3 dishes) & category variety
      score += arr.length === 3 ? 14 : (arr.length === 2 ? 9 : -8);
      score += cats.size * 5;
      if (goal === "gain") score += pro * 0.9;
      else if (goal === "lose") score += fiber * 2.2 - Math.max(0, kcal - kcalTarget) * 0.08;
      else score += pro * 0.45 + fiber * 1.1;

      return { items: arr, totalCost: cost, totalKcal: Math.round(kcal), totalPro: Math.round(pro * 10) / 10, totalFiber: Math.round(fiber * 10) / 10, score };
    }

    // Evaluate 3-item combos, 2-item combos, and 1-item fallback
    for (let i = 0; i < n; i++) {
      const s1 = scoreCombo([pool[i]]);
      if (s1) candidates.push(s1);
      for (let j = i + 1; j < n; j++) {
        const s2 = scoreCombo([pool[i], pool[j]]);
        if (s2) candidates.push(s2);
        for (let k = j + 1; k < n; k++) {
          const s3 = scoreCombo([pool[i], pool[j], pool[k]]);
          if (s3) candidates.push(s3);
        }
      }
    }

    if (!candidates.length) {
      // Budget lower than cheapest single dish -> pick cheapest eligible item as friendly suggestion
      const sorted = pool.slice().sort((a, b) => effectivePrice(a) - effectivePrice(b));
      const p0 = sorted[0];
      return {
        items: [p0],
        totalCost: effectivePrice(p0),
        totalKcal: Math.round(Number(p0.calories_kcal) || 0),
        totalPro: Math.round((Number(p0.protein_g) || 0) * 10) / 10,
        totalFiber: Math.round((Number(p0.fiber_g) || 0) * 10) / 10,
        overBudget: true
      };
    }

    candidates.sort((a, b) => b.score - a.score);
    // Keep top 5 distinct combos for Reroll ("Đổi gợi ý")
    const topDistinct = [];
    const seenKeys = new Set();
    for (let i = 0; i < candidates.length && topDistinct.length < 5; i++) {
      const key = candidates[i].items.map((p) => p.id).sort((a, b) => a - b).join("-");
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        topDistinct.push(candidates[i]);
      }
    }
    const chosen = topDistinct[Math.abs(variantIdx) % topDistinct.length];
    return { ...chosen, variantCount: topDistinct.length, overBudget: false };
  }

  /* ==========================================================================
   * SHAREABLE URL HASH PARSER (`#/?nb_plan=1:1,3:1,6:1`)
   * ========================================================================== */
  function parseSharedPlanFromUrl() {
    try {
      const hash = window.location.hash || "";
      const qIdx = hash.indexOf("?");
      const searchStr = qIdx >= 0 ? hash.slice(qIdx + 1) : (window.location.search || "").replace(/^\?/, "");
      if (!searchStr) return;
      const params = new URLSearchParams(searchStr);
      const raw = params.get("nb_plan");
      if (!raw) return;
      const parsed = [];
      raw.split(",").slice(0, 12).forEach((pair) => {
        const [idStr, qtyStr] = pair.split(":");
        const id = Number(idStr);
        const qty = Math.max(1, Math.min(20, Number(qtyStr) || 1));
        if (Number.isFinite(id) && id > 0) parsed.push({ id, qty });
      });
      if (parsed.length) {
        _sharedPlan = { items: parsed, dismissed: false };
      }
    } catch (_) {}
  }

  function buildShareUrl(items) {
    const spec = items.map((x) => `${Number(x.id)}:${Number(x.qty || 1)}`).join(",");
    const base = window.location.origin + window.location.pathname;
    return `${base}#/?nb_plan=${encodeURIComponent(spec)}`;
  }

  async function copyShareLink(items) {
    if (!items || !items.length) return;
    const url = buildShareUrl(items);
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch (_) {}
    if (!copied) {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        ta.remove();
      } catch (_) {}
    }
    if (typeof window.showNotice === "function") {
      window.showNotice(
        copied ? "Đã sao chép link chia sẻ thực đơn nhóm!" : `Link thực đơn: ${url}`,
        copied ? "Group meal plan link copied!" : `Meal plan link: ${url}`
      );
    }
  }

  /* ==========================================================================
   * UI RENDERERS (Spatial Glass, 5-Language, Mobile 390px Safe)
   * ========================================================================== */
  function renderSharedPlanBannerHtml() {
    if (!_sharedPlan || _sharedPlan.dismissed) return "";
    const st = getState();
    const products = (st && Array.isArray(st.products)) ? st.products : [];
    const resolved = _sharedPlan.items
      .map((entry) => {
        const p = products.find((x) => Number(x.id) === entry.id && x.is_active !== false);
        return p ? { p, qty: entry.qty } : null;
      })
      .filter(Boolean);
    if (!resolved.length) return "";

    const totalCost = resolved.reduce((s, x) => s + effectivePrice(x.p) * x.qty, 0);
    const totalKcal = resolved.reduce((s, x) => s + (Number(x.p.calories_kcal) || 0) * x.qty, 0);

    return `
      <div id="nbSharedPlanBanner" class="nb-glass-card nb-specular-edge mb-4 rounded-2xl border border-[#234d38]/25 bg-[#eef7ec]/95 p-3.5 sm:p-4 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                🔗 ${tr5("Thực đơn nhóm được chia sẻ", "Shared Group Meal Plan", "共享团队餐单", "공유된 그룹 식단", "共有グループメニュー")}
              </span>
              <span class="text-xs font-bold text-[#ea580c] tabular-nums">${escHtml(fmtMoney(totalCost))}</span>
              <span class="text-xs text-[#526348] tabular-nums">· ${Math.round(totalKcal)} kcal</span>
            </div>
            <div class="mt-1.5 flex flex-wrap gap-1.5">
              ${resolved.map((x) => `<span class="inline-flex items-center gap-1 rounded-full bg-white/95 border border-[#dce2d4] px-2.5 py-0.5 text-[11px] font-medium text-[#173727]">${escHtml(prodName(x.p))} <b>×${x.qty}</b></span>`).join("")}
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="nbAddSharedPlanToCart()" class="nb-tactile-btn inline-flex min-h-[38px] items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#173a29] cursor-pointer">
              + ${tr5("Thêm trọn bộ vào giỏ", "Add all to bag", "一键全部加购", "전체 장바구니 담기", "まとめてカートへ")}
            </button>
            <button type="button" onclick="nbDismissSharedPlan()" aria-label="Close" class="inline-flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-xs font-bold text-[#526348] hover:text-red-700 cursor-pointer">✕</button>
          </div>
        </div>
      </div>`;
  }

  function renderPlannerWidgetHtml() {
    const plan = computeMealPlan(_prefs.budget, _prefs.kcalTarget, _prefs.goal, _prefs.variant);
    const goalLabels = {
      lose: tr5("Giảm cân", "Fat Loss", "减脂", "체중 감량", "減量"),
      keep: tr5("Giữ dáng", "Balanced", "均衡", "균형 유지", "バランス"),
      gain: tr5("Tăng cơ", "Muscle Gain", "增肌", "근육 증가", "筋力アップ")
    };
    const budgetPct = Math.min(100, Math.round((plan.totalCost / Math.max(1, _prefs.budget)) * 100));
    const remainBudget = Math.max(0, _prefs.budget - plan.totalCost);

    return `
      <section id="nbBudgetPlannerCard" class="nb-m2-panel nb-specular-edge mb-5 p-3.5 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-base">🍱</span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <h3 class="text-sm sm:text-base font-bold text-[#173727] font-heading">
                  ${tr5("Lập thực đơn thông minh theo Ngân sách & Kcal", "Smart Budget & Kcal Meal Planner", "预算与热量智能配餐", "예산·칼로리 맞춤 식단 플래너", "予算＆カロリー最適メニュープランナー")}
                </h3>
                <span class="rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-bold text-[#234d38]">
                  ${tr5("1 chạm ghép bữa", "1-Tap Combo", "一键配餐", "원터치 구성", "ワンタップ作成")}
                </span>
              </div>
              <p class="text-[11px] sm:text-xs text-[#526348]">
                ${tr5(
                  "Chọn ngân sách ngày & mục tiêu calo — tự động ghép 2–3 món sạch ngon nhất, chia sẻ nhóm dễ dàng.",
                  "Pick your daily budget & calorie goal — auto-builds the best 2–3 clean dishes with 1-tap cart & group share.",
                  "设定每日预算与热量目标，自动组合2–3道优质轻食，支持一键加购与分享。",
                  "일일 예산과 칼로리 목표를 설정하면 최적의 2~3가지 클린 식단을 자동 구성합니다.",
                  "1日の予算とカロリー目標から最適な2〜3品を自動提案。まとめてカート追加・共有が可能。"
                )}
              </p>
            </div>
          </div>
          <button id="nbBudgetPlannerToggle" type="button" onclick="nbToggleMealPlanner()" class="nb-tactile-btn-light inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-[#234d38]/20 bg-white px-4 py-1.5 text-xs font-bold text-[#234d38] hover:bg-[#234d38] hover:text-white transition-colors cursor-pointer">
            <span>${_prefs.open
              ? tr5("Thu gọn ▲", "Collapse ▲", "收起 ▲", "접기 ▲", "閉じる ▲")
              : tr5("Mở công cụ ghép bữa ▼", "Open Meal Planner ▼", "展开配餐器 ▼", "식단 플래너 열기 ▼", "プランナーを開く ▼")}</span>
          </button>
        </div>

        ${_prefs.open ? `
          <div id="nbBudgetPlannerBody" class="mt-4 space-y-3.5 border-t border-dashed border-[#dce2d4] pt-4">
            <!-- Controls row -->
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label for="nbPlanBudgetInput" class="block text-[11px] font-bold text-[#234d38] mb-1">
                  💰 ${tr5("Ngân sách / ngày (₫)", "Daily Budget (₫)", "每日预算 (₫)", "일일 예산 (₫)", "1日の予算 (₫)")}
                </label>
                <input id="nbPlanBudgetInput" type="number" min="50000" max="2000000" step="10000" value="${_prefs.budget}" onchange="nbUpdateMealPlanner('budget', this.value)"
                  class="min-h-[40px] w-full rounded-xl border border-[#dce2d4] bg-white px-3 py-1.5 text-sm font-semibold text-[#173727] tabular-nums focus:border-[#234d38] focus:outline-none">
                <div class="mt-1.5 flex flex-wrap gap-1">
                  ${[150000, 200000, 280000].map((v) => `<button type="button" onclick="nbUpdateMealPlanner('budget', ${v})" class="nb-m2-chip !py-0.5 !px-2 !text-[10.5px]" data-active="${_prefs.budget === v}">${Math.round(v / 1000)}k</button>`).join("")}
                </div>
              </div>
              <div>
                <label for="nbPlanKcalInput" class="block text-[11px] font-bold text-[#234d38] mb-1">
                  🔥 ${tr5("Mục tiêu Kcal combo", "Target Combo Kcal", "目标热量 (kcal)", "목표 칼로리 (kcal)", "目標カロリー (kcal)")}
                </label>
                <input id="nbPlanKcalInput" type="number" min="300" max="4000" step="50" value="${_prefs.kcalTarget}" onchange="nbUpdateMealPlanner('kcalTarget', this.value)"
                  class="min-h-[40px] w-full rounded-xl border border-[#dce2d4] bg-white px-3 py-1.5 text-sm font-semibold text-[#173727] tabular-nums focus:border-[#234d38] focus:outline-none">
                <div class="mt-1.5 flex flex-wrap gap-1">
                  ${[650, 900, 1200].map((k) => `<button type="button" onclick="nbUpdateMealPlanner('kcalTarget', ${k})" class="nb-m2-chip !py-0.5 !px-2 !text-[10.5px]" data-active="${_prefs.kcalTarget === k}">${k} kcal</button>`).join("")}
                </div>
              </div>
              <div>
                <span class="block text-[11px] font-bold text-[#234d38] mb-1">
                  🎯 ${tr5("Mục tiêu dinh dưỡng", "Nutrition Goal", "营养目标", "영양 목표", "栄養目標")}
                </span>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${["lose", "keep", "gain"].map((g) => `<button type="button" onclick="nbUpdateMealPlanner('goal', '${g}')" class="nb-m2-chip" data-active="${_prefs.goal === g}">${escHtml(goalLabels[g])}</button>`).join("")}
                </div>
              </div>
            </div>

            ${plan.items.length ? `
              <!-- Summary metrics + budget bar -->
              <div class="rounded-xl border border-[#dce2d4] bg-[#f7faf4] p-3">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div class="flex flex-wrap items-center gap-2 font-semibold text-[#173727] tabular-nums">
                    <span>${tr5("Tổng chi phí:", "Total cost:", "总价:", "총 금액:", "合計金額:")} <b class="text-[#ea580c]">${escHtml(fmtMoney(plan.totalCost))}</b></span>
                    <span>· 🔥 <b>${plan.totalKcal}</b> kcal</span>
                    <span>· 💪 <b>${plan.totalPro}g</b> ${tr5("Đạm", "Protein", "蛋白", "단백질", "P")}</span>
                    <span>· 🌿 <b>${plan.totalFiber}g</b> ${tr5("Xơ", "Fiber", "纤维", "식이섬유", "食物繊維")}</span>
                  </div>
                  <span class="text-[11px] font-semibold ${plan.overBudget ? "text-amber-700" : "text-[#234d38]"} tabular-nums">
                    ${plan.overBudget
                      ? tr5("Ngân sách hơi thấp — đang gợi ý món tối ưu nhất", "Budget tight — showing closest value pick", "预算偏低，已推荐最接近单品", "예산이 다소 낮아 최적 단품을 추천합니다", "予算が控えめのため最安おすすめを表示中")
                      : `${tr5("Còn dư ngân sách:", "Budget left:", "剩余预算:", "남은 예산:", "予算残高:")} ${escHtml(fmtMoney(remainBudget))}`}
                  </span>
                </div>
                <div class="nb-m2-progress-track mt-2">
                  <div class="nb-m2-progress-fill" style="width:${budgetPct}%"></div>
                </div>
              </div>

              <!-- Recommended dishes -->
              <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                ${plan.items.map((p, idx) => `
                  <div class="flex items-center justify-between gap-2.5 rounded-xl border border-[#dce2d4] bg-white p-2.5 shadow-2xs">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <img src="${escHtml(prodImg(p))}" alt="${escHtml(prodName(p))}" class="size-12 shrink-0 rounded-lg object-cover bg-[#f4f6f0]">
                      <div class="min-w-0">
                        <div class="text-[10px] font-bold uppercase text-[#526348]">${tr5(`Món ${idx + 1}`, `Dish ${idx + 1}`, `第 ${idx + 1} 道`, `메뉴 ${idx + 1}`, `品目 ${idx + 1}`)}</div>
                        <div class="text-xs font-bold text-[#173727] truncate">${escHtml(prodName(p))}</div>
                        <div class="text-[11px] text-[#526348] tabular-nums">
                          ${p.calories_kcal != null ? `${Math.round(Number(p.calories_kcal))} kcal · ` : ""}<b class="text-[#ea580c]">${escHtml(fmtMoney(effectivePrice(p)))}</b>
                        </div>
                      </div>
                    </div>
                    <button type="button" data-nb-open-3d="${p.id}" onclick="openQuickView(${p.id}, '3d')" class="nb-quick-chip-3d !px-2 !py-1 text-[10.5px] font-bold shrink-0" title="${tr5("Xem 3D 360°", "View 3D 360°", "3D 360° 查看", "3D 360° 보기", "3D 360°表示")}">3D</button>
                  </div>`).join("")}
              </div>

              <!-- Action bar -->
              <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div class="flex flex-wrap items-center gap-2">
                  <button id="nbPlanAddAllBtn" type="button" onclick="nbAddPlannedComboToCart()" class="nb-tactile-btn nb-btn-shine inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173a29] cursor-pointer">
                    <span>+ ${tr5(`Thêm trọn bộ (${plan.items.length} món)`, `Add all (${plan.items.length} dishes)`, `一键加购 (${plan.items.length} 道)`, `전체 담기 (${plan.items.length}개)`, `まとめて追加 (${plan.items.length}品)`)}</span>
                  </button>
                  <button type="button" onclick="nbRerollMealPlanner()" class="nb-tactile-btn-light inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#dce2d4] bg-white px-3.5 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#eef4e8] cursor-pointer">
                    <span>↻ ${tr5("Đổi gợi ý khác", "Shuffle plan", "换一组推荐", "다른 추천 보기", "別の提案を見る")}</span>
                  </button>
                </div>
                <button id="nbPlanShareBtn" type="button" onclick="nbSharePlannedCombo()" class="nb-tactile-btn-light inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white px-3.5 py-2 text-xs font-semibold text-[#234d38] hover:border-[#234d38] cursor-pointer">
                  <span>🔗 ${tr5("Chia sẻ thực đơn nhóm", "Share group plan link", "分享团队餐单链接", "그룹 식단 링크 공유", "グループメニュー共有")}</span>
                </button>
              </div>
            ` : `
              <p class="text-xs text-[#526348]">${tr5("Chưa có sản phẩm phù hợp trong kho hiện tại.", "No eligible products in stock right now.", "当前暂无可组合的现货商品。", "현재 재고가 있는 추천 메뉴가 없습니다.", "現在在庫のあるおすすめ商品がありません。")}</p>
            `}
          </div>
        ` : ""}
      </section>`;
  }

  /* ==========================================================================
   * GLOBAL ACTIONS
   * ========================================================================== */
  window.nbToggleMealPlanner = function () {
    _prefs.open = !_prefs.open;
    savePrefs();
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbUpdateMealPlanner = function (key, value) {
    if (key === "budget") {
      _prefs.budget = Math.max(50000, Math.min(2000000, Number(value) || 200000));
      _prefs.variant = 0;
    } else if (key === "kcalTarget") {
      _prefs.kcalTarget = Math.max(300, Math.min(4000, Number(value) || 900));
      _prefs.variant = 0;
    } else if (key === "goal" && ["lose", "keep", "gain"].includes(value)) {
      _prefs.goal = value;
      _prefs.variant = 0;
    }
    savePrefs();
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbRerollMealPlanner = function () {
    _prefs.variant = (_prefs.variant + 1) % 5;
    savePrefs();
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbAddPlannedComboToCart = function () {
    const plan = computeMealPlan(_prefs.budget, _prefs.kcalTarget, _prefs.goal, _prefs.variant);
    if (!plan.items.length || typeof window.addToCart !== "function") return;
    plan.items.forEach((p) => window.addToCart(p.id, 1));
    try {
      window.dispatchEvent(new CustomEvent("nb:cart:smart-reorder", {
        detail: { productIds: plan.items.map((p) => p.id), count: plan.items.length }
      }));
    } catch (_) {}
    if (typeof window.showNotice === "function") {
      window.showNotice(
        `Đã thêm trọn bộ ${plan.items.length} món (${fmtMoney(plan.totalCost)}) vào giỏ hàng!`,
        `Added all ${plan.items.length} planned dishes (${fmtMoney(plan.totalCost)}) to your bag!`
      );
    }
  };

  window.nbSharePlannedCombo = function () {
    const plan = computeMealPlan(_prefs.budget, _prefs.kcalTarget, _prefs.goal, _prefs.variant);
    if (!plan.items.length) return;
    copyShareLink(plan.items.map((p) => ({ id: p.id, qty: 1 })));
  };

  window.nbAddSharedPlanToCart = function () {
    if (!_sharedPlan || !_sharedPlan.items.length || typeof window.addToCart !== "function") return;
    let added = 0;
    const st = getState();
    const products = (st && Array.isArray(st.products)) ? st.products : [];
    _sharedPlan.items.forEach(({ id, qty }) => {
      const p = products.find((x) => Number(x.id) === id && x.is_active !== false && Number(x.stock_quantity) > 0);
      if (p) {
        window.addToCart(p.id, qty);
        added++;
      }
    });
    _sharedPlan.dismissed = true;
    try {
      window.dispatchEvent(new CustomEvent("nb:cart:smart-reorder", {
        detail: { productIds: _sharedPlan.items.map((x) => x.id), count: added }
      }));
    } catch (_) {}
    if (typeof window.renderAll === "function") window.renderAll();
    if (typeof window.showNotice === "function" && added) {
      window.showNotice(
        `Đã thêm ${added} món từ thực đơn nhóm vào giỏ hàng!`,
        `Added ${added} shared group dishes to your bag!`
      );
    }
  };

  window.nbDismissSharedPlan = function () {
    if (_sharedPlan) _sharedPlan.dismissed = true;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  /* ==========================================================================
   * PLUG-AND-PLAY PATCH ON renderShop & renderCart (Zero Core Edits)
   * ========================================================================== */
  function installPatches() {
    parseSharedPlanFromUrl();

    if (typeof window.renderShop === "function" && !window.renderShop.__nbPlannerPatched) {
      const prevRenderShop = window.renderShop;
      const wrappedRenderShop = function () {
        const html = prevRenderShop.apply(this, arguments) || "";
        const sharedHtml = renderSharedPlanBannerHtml();
        const plannerHtml = renderPlannerWidgetHtml();
        const combined = sharedHtml + plannerHtml;
        if (!combined) return html;
        const anchor = '<div id="nbMenuGridHeading"';
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          return html.slice(0, idx) + combined + "\n" + html.slice(idx);
        }
        return html + combined;
      };
      wrappedRenderShop.__nbPlannerPatched = true;
      window.renderShop = wrappedRenderShop;
    }

    // Also allow sharing current Cart as a group order link right from #/cart
    if (typeof window.renderCart === "function" && !window.renderCart.__nbPlannerPatched) {
      const prevRenderCart = window.renderCart;
      const wrappedRenderCart = function () {
        const html = prevRenderCart.apply(this, arguments) || "";
        const st = getState();
        if (!st || !Array.isArray(st.cart) || !st.cart.length) return html;
        const shareBtn = `
          <div class="mt-3 flex justify-end">
            <button type="button" onclick="nbShareCurrentCart()" class="nb-tactile-btn-light inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38] hover:border-[#234d38] cursor-pointer">
              🔗 ${tr5("Chia sẻ giỏ hàng đặt nhóm (URL)", "Share group cart link (URL)", "分享拼单购物车链接", "그룹 장바구니 링크 공유", "グループカートリンクを共有")}
            </button>
          </div>`;
        const h1End = html.indexOf("</h1>");
        if (h1End !== -1) {
          return html.slice(0, h1End + 5) + shareBtn + html.slice(h1End + 5);
        }
        return html + shareBtn;
      };
      wrappedRenderCart.__nbPlannerPatched = true;
      window.renderCart = wrappedRenderCart;
    }
  }

  window.nbShareCurrentCart = function () {
    const st = getState();
    const items = (st && Array.isArray(st.cart))
      ? st.cart.map((c) => ({ id: c.productId || c.id, qty: c.quantity || 1 })).filter((x) => x.id)
      : [];
    if (!items.length) return;
    copyShareLink(items);
  };

  window.NBMealPlanner = {
    __loaded: true,
    version: "1.0.0",
    computeMealPlan,
    buildShareUrl
  };

  window.addEventListener("hashchange", () => {
    parseSharedPlanFromUrl();
    if (_sharedPlan && !_sharedPlan.dismissed && typeof window.renderAll === "function") {
      window.renderAll();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installPatches);
  } else {
    installPatches();
  }
})();
