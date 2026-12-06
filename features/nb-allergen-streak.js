/* ============================================================================
 * NourishBitfe Organics — Proactive Allergen Shield & Healthy Streak Gamifier
 * File: ./features/nb-allergen-streak.js (Sprint 3 — Plug-and-Play Module)
 * Features:
 *   1. Guest & Signed-in Proactive Allergen Shield (`#nbAllergenShieldBar`):
 *      1-tap allergen toggles persisted in `localStorage` & merged cleanly into
 *      `nbUserAllergens()`. Marks matching product cards with live warning pills
 *      AND guards `addToCart()` with an accessible confirmation modal before
 *      adding a dish containing an avoided allergen.
 *   2. Healthy Eating Streak (`nb_healthy_streak_v1`): tracks consecutive
 *      clean-eating days (auto-updated on `nbAddDiary` + 1-tap daily check-in)
 *      with 5-language milestone badges inside `#/diary` & `#/account`.
 * Guardrails:
 *   - 0 extra WebGL contexts, 0 edits to 3D files, 100% 5-language & esc() safe
 *   - Mobile 390px zero horizontal overflow
 * ============================================================================ */
(function () {
  "use strict";

  if (window.NBAllergenStreak && window.NBAllergenStreak.__loaded) return;

  const ALLERGEN_KEY = "nb_quick_allergens_v1";
  const STREAK_KEY = "nb_healthy_streak_v1";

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

  function prodName(p) {
    if (!p) return "";
    if (typeof window.pname === "function") return window.pname(p);
    const l = getLang();
    return p["name_" + l] || p.name_en || p.name_vi || "";
  }

  const ALLERGEN_OPTIONS = [
    { key: "fish", icon: "🐟", label: () => tr5("Cá", "Fish", "鱼类", "생선", "魚") },
    { key: "shellfish", icon: "🦐", label: () => tr5("Hải sản / Tôm", "Shellfish", "甲壳海鲜", "갑각류", "甲殻類") },
    { key: "nuts", icon: "🥜", label: () => tr5("Hạt / Đậu phộng", "Nuts", "坚果花生", "견과류", "ナッツ類") },
    { key: "dairy", icon: "🥛", label: () => tr5("Sữa", "Dairy", "乳制品", "유제품", "乳製品") },
    { key: "egg", icon: "🥚", label: () => tr5("Trứng", "Eggs", "蛋类", "계란", "卵") },
    { key: "gluten", icon: "🌾", label: () => tr5("Gluten", "Gluten", "麸质", "글루텐", "グルテン") },
    { key: "soy", icon: "🫘", label: () => tr5("Đậu nành", "Soy", "大豆", "대두", "大豆") }
  ];

  function loadQuickAllergens() {
    try {
      const arr = JSON.parse(localStorage.getItem(ALLERGEN_KEY) || "[]");
      if (Array.isArray(arr)) {
        const valid = new Set(ALLERGEN_OPTIONS.map((o) => o.key));
        return arr.filter((k) => valid.has(k));
      }
    } catch (_) {}
    return [];
  }

  function saveQuickAllergens(arr) {
    try { localStorage.setItem(ALLERGEN_KEY, JSON.stringify(arr)); } catch (_) {}
  }

  let _quickAllergens = loadQuickAllergens();
  let _shieldOpen = _quickAllergens.length > 0;
  let _bypassGuard = false;
  let _pendingOverride = null; // { id, qty }

  function getMergedAllergens() {
    const out = new Set(_quickAllergens);
    try {
      const st = getState();
      if (st && st.profile && Array.isArray(st.profile.allergens)) {
        st.profile.allergens.forEach((k) => out.add(k));
      }
      if (st && st.health && Array.isArray(st.health.allergens)) {
        st.health.allergens.forEach((k) => out.add(k));
      }
    } catch (_) {}
    return Array.from(out);
  }

  function getProductAllergensSafe(p) {
    if (!p) return [];
    if (typeof window.nbAllergens === "function") {
      try {
        const res = window.nbAllergens(p);
        if (Array.isArray(res)) return res;
      } catch (_) {}
    }
    const text = `${p.name_vi || ""} ${p.name_en || ""} ${p.ingredients_vi || ""} ${p.ingredients_en || ""}`.toLowerCase();
    const found = [];
    if (/cá hồi|salmon|\bfish\b/.test(text)) found.push("fish");
    if (/tôm|shrimp|cua|crab|hải sản|shellfish/.test(text)) found.push("shellfish");
    if (/hạnh nhân|almond|đậu phộng|peanut|hạt điều|cashew|óc chó|walnut/.test(text)) found.push("nuts");
    if (/sữa|dairy|phô mai|cheese|feta|whey|bơ sữa/.test(text)) found.push("dairy");
    if (/trứng|\begg\b/.test(text)) found.push("egg");
    if (/lúa mì|gluten|yến mạch|bread|bánh mì/.test(text)) found.push("gluten");
    if (/đậu nành|edamame|\bsoy\b|tofu|đậu phụ/.test(text)) found.push("soy");
    return found;
  }

  function allergenLabels(keys) {
    return keys
      .map((k) => {
        const opt = ALLERGEN_OPTIONS.find((o) => o.key === k);
        return opt ? `${opt.icon} ${opt.label()}` : k;
      })
      .join(", ");
  }

  /* ==========================================================================
   * 1. PROACTIVE ALLERGEN SHIELD BAR & PRODUCT CARD WARNINGS + MODAL GUARD
   * ========================================================================== */
  function renderAllergenShieldBarHtml() {
    const active = getMergedAllergens();
    return `
      <section id="nbAllergenShieldBar" class="nb-m2-panel mb-4 px-3.5 py-2.5 sm:px-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="text-xs font-bold text-[#173727]">
              🛡️ ${tr5("Lá chắn Dị ứng chủ động:", "Proactive Allergen Shield:", "主动过敏原防护:", "능동형 알레르기 방패:", "アレルギー予防シールド:")}
            </span>
            ${active.length
              ? `<span class="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">${tr5(`Đang tránh ${active.length} chất:`, `Avoiding ${active.length}:`, `已避开 ${active.length} 项:`, `${active.length}개 제외 중:`, `${active.length}件除外中:`)} ${escHtml(allergenLabels(active))}</span>`
              : `<span class="text-[11px] text-[#526348]">${tr5("Chọn chất bạn dị ứng để tự cảnh báo trực tiếp trên nút Thêm vào giỏ", "Select allergens to get live warnings right on Add-to-Bag", "勾选过敏原，加购时将自动预警", "알레르기 성분을 선택하면 장바구니 담기 시 자동 경고합니다", "アレルゲンを選ぶとカート追加時に自動で警告します")}</span>`}
          </div>
          <button id="nbAllergenShieldToggle" type="button" onclick="nbToggleAllergenShield()" class="nb-m2-chip !py-1 !px-2.5 !text-[11px]" data-active="${_shieldOpen}">
            ${_shieldOpen
              ? tr5("Thu gọn ▲", "Hide ▲", "收起 ▲", "접기 ▲", "閉じる ▲")
              : tr5("Chọn chất dị ứng ▼", "Pick allergens ▼", "选择过敏原 ▼", "알레르기 선택 ▼", "アレルゲン選択 ▼")}
          </button>
        </div>
        ${_shieldOpen ? `
          <div id="nbAllergenShieldChips" class="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-dashed border-[#dce2d4] pt-2.5">
            ${ALLERGEN_OPTIONS.map((opt) => {
              const on = active.includes(opt.key);
              return `<button type="button" data-nb-allergen-chip="${opt.key}" onclick="nbToggleQuickAllergen('${opt.key}')" class="nb-m2-chip ${on ? "nb-m2-chip-accent" : ""} !text-[11px]" data-active="${on}">${opt.icon} ${escHtml(opt.label())}</button>`;
            }).join("")}
            ${active.length ? `<button type="button" onclick="nbClearQuickAllergens()" class="ml-auto text-[11px] font-semibold text-[#526348] hover:text-red-700 underline cursor-pointer">${tr5("Bỏ chọn tất cả", "Clear all", "清空全部", "모두 해제", "すべて解除")}</button>` : ""}
          </div>
        ` : ""}
      </section>`;
  }

  function decorateProductCardsWithAllergenPills() {
    const active = getMergedAllergens();
    const st = getState();
    const products = (st && Array.isArray(st.products)) ? st.products : [];

    // Clear previous dynamic pills
    document.querySelectorAll(".nb-card-allergen-warn").forEach((el) => el.remove());
    if (!active.length || !products.length) return;

    document.querySelectorAll("[data-nb-open-3d]").forEach((btn) => {
      const card = btn.closest(".nb-tilt-card");
      if (!card || card.querySelector(".nb-card-allergen-warn") || card.querySelector(".bg-red-50, .bg-rose-50")) return;
      const pid = Number(btn.getAttribute("data-nb-open-3d"));
      const p = products.find((x) => Number(x.id) === pid);
      if (!p) return;
      const hits = getProductAllergensSafe(p).filter((k) => active.includes(k));
      if (!hits.length) return;

      const warn = document.createElement("div");
      warn.className = "nb-card-allergen-warn mt-1.5 inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-900";
      warn.innerHTML = `<span>⚠️ ${escHtml(tr5("Chứa chất bạn tránh:", "Contains avoided:", "含避开成分:", "회피 성분 포함:", "除外成分あり:"))} ${escHtml(allergenLabels(hits))}</span>`;

      const titleLink = card.querySelector("h3, a[href*='#/products/']");
      if (titleLink && titleLink.parentElement) {
        titleLink.parentElement.insertBefore(warn, titleLink.nextSibling);
      }
    });
  }

  function showAllergenGuardModal(product, hits, qty, feedbackCtx) {
    const old = document.getElementById("nbAllergenGuardModal");
    if (old) old.remove();
    _pendingOverride = { id: product.id, qty, feedbackCtx: feedbackCtx || null };

    const modal = document.createElement("div");
    modal.id = "nbAllergenGuardModal";
    modal.className = "fixed inset-0 z-[100] flex items-center justify-center bg-[#173727]/45 p-4 backdrop-blur-xs";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="nb-glass-card nb-specular-edge w-full max-w-md rounded-3xl border border-amber-300 bg-white p-5 sm:p-6 shadow-2xl">
        <div class="flex items-start gap-3">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-xl">⚠️</span>
          <div class="min-w-0">
            <h3 class="text-base font-bold text-[#173727] font-heading">
              ${tr5("Cảnh báo Dị ứng Thực phẩm", "Food Allergen Warning", "食品过敏原安全提示", "식품 알레르기 경고", "食物アレルギー警告")}
            </h3>
            <p class="mt-1 text-xs sm:text-sm text-[#434f3d] leading-relaxed">
              ${tr5("Món", "Dish", "餐品", "메뉴", "メニュー")} <b>${escHtml(prodName(product))}</b> ${tr5("có chứa chất bạn đang tránh:", "contains allergens you chose to avoid:", "含有您已标记避开的过敏原：", "에 회피 설정한 성분이 포함되어 있습니다:", "には除外設定したアレルゲンが含まれています：")}
            </p>
            <div class="mt-2 inline-flex flex-wrap gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
              ${escHtml(allergenLabels(hits))}
            </div>
          </div>
        </div>
        <div class="mt-5 flex flex-wrap justify-end gap-2">
          <button id="nbAllergenCancelBtn" type="button" onclick="nbCloseAllergenGuard(false)" class="nb-tactile-btn inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173a29] cursor-pointer">
            ${tr5("✕ Không thêm (An toàn)", "✕ Cancel (Stay safe)", "✕ 取消加购（安全）", "✕ 취소 (안전 유지)", "✕ 追加しない（安全）")}
          </button>
          <button id="nbAllergenProceedBtn" type="button" onclick="nbCloseAllergenGuard(true)" class="nb-tactile-btn-light inline-flex min-h-[42px] items-center justify-center rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer">
            ${tr5("Vẫn thêm vào giỏ", "Add anyway", "仍然加入购物车", "그래도 담기", "それでもカートに追加")}
          </button>
        </div>
      </div>`;
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) window.nbCloseAllergenGuard(false);
    });
    document.body.appendChild(modal);
  }

  window.nbCloseAllergenGuard = function (proceed) {
    const modal = document.getElementById("nbAllergenGuardModal");
    if (modal) modal.remove();
    const pending = _pendingOverride;
    _pendingOverride = null;
    if (proceed && pending) {
      _bypassGuard = true;
      try {
        if (pending.feedbackCtx && typeof window.nbAddToCartWithFeedback === "function") {
          window.nbAddToCartWithFeedback(pending.feedbackCtx.btn, pending.id, pending.feedbackCtx.imgUrl);
        } else if (typeof window.addToCart === "function") {
          window.addToCart(pending.id, pending.qty);
        }
      } finally {
        _bypassGuard = false;
      }
    }
  };

  window.nbToggleAllergenShield = function () {
    _shieldOpen = !_shieldOpen;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbToggleQuickAllergen = function (key) {
    const idx = _quickAllergens.indexOf(key);
    if (idx >= 0) _quickAllergens.splice(idx, 1);
    else _quickAllergens.push(key);
    saveQuickAllergens(_quickAllergens);
    try {
      window.dispatchEvent(new CustomEvent("nb:health:allergens-updated", { detail: { allergens: getMergedAllergens() } }));
    } catch (_) {}
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbClearQuickAllergens = function () {
    _quickAllergens = [];
    saveQuickAllergens([]);
    if (typeof window.renderAll === "function") window.renderAll();
  };

  /* ==========================================================================
   * 2. HEALTHY STREAK TRACKER (`localStorage`, UTC+7 Vietnam Date)
   * ========================================================================== */
  function todayVNStr() {
    const d = new Date(Date.now() + 7 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  }

  function yesterdayVNStr() {
    const d = new Date(Date.now() + 7 * 3600 * 1000 - 86400000);
    return d.toISOString().slice(0, 10);
  }

  function loadStreak() {
    try {
      const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          days: Math.max(0, Number(raw.days) || 0),
          best: Math.max(0, Number(raw.best) || 0),
          lastDate: String(raw.lastDate || "")
        };
      }
    } catch (_) {}
    return { days: 0, best: 0, lastDate: "" };
  }

  function recordHealthyCheckIn() {
    const s = loadStreak();
    const today = todayVNStr();
    if (s.lastDate === today) return s;
    const nextDays = s.lastDate === yesterdayVNStr() ? s.days + 1 : 1;
    const next = { days: nextDays, best: Math.max(s.best, nextDays), lastDate: today };
    try { localStorage.setItem(STREAK_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  function streakBadgeInfo(days) {
    if (days >= 14) return { icon: "💎", title: tr5("Huyền thoại Sống Xanh", "Clean Living Legend", "轻食传奇", "클린 식단 레전드", "ヘルシーレジェンド") };
    if (days >= 7) return { icon: "🏆", title: tr5("Chiến binh Eat Clean", "Eat Clean Champion", "轻食达人", "잇클린 챔피언", "イートクリーン達人") };
    if (days >= 3) return { icon: "🔥", title: tr5("Chuỗi ăn lành bền bỉ", "Steady Healthy Streak", "持续健康连击", "꾸준한 건강 스트릭", "継続ヘルシーストリーク") };
    return { icon: "🌱", title: tr5("Khởi động thói quen sạch", "Clean Habit Starter", "开启健康习惯", "건강 습관 시작", "ヘルシー習慣スタート") };
  }

  function buildStreakCardHtml() {
    const s = loadStreak();
    const today = todayVNStr();
    const checkedToday = s.lastDate === today;
    const activeDays = (s.lastDate === today || s.lastDate === yesterdayVNStr()) ? s.days : 0;
    const badge = streakBadgeInfo(activeDays);

    return `
      <div id="nbHealthyStreakCard" class="nb-glass-card nb-specular-edge mb-5 rounded-2xl border border-emerald-200 bg-[#eff8ee]/95 p-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-2xs border border-emerald-100">${badge.icon}</span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-bold text-[#173727] font-heading">
                  ${tr5("Chuỗi ngày ăn lành:", "Healthy Streak:", "健康打卡连击:", "건강 식단 스트릭:", "ヘルシー継続日数:")}
                  <span class="text-[#ea580c] tabular-nums">${activeDays} ${tr5("ngày", "days", "天", "일", "日")}</span>
                </span>
                <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[10.5px] font-bold text-white">${escHtml(badge.title)}</span>
              </div>
              <p class="mt-0.5 text-xs text-[#526348] tabular-nums">
                ${tr5("Kỷ lục cá nhân:", "Personal best:", "最高纪录:", "최고 기록:", "自己ベスト:")} <b>${Math.max(s.best, activeDays)} ${tr5("ngày", "days", "天", "일", "日")}</b>
                · ${checkedToday
                  ? tr5("✓ Đã điểm danh ăn lành hôm nay", "✓ Checked in today", "✓ 今日已打卡", "✓ 오늘 출석 완료", "✓ 本日チェックイン済")
                  : tr5("Ghi bữa ăn hoặc bấm điểm danh để giữ chuỗi!", "Log a meal or check in to keep your streak!", "记录餐食或点击打卡延续连击！", "식단을 기록하거나 출석하여 스트릭을 유지하세요!", "食事を記録またはチェックインして継続しよう！")}
              </p>
            </div>
          </div>
          <button type="button" onclick="nbCheckInHealthyStreak()" ${checkedToday ? "disabled" : ""} class="nb-tactile-btn inline-flex min-h-[38px] shrink-0 items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#173a29] disabled:opacity-55 cursor-pointer">
            ${checkedToday
              ? tr5("✓ Đã giữ chuỗi hôm nay", "✓ Streak kept today", "✓ 今日已保持", "✓ 오늘 달성 완료", "✓ 本日達成済")
              : tr5("🔥 Điểm danh ăn lành hôm nay", "🔥 Check in today", "🔥 今日健康打卡", "🔥 오늘 건강 체크인", "🔥 今日チェックイン")}
          </button>
        </div>
      </div>`;
  }

  window.nbCheckInHealthyStreak = function () {
    const next = recordHealthyCheckIn();
    if (typeof window.showNotice === "function") {
      window.showNotice(
        `🔥 Tuyệt vời! Chuỗi ngày ăn lành của bạn đạt ${next.days} ngày liên tiếp!`,
        `🔥 Awesome! Your Healthy Streak is now ${next.days} day(s) in a row!`
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  /* ==========================================================================
   * PLUG-AND-PLAY PATCHES (Zero Core Edits, Preserves M1 3D & M2)
   * ========================================================================== */
  function installPatches() {
    // 1. Merge quick allergens into nbUserAllergens()
    if (typeof window.nbUserAllergens === "function" && !window.nbUserAllergens.__nbShieldPatched) {
      const origUserAllergens = window.nbUserAllergens;
      const wrapped = function () {
        const base = origUserAllergens.apply(this, arguments);
        const set = new Set(Array.isArray(base) ? base : []);
        _quickAllergens.forEach((k) => set.add(k));
        return Array.from(set);
      };
      wrapped.__nbShieldPatched = true;
      window.nbUserAllergens = wrapped;
    }

    // 2a. Guard nbAddToCartWithFeedback() BEFORE ripple/flyToCart/"Đã thêm" animation
    if (typeof window.nbAddToCartWithFeedback === "function" && !window.nbAddToCartWithFeedback.__nbShieldPatched) {
      const origWithFeedback = window.nbAddToCartWithFeedback;
      const wrappedWithFeedback = function (btn, id, imgUrl) {
        if (!_bypassGuard) {
          const active = getMergedAllergens();
          if (active.length) {
            const st = getState();
            const p = (st && Array.isArray(st.products)) ? st.products.find((x) => Number(x.id) === Number(id)) : null;
            if (p) {
              const hits = getProductAllergensSafe(p).filter((k) => active.includes(k));
              if (hits.length) {
                showAllergenGuardModal(p, hits, 1, { btn, imgUrl });
                return;
              }
            }
          }
        }
        return origWithFeedback.apply(this, arguments);
      };
      wrappedWithFeedback.__nbShieldPatched = true;
      window.nbAddToCartWithFeedback = wrappedWithFeedback;
    }

    // 2b. Guard addToCart() directly as well (e.g. from search dropdown or planner)
    if (typeof window.addToCart === "function" && !window.addToCart.__nbShieldPatched) {
      const origAddToCart = window.addToCart;
      const wrappedAdd = function (id, qty) {
        if (!_bypassGuard) {
          const active = getMergedAllergens();
          if (active.length) {
            const st = getState();
            const p = (st && Array.isArray(st.products)) ? st.products.find((x) => Number(x.id) === Number(id)) : null;
            if (p) {
              const hits = getProductAllergensSafe(p).filter((k) => active.includes(k));
              if (hits.length) {
                showAllergenGuardModal(p, hits, qty || 1);
                return;
              }
            }
          }
        }
        return origAddToCart.apply(this, arguments);
      };
      wrappedAdd.__nbShieldPatched = true;
      window.addToCart = wrappedAdd;
    }

    // 3. Inject Allergen Shield Bar in renderShop
    if (typeof window.renderShop === "function" && !window.renderShop.__nbShieldPatched) {
      const prevShop = window.renderShop;
      const wrappedShop = function () {
        const html = prevShop.apply(this, arguments) || "";
        const bar = renderAllergenShieldBarHtml();
        const anchor = '<div id="nbMenuGridHeading"';
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          return html.slice(0, idx) + bar + "\n" + html.slice(idx);
        }
        return html + bar;
      };
      wrappedShop.__nbShieldPatched = true;
      window.renderShop = wrappedShop;
    }

    // 4. Auto-increment Healthy Streak on nbAddDiary
    if (typeof window.nbAddDiary === "function" && !window.nbAddDiary.__nbStreakPatched) {
      const prevDiaryAdd = window.nbAddDiary;
      const wrappedDiaryAdd = async function () {
        const res = await prevDiaryAdd.apply(this, arguments);
        recordHealthyCheckIn();
        return res;
      };
      wrappedDiaryAdd.__nbStreakPatched = true;
      window.nbAddDiary = wrappedDiaryAdd;
    }

    // 5. Inject Healthy Streak Card in renderDiary & renderAccount
    ["renderDiary", "renderAccount"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__nbStreakPatched) {
        const prev = window[fnName];
        const wrapped = function () {
          const html = prev.apply(this, arguments) || "";
          const card = buildStreakCardHtml();
          const h1End = html.indexOf("</h1>");
          if (h1End !== -1) {
            return html.slice(0, h1End + 5) + "\n" + card + html.slice(h1End + 5);
          }
          return card + html;
        };
        wrapped.__nbStreakPatched = true;
        window[fnName] = wrapped;
      }
    });

    window.addEventListener("nb:products-rendered", decorateProductCardsWithAllergenPills);
    decorateProductCardsWithAllergenPills();
  }

  window.NBAllergenStreak = {
    __loaded: true,
    version: "1.0.0",
    getActiveAllergens: getMergedAllergens,
    getStreak: loadStreak,
    checkIn: window.nbCheckInHealthyStreak
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installPatches);
  } else {
    installPatches();
  }
})();
