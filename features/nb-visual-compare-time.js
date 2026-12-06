/* ============================================================================
 * NourishBitfe Organics — Visual SVG Macro Radar (#/compare) & Time-of-Day Strip
 * File: ./features/nb-visual-compare-time.js (Sprint 2 — Plug-and-Play Module)
 * Features:
 *   1. Visual 4-Axis SVG Macro Radar Chart + Macro Comparison Bars +
 *      "Best Value per 10g Protein" highlight card inside `#/compare`.
 *   2. Time-of-Day Smart Meal Recommendation Strip (`Sáng / Trưa / Chiều / Tối`,
 *      Vietnam UTC+7 timezone) with 1-tap meal-slot preview, `3D` & `+ Giỏ`.
 * Guardrails:
 *   - 0 extra WebGL contexts, 0 edits to 3D files, 100% 5-language & esc() safe
 *   - Mobile 390px zero horizontal overflow
 * ============================================================================ */
(function () {
  "use strict";

  if (window.NBCompareTime && window.NBCompareTime.__loaded) return;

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

  /* ==========================================================================
   * 1. TIME-OF-DAY SMART MEAL RECOMMENDATION STRIP (UTC+7 Vietnam Time)
   * ========================================================================== */
  function detectCurrentSlotVN() {
    const nowVN = new Date(Date.now() + 7 * 3600 * 1000);
    const mins = nowVN.getUTCHours() * 60 + nowVN.getUTCMinutes();
    if (mins >= 300 && mins < 630) return "morning";   // 05:00 - 10:29
    if (mins >= 630 && mins < 870) return "lunch";     // 10:30 - 14:29
    if (mins >= 870 && mins < 1050) return "afternoon";// 14:30 - 17:29
    return "evening";                                  // 17:30 - 04:59
  }

  let _selectedSlot = null; // null = auto live Vietnam time

  const SLOT_META = {
    morning: {
      icon: "🌅",
      label: () => tr5("Sáng", "Morning", "早餐", "아침", "朝"),
      title: () => tr5("Gợi ý Bữa Sáng tràn năng lượng", "Energizing Morning Picks", "活力早餐推荐", "활기찬 아침 추천", "エネルギッシュな朝食おすすめ"),
      sub: () => tr5("Granola giòn, sinh tố xanh & đạm thực vật nhẹ bụng cho ngày mới", "Crunchy granola, green smoothies & plant protein to start light", "酥脆燕麦、绿色果昔与植物蛋白开启活力早晨", "그래놀라, 그린 스무디, 식물성 단백질로 가볍게 시작하세요", "グラノーラ・グリーンスムージー・植物プロテインで軽やかな朝を")
    },
    lunch: {
      icon: "☀️",
      label: () => tr5("Trưa", "Lunch", "午餐", "점심", "昼"),
      title: () => tr5("Gợi ý Bữa Trưa giàu đạm, no lâu", "High-Protein Power Lunch", "高蛋白营养午餐", "고단백 든든한 점심 추천", "高タンパク満足ランチおすすめ"),
      sub: () => tr5("Các tô bowl chính cân bằng Macro giúp tỉnh táo suốt buổi chiều", "Balanced main bowls packed with clean protein for afternoon focus", "均衡宏量营养主食碗，下午高效专注不犯困", "균형 잡힌 메인 볼로 오후까지 든든한 에너지를 채우세요", "午後も集中できる高タンパク・バランス設計のメインボウル")
    },
    afternoon: {
      icon: "🍃",
      label: () => tr5("Chiều", "Afternoon", "下午茶", "오후 간식", "おやつ"),
      title: () => tr5("Gợi ý Xế Chiều nhẹ bụng, ít calo", "Light Low-Calorie Afternoon Bites", "轻负担低卡下午茶", "가벼운 저칼로리 오후 간식", "罪悪感ゼロの軽食・おやつ"),
      sub: () => tr5("Snack hạt mộc, đồ uống thanh mát & món nhẹ ≤ 260 kcal", "Roasted nuts, refreshing smoothies & light snacks ≤ 260 kcal", "原味坚果、清爽果昔及 ≤ 260 大卡健康轻食", "구운 견과류, 상쾌한 스무디 및 260kcal 이하 가벼운 간식", "素焼きナッツ・スムージーなど260kcal以下のヘルシー軽食")
    },
    evening: {
      icon: "🌙",
      label: () => tr5("Tối", "Dinner", "晚餐", "저녁", "夜"),
      title: () => tr5("Gợi ý Bữa Tối thanh đạm, dễ tiêu", "Light & Clean Evening Meals", "清爽易消化晚餐", "가볍고 소화 잘되는 저녁", "軽やかで消化に良いディナー"),
      sub: () => tr5("Rau củ áp chảo, salad giàu xơ & đạm nạc ít tinh bột buổi tối", "Roasted veggies, high-fiber salads & lean low-carb protein", "香煎时蔬、高纤沙拉与低脂优质蛋白，晚间无负担", "구운 채소, 고식이섬유 샐러드, 저탄수화물 클린 단백질", "焼き野菜・高食物繊維サラダ・低糖質プロテインで軽やかに")
    }
  };

  function pickProductsForSlot(slot) {
    const st = getState();
    const list = (st && Array.isArray(st.products)) ? st.products : [];
    const active = list.filter((p) => {
      if (!p || p.is_active === false) return false;
      if (typeof window.isSample === "function" && window.isSample(p)) return false;
      if (Number(p.stock_quantity) <= 0) return false;
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") return false;
      return true;
    });
    if (!active.length) return [];

    const scored = active.map((p) => {
      const name = `${p.name_vi || ""} ${p.name_en || ""}`.toLowerCase();
      const kcal = Number(p.calories_kcal) || 0;
      const pro = Number(p.protein_g) || 0;
      const fib = Number(p.fiber_g) || 0;
      let score = 0;

      if (slot === "morning") {
        if (/granola|sinh tố|smoothie|bột đạm|protein|hạnh nhân|almond/.test(name)) score += 35;
        if (p.category === "snacks" || p.category === "supplements") score += 16;
        if (kcal > 0 && kcal <= 260) score += 8;
      } else if (slot === "lunch") {
        if (p.category === "meals") score += 22;
        if (/cá hồi|salmon|quinoa|ức gà|chicken/.test(name)) score += 20;
        score += pro * 0.9;
      } else if (slot === "afternoon") {
        if (p.category === "snacks" || /sinh tố|smoothie|hạnh nhân|granola/.test(name)) score += 28;
        if (kcal > 0 && kcal <= 260) score += 18;
      } else {
        // evening: light veggies, shrimp, salad, lean protein, low carb
        if (/rau củ|veggie|tôm|shrimp|kale|salad|quinoa/.test(name)) score += 26;
        if (kcal > 0 && kcal <= 320) score += 16;
        score += fib * 2 + pro * 0.4;
      }
      return { p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((x) => x.p);
  }

  function renderTimeOfDayStripHtml() {
    const activeSlot = _selectedSlot || detectCurrentSlotVN();
    const meta = SLOT_META[activeSlot] || SLOT_META.lunch;
    const picks = pickProductsForSlot(activeSlot);
    if (!picks.length) return "";

    return `
      <section id="nbTimeOfDayStrip" class="nb-m2-panel nb-specular-edge mb-5 p-3.5 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-base">${meta.icon}</span>
              <h3 class="text-sm sm:text-base font-bold text-[#173727] font-heading">${escHtml(meta.title())}</h3>
            </div>
            <p class="text-[11px] sm:text-xs text-[#526348] mt-0.5">${escHtml(meta.sub())}</p>
          </div>
          <div class="flex flex-wrap items-center gap-1" role="tablist" aria-label="Meal time slots">
            ${["morning", "lunch", "afternoon", "evening"].map((sKey) => {
              const sm = SLOT_META[sKey];
              const isAct = activeSlot === sKey;
              return `<button type="button" onclick="nbSelectTimeSlot('${sKey}')" class="nb-m2-chip !py-1 !px-2.5 !text-[11px]" data-active="${isAct}">${sm.icon} ${escHtml(sm.label())}</button>`;
            }).join("")}
          </div>
        </div>
        <div class="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          ${picks.map((p) => {
            const kcalTxt = p.calories_kcal != null ? `${Math.round(Number(p.calories_kcal))} kcal` : "";
            const proTxt = p.protein_g != null ? `${p.protein_g}g P` : "";
            return `
              <div class="flex items-center justify-between gap-2.5 rounded-xl border border-[#dce2d4] bg-white/95 p-2.5 shadow-2xs hover:border-[#234d38]/35 transition-colors">
                <div class="flex items-center gap-2.5 min-w-0">
                  <img src="${escHtml(prodImg(p))}" alt="${escHtml(prodName(p))}" class="size-12 shrink-0 rounded-lg object-cover bg-[#f4f6f0]">
                  <div class="min-w-0">
                    <a href="#/products/${p.id}" onclick="navigate('detail', ${p.id})" class="block text-xs font-bold text-[#173727] hover:text-[#ea580c] truncate">${escHtml(prodName(p))}</a>
                    <div class="text-[11px] text-[#526348] tabular-nums">
                      ${kcalTxt}${proTxt ? ` · ${proTxt}` : ""}
                    </div>
                    <div class="text-xs font-bold text-[#ea580c] tabular-nums">${escHtml(fmtMoney(effectivePrice(p)))}</div>
                  </div>
                </div>
                <div class="flex flex-col gap-1 shrink-0">
                  <button type="button" data-nb-open-3d="${p.id}" onclick="openQuickView(${p.id}, '3d')" class="nb-quick-chip-3d !px-2 !py-0.5 text-[10px] font-bold">3D</button>
                  <button type="button" onclick="addToCart(${p.id}, 1)" class="nb-tactile-btn inline-flex min-h-[26px] items-center justify-center rounded-lg bg-[#234d38] px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#173a29] cursor-pointer">+ ${tr5("Giỏ", "Bag", "加购", "담기", "追加")}</button>
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>`;
  }

  window.nbSelectTimeSlot = function (slot) {
    if (SLOT_META[slot]) {
      _selectedSlot = slot;
      if (typeof window.renderAll === "function") window.renderAll();
    }
  };

  /* ==========================================================================
   * 2. VISUAL 4-AXIS SVG MACRO RADAR & BEST VALUE/10G PROTEIN ON #/compare
   * ========================================================================== */
  const SERIES_COLORS = [
    { stroke: "#234d38", fill: "rgba(35, 77, 56, 0.24)", dot: "#234d38" },
    { stroke: "#ea580c", fill: "rgba(234, 88, 12, 0.20)", dot: "#ea580c" },
    { stroke: "#0284c7", fill: "rgba(2, 132, 199, 0.20)", dot: "#0284c7" }
  ];

  function buildCompareRadarCardHtml() {
    const st = getState();
    if (!st || !Array.isArray(st.compare) || st.compare.length < 2) return "";
    const products = Array.isArray(st.products) ? st.products : [];
    const items = st.compare.map((id) => products.find((p) => Number(p.id) === Number(id))).filter(Boolean).slice(0, 3);
    if (items.length < 2) return "";

    const metrics = items.map((p) => {
      const kcal = Math.max(0, Number(p.calories_kcal) || 0);
      const pro = Math.max(0, Number(p.protein_g) || 0);
      const carb = Math.max(0, Number(p.carbohydrate_g) || 0);
      const fat = Math.max(0, Number(p.fat_g) || 0);
      const fib = Math.max(0, Number(p.fiber_g) || 0);
      const sug = Math.max(0, Number(p.sugar_g) || 0);
      const price = effectivePrice(p);
      const costPer10Pro = pro > 0 ? Math.round((price / pro) * 10) : null;
      return { p, kcal, pro, carb, fat, fib, sug, price, costPer10Pro };
    });

    // Best Value per 10g Protein winner
    const withPro = metrics.filter((m) => m.costPer10Pro !== null);
    let bestValue = null;
    if (withPro.length) {
      bestValue = withPro.slice().sort((a, b) => a.costPer10Pro - b.costPer10Pro)[0];
    }

    // Normalization bounds for 4-Axis Radar: Top=Protein, Right=Fiber, Bottom=Low-Kcal, Left=Low-Sugar
    const maxPro = Math.max(25, ...metrics.map((m) => m.pro));
    const maxFib = Math.max(8, ...metrics.map((m) => m.fib));
    const maxKcal = Math.max(400, ...metrics.map((m) => m.kcal));
    const maxSug = Math.max(12, ...metrics.map((m) => m.sug));

    const cx = 130, cy = 115, R = 76;
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]; // Top, Right, Bottom, Left

    function polyPoints(vals) {
      return vals.map((v, i) => {
        const ratio = Math.max(0.14, Math.min(1, v));
        const x = cx + Math.cos(angles[i]) * R * ratio;
        const y = cy + Math.sin(angles[i]) * R * ratio;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
    }

    const gridRings = [0.33, 0.66, 1.0].map((r) => {
      const pts = angles.map((a) => `${(cx + Math.cos(a) * R * r).toFixed(1)},${(cy + Math.sin(a) * R * r).toFixed(1)}`).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="#dce2d4" stroke-width="1" stroke-dasharray="${r < 1 ? "3,3" : "none"}"/>`;
    }).join("");

    const axisLines = angles.map((a) => {
      const x2 = cx + Math.cos(a) * R;
      const y2 = cy + Math.sin(a) * R;
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#dce2d4" stroke-width="1"/>`;
    }).join("");

    const seriesPolys = metrics.map((m, idx) => {
      const col = SERIES_COLORS[idx % SERIES_COLORS.length];
      const norm = [
        m.pro / maxPro,
        m.fib / maxFib,
        1 - Math.min(0.88, m.kcal / (maxKcal * 1.15)),
        1 - Math.min(0.88, m.sug / (maxSug * 1.2))
      ];
      return `<polygon points="${polyPoints(norm)}" fill="${col.fill}" stroke="${col.stroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
    }).join("");

    const maxBarPro = Math.max(1, ...metrics.map((m) => m.pro));
    const maxBarCarb = Math.max(1, ...metrics.map((m) => m.carb));
    const maxBarFat = Math.max(1, ...metrics.map((m) => m.fat));
    const maxBarFib = Math.max(1, ...metrics.map((m) => m.fib));

    const barRows = [
      { label: tr5("Chất đạm (g)", "Protein (g)", "蛋白质 (g)", "단백질 (g)", "タンパク質 (g)"), key: "pro", max: maxBarPro },
      { label: tr5("Tinh bột (g)", "Carbs (g)", "碳水 (g)", "탄수화물 (g)", "炭水化物 (g)"), key: "carb", max: maxBarCarb },
      { label: tr5("Chất béo (g)", "Fat (g)", "脂肪 (g)", "지방 (g)", "脂質 (g)"), key: "fat", max: maxBarFat },
      { label: tr5("Chất xơ (g)", "Fiber (g)", "膳食纤维 (g)", "식이섬유 (g)", "食物繊維 (g)"), key: "fib", max: maxBarFib }
    ];

    return `
      <section id="nbMacroRadarCard" class="nb-glass-card nb-specular-edge mt-5 rounded-3xl border border-[#dce2d4] bg-white/95 p-4 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2.5 mb-4">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-[#173727] font-heading">
              📊 ${tr5("Biểu đồ Radar & So sánh Macro trực quan", "Visual Macro Radar & Nutrient Bars", "宏量营养雷达图与对比条", "비주얼 매크로 레이더 & 비교 차트", "マクロ栄養レーダー＆比較チャート")}
            </h2>
            <p class="text-xs text-[#526348]">
              ${tr5("Diện tích rộng hơn = giàu Đạm & Xơ, nhẹ Calo & Đường hơn.", "Larger polygon = higher Protein & Fiber with lower Kcal & Sugar.", "面积越大代表高蛋白高纤、低卡低糖更均衡。", "면적이 넓을수록 고단백·고식이섬유 및 저칼로리·저당입니다.", "面積が広いほど高タンパク・高食物繊維・低カロリー・低糖質です。")}
            </p>
          </div>
          ${bestValue ? `
            <div id="nbBestProteinValueBadge" class="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-emerald-200 bg-[#edf7ee] px-3 py-1.5 text-xs font-bold text-[#173727]">
              <span>🏆 ${tr5("Đáng tiền nhất / 10g Đạm:", "Best Value / 10g Protein:", "每10g蛋白最划算:", "단백질 10g당 최고 가성비:", "10gあたり最強コスパ:")}</span>
              <span class="text-[#234d38] underline">${escHtml(prodName(bestValue.p))}</span>
              <span class="rounded-full bg-[#234d38] px-2 py-0.5 text-[10.5px] text-white tabular-nums">${escHtml(fmtMoney(bestValue.costPer10Pro))}</span>
            </div>
          ` : ""}
        </div>

        <!-- Legend pills -->
        <div class="mb-4 flex flex-wrap gap-2">
          ${metrics.map((m, idx) => {
            const col = SERIES_COLORS[idx % SERIES_COLORS.length];
            return `
              <span class="inline-flex items-center gap-1.5 rounded-full border border-[#dce2d4] bg-[#fafcf7] px-3 py-1 text-xs font-semibold text-[#173727]">
                <span class="size-2.5 rounded-full shrink-0" style="background:${col.dot}"></span>
                <span class="truncate max-w-[180px]">${escHtml(prodName(m.p))}</span>
                <span class="text-[11px] text-[#526348] tabular-nums">(${m.kcal} kcal · ${m.pro}g P)</span>
              </span>`;
          }).join("")}
        </div>

        <div class="grid grid-cols-1 gap-5 md:grid-cols-12 items-center">
          <!-- 4-Axis SVG Radar -->
          <div class="md:col-span-5 flex justify-center">
            <svg viewBox="0 0 260 230" class="w-full max-w-[260px] h-auto" role="img" aria-label="Macro Radar Comparison">
              ${gridRings}
              ${axisLines}
              ${seriesPolys}
              <text x="130" y="24" text-anchor="middle" font-size="10.5" font-weight="700" fill="#173727">${escHtml(tr5("Giàu Đạm", "Protein", "高蛋白", "단백질", "高タンパク"))}</text>
              <text x="214" y="119" text-anchor="start" font-size="10.5" font-weight="700" fill="#173727">${escHtml(tr5("Giàu Xơ", "Fiber", "高纤维", "식이섬유", "食物繊維"))}</text>
              <text x="130" y="212" text-anchor="middle" font-size="10.5" font-weight="700" fill="#173727">${escHtml(tr5("Nhẹ Calo", "Low Kcal", "低热量", "저칼로리", "低カロリー"))}</text>
              <text x="46" y="119" text-anchor="end" font-size="10.5" font-weight="700" fill="#173727">${escHtml(tr5("Ít Đường", "Low Sugar", "低糖", "저당", "低糖質"))}</text>
            </svg>
          </div>

          <!-- Grouped Horizontal Comparison Bars -->
          <div class="md:col-span-7 space-y-3">
            ${barRows.map((row) => `
              <div>
                <div class="text-xs font-bold text-[#234d38] mb-1">${escHtml(row.label)}</div>
                <div class="space-y-1.5">
                  ${metrics.map((m, idx) => {
                    const col = SERIES_COLORS[idx % SERIES_COLORS.length];
                    const val = m[row.key];
                    const pct = Math.max(4, Math.round((val / row.max) * 100));
                    return `
                      <div class="flex items-center gap-2 text-[11px]">
                        <span class="w-24 sm:w-28 truncate text-[#526348] font-medium">${escHtml(prodName(m.p))}</span>
                        <div class="flex-1 h-2.5 rounded-full bg-[#eef2e8] overflow-hidden">
                          <div class="h-full rounded-full" style="width:${pct}%;background:${col.stroke}"></div>
                        </div>
                        <span class="w-11 text-right font-bold text-[#173727] tabular-nums">${val}g</span>
                      </div>`;
                  }).join("")}
                </div>
              </div>`).join("")}
          </div>
        </div>
      </section>`;
  }

  /* ==========================================================================
   * PLUG-AND-PLAY PATCHES ON renderShop & renderCompare
   * ========================================================================== */
  function installPatches() {
    if (typeof window.renderShop === "function" && !window.renderShop.__nbTimeStripPatched) {
      const prevRenderShop = window.renderShop;
      const wrappedRenderShop = function () {
        const html = prevRenderShop.apply(this, arguments) || "";
        const strip = renderTimeOfDayStripHtml();
        if (!strip) return html;
        const anchor = '<section id="nbBudgetPlannerCard"';
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          return html.slice(0, idx) + strip + "\n" + html.slice(idx);
        }
        const alt = '<div id="nbMenuGridHeading"';
        const idx2 = html.indexOf(alt);
        if (idx2 !== -1) {
          return html.slice(0, idx2) + strip + "\n" + html.slice(idx2);
        }
        return html + strip;
      };
      wrappedRenderShop.__nbTimeStripPatched = true;
      window.renderShop = wrappedRenderShop;
    }

    if (typeof window.renderCompare === "function" && !window.renderCompare.__nbRadarPatched) {
      const prevRenderCompare = window.renderCompare;
      const wrappedRenderCompare = function () {
        const html = prevRenderCompare.apply(this, arguments) || "";
        const radar = buildCompareRadarCardHtml();
        if (!radar) return html;
        const tableAnchor = '<div class="nb-glass-card nb-specular-edge nb-reveal-3d mt-5';
        const idx = html.indexOf(tableAnchor);
        if (idx !== -1) {
          return html.slice(0, idx) + radar + "\n" + html.slice(idx);
        }
        return html + radar;
      };
      wrappedRenderCompare.__nbRadarPatched = true;
      window.renderCompare = wrappedRenderCompare;
    }
  }

  window.NBCompareTime = {
    __loaded: true,
    version: "1.0.0",
    detectCurrentSlotVN,
    selectSlot: window.nbSelectTimeSlot
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installPatches);
  } else {
    installPatches();
  }
})();
