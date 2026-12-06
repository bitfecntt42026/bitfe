/* ============================================================================
 * NourishBitfe Organics — Cycle 1: Smart Search, Multi-Criteria Filters
 * & BMI/TDEE Personalized Smart Combos (nb-smart-search.js)
 *
 * Plug-and-play module that upgrades:
 *   1. Diacritic-insensitive Vietnamese + 5-lang (vi/en/zh/ko/ja) fuzzy search
 *   2. Multi-criteria filters: Calorie Range, Organic-Only, Price Range, Diet Goal
 *   3. BMI/TDEE-personalized Smart Combos seamlessly synced with Machine 1's
 *      3D Woven Rattan Combo Tray (#nbCombo3dStage / NBFood3D.setComboTray)
 *   4. CustomEvents for Machine 1: nb:search:updated, nb:combo:personalized
 * ============================================================================ */
(function () {
  "use strict";

  const M2 = window.NBM2;
  if (!M2 || M2.modules.smartSearch) return;
  M2.modules.smartSearch = true;

  const RECENT_SEARCH_KEY = "nb_m2_recent_searches_v1";

  function initStateDefaults() {
    if (!window.State) return;
    if (State.m2CalRange === undefined) State.m2CalRange = "all";       // all | lt300 | 300_500 | lt600
    if (State.m2PriceRange === undefined) State.m2PriceRange = "all";   // all | lt60k | 60_120k | gt120k
    if (State.m2OnlyOrganic === undefined) State.m2OnlyOrganic = false;
    if (State.m2DietGoal === undefined) State.m2DietGoal = "all";       // all | lose | muscle | keto | vegan | fiber
    if (State.m2MinProtein === undefined) State.m2MinProtein = 0;       // 0 | 15 | 25 | 30
    if (State.m2QuickSort === undefined) State.m2QuickSort = "default"; // default | kcal_asc | pro_desc | price_asc | pro_value
    if (State.m2BmiDrawerOpen === undefined) State.m2BmiDrawerOpen = false;
  }

  function getRecentSearches() {
    try {
      const arr = JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY) || "[]");
      return Array.isArray(arr) ? arr.slice(0, 5) : [];
    } catch (_) { return []; }
  }

  function pushRecentSearch(q) {
    const clean = (q || "").trim();
    if (clean.length < 2) return;
    const prev = getRecentSearches().filter(x => M2.stripVN(x) !== M2.stripVN(clean));
    prev.unshift(clean);
    try { localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(prev.slice(0, 5))); } catch (_) {}
  }

  function buildProductSearchIndex(p) {
    const raw = [
      p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja,
      p.category,
      p.description_vi, p.description_en, p.description_zh, p.description_ko, p.description_ja,
      p.ingredients_vi, p.ingredients_en, p.ingredients_zh, p.ingredients_ko, p.ingredients_ja,
      p.vitamins_vi, p.vitamins_en, p.vitamins_zh, p.vitamins_ko, p.vitamins_ja,
      p.origin_vi, p.origin_en
    ].filter(Boolean).join(" ");
    const norm = M2.stripVN(raw);
    const titleNorm = M2.stripVN([p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja].filter(Boolean).join(" "));
    return {
      rawLower: raw.toLowerCase(),
      norm,
      words: norm.split(" ").filter(Boolean),
      titleNorm,
      titleWords: titleNorm.split(" ").filter(Boolean)
    };
  }

  function scoreProductQuery(p, qRaw) {
    const qTrim = (qRaw || "").trim();
    if (!qTrim) return 1;
    const qNorm = M2.stripVN(qTrim);
    const qLower = qTrim.toLowerCase();
    const idx = buildProductSearchIndex(p);

    // Direct CJK / exact substring check first (supports zh/ko/ja natively)
    if (idx.rawLower.includes(qLower)) {
      const inTitle = [p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja]
        .some(n => (n || "").toLowerCase().includes(qLower));
      return inTitle ? 100 : 75;
    }

    if (!qNorm) return 0;
    const tokens = qNorm.split(" ").filter(Boolean);
    if (!tokens.length) return 1;

    let score = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (M2.fuzzyTokenMatch(idx.titleNorm, idx.titleWords, tk)) {
        score += 35;
      } else if (M2.fuzzyTokenMatch(idx.norm, idx.words, tk)) {
        score += 18;
      } else {
        return 0; // All tokens must match
      }
    }
    if (idx.titleNorm.includes(qNorm)) score += 40;
    return score;
  }

  function passesM2Filters(p) {
    initStateDefaults();
    const m = M2.getProductMacros(p);
    const price = M2.effectivePrice(p);

    // Calorie range filter
    if (State.m2CalRange === "lt300" && (m.kcal <= 0 || m.kcal > 300)) return false;
    if (State.m2CalRange === "300_500" && (m.kcal < 300 || m.kcal > 500)) return false;
    if (State.m2CalRange === "lt600" && (m.kcal <= 0 || m.kcal > 600)) return false;

    // Price range filter
    if (State.m2PriceRange === "lt60k" && price > 60000) return false;
    if (State.m2PriceRange === "60_120k" && (price < 60000 || price > 120000)) return false;
    if (State.m2PriceRange === "gt120k" && price <= 120000) return false;

    // Organic filter
    if (State.m2OnlyOrganic && !M2.isOrganicProduct(p)) return false;

    // Protein floor filter
    if (Number(State.m2MinProtein) > 0 && m.protein < Number(State.m2MinProtein)) return false;

    // Diet goal filter
    const g = State.m2DietGoal;
    if (g === "lose") {
      if (m.kcal > 420 || m.kcal <= 0) return false;
    } else if (g === "muscle") {
      if (m.protein < 18) return false;
    } else if (g === "keto") {
      if (m.carbs > 20 || (m.carbs === 0 && m.kcal === 0)) return false;
    } else if (g === "vegan") {
      const txt = M2.stripVN([p.name_vi, p.name_en, p.ingredients_vi, p.ingredients_en].join(" "));
      if (/(ca hoi|salmon|uc ga|chicken|tom|shrimp|thit|beef|pork|trung|egg|sua bo|whey)/i.test(txt)) return false;
    } else if (g === "fiber") {
      if (m.fiber < 4 && !/(salad|rau|hat|yen mach|granola|chia|quinoa)/i.test(M2.stripVN(p.name_vi + " " + p.ingredients_vi))) return false;
    }

    return true;
  }

  function highlightMatch(text, query) {
    const safe = M2.escHtml(text || "");
    const q = (query || "").trim();
    if (!q || q.length < 2) return safe;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try {
      return safe.replace(new RegExp(`(${escaped})`, "ig"), '<mark class="nb-m2-hl">$1</mark>');
    } catch (_) {
      return safe;
    }
  }

  function countActiveM2Filters() {
    initStateDefaults();
    let n = 0;
    if (State.m2CalRange !== "all") n++;
    if (State.m2PriceRange !== "all") n++;
    if (State.m2OnlyOrganic) n++;
    if (State.m2DietGoal !== "all") n++;
    if (Number(State.m2MinProtein) > 0) n++;
    if (State.m2QuickSort && State.m2QuickSort !== "default") n++;
    return n;
  }

  window.nbM2SetQuickSort = function (val) {
    initStateDefaults();
    State.m2QuickSort = val || "default";
    M2.emit3DEvent("nb:search:updated", { query: State.search || "", sort: State.m2QuickSort });
    if (typeof window.renderAll === "function") window.renderAll();
  };

  // Expose filter actions globally for inline onclick handlers
  window.nbM2SetFilter = function (key, val) {
    initStateDefaults();
    if (key === "m2OnlyOrganic") {
      State.m2OnlyOrganic = !State.m2OnlyOrganic;
    } else if (key === "m2MinProtein") {
      State.m2MinProtein = Number(State.m2MinProtein) === Number(val) ? 0 : Number(val);
    } else {
      State[key] = State[key] === val ? "all" : val;
    }
    if (key === "m2CalRange") {
      if (State.m2CalRange === "lt300") State.maxCalories = "300";
      else if (State.m2CalRange === "lt600") State.maxCalories = "600";
      else State.maxCalories = "";
    }
    M2.emit3DEvent("nb:search:updated", {
      query: State.search || "",
      calRange: State.m2CalRange,
      priceRange: State.m2PriceRange,
      onlyOrganic: State.m2OnlyOrganic,
      dietGoal: State.m2DietGoal
    });
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbM2ApplySearchTerm = function (term) {
    const input = document.getElementById("headerSearch");
    if (input) input.value = term;
    if (typeof window.handleHeaderSearch === "function") window.handleHeaderSearch(term);
  };

  window.nbM2ToggleBmiDrawer = function () {
    initStateDefaults();
    State.m2BmiDrawerOpen = !State.m2BmiDrawerOpen;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbM2SubmitQuickBmi = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    const h = document.getElementById("nbM2QuickHeight")?.value;
    const w = document.getElementById("nbM2QuickWeight")?.value;
    const g = document.getElementById("nbM2QuickGoal")?.value || "keep";
    const act = document.getElementById("nbM2QuickAct")?.value || "1.375";
    const metrics = M2.computeQuickBmiTdee(h, w, g, act);
    M2.saveQuickHealth(metrics);
    State.m2BmiDrawerOpen = false;
    State.activeComboId = "combo_bmi_personal";
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(
          `Đã cập nhật BMI ${metrics.bmi} · Mục tiêu ${metrics.target} kcal/ngày!`,
          `Updated BMI ${metrics.bmi} · Target ${metrics.target} kcal/day!`,
          `已更新 BMI ${metrics.bmi} · 每日目标 ${metrics.target} 千卡！`,
          `BMI ${metrics.bmi} · 일일 목표 ${metrics.target} kcal 업데이트 완료!`,
          `BMI ${metrics.bmi}・目標 ${metrics.target} kcal/日を更新しました！`
        ),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
    // Trigger 3D Combo Tray update after re-render
    setTimeout(() => {
      if (typeof window.nbSelectCombo3d === "function") window.nbSelectCombo3d("combo_bmi_personal");
    }, 60);
  };

  // Build BMI/TDEE-matched personalized combo from live catalog
  function buildPersonalizedCombo(avail, health) {
    const mealTarget = Math.round((health.target || 1800) / 2.6);
    const allergens = Array.isArray(health.allergens) ? health.allergens : [];

    // Filter out items matching user's declared allergens
    const safePool = avail.filter(p => {
      if (!allergens.length) return true;
      if (Array.isArray(p.allergens_declared) && p.allergens_declared.some(a => allergens.includes(a))) return false;
      return true;
    });
    const pool = safePool.length >= 3 ? safePool : avail;

    // Categorize into mains (meals) vs complements (drinks/snacks/groceries)
    const mains = pool.filter(p => p.category === "meals");
    const sides = pool.filter(p => p.category !== "meals");

    const goal = health.goal || "keep";
    const scoreItem = (p) => {
      const m = M2.getProductMacros(p);
      let s = 0;
      if (M2.isOrganicProduct(p)) s += 8;
      if (goal === "lose") {
        s += Math.max(0, 450 - m.kcal) * 0.1 + m.fiber * 3 + m.protein * 1.2;
      } else if (goal === "gain") {
        s += m.protein * 3.5 + m.kcal * 0.06;
      } else {
        s += m.protein * 2 + m.fiber * 2 - Math.abs(m.kcal - mealTarget / 2) * 0.08;
      }
      return s;
    };

    const sortedMains = [...mains].sort((a, b) => scoreItem(b) - scoreItem(a));
    const sortedSides = [...sides].sort((a, b) => scoreItem(b) - scoreItem(a));

    const picked = [];
    if (sortedMains[0]) picked.push(sortedMains[0]);
    if (goal === "gain" && sortedMains[1]) picked.push(sortedMains[1]);
    else if (sortedSides[0]) picked.push(sortedSides[0]);

    for (const candidate of [...sortedSides, ...sortedMains]) {
      if (picked.length >= 3) break;
      if (!picked.some(x => x.id === candidate.id)) picked.push(candidate);
    }

    const totKcal = picked.reduce((s, p) => s + (Number(p.calories_kcal) || 0), 0);
    const pctTdee = health.target ? Math.min(100, Math.round((totKcal / health.target) * 100)) : 35;

    const goalName = goal === "lose"
      ? M2.tr5("Giảm mỡ chuẩn TDEE", "TDEE Fat-Loss", "TDEE 减脂定制", "TDEE 감량 맞춤", "TDEE 減量プラン")
      : goal === "gain"
        ? M2.tr5("Tăng cơ chuẩn TDEE", "TDEE Muscle-Gain", "TDEE 增肌定制", "TDEE 증량 맞춤", "TDEE 増量プラン")
        : M2.tr5("Cân bằng chuẩn TDEE", "TDEE Balanced", "TDEE 均衡定制", "TDEE 균형 맞춤", "TDEE バランス");

    return {
      id: "combo_bmi_personal",
      isPersonalized: true,
      pctTdee,
      mealTarget,
      title: M2.tr5(
        `Combo Riêng Cho Bạn · ${goalName}`,
        `Your Personal Combo · ${goalName}`,
        `专属定制套餐 · ${goalName}`,
        `나만의 맞춤 콤보 · ${goalName}`,
        `あなた専用セット · ${goalName}`
      ),
      sub: M2.tr5(
        `Cá nhân hóa theo BMI ${health.bmi || "—"} & mục tiêu ${health.target} kcal/ngày (đáp ứng ~${pctTdee}% năng lượng ngày)`,
        `Tailored to BMI ${health.bmi || "—"} & ${health.target} kcal/day goal (~${pctTdee}% of daily target)`,
        `依据 BMI ${health.bmi || "—"} 与每日 ${health.target} 千卡目标智能配餐（约占全天 ${pctTdee}%）`,
        `BMI ${health.bmi || "—"} 및 일일 목표 ${health.target} kcal 맞춤 구성 (하루 목표의 약 ${pctTdee}%)`,
        `BMI ${health.bmi || "—"}・目標 ${health.target} kcal/日に最適化（1日目標の約${pctTdee}%）`
      ),
      badge: M2.tr5(
        `Chuẩn BMI ${health.bmi || ""}`.trim(),
        `BMI ${health.bmi || ""} Match`.trim(),
        `BMI ${health.bmi || ""} 专属`.trim(),
        `BMI ${health.bmi || ""} 맞춤`.trim(),
        `BMI ${health.bmi || ""} 最適`.trim()
      ),
      badgeCls: "bg-[#234d38] text-white",
      items: picked
    };
  }

  function installSmartSearchHooks() {
    initStateDefaults();

    // 1. Upgrade getFilteredProducts (diacritic-insensitive VN + 5-lang + M2 filters + relevance sort)
    if (typeof window.getFilteredProducts === "function" && !window.getFilteredProducts.__m2Patched) {
      const origGetFiltered = window.getFilteredProducts;
      const wrappedGetFiltered = function () {
        initStateDefaults();
        const q = (State.search || "").trim();
        const vit = (State.vitaminQuery || "").trim();
        const maxCal = (State.maxCalories !== "" && State.maxCalories !== null && State.maxCalories !== undefined)
          ? Number(State.maxCalories) : null;

        const scored = [];
        const products = Array.isArray(State.products) ? State.products : [];
        for (let i = 0; i < products.length; i++) {
          const p = products[i];
          if (!p || !p.is_active) continue;
          if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") continue;
          if (State.category !== "all" && p.category !== State.category) continue;

          let qScore = 1;
          if (q) {
            qScore = scoreProductQuery(p, q);
            if (qScore <= 0) continue;
          }

          if (vit) {
            if (typeof window.isSample === "function" && window.isSample(p)) continue;
            const vHay = M2.stripVN(`${p.vitamins_vi || ""} ${p.vitamins_en || ""} ${p.vitamins_zh || ""} ${p.vitamins_ko || ""} ${p.vitamins_ja || ""}`);
            const vNeedle = M2.stripVN(vit);
            if (vNeedle && !vHay.includes(vNeedle) && !`${p.vitamins_zh || ""}${p.vitamins_ko || ""}${p.vitamins_ja || ""}`.toLowerCase().includes(vit.toLowerCase())) {
              continue;
            }
          }

          if (maxCal !== null && !isNaN(maxCal)) {
            if ((typeof window.isSample === "function" && window.isSample(p)) || p.calories_kcal === null || Number(p.calories_kcal) > maxCal) {
              continue;
            }
          }

          if (typeof window.nbExtraFilter === "function" && !window.nbExtraFilter(p)) continue;
          if (!passesM2Filters(p)) continue;

          scored.push({ p, qScore });
        }

        if (State.m2QuickSort && State.m2QuickSort !== "default") {
          const list = scored.map(x => x.p);
          if (State.m2QuickSort === "kcal_asc") {
            return list.sort((a, b) => (M2.getProductMacros(a).kcal || 9999) - (M2.getProductMacros(b).kcal || 9999));
          }
          if (State.m2QuickSort === "pro_desc") {
            return list.sort((a, b) => M2.getProductMacros(b).protein - M2.getProductMacros(a).protein);
          }
          if (State.m2QuickSort === "price_asc") {
            return list.sort((a, b) => M2.effectivePrice(a) - M2.effectivePrice(b));
          }
          if (State.m2QuickSort === "pro_value") {
            const pv = p => { const pr = M2.effectivePrice(p); return pr > 0 ? M2.getProductMacros(p).protein / pr : 0; };
            return list.sort((a, b) => pv(b) - pv(a));
          }
        }
        if (q && (!State.sort || State.sort === "default")) {
          scored.sort((a, b) => b.qScore - a.qScore);
          return scored.map(x => x.p);
        }
        const list = scored.map(x => x.p);
        return typeof window.nbSorter === "function" ? list.sort(window.nbSorter) : list;
      };
      wrappedGetFiltered.__m2Patched = true;
      wrappedGetFiltered.__orig = origGetFiltered;
      window.getFilteredProducts = wrappedGetFiltered;
    }

    // 2. Upgrade handleHeaderSearch (diacritic-insensitive live dropdown + badges + recent searches)
    if (typeof window.handleHeaderSearch === "function" && !window.handleHeaderSearch.__m2Patched) {
      const wrappedHeaderSearch = function (val) {
        initStateDefaults();
        State.search = val || "";
        const dd = document.getElementById("nbSearchDropdown");
        const q = (val || "").trim();

        if (dd) {
          if (q.length < 1) {
            const recent = getRecentSearches();
            const trending = [
              { term: "ca hoi", label: M2.tr5("Cá hồi", "Salmon", "三文鱼", "연어", "サーモン") },
              { term: "uc ga", label: M2.tr5("Ức gà", "Chicken", "鸡胸肉", "닭가슴살", "チキン") },
              { term: "granola", label: M2.tr5("Granola", "Granola", "燕麦", "그래놀라", "グラノーラ") },
              { term: "matcha", label: M2.tr5("Matcha / Trà xanh", "Matcha", "抹茶", "말차", "抹茶") },
              { term: "protein", label: M2.tr5("Bột đạm", "Protein", "蛋白粉", "단백질", "プロテイン") }
            ];
            dd.innerHTML = `
              <div id="nbM2TrendingBox" class="p-3 space-y-2.5">
                ${recent.length ? `
                  <div>
                    <p class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mb-1.5">
                      ${M2.tr5("Tìm kiếm gần đây", "Recent searches", "最近搜索", "최근 검색어", "最近の検索")}
                    </p>
                    <div class="flex flex-wrap gap-1.5">
                      ${recent.map(term => `
                        <button type="button" onclick="nbM2ApplySearchTerm('${M2.escHtml(term).replace(/'/g, "\\'")}')" class="nb-m2-chip text-[11px]">
                          ${M2.escHtml(term)}
                        </button>`).join("")}
                    </div>
                  </div>` : ""}
                <div>
                  <p class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mb-1.5">
                    🔥 ${M2.tr5("Từ khóa tìm nhiều (không dấu)", "Trending Organic Keywords", "热门有机搜索词", "인기 유기농 키워드", "人気の検索キーワード")}
                  </p>
                  <div class="flex flex-wrap gap-1.5">
                    ${trending.map(t => `
                      <button type="button" onclick="nbM2ApplySearchTerm('${t.term}')" class="nb-m2-chip text-[11px]">
                        ${t.label}
                      </button>`).join("")}
                  </div>
                </div>
              </div>`;
            dd.classList.remove("hidden");
          } else {
            const matches = (State.products || [])
              .filter(p => p && p.is_active && !(typeof window.isSample === "function" && window.isSample(p)))
              .map(p => ({ p, score: scoreProductQuery(p, q) }))
              .filter(x => x.score > 0)
              .sort((a, b) => b.score - a.score)
              .slice(0, 6);

            if (matches.length) pushRecentSearch(q);

            if (!matches.length) {
              dd.innerHTML = `
                <div class="p-3.5 text-center text-xs text-[#526348]">
                  <p class="font-semibold text-[#173727]">${M2.tr5("Không tìm thấy món phù hợp", "No matching items", "未找到匹配餐品", "일치하는 메뉴가 없습니다", "該当する商品が見つかりません")}</p>
                  <p class="mt-1 text-[11px]">${M2.tr5("Thử tìm không dấu như: ca hoi, uc ga, granola, tra xanh...", "Try keywords like: salmon, chicken, granola, matcha...", "尝试关键词：三文鱼、鸡胸、燕麦、有机...", "연어, 닭가슴살, 그래놀라 등으로 검색해 보세요", "サーモン、チキン、グラノーラなどをお試しください")}</p>
                </div>`;
            } else {
              dd.innerHTML = `
                <div class="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-bold text-[#526348] uppercase tracking-wider border-b border-[#f0f3ea]">
                  <span>${M2.tr5(`Gợi ý thông minh (${matches.length} món)`, `Smart matches (${matches.length})`, `智能匹配 (${matches.length}款)`, `스마트 추천 (${matches.length}개)`, `スマート候補 (${matches.length}件)`)}</span>
                  <span class="text-[10px] font-semibold text-emerald-700 normal-case">${M2.tr5("Hỗ trợ không dấu & 5 ngôn ngữ", "Accent-free & 5 langs", "多语种智能匹配", "다국어 스마트 검색", "多言語スマート検索")}</span>
                </div>
                <div class="divide-y divide-[#f0f3ea]">
                  ${matches.map(({ p }) => {
                    const sellPrice = M2.effectivePrice(p);
                    const org = M2.isOrganicProduct(p);
                    const name = typeof window.pname === "function" ? window.pname(p) : p.name_vi;
                    const src = typeof window.imgSrc === "function" ? window.imgSrc(p, "card") : p.image_url;
                    const m = M2.getProductMacros(p);
                    return `
                      <div onclick="openQuickView(${p.id});const d=document.getElementById('nbSearchDropdown');if(d)d.classList.add('hidden')" class="flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-[#f4f7ef] transition-colors cursor-pointer">
                        <div class="flex items-center gap-2.5 min-w-0">
                          <img src="${src}" alt="${M2.escHtml(name)}" class="size-11 rounded-lg object-cover shrink-0">
                          <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                              <p class="text-xs font-semibold text-[#173727] truncate">${highlightMatch(name, q)}</p>
                              ${org ? `<span class="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">BIO</span>` : ""}
                            </div>
                            <p class="text-[11px] text-[#526348] tabular-nums">
                              ${m.kcal} kcal · ${m.protein}g P · <span class="font-bold text-[#ea580c]">${M2.fmtMoney(sellPrice)}</span>
                            </p>
                          </div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0" onclick="event.stopPropagation()">
                          <button type="button" onclick="openQuickView(${p.id}, '3d');const d=document.getElementById('nbSearchDropdown');if(d)d.classList.add('hidden')" class="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#234d38]/30 bg-[#f4f7ef] px-2 py-1 text-[11px] font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer" title="3D 360°">
                            3D
                          </button>
                          <button type="button" onclick="addToCart(${p.id}, 1);const d=document.getElementById('nbSearchDropdown');if(d)d.classList.add('hidden')" class="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173727] cursor-pointer">
                            + ${M2.tr5("Giỏ", "Bag", "加购", "담기", "追加")}
                          </button>
                        </div>
                      </div>`;
                  }).join("")}
                </div>`;
            }
            dd.classList.remove("hidden");
          }
        }

        M2.emit3DEvent("nb:search:updated", { query: q, count: window.getFilteredProducts ? window.getFilteredProducts().length : 0 });

        if (State.route !== "shop" && typeof window.navigate === "function") {
          window.navigate("shop");
        } else if (typeof window.renderAll === "function") {
          window.renderAll();
        }
      };
      wrappedHeaderSearch.__m2Patched = true;
      window.handleHeaderSearch = wrappedHeaderSearch;
    }

    // 3. Upgrade renderHealthyFilters to include Multi-Criteria Smart Filter Bar
    if (typeof window.renderHealthyFilters === "function" && !window.renderHealthyFilters.__m2Patched) {
      const origHealthyFilters = window.renderHealthyFilters;
      const wrappedHealthyFilters = function () {
        initStateDefaults();
        const baseHtml = origHealthyFilters.apply(this, arguments) || "";
        const activeCount = countActiveM2Filters();

        const calOpts = [
          { id: "lt300", label: M2.tr5("≤ 300 kcal", "≤ 300 kcal", "≤ 300 千卡", "≤ 300 kcal", "≤ 300 kcal") },
          { id: "300_500", label: M2.tr5("300–500 kcal", "300–500 kcal", "300–500 千卡", "300–500 kcal", "300–500 kcal") },
          { id: "lt600", label: M2.tr5("≤ 600 kcal", "≤ 600 kcal", "≤ 600 千卡", "≤ 600 kcal", "≤ 600 kcal") }
        ];
        const priceOpts = [
          { id: "lt60k", label: M2.tr5("≤ 60k", "≤ 60k VND", "≤ 60k", "≤ 60k", "≤ 60k") },
          { id: "60_120k", label: M2.tr5("60k–120k", "60k–120k", "60k–120k", "60k–120k", "60k–120k") },
          { id: "gt120k", label: M2.tr5("> 120k", "> 120k VND", "> 120k", "> 120k", "> 120k") }
        ];
        const goalOpts = [
          { id: "lose", label: M2.tr5("Giảm cân", "Fat Loss", "减脂低卡", "다이어트", "減量・低糖") },
          { id: "muscle", label: M2.tr5("Tăng cơ (≥18g đạm)", "Muscle (≥18g P)", "增肌 (≥18g蛋白)", "고단백 (≥18g)", "高タンパク (≥18g)") },
          { id: "keto", label: M2.tr5("Keto / Ít tinh bột", "Keto / Low-Carb", "生酮低碳", "키토/저탄수", "ケト・低糖質") },
          { id: "vegan", label: M2.tr5("Thuần thực vật", "Plant-Based", "纯素轻食", "비건/식물성", "プラントベース") },
          { id: "fiber", label: M2.tr5("Giàu chất xơ", "High Fiber", "高膳食纤维", "고식이섬유", "食物繊維豊富") }
        ];
        const proOpts = [
          { id: 15, label: M2.tr5("≥ 15g Đạm", "≥ 15g P", "≥ 15g蛋白", "≥ 15g 단백질", "≥ 15g P") },
          { id: 25, label: M2.tr5("≥ 25g Đạm", "≥ 25g P", "≥ 25g蛋白", "≥ 25g 단백질", "≥ 25g P") },
          { id: 30, label: M2.tr5("≥ 30g Đạm", "≥ 30g P", "≥ 30g蛋白", "≥ 30g 단백질", "≥ 30g P") }
        ];
        const activeChips = [];
        if (State.m2OnlyOrganic) activeChips.push({ lbl: M2.tr5("100% Hữu cơ", "100% Organic", "100%有机", "100% 유기농", "100%有機"), act: "nbM2SetFilter('m2OnlyOrganic',true)" });
        if (State.m2CalRange !== "all") activeChips.push({ lbl: calOpts.find(x => x.id === State.m2CalRange)?.label || State.m2CalRange, act: `nbM2SetFilter('m2CalRange','${State.m2CalRange}')` });
        if (State.m2PriceRange !== "all") activeChips.push({ lbl: priceOpts.find(x => x.id === State.m2PriceRange)?.label || State.m2PriceRange, act: `nbM2SetFilter('m2PriceRange','${State.m2PriceRange}')` });
        if (State.m2DietGoal !== "all") activeChips.push({ lbl: goalOpts.find(x => x.id === State.m2DietGoal)?.label || State.m2DietGoal, act: `nbM2SetFilter('m2DietGoal','${State.m2DietGoal}')` });
        if (Number(State.m2MinProtein) > 0) activeChips.push({ lbl: `≥ ${State.m2MinProtein}g P`, act: `nbM2SetFilter('m2MinProtein',${State.m2MinProtein})` });

        const extraBar = `
          <div id="nbM2MultiFilterBar" class="nb-m2-panel mt-3 p-3.5 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#e8f5e9] text-[#234d38]">
                  <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                </span>
                <span class="text-xs font-bold text-[#173727]">
                  ${M2.tr5("Bộ lọc đa tiêu chí thông minh", "Smart Multi-Criteria Filters", "智能多维度筛选", "스마트 다중 필터", "スマート多条件フィルター")}
                </span>
                ${activeCount > 0 ? `<span class="rounded-full bg-[#234d38] px-2 py-0.5 text-[10px] font-bold text-white">${activeCount}</span><button type="button" onclick="resetAllShopFilters()" class="text-[11px] font-bold text-[#ea580c] hover:underline cursor-pointer">${M2.tr5("Đặt lại", "Reset", "重置", "초기화", "リセット")}</button>` : ""}
              </div>
              <button type="button" onclick="nbM2SetFilter('m2OnlyOrganic', true)" data-active="${State.m2OnlyOrganic}" class="nb-m2-chip">
                <span>🌿</span>
                <span>${M2.tr5("100% Hữu cơ (Organic)", "100% Organic Only", "仅看100%有机", "100% 유기농만", "100%オーガニック")}</span>
              </button>
            </div>

            <div class="nb-m2-filter-grid">
              <div class="nb-m2-filter-row">
                <span class="nb-m2-filter-label">${M2.tr5("Mức Calo", "Calories", "热量区间", "칼로리", "カロリー")}</span>
                ${calOpts.map(o => `<button type="button" onclick="nbM2SetFilter('m2CalRange','${o.id}')" data-active="${State.m2CalRange === o.id}" class="nb-m2-chip">${o.label}</button>`).join("")}
              </div>
              <div class="nb-m2-filter-row">
                <span class="nb-m2-filter-label">${M2.tr5("Mức giá", "Price", "价格区间", "가격대", "価格帯")}</span>
                ${priceOpts.map(o => `<button type="button" onclick="nbM2SetFilter('m2PriceRange','${o.id}')" data-active="${State.m2PriceRange === o.id}" class="nb-m2-chip">${o.label}</button>`).join("")}
              </div>
              <div class="nb-m2-filter-row">
                <span class="nb-m2-filter-label">${M2.tr5("Mục tiêu", "Diet Goal", "饮食目标", "식단 목표", "食事目標")}</span>
                ${goalOpts.map(o => `<button type="button" onclick="nbM2SetFilter('m2DietGoal','${o.id}')" data-active="${State.m2DietGoal === o.id}" class="nb-m2-chip nb-m2-chip-accent">${o.label}</button>`).join("")}
              </div>
              <div class="nb-m2-filter-row">
                <span class="nb-m2-filter-label">${M2.tr5("Đạm tối thiểu", "Min Protein", "最低蛋白", "최소 단백질", "最低タンパク")}</span>
                ${proOpts.map(o => `<button type="button" onclick="nbM2SetFilter('m2MinProtein',${o.id})" data-active="${Number(State.m2MinProtein) === o.id}" class="nb-m2-chip">${o.label}</button>`).join("")}
              </div>
              ${activeChips.length ? `
                <div id="nbM2ActiveChips" class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#eef2e8] text-[11px]">
                  <span class="font-semibold text-[#526348]">${M2.tr5("Đang chọn:", "Active:", "已选:", "선택됨:", "適用中:")}</span>
                  ${activeChips.map(c => `<button type="button" onclick="${c.act}" class="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] border border-[#234d38]/30 px-2.5 py-0.5 font-bold text-[#173727] hover:bg-red-50 hover:text-red-700 cursor-pointer">${c.lbl} <span>×</span></button>`).join("")}
                </div>` : ""}
            </div>
          </div>`;

        return baseHtml + extraBar;
      };
      wrappedHealthyFilters.__m2Patched = true;
      window.renderHealthyFilters = wrappedHealthyFilters;
    }

    // 4. Upgrade resetAllShopFilters so M2 filters reset cleanly too
    if (typeof window.resetAllShopFilters === "function" && !window.resetAllShopFilters.__m2Patched) {
      const origReset = window.resetAllShopFilters;
      const wrappedReset = function () {
        State.m2CalRange = "all";
        State.m2PriceRange = "all";
        State.m2OnlyOrganic = false;
        State.m2DietGoal = "all";
        State.m2MinProtein = 0;
        State.m2QuickSort = "default";
        return origReset.apply(this, arguments);
      };
      wrappedReset.__m2Patched = true;
      window.resetAllShopFilters = wrappedReset;
    }

    // 4b. Enhance renderShop with Always-Visible 1-Tap Quick Filter Strip right above #nbMenuGridHeading
    if (typeof window.renderShop === "function" && !window.renderShop.__m2Patched) {
      const origRenderShop = window.renderShop;
      const wrappedRenderShop = function () {
        initStateDefaults();
        const html = origRenderShop.apply(this, arguments) || "";
        const anchor = 'id="nbMenuGridHeading"';
        const idx = html.indexOf(anchor);
        if (idx === -1) return html;
        const divStart = html.lastIndexOf("<div", idx);
        if (divStart === -1) return html;

        const activeCount = countActiveM2Filters();
        const strip = `
          <div id="nbM2QuickBar" class="relative z-10 mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#dce2d4] bg-white/95 px-3.5 py-2.5 shadow-xs">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mr-1">⚡ ${M2.tr5("Lọc nhanh 1 chạm:", "1-Tap Filters:", "快捷筛选:", "원터치 필터:", "1タップ絞込:")}</span>
            <button type="button" onclick="nbM2SetFilter('m2OnlyOrganic', true)" data-active="${State.m2OnlyOrganic}" class="nb-m2-chip text-[11px]">🌿 ${M2.tr5("100% Hữu cơ", "100% Organic", "100%有机", "100% 유기농", "100%有機")}</button>
            <button type="button" onclick="nbM2SetFilter('m2CalRange', 'lt600')" data-active="${State.m2CalRange === "lt600"}" class="nb-m2-chip text-[11px]">🔥 ${M2.tr5("≤ 600 kcal", "≤ 600 kcal", "≤ 600千卡", "≤ 600 kcal", "≤ 600 kcal")}</button>
            <button type="button" onclick="nbM2SetFilter('m2MinProtein', 25)" data-active="${Number(State.m2MinProtein) === 25}" class="nb-m2-chip text-[11px]">💪 ${M2.tr5("≥ 25g Đạm", "≥ 25g Protein", "≥ 25g蛋白", "≥ 25g 단백질", "≥ 25gタンパク")}</button>
            <button type="button" onclick="nbM2SetFilter('m2DietGoal', 'lose')" data-active="${State.m2DietGoal === "lose"}" class="nb-m2-chip nb-m2-chip-accent text-[11px]">🥗 ${M2.tr5("Giảm cân", "Fat Loss", "减脂低卡", "다이어트", "減量")}</button>
            <button type="button" onclick="nbM2SetFilter('m2PriceRange', 'lt60k')" data-active="${State.m2PriceRange === "lt60k"}" class="nb-m2-chip text-[11px]">💰 ${M2.tr5("≤ 60k", "≤ 60k", "≤ 60k", "≤ 60k", "≤ 60k")}</button>
            <select id="nbM2QuickSort" aria-label="${M2.tr5("Sắp xếp nhanh", "Quick sort", "快捷排序", "빠른 정렬", "クイック並び替え")}" onchange="nbM2SetQuickSort(this.value)" class="rounded-full border border-[#d5dec9] bg-white px-3 py-1.5 text-[11px] font-bold text-[#173727] focus:border-[#234d38] focus:outline-none cursor-pointer">
              <option value="default" ${State.m2QuickSort === "default" ? "selected" : ""}>↕ ${M2.tr5("Sắp xếp: Mặc định", "Sort: Default", "排序：默认", "정렬: 기본", "並び替え: 標準")}</option>
              <option value="kcal_asc" ${State.m2QuickSort === "kcal_asc" ? "selected" : ""}>${M2.tr5("Ít Calo nhất", "Lowest Calories", "热量最低", "최저 칼로리", "低カロリー順")}</option>
              <option value="pro_desc" ${State.m2QuickSort === "pro_desc" ? "selected" : ""}>${M2.tr5("Giàu Đạm nhất", "Highest Protein", "蛋白最高", "최고 단백질", "高タンパク順")}</option>
              <option value="price_asc" ${State.m2QuickSort === "price_asc" ? "selected" : ""}>${M2.tr5("Giá thấp nhất", "Lowest Price", "价格最低", "최저 가격", "低価格順")}</option>
              <option value="pro_value" ${State.m2QuickSort === "pro_value" ? "selected" : ""}>${M2.tr5("Tối ưu Đạm / Giá", "Best Protein/Price", "最优蛋白性价比", "가성비 단백질", "高コスパタンパク")}</option>
            </select>
            ${activeCount > 0 ? `<button type="button" onclick="resetAllShopFilters()" class="ml-auto rounded-full bg-red-50 border border-red-200 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100 cursor-pointer">× ${M2.tr5("Xóa lọc", "Clear", "清除", "초기화", "解除")} (${activeCount})</button>` : ""}
          </div>`;

        return html.slice(0, divStart) + strip + "\n" + html.slice(divStart);
      };
      wrappedRenderShop.__m2Patched = true;
      window.renderShop = wrappedRenderShop;
    }

    // 5. Upgrade renderSmartCombos with BMI/TDEE Personalized Combo + Quick Inline BMI Estimator
    //    100% preserves Machine 1's #nbCombo3dStage, #nbCombo3dCanvas, #nbCombo3dTitle & NBFood3D.setComboTray
    if (typeof window.renderSmartCombos === "function" && !window.renderSmartCombos.__m2Patched) {
      const origRenderSmartCombos = window.renderSmartCombos;
      const wrappedSmartCombos = function () {
        initStateDefaults();
        const avail = (State.products || []).filter(p =>
          p && p.is_active &&
          !(typeof window.isSample === "function" && window.isSample(p)) &&
          p.stock_quantity > 0 &&
          (typeof window.nbExpiryInfo !== "function" || window.nbExpiryInfo(p).status !== "expired")
        );
        if (avail.length < 3) return origRenderSmartCombos.apply(this, arguments);

        const health = M2.getHealthMetrics();
        const getP = id => avail.find(p => p.id === id);
        const pickFallback = (excludeIds, count, sortFn) => {
          const rest = avail.filter(p => !excludeIds.includes(p.id));
          if (sortFn) rest.sort(sortFn);
          return rest.slice(0, count);
        };

        let c1Items = [getP(1), getP(2), getP(6)].filter(Boolean);
        if (c1Items.length < 3) c1Items = [...c1Items, ...pickFallback(c1Items.map(p => p.id), 3 - c1Items.length, (a, b) => (a.calories_kcal || 999) - (b.calories_kcal || 999))];
        let c2Items = [getP(3), getP(8), getP(9)].filter(Boolean);
        if (c2Items.length < 3) c2Items = [...c2Items, ...pickFallback(c2Items.map(p => p.id), 3 - c2Items.length, (a, b) => (b.protein_g || 0) - (a.protein_g || 0))];
        let c3Items = [getP(4), getP(5), getP(6)].filter(Boolean);
        if (c3Items.length < 3) c3Items = [...c3Items, ...pickFallback(c3Items.map(p => p.id), 3 - c3Items.length, (a, b) => M2.effectivePrice(a) - M2.effectivePrice(b))];

        const combos = [];
        if (health.hasProfile) {
          combos.push(buildPersonalizedCombo(avail, health));
        }
        combos.push(
          {
            id: "combo_lowcal",
            title: M2.tr5("Combo Giảm Cân Nhẹ Bụng", "Low-Cal Fit Combo", "轻盈减脂低卡套餐", "가벼운 저칼로리 감량 콤보", "軽やか低カロリー減量セット"),
            sub: M2.tr5("Thanh mát, giàu chất xơ, hỗ trợ thâm hụt calo lành mạnh", "Fresh, high fiber for clean calorie deficit", "清爽高纤，轻松维持健康热量缺口", "신선하고 식이섬유가 풍부하여 가벼운 칼로리 관리", "爽やかで食物繊維たっぷり、健康的なカロリーコントロール"),
            badge: M2.tr5("Ít Calo", "Low Cal", "低热量", "저칼로리", "低カロリー"),
            badgeCls: "bg-emerald-100 text-emerald-800",
            items: c1Items
          },
          {
            id: "combo_protein",
            title: M2.tr5("Combo Tăng Cơ Giàu Đạm", "High-Protein Power Combo", "增肌高蛋白能量套餐", "고단백 벌크업 파워 콤보", "高タンパク筋力アップセット"),
            sub: M2.tr5("Tối ưu phục hồi cơ bắp với lượng đạm dồi dào từ thực phẩm sạch", "Maximum muscle recovery with clean lean protein", "精选优质蛋白质，高效赋能运动增肌", "신선한 클린 식단으로 근육 회복과 성장 지원", "クリーンな食材から良質タンパク質をたっぷり補給"),
            badge: M2.tr5("Giàu Đạm", "High Protein", "高蛋白", "고단백", "高タンパク"),
            badgeCls: "bg-orange-100 text-orange-800",
            items: c2Items
          },
          {
            id: "combo_office",
            title: M2.tr5("Combo Bữa Sáng & Văn Phòng", "Office Morning Boost Combo", "元气早餐与办公赋能套餐", "모닝 부스트 & 오피스 콤보", "朝食＆オフィスエナジーセット"),
            sub: M2.tr5("Tập trung năng lượng làm việc suốt ngày dài, tiện lợi nhanh gọn", "All-day focus and clean energy for busy workdays", "提神赋能、饱腹少负担，职场白领首选", "바쁜 일상과 업무 집중을 위한 활력 충전 간편식", "忙しい毎日の集中力と活力を支える手軽な朝食セット"),
            badge: M2.tr5("Năng Lượng", "Office Boost", "元气满满", "활력 충전", "エネルギー補給"),
            badgeCls: "bg-indigo-100 text-indigo-800",
            items: c3Items
          }
        );

        // Keep 3 clean cards in grid (personalized replaces the least relevant or takes slot #1)
        const displayCombos = combos.slice(0, 3);
        window._nbComboCatalog = {};
        displayCombos.forEach(cb => { window._nbComboCatalog[cb.id] = cb; });
        if (!State.activeComboId || !window._nbComboCatalog[State.activeComboId]) {
          State.activeComboId = displayCombos[0].id;
        }
        const activeCombo = window._nbComboCatalog[State.activeComboId] || displayCombos[0];
        window._nbActiveComboPayload = { id: activeCombo.id, items: activeCombo.items };

        if (health.hasProfile) {
          M2.emit3DEvent("nb:combo:personalized", {
            comboId: displayCombos[0].id,
            bmi: health.bmi,
            tdee: health.tdee,
            target: health.target,
            goal: health.goal,
            itemIds: displayCombos[0].items.map(p => p.id)
          });
        }

        const svg = typeof window.nbSvg === "function" ? window.nbSvg : () => "";
        const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);

        const bmiBanner = health.hasProfile
          ? `
            <div class="nb-m2-bmi-bar">
              <div class="flex flex-wrap items-center gap-2 text-xs text-[#173727]">
                <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[11px] font-bold text-white">BMI ${health.bmi || "—"}</span>
                <span>
                  ${M2.tr5(
                    `Mục tiêu <b>${health.target} kcal/ngày</b> (TDEE ${health.tdee} kcal) — Đã tự động tối ưu Combo #1 cho bạn.`,
                    `Goal <b>${health.target} kcal/day</b> (TDEE ${health.tdee} kcal) — Combo #1 is auto-calibrated for you.`,
                    `每日目标 <b>${health.target} 千卡</b>（TDEE ${health.tdee} 千卡）— 已为您自动匹配首推套餐。`,
                    `목표 <b>${health.target} kcal/일</b> (TDEE ${health.tdee} kcal) — 맞춤 콤보 #1이 자동 구성되었습니다.`,
                    `目標 <b>${health.target} kcal/日</b>（TDEE ${health.tdee} kcal）— 最適なセット#1を自動選出しました。`
                  )}
                </span>
              </div>
              <button type="button" onclick="nbM2ToggleBmiDrawer()" class="nb-m2-chip text-[11px]">
                ${M2.tr5("Cập nhật nhanh BMI", "Quick edit BMI", "快速修改 BMI", "BMI 빠른 수정", "BMIクイック変更")}
              </button>
            </div>`
          : `
            <div class="nb-m2-bmi-bar">
              <div class="text-xs text-[#173727]">
                <b>${M2.tr5("Cá nhân hóa Combo theo BMI/TDEE:", "Personalize Combos by BMI/TDEE:", "按 BMI/TDEE 定制专属套餐：", "BMI/TDEE 맞춤 콤보 추천:", "BMI/TDEEで最適セットを提案:")}</b>
                <span class="text-[#526348]"> ${M2.tr5("Nhập nhanh chiều cao & cân nặng để gợi ý thực đơn chuẩn calo ngay tại đây.", "Enter height & weight for instant calorie-matched combos.", "输入身高体重，立即匹配专属热量组合。", "키와 체중을 입력하면 맞춤 식단을 즉시 추천해 드립니다.", "身長・体重から最適なカロリーのセットを即提案します。")}</span>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" onclick="nbM2ToggleBmiDrawer()" class="nb-m2-chip nb-m2-chip-active text-[11px]">
                  ${M2.tr5("Tính nhanh BMI/TDEE", "Quick BMI/TDEE", "快速测算 BMI", "빠른 BMI 계산", "クイックBMI計算")}
                </button>
              </div>
            </div>`;

        const bmiDrawer = State.m2BmiDrawerOpen ? `
          <form onsubmit="nbM2SubmitQuickBmi(event)" class="nb-m2-bmi-drawer">
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end">
              <div>
                <label class="block text-[11px] font-semibold text-[#526348] mb-1">${M2.tr5("Chiều cao (cm)", "Height (cm)", "身高 (cm)", "키 (cm)", "身長 (cm)")}</label>
                <input id="nbM2QuickHeight" type="number" min="120" max="230" required value="${health.height || 168}" class="w-full rounded-xl border border-[#dce2d4] px-3 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-[#526348] mb-1">${M2.tr5("Cân nặng (kg)", "Weight (kg)", "体重 (kg)", "체중 (kg)", "体重 (kg)")}</label>
                <input id="nbM2QuickWeight" type="number" min="30" max="200" step="0.5" required value="${health.weight || 60}" class="w-full rounded-xl border border-[#dce2d4] px-3 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-[#526348] mb-1">${M2.tr5("Mục tiêu", "Goal", "目标", "목표", "目標")}</label>
                <select id="nbM2QuickGoal" class="w-full rounded-xl border border-[#dce2d4] bg-white px-2.5 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
                  <option value="lose" ${health.goal === "lose" ? "selected" : ""}>${M2.tr5("Giảm cân", "Fat loss", "减脂", "감량", "減量")}</option>
                  <option value="keep" ${health.goal === "keep" ? "selected" : ""}>${M2.tr5("Giữ dáng", "Maintain", "保持", "유지", "維持")}</option>
                  <option value="gain" ${health.goal === "gain" ? "selected" : ""}>${M2.tr5("Tăng cơ", "Build muscle", "增肌", "증량", "増量")}</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-[#526348] mb-1">${M2.tr5("Vận động", "Activity", "活动量", "활동량", "活動量")}</label>
                <select id="nbM2QuickAct" class="w-full rounded-xl border border-[#dce2d4] bg-white px-2.5 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
                  <option value="1.2">${M2.tr5("Ít vận động", "Sedentary", "久坐", "적음", "少なめ")}</option>
                  <option value="1.375" selected>${M2.tr5("Vừa (1–3 buổi)", "Light (1–3x)", "轻度运动", "보통", "普通")}</option>
                  <option value="1.55">${M2.tr5("Tích cực (4–5 buổi)", "Active (4–5x)", "中度运动", "활발", "活発")}</option>
                </select>
              </div>
              <div class="col-span-2 sm:col-span-1">
                <button type="submit" class="w-full min-h-[36px] rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
                  ${M2.tr5("Gợi ý ngay", "Match now", "立即推荐", "추천 받기", "今すぐ提案")}
                </button>
              </div>
            </div>
          </form>` : "";

        return `
          <div class="nb-glass-card nb-specular-edge nb-reveal-3d relative z-10 mb-8 rounded-3xl border border-[#dce2d4] bg-gradient-to-br from-[#fafcf7] via-white to-[#f4f7ee] p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 class="text-lg sm:text-xl font-bold text-[#234d38] font-heading flex items-center gap-2">
                  ${svg("bowl", "size-5 text-[#234d38]")}
                  <span>${M2.tr5("Combo Bữa Ăn Thông Minh 1 Chạm", "1-Tap Smart Meal Combos", "一键加购智能轻食组合", "1터치 스마트 식단 콤보", "ワンタップ スマートミールセット")}</span>
                </h2>
                <p class="text-xs text-[#526348] mt-0.5">${M2.tr5("Gợi ý bữa ăn trọn bộ theo BMI/TDEE, đủ chất dinh dưỡng và tối ưu chi phí", "BMI/TDEE-matched nutrient-balanced full meal combos", "结合 BMI/TDEE 的便捷营养轻食套装", "BMI/TDEE 기반 영양 균형 맞춤 식단 세트", "BMI/TDEEに合わせた栄養バランスの良いお得なセット")}</p>
              </div>
              <span class="nb-pill-3d inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-3 py-1 text-xs font-bold text-[#234d38]">
                ${svg("leaf", "size-3.5")} 3D Combo Tray
              </span>
            </div>

            ${bmiBanner}
            ${bmiDrawer}

            <!-- Khay thực phẩm 3D tương tác (Woven Rattan / Oak Tray — Machine 1 3D Stage + Loop #47 Mood Toggle preserved 100%) -->
            <div id="nbCombo3dStage" class="nb-combo-3d-stage">
              <canvas id="nbCombo3dCanvas" class="nb-combo-3d-canvas" aria-label="Interactive 3D Smart Combo Tray"></canvas>
              <div class="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                <div class="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#234d38] px-3 py-1 text-[11px] font-bold text-white shadow-md">
                  <span class="size-2 shrink-0 rounded-full bg-[#86efac] animate-pulse"></span>
                  <span id="nbCombo3dTitle" class="truncate">${activeCombo.title}</span>
                </div>
                ${typeof window.nbRenderMoodToggleBtn === "function" ? window.nbRenderMoodToggleBtn("combo") : ""}
              </div>
              <div class="pointer-events-none absolute right-3 bottom-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-[#234d38]/20 px-3 py-1 text-[11px] font-semibold text-[#173727] shadow-xs">
                <span>${M2.tr5("Kéo xoay khay 360° · Chọn combo để bày món", "Drag tray to spin 360° · Tap combo to swap", "拖动托盘 360° 旋转 · 点击套餐切换", "트레이 360° 드래그 · 콤보 선택 미리보기", "トレイを360°ドラッグ・セット切替")}</span>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
              ${displayCombos.map((cb, cbIdx) => {
                const totKcal = cb.items.reduce((s, p) => s + M2.getProductMacros(p).kcal, 0);
                const totPro = cb.items.reduce((s, p) => s + M2.getProductMacros(p).protein, 0);
                const totCarbs = cb.items.reduce((s, p) => s + M2.getProductMacros(p).carbs, 0);
                const totFat = cb.items.reduce((s, p) => s + M2.getProductMacros(p).fat, 0);
                const totPrice = cb.items.reduce((s, p) => s + M2.effectivePrice(p), 0);
                const ids = cb.items.map(p => p.id);
                const isAct = cb.id === activeCombo.id;

                return `
                  <div data-combo-id="${cb.id}" onmouseenter="nbSelectCombo3d('${cb.id}')" onclick="nbSelectCombo3d('${cb.id}')" class="nb-tilt-card nb-glass-card nb-reveal-3d ${isAct ? "nb-combo-card-active" : ""} ${cb.isPersonalized ? "nb-m2-combo-rec" : ""} flex flex-col justify-between rounded-2xl border border-[#e3e7db] bg-white p-4 hover:border-[#648358] transition-all cursor-pointer" style="--nb-stagger:${cbIdx}" data-nb-tilt data-nb-tilt-max="7.5">
                    <div class="nb-tilt-glare-wrap" aria-hidden="true"><div class="nb-tilt-glare"></div></div>
                    <div class="nb-depth-1">
                      <div class="nb-depth-2 flex items-center justify-between gap-2 mb-1.5">
                        <span class="nb-pill-3d rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cb.badgeCls}">${cb.badge}</span>
                        <span class="nb-price-badge-3d text-sm font-extrabold text-[#ea580c] tabular-nums">${M2.fmtMoney(totPrice)}</span>
                      </div>
                      <h3 class="text-sm font-bold text-[#234d38] font-heading">${cb.title}</h3>
                      <p class="text-[11px] text-[#526348] leading-relaxed mt-1 line-clamp-2">${cb.sub}</p>

                      <div class="mt-3 space-y-1.5 border-t border-[#f0f3eb] pt-2.5">
                        ${cb.items.map(p => `
                          <div class="flex items-center justify-between gap-2 text-xs">
                            <span class="text-[#30382e] truncate">• ${M2.escHtml(nameOf(p))}</span>
                            <span class="text-[11px] text-[#526348] shrink-0 tabular-nums">${p.calories_kcal || 0} kcal</span>
                          </div>
                        `).join("")}
                      </div>
                    </div>

                    <div class="nb-depth-2 mt-4 border-t border-[#f0f3eb] pt-3">
                      <div class="flex items-center justify-between text-[11px] text-[#526348] mb-2 tabular-nums">
                        <span>${svg("flame", "size-3 text-[#ea580c] inline-block")} <b>${totKcal}</b> kcal</span>
                        <span><b>${totPro.toFixed(0)}g</b> P · <b>${totCarbs.toFixed(0)}g</b> C · <b>${totFat.toFixed(0)}g</b> F</span>
                      </div>
                      <button type="button" data-nb-magnetic onclick="event.stopPropagation(); nbSelectCombo3d('${cb.id}'); nbAddPlan([${ids.join(",")}]); nbTriggerCartBump();" class="nb-btn-shine nb-tactile-btn inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
                        ${svg("bag")} ${M2.tr5("+ Thêm trọn bộ", "+ Add whole combo", "+ 一键加购整套", "+ 세트 일괄 담기", "+ セットをまとめて追加")}
                      </button>
                    </div>
                  </div>`;
              }).join("")}
            </div>
          </div>`;
      };
      wrappedSmartCombos.__m2Patched = true;
      window.renderSmartCombos = wrappedSmartCombos;
    }
  }

  // ---- Smart Nutrition Compare Verdict (#/compare) --------------------------
  window.nbM2QuickCompareTop = function () {
    const avail = ((window.State && State.products) || []).filter(p =>
      p && p.is_active && !(typeof window.isSample === "function" && window.isSample(p)) && (Number(p.calories_kcal) || 0) > 0
    );
    if (avail.length < 2) return;
    const top2 = [...avail].sort((a, b) => M2.getProductMacros(b).protein - M2.getProductMacros(a).protein).slice(0, 2);
    State.compare = top2.map(p => p.id);
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function scoreCompareProducts(items) {
    const health = M2.getHealthMetrics();
    const goal = health.goal || "keep";
    const scored = items.map(p => {
      const m = M2.getProductMacros(p);
      const price = M2.effectivePrice(p);
      const proPer100Kcal = m.kcal > 0 ? +(m.protein / (m.kcal / 100)).toFixed(1) : 0;
      const costPer10gPro = m.protein > 0 ? Math.round(price / (m.protein / 10)) : null;
      const organicBonus = M2.isOrganicProduct(p) ? 10 : 0;

      let rawScore = 40 + organicBonus + Math.min(25, proPer100Kcal * 2.2) + Math.min(15, m.fiber * 2);
      if (goal === "lose") {
        rawScore += Math.max(0, 500 - m.kcal) * 0.04 - Math.min(12, m.sugar * 0.5);
      } else if (goal === "gain") {
        rawScore += Math.min(25, m.protein * 0.7);
      } else {
        rawScore += (m.kcal >= 250 && m.kcal <= 580 ? 10 : 0);
      }
      if (costPer10gPro !== null && costPer10gPro <= 45000) rawScore += 6;
      const score = Math.max(15, Math.min(99, Math.round(rawScore)));
      return { product: p, macros: m, price, proPer100Kcal, costPer10gPro, score };
    }).sort((a, b) => b.score - a.score);

    return { goal, health, scored, winner: scored[0] };
  }

  function installCompareHook() {
    if (typeof window.renderCompare !== "function" || window.renderCompare.__m2Patched) return;
    const origRenderCompare = window.renderCompare;
    const wrappedRenderCompare = function () {
      const html = origRenderCompare.apply(this, arguments) || "";
      const items = ((window.State && State.compare) || [])
        .map(id => (State.products || []).find(p => p.id === id))
        .filter(Boolean);

      if (items.length < 2) {
        const quickBtn = `
          <div class="mx-auto max-w-3xl px-5 pb-12 text-center -mt-12">
            <button type="button" onclick="nbM2QuickCompareTop()" class="nb-m2-chip nb-m2-chip-active text-xs px-4 py-2">
              ⚡ ${M2.tr5("So sánh nhanh Top 2 món giàu Đạm", "Quick-Compare Top 2 High-Protein Items", "一键对比高蛋白 Top 2 餐品", "고단백 Top 2 빠른 비교", "高タンパク上位2品をすぐ比較")}
            </button>
          </div>`;
        return html + quickBtn;
      }

      const { goal, scored, winner } = scoreCompareProducts(items);
      const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);
      M2.emit3DEvent("nb:compare:scored", {
        winnerId: winner.product.id,
        goal,
        scores: scored.map(s => ({ id: s.product.id, score: s.score, proPer100Kcal: s.proPer100Kcal }))
      });

      const goalTxt = goal === "lose"
        ? M2.tr5("Giảm cân / Ít Calo", "Fat Loss", "减脂低卡", "다이어트", "減量・低カロリー")
        : goal === "gain"
          ? M2.tr5("Tăng cơ / Giàu Đạm", "Muscle Building", "增肌高蛋白", "근육 증가", "筋力アップ")
          : M2.tr5("Cân bằng dinh dưỡng", "Balanced Clean Eating", "均衡营养", "균형 식단", "バランス栄養");

      const verdictHtml = `
        <div id="nbM2CompareVerdict" class="mx-auto max-w-[1440px] px-5 sm:px-8 pt-6">
          <div class="nb-m2-panel p-4 sm:p-5">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <span class="inline-flex items-center gap-1.5 rounded-full bg-[#234d38] px-3 py-0.5 text-[11px] font-bold text-white">
                  🏆 ${M2.tr5("Điểm Mật Độ Dinh Dưỡng · Tối ưu cho:", "Nutrient Density Winner · Goal:", "营养密度优选 · 目标：", "영양 밀도 1위 · 목표:", "栄養密度ベスト・目標:")} ${goalTxt}
                </span>
                <h2 class="mt-2 text-base sm:text-lg font-bold text-[#173727] font-heading">
                  ${M2.escHtml(nameOf(winner.product))}
                  <span class="ml-1.5 text-sm font-extrabold text-[#ea580c] tabular-nums">${winner.score}/100</span>
                </h2>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="openQuickView(${winner.product.id}, '3d')" class="nb-m2-chip text-xs">
                  ${M2.tr5("Xem 3D 360°", "3D 360° View", "3D 360° 预览", "3D 360° 보기", "3D 360° 表示")}
                </button>
                <button type="button" onclick="addToCart(${winner.product.id}, 1)" class="nb-m2-chip nb-m2-chip-active text-xs">
                  + ${M2.tr5("Chọn món thắng cuộc", "Add Winner to Bag", "加购优胜餐品", "1위 메뉴 담기", "ベスト商品をカートへ")}
                </button>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-${Math.min(3, scored.length)} gap-3 text-xs tabular-nums">
              ${scored.map((s, idx) => `
                <div class="rounded-2xl border ${idx === 0 ? "border-[#234d38] bg-[#f4faf4]" : "border-[#dce2d4] bg-white"} p-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-[#173727] truncate">${idx === 0 ? "🥇 " : "#" + (idx + 1) + " "}${M2.escHtml(nameOf(s.product))}</span>
                    <span class="shrink-0 rounded-full ${idx === 0 ? "bg-[#234d38] text-white" : "bg-[#eef2e8] text-[#234d38]"} px-2 py-0.5 text-[11px] font-extrabold">${s.score}/100</span>
                  </div>
                  <div class="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-[#526348]">
                    <span>${M2.tr5("Đạm / 100 kcal:", "Protein/100kcal:", "蛋白/100千卡:", "단백질/100kcal:", "P/100kcal:")} <b class="text-[#173727]">${s.proPer100Kcal}g</b></span>
                    <span>${M2.tr5("Giá / 10g Đạm:", "Cost/10g P:", "每10g蛋白:", "10g당 가격:", "10g単価:")} <b class="text-[#ea580c]">${s.costPer10gPro ? M2.fmtMoney(s.costPer10gPro) : "—"}</b></span>
                  </div>
                </div>`).join("")}
            </div>
          </div>
        </div>`;

      return verdictHtml + html;
    };
    wrappedRenderCompare.__m2Patched = true;
    window.renderCompare = wrappedRenderCompare;
  }

  // ---- Product Detail (#/products/:id) Nutrient Density & Smart Pairings ----
  function installDetailInsightsHook() {
    if (typeof window.renderDetail !== "function" || window.renderDetail.__m2Patched) return;
    const origRenderDetail = window.renderDetail;
    const wrappedRenderDetail = function () {
      const html = origRenderDetail.apply(this, arguments) || "";
      const p = (window.State && (State.products || []).find(x => x.id === Number(State.selectedProductId))) || null;
      if (!p) return html;
      const { scored } = scoreCompareProducts([p]);
      const sc = scored[0];
      const health = M2.getHealthMetrics();
      const target = health.target || 1800;
      const tdeePct = sc.macros.kcal > 0 ? Math.min(100, Math.round((sc.macros.kcal / target) * 100)) : 0;
      const pairs = pickQuickViewPairings(p);
      const nameOf = typeof window.pname === "function" ? window.pname : (x => x.name_vi);
      const imgOf = typeof window.imgSrc === "function" ? window.imgSrc : (x => x.image_url);

      M2.emit3DEvent("nb:detail:insights", { productId: p.id, score: sc.score, proPer100Kcal: sc.proPer100Kcal, tdeePct });

      const card = `
        <section id="nbM2DetailInsights" class="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-16 pb-10">
          <div class="nb-m2-panel p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 class="text-base sm:text-lg font-bold text-[#173727] font-heading">
                  ✨ ${M2.tr5("Chỉ số Mật Độ Dinh Dưỡng & Gợi Ý Ghép Bữa", "Nutrient Density Scorecard & Smart Pairings", "营养密度评分与智能搭配", "영양 밀도 점수 & 스마트 페어링", "栄養密度スコア＆おすすめペアリング")}
                </h2>
                <p class="text-xs text-[#526348]">${M2.tr5("Tự động tính theo hồ sơ BMI/TDEE của bạn mà không ảnh hưởng sân khấu 3D", "Calibrated to your BMI/TDEE profile alongside the 3D Studio stage", "依据您的 BMI/TDEE 实时计算，与 3D 预览无缝协作", "BMI/TDEE 프로필 기반으로 실시간 계산됩니다", "BMI/TDEE目標に合わせてリアルタイム算出")}</p>
              </div>
              <span class="rounded-full bg-[#234d38] px-3.5 py-1 text-xs font-extrabold text-white tabular-nums">${M2.tr5("Điểm dinh dưỡng:", "Density Score:", "营养分:", "영양 점수:", "栄養スコア:")} ${sc.score}/100</span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums mb-4">
              <div class="rounded-2xl border border-[#dce2d4] bg-white p-3">
                <p class="text-[#526348]">${M2.tr5("Đạm / 100 kcal", "Protein / 100 kcal", "蛋白 / 100千卡", "단백질 / 100kcal", "P / 100kcal")}</p>
                <p class="mt-1 text-base font-extrabold text-[#234d38]">${sc.proPer100Kcal}g</p>
              </div>
              <div class="rounded-2xl border border-[#dce2d4] bg-white p-3">
                <p class="text-[#526348]">${M2.tr5("Chi phí / 10g Đạm", "Cost / 10g Protein", "每10g蛋白成本", "단백질 10g당", "10g単価")}</p>
                <p class="mt-1 text-base font-extrabold text-[#ea580c]">${sc.costPer10gPro ? M2.fmtMoney(sc.costPer10gPro) : "—"}</p>
              </div>
              <div class="rounded-2xl border border-[#dce2d4] bg-white p-3">
                <p class="text-[#526348]">${M2.tr5("Đáp ứng TDEE ngày", "Daily TDEE Share", "占每日 TDEE", "일일 TDEE 비율", "1日TDEE比")}</p>
                <p class="mt-1 text-base font-extrabold text-[#173727]">${tdeePct}%</p>
              </div>
              <div class="rounded-2xl border border-[#dce2d4] bg-white p-3">
                <p class="text-[#526348]">${M2.tr5("Tiêu chuẩn Hữu cơ", "Organic Standard", "有机标准", "유기농 기준", "有機基準")}</p>
                <p class="mt-1 text-base font-extrabold text-emerald-700">${M2.isOrganicProduct(p) ? "🌿 100% BIO" : "✓ Clean"}</p>
              </div>
            </div>

            ${pairs.length ? `
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${pairs.map(pr => {
                  const pm = M2.getProductMacros(pr);
                  return `
                    <div class="flex items-center justify-between gap-3 rounded-2xl border border-[#dce2d4] bg-white p-3">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <img src="${imgOf(pr, "card")}" alt="${M2.escHtml(nameOf(pr))}" class="size-11 rounded-xl object-cover shrink-0">
                        <div class="min-w-0">
                          <p class="text-xs font-bold text-[#173727] truncate">${M2.escHtml(nameOf(pr))}</p>
                          <p class="text-[11px] text-[#526348] tabular-nums">${pm.kcal} kcal · ${pm.protein}g P · <b class="text-[#ea580c]">${M2.fmtMoney(M2.effectivePrice(pr))}</b></p>
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="navigate('detail', ${pr.id})" class="rounded-lg border border-[#dce2d4] px-2.5 py-1 text-[11px] font-bold text-[#234d38] hover:bg-[#edf2e7] cursor-pointer">${M2.tr5("Xem", "View", "查看", "보기", "詳細")}</button>
                        <button type="button" onclick="addToCart(${pr.id}, 1)" class="rounded-lg bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173727] cursor-pointer">+ ${M2.tr5("Kèm", "Add", "加购", "추가", "追加")}</button>
                      </div>
                    </div>`;
                }).join("")}
              </div>` : ""}
          </div>
        </section>`;

      return html + card;
    };
    wrappedRenderDetail.__m2Patched = true;
    window.renderDetail = wrappedRenderDetail;
  }

  // ---- Quick View 3D Smart Cross-Sell Companion Strip (nb:quickview-open) ---
  function pickQuickViewPairings(product) {
    if (!product || !window.State) return [];
    const health = M2.getHealthMetrics();
    const allergens = health.allergens || [];
    const avail = (State.products || []).filter(p =>
      p && p.is_active &&
      p.id !== product.id &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (typeof window.nbExpiryInfo !== "function" || window.nbExpiryInfo(p).status !== "expired") &&
      !(Array.isArray(p.allergens_declared) && p.allergens_declared.some(a => allergens.includes(a)))
    );
    if (!avail.length) return [];

    // Prefer complementary category (e.g., drink/snack with meal, or meal with drink)
    const scored = avail.map(p => {
      let s = 0;
      if (p.category !== product.category) s += 30;
      if (M2.isOrganicProduct(p)) s += 8;
      const m = M2.getProductMacros(p);
      if (health.goal === "lose") s += Math.max(0, 380 - m.kcal) * 0.08 + m.fiber * 2;
      else if (health.goal === "gain") s += m.protein * 2.2;
      else s += m.protein * 1.2 + m.fiber * 1.5;
      return { p, s };
    }).sort((a, b) => b.s - a.s);

    return scored.slice(0, 2).map(x => x.p);
  }

  function mountQuickViewCrossSell(detail) {
    const modalBox = document.getElementById("nbQvModalBox");
    if (!modalBox || !detail) return;
    const old = document.getElementById("nbM2QvCrossSell");
    if (old) old.remove();

    const prod = detail.product || (window.State && (State.products || []).find(p => p.id === Number(detail.productId)));
    const pairs = pickQuickViewPairings(prod);
    if (!pairs.length) return;

    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);
    const imgOf = typeof window.imgSrc === "function" ? window.imgSrc : (p => p.image_url);
    const baseKcal = M2.getProductMacros(prod).kcal;
    const basePro = M2.getProductMacros(prod).protein;

    const wrap = document.createElement("div");
    wrap.id = "nbM2QvCrossSell";
    wrap.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span class="text-xs font-bold text-[#173727]">✨ ${M2.tr5("Gợi ý ghép bữa chuẩn dinh dưỡng", "Smart Nutrition Pairings", "智能营养搭配推荐", "스마트 영양 페어링 추천", "おすすめ栄養ペアリング")}</span>
        <span class="text-[11px] text-[#526348]">${M2.tr5("Cân đối Calo & Đạm · 1 chạm thêm giỏ", "Balanced Kcal & Protein · 1-tap add", "均衡热量与蛋白 · 一键加购", "칼로리·단백질 균형 · 원터치 추가", "カロリー＆タンパク最適化")}</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${pairs.map(p => {
          const m = M2.getProductMacros(p);
          const pairKcal = Math.round(baseKcal + m.kcal);
          const pairPro = Math.round(basePro + m.protein);
          return `
            <div class="flex items-center justify-between gap-2.5 rounded-2xl border border-[#dce2d4] bg-[#fafcf7] p-2.5">
              <div class="flex items-center gap-2 min-w-0">
                <img src="${imgOf(p, "card")}" alt="${M2.escHtml(nameOf(p))}" class="size-10 rounded-xl object-cover shrink-0">
                <div class="min-w-0">
                  <p class="text-xs font-bold text-[#173727] truncate">${M2.escHtml(nameOf(p))}</p>
                  <p class="text-[10px] text-[#526348] tabular-nums">${M2.fmtMoney(M2.effectivePrice(p))} · ${M2.tr5(`Ghép: ${pairKcal} kcal / ${pairPro}g P`, `Combo: ${pairKcal} kcal / ${pairPro}g P`, `组合: ${pairKcal} 千卡 / ${pairPro}g P`, `합계: ${pairKcal} kcal / ${pairPro}g P`, `合計: ${pairKcal} kcal / ${pairPro}g P`)}</p>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" onclick="openQuickView(${p.id})" class="rounded-lg border border-[#dce2d4] bg-white px-2 py-1 text-[10px] font-bold text-[#234d38] hover:bg-[#edf2e7] cursor-pointer">3D</button>
                <button type="button" onclick="addToCart(${p.id}, 1)" class="rounded-lg bg-[#234d38] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#173727] cursor-pointer">+ ${M2.tr5("Kèm", "Add", "加购", "추가", "追加")}</button>
              </div>
            </div>`;
        }).join("")}
      </div>`;

    modalBox.appendChild(wrap);
    M2.emit3DEvent("nb:quickview:cross-sell", { productId: prod.id, pairedIds: pairs.map(p => p.id) });
  }

  function bindQuickViewCrossSell() {
    window.addEventListener("nb:quickview-open", (e) => {
      if (e && e.detail) mountQuickViewCrossSell(e.detail);
    });
    window.addEventListener("nb:quickview-close", () => {
      const old = document.getElementById("nbM2QvCrossSell");
      if (old) old.remove();
    });
  }

  function bindSearchFocusDiscovery() {
    document.addEventListener("focusin", (e) => {
      if (e && e.target && e.target.id === "headerSearch" && !String(e.target.value || "").trim()) {
        if (typeof window.handleHeaderSearch === "function") {
          const dd = document.getElementById("nbSearchDropdown");
          if (dd && dd.classList.contains("hidden")) {
            window.handleHeaderSearch("");
          }
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      installSmartSearchHooks();
      installCompareHook();
      installDetailInsightsHook();
      bindQuickViewCrossSell();
      bindSearchFocusDiscovery();
    });
  } else {
    installSmartSearchHooks();
    installCompareHook();
    installDetailInsightsHook();
    bindQuickViewCrossSell();
    bindSearchFocusDiscovery();
  }
})();
