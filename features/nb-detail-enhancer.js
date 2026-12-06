/* ============================================================================
 * NourishBitfe Organics — Sprint 6: Live Portion & Macro Multiplier Calculator,
 * SVG Calorie Donut (% TDEE) & Smart Complementary Dish Pairing on #/detail
 * (nb-detail-enhancer.js)
 *
 * Plug-and-play module — 100% compatible with 3D Studio Viewer, Supabase nb2_*,
 * Allergen Shield, and 5 languages (vi, en, zh, ko, ja).
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbDetailEnhancerLoaded) return;
  window.__nbDetailEnhancerLoaded = true;

  let currentMult = 1;
  let currentPid = null;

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

  function prodName(p) {
    if (typeof window.pname === "function") return window.pname(p);
    return (p && (p.name_vi || p.name_en)) || "";
  }

  function prodImg(p) {
    if (typeof window.imgSrc === "function") return window.imgSrc(p, "thumb");
    return (p && p.image_url) || "";
  }

  function sellPriceOf(p) {
    if (typeof window.nbExpiryInfo === "function") {
      return Number(window.nbExpiryInfo(p).effectivePrice) || Number(p.price_vnd) || 0;
    }
    return Number(p.price_vnd) || 0;
  }

  function getDailyTdeeTarget() {
    const st = getState();
    const tdee = Number(st && st.profile && (st.profile.target_kcal || st.profile.tdee_kcal || st.profile.daily_calories));
    return (tdee >= 1000 && tdee <= 5000) ? tdee : 2000;
  }

  function getSafeAllergens() {
    if (typeof window.nbUserAllergens === "function") {
      try { return window.nbUserAllergens() || []; } catch (_) {}
    }
    return [];
  }

  function round1(n) {
    return Math.round((Number(n) || 0) * 10) / 10;
  }

  // ---- 1. SVG Calorie Macro Donut + Portion Multiplier Card -----------------
  function buildDonutSvg(pPct, cPct, fPct, totalKcal) {
    const r = 34;
    const circ = 2 * Math.PI * r;
    const pLen = (pPct / 100) * circ;
    const cLen = (cPct / 100) * circ;
    const fLen = Math.max(0, circ - pLen - cLen);

    return `
      <svg viewBox="0 0 92 92" class="size-[92px] shrink-0" role="img" aria-label="Macro calorie breakdown">
        <circle cx="46" cy="46" r="${r}" fill="none" stroke="#e8eee2" stroke-width="10"/>
        <circle cx="46" cy="46" r="${r}" fill="none" stroke="#234d38" stroke-width="10"
          stroke-dasharray="${pLen.toFixed(2)} ${circ.toFixed(2)}"
          stroke-dashoffset="0" transform="rotate(-90 46 46)"/>
        <circle cx="46" cy="46" r="${r}" fill="none" stroke="#ea580c" stroke-width="10"
          stroke-dasharray="${cLen.toFixed(2)} ${circ.toFixed(2)}"
          stroke-dashoffset="${(-pLen).toFixed(2)}" transform="rotate(-90 46 46)"/>
        <circle cx="46" cy="46" r="${r}" fill="none" stroke="#eab308" stroke-width="10"
          stroke-dasharray="${fLen.toFixed(2)} ${circ.toFixed(2)}"
          stroke-dashoffset="${(-(pLen + cLen)).toFixed(2)}" transform="rotate(-90 46 46)"/>
        <text x="46" y="44" text-anchor="middle" fill="#173727" font-size="14" font-weight="800">${Math.round(totalKcal)}</text>
        <text x="46" y="57" text-anchor="middle" fill="#526348" font-size="9" font-weight="600">kcal</text>
      </svg>`;
  }

  function buildPortionCalcHtml(p, mult) {
    const kcalBase = Number(p.calories_kcal);
    if (!Number.isFinite(kcalBase) || kcalBase <= 0) return "";

    const prot = round1((Number(p.protein_g) || 0) * mult);
    const carbs = round1((Number(p.carbohydrate_g ?? p.carbs_g) || 0) * mult);
    const fat = round1((Number(p.fat_g) || 0) * mult);
    const fiber = round1((Number(p.fiber_g) || 0) * mult);
    const sugar = round1((Number(p.sugar_g) || 0) * mult);
    const kcal = Math.round(kcalBase * mult);

    const pCal = prot * 4;
    const cCal = carbs * 4;
    const fCal = fat * 9;
    const sumCal = Math.max(1, pCal + cCal + fCal);
    const pPct = Math.round((pCal / sumCal) * 100);
    const cPct = Math.round((cCal / sumCal) * 100);
    const fPct = Math.max(0, 100 - pPct - cPct);

    const tdee = getDailyTdeeTarget();
    const tdeePct = Math.min(100, Math.round((kcal / tdee) * 100));
    const unitPrice = sellPriceOf(p);
    const estPrice = Math.round(unitPrice * mult);
    const pricePer10gP = (Number(p.protein_g) || 0) > 0 ? Math.round((unitPrice / Number(p.protein_g)) * 10) : 0;

    const mults = [
      { v: 0.5, lbl: "0.5×", sub: t5("Ăn nhẹ", "Light", "轻食", "가볍게", "軽め") },
      { v: 1, lbl: "1×", sub: t5("Tiêu chuẩn", "Standard", "标准", "기본", "標準") },
      { v: 1.5, lbl: "1.5×", sub: t5("Tập nặng", "Active", "高蛋白", "운동용", "トレ後") },
      { v: 2, lbl: "2×", sub: t5("Gấp đôi", "Double", "双份", "2배", "2倍") }
    ];

    return `
      <section id="nbPortionCalcCard" class="mt-6 rounded-2xl border border-[#cfe0cf] bg-gradient-to-br from-[#f6faf3] to-white p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold text-[#173727]">⚖️ ${t5("Mô phỏng Khẩu phần & Tỉ lệ Macro", "Live Portion & Macro Calculator", "实时份量与营养占比计算器", "실시간 섭취량 및 매크로 계산기", "リアルタイム分量・PFC計算")}</h2>
            <p class="text-[11px] text-[#526348]">${t5(`Chiếm ~${tdeePct}% nhu cầu năng lượng ngày (${tdee.toLocaleString("vi-VN")} kcal)`, `~${tdeePct}% of daily energy target (${tdee.toLocaleString("en-US")} kcal)`, `约占每日热量目标的 ${tdeePct}% (${tdee} kcal)`, `일일 권장 칼로리(${tdee} kcal)의 약 ${tdeePct}%`, `1日目標(${tdee} kcal)の約${tdeePct}%`)}</p>
          </div>
          ${pricePer10gP ? `<span class="inline-flex items-center rounded-full bg-[#e8f5e9] border border-[#b9d9bf] px-2.5 py-0.5 text-[11px] font-bold text-[#234d38] tabular-nums">💪 ${fmtMoney(pricePer10gP)} / 10g P</span>` : ""}
        </div>

        <!-- Portion Multiplier Pills -->
        <div class="grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label="Portion multiplier">
          ${mults.map(m => {
            const active = Math.abs(mult - m.v) < 0.01;
            return `
              <button type="button" data-nb-mult="${m.v}" onclick="nbSetDetailPortionMult(${p.id}, ${m.v})"
                class="flex flex-col items-center justify-center rounded-xl border py-2 px-1.5 transition-all cursor-pointer ${active ? "border-[#234d38] bg-[#234d38] text-white shadow-xs" : "border-[#dce2d4] bg-white text-[#234d38] hover:border-[#648358]"}">
                <span class="text-xs sm:text-sm font-extrabold tabular-nums">${m.lbl}</span>
                <span class="text-[10px] ${active ? "text-[#d7ecd9]" : "text-[#526348]"}">${m.sub}</span>
              </button>`;
          }).join("")}
        </div>

        <!-- Donut + Live Macro Stats -->
        <div class="flex flex-col sm:flex-row items-center gap-4">
          ${buildDonutSvg(pPct, cPct, fPct, kcal)}
          <div class="flex-1 w-full space-y-2.5">
            <div class="grid grid-cols-3 gap-2 text-center tabular-nums">
              <div class="rounded-xl border border-[#dce6d8] bg-[#f4faf4] px-2 py-2">
                <p class="text-[10.5px] font-bold text-[#234d38]">● ${t5("Đạm", "Protein", "蛋白", "단백질", "P")}</p>
                <p class="text-sm sm:text-base font-extrabold text-[#173727]">${prot}g</p>
                <p class="text-[10px] text-[#526348]">${pPct}%</p>
              </div>
              <div class="rounded-xl border border-[#f5dec9] bg-[#fff7ed] px-2 py-2">
                <p class="text-[10.5px] font-bold text-[#c2410c]">● ${t5("Tinh bột", "Carbs", "碳水", "탄수화물", "C")}</p>
                <p class="text-sm sm:text-base font-extrabold text-[#9a3412]">${carbs}g</p>
                <p class="text-[10px] text-[#7c5335]">${cPct}%</p>
              </div>
              <div class="rounded-xl border border-[#f3e8b5] bg-[#fefce8] px-2 py-2">
                <p class="text-[10.5px] font-bold text-[#a16207]">● ${t5("Chất béo", "Fat", "脂肪", "지방", "F")}</p>
                <p class="text-sm sm:text-base font-extrabold text-[#854d0e]">${fat}g</p>
                <p class="text-[10px] text-[#786526]">${fPct}%</p>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526348] pt-1 border-t border-[#e8eee2] tabular-nums">
              <span>🥦 ${t5("Xơ", "Fiber", "纤维", "식이섬유", "食物繊維")}: <b class="text-[#173727]">${fiber}g</b> · 🍯 ${t5("Đường", "Sugar", "糖", "당류", "糖類")}: <b class="text-[#173727]">${sugar}g</b></span>
              <span class="font-bold text-[#ea580c]">≈ ${fmtMoney(estPrice)}</span>
            </div>
          </div>
        </div>
      </section>`;
  }

  window.nbSetDetailPortionMult = function (pid, mult) {
    const st = getState();
    const p = ((st && st.products) || []).find(x => Number(x.id) === Number(pid));
    if (!p) return;
    currentPid = Number(pid);
    currentMult = Number(mult) || 1;
    const el = document.getElementById("nbPortionCalcCard");
    if (el) {
      el.outerHTML = buildPortionCalcHtml(p, currentMult);
    }
  };

  // ---- 2. Smart Complementary Pairing Strip (`#nbSmartPairCard`) ------------
  function pickSmartPairings(p) {
    const st = getState();
    const all = (st && st.products) || [];
    const allergens = getSafeAllergens().map(a => String(a).toLowerCase());

    const eligible = all.filter(x => {
      if (!x || Number(x.id) === Number(p.id)) return false;
      if (!x.is_active || Number(x.stock_quantity) <= 0) return false;
      if (typeof window.isSample === "function" && window.isSample(x)) return false;
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(x).status === "expired") return false;
      if (allergens.length) {
        const txt = `${x.name_vi || ""} ${x.ingredients_vi || ""} ${(x.allergens || []).join(" ")}`.toLowerCase();
        if (allergens.some(al => al && txt.includes(al))) return false;
      }
      return true;
    });

    // Prefer complementary category (e.g., meal + drink/snack, drink + meal/snack)
    const prefCats = p.category === "meals"
      ? ["drinks", "snacks", "groceries"]
      : p.category === "drinks"
        ? ["meals", "snacks", "groceries"]
        : ["drinks", "meals", "snacks"];

    const picked = [];
    for (const cat of prefCats) {
      const candidate = eligible
        .filter(x => x.category === cat && !picked.some(y => y.id === x.id))
        .sort((a, b) => (Number(b.protein_g) || 0) - (Number(a.protein_g) || 0))[0];
      if (candidate) picked.push(candidate);
      if (picked.length >= 2) break;
    }

    if (picked.length < 2) {
      for (const x of eligible) {
        if (!picked.some(y => y.id === x.id)) picked.push(x);
        if (picked.length >= 2) break;
      }
    }
    return picked;
  }

  function buildSmartPairingHtml(p) {
    const pairs = pickSmartPairings(p);
    if (!pairs.length) return "";
    const baseKcal = Number(p.calories_kcal) || 0;
    const baseProt = Number(p.protein_g) || 0;

    return `
      <section id="nbSmartPairCard" class="mt-6 rounded-2xl border border-[#dce2d4] bg-[#f7faf4] p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold text-[#173727]">🥗 ${t5("Ghép đôi hoàn hảo cùng món này", "Pairs Great With This Dish", "推荐营养搭配", "이 메뉴와 잘 어울리는 조합", "おすすめの食べ合わせ")}</h2>
            <p class="text-[11px] text-[#526348]">${t5("Bổ sung đủ nước, chất xơ & đạm cho trọn bữa Eat Clean", "Balance hydration, fiber & protein for a complete meal", "补齐水分、膳食纤维与优质蛋白", "수분·식이섬유·단백질을 균형 있게 보충", "水分・食物繊維・たんぱく質をバランス良く補完")}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${pairs.map(x => {
            const comboKcal = Math.round(baseKcal + (Number(x.calories_kcal) || 0));
            const comboProt = round1(baseProt + (Number(x.protein_g) || 0));
            const price = sellPriceOf(x);
            return `
              <div class="flex items-center gap-3 rounded-xl border border-[#dce2d4] bg-white p-2.5 shadow-2xs">
                <img src="${escHtml(prodImg(x))}" alt="${escHtml(prodName(x))}" loading="lazy" decoding="async"
                  onclick="navigate('detail', ${x.id})" class="size-16 shrink-0 rounded-xl object-cover cursor-pointer">
                <div class="min-w-0 flex-1 space-y-1">
                  <button type="button" onclick="navigate('detail', ${x.id})" class="block max-w-full truncate text-left text-xs sm:text-sm font-bold text-[#173727] hover:underline cursor-pointer">${escHtml(prodName(x))}</button>
                  <p class="text-[11px] text-[#526348] tabular-nums">${t5("Combo", "Combo", "组合", "조합", "合計")}: <b>${comboKcal} kcal</b> · <b>${comboProt}g P</b></p>
                  <div class="flex items-center justify-between gap-2 pt-0.5">
                    <span class="text-xs font-extrabold text-[#ea580c] tabular-nums">${fmtMoney(price)}</span>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="nbOpenQuickView3D && nbOpenQuickView3D(${x.id})" class="rounded-full border border-[#d5decb] bg-[#f4f7ef] px-2 py-0.5 text-[10.5px] font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">3D</button>
                      <button type="button" onclick="nbAddPairToCart(${p.id}, ${x.id})" class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[10.5px] font-bold text-white hover:bg-[#173727] cursor-pointer">+ ${t5("Thêm đôi", "Add Pair", "一起加入", "함께 담기", "ペア追加")}</button>
                    </div>
                  </div>
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>`;
  }

  window.nbAddPairToCart = function (pidA, pidB) {
    if (typeof window.addToCart === "function") {
      window.addToCart(Number(pidA), 1);
      window.addToCart(Number(pidB), 1);
    }
    try {
      window.dispatchEvent(new CustomEvent("nb:cart:smart-reorder", { detail: { ids: [pidA, pidB], source: "detail-pairing" } }));
    } catch (_) {}
  };

  // ---- 3. Hook renderDetail safely ------------------------------------------
  function installHooks() {
    if (typeof window.renderDetail === "function" && !window.renderDetail.__nbDetailEnhPatched) {
      const origRenderDetail = window.renderDetail;
      const wrappedRenderDetail = function () {
        const html = origRenderDetail.apply(this, arguments) || "";
        const st = getState();
        const p = ((st && st.products) || []).find(x => x.id === (st && st.selectedProductId));
        if (!p) return html;
        if (currentPid !== Number(p.id)) {
          currentPid = Number(p.id);
          currentMult = 1;
        }
        const calcHtml = buildPortionCalcHtml(p, currentMult);
        const pairHtml = buildSmartPairingHtml(p);
        const extra = calcHtml + pairHtml;
        if (!extra) return html;

        // Inject right before Ingredients section inside the right column
        const anchor = '<div class="nb-glass-card nb-specular-edge mt-6 rounded-2xl border border-[#dce2d4] bg-[#fafaf5]/90 p-4">';
        const pos = html.indexOf(anchor);
        if (pos !== -1) {
          return html.slice(0, pos) + extra + "\n" + html.slice(pos);
        }
        return html + extra;
      };
      wrappedRenderDetail.__nbDetailEnhPatched = true;
      window.renderDetail = wrappedRenderDetail;
    }
  }

  window.NBDetailEnhancer = {
    getMultiplier: () => currentMult,
    setMultiplier: (pid, m) => window.nbSetDetailPortionMult(pid, m)
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
