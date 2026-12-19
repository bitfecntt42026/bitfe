// === features/nb-smart-search.js ===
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

  function scoreProductQuery(p, qRaw) {
    const qTrim = (qRaw || "").trim();
    if (!qTrim) return 1;
    const qNorm = M2.stripVN(qTrim);
    const qLower = qTrim.toLowerCase();
    const idx = M2.getProductSearchIndex(p);

    // Direct CJK / exact substring check first (supports zh/ko/ja natively)
    if (idx.rawLower.includes(qLower)) {
      const inTitle = [p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja]
        .some(n => (n || "").toLowerCase().includes(qLower));
      return inTitle ? 100 : 75;
    }

    if (!qNorm) return 0;
    const tokens = qNorm.split(" ").filter(Boolean);
    if (!tokens.length) return 1;

    const titleNorm = idx.nameNorm || "";
    const titleWords = idx.nameWords || (titleNorm ? titleNorm.split(" ") : []);
    const fullNorm = idx.fullNorm || "";
    const words = idx.words || [];

    let score = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (M2.fuzzyTokenMatch(titleNorm, titleWords, tk)) {
        score += 35;
      } else if (M2.fuzzyTokenMatch(fullNorm, words, tk)) {
        score += 18;
      } else {
        return 0; // All tokens must match
      }
    }
    if (titleNorm.includes(qNorm)) score += 40;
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
    if (typeof window.nbInvalidateFilterCache === "function") window.nbInvalidateFilterCache();
    M2.emit3DEvent("nb:search:updated", { query: State.search || "", sort: State.m2QuickSort });
    if (State.route === "shop" && typeof window.nbRefreshShopGrid === "function") {
      window.nbRefreshShopGrid();
    } else if (typeof window.renderAll === "function") {
      window.renderAll();
    }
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
    if (typeof window.nbInvalidateFilterCache === "function") window.nbInvalidateFilterCache();
    M2.emit3DEvent("nb:search:updated", {
      query: State.search || "",
      calRange: State.m2CalRange,
      priceRange: State.m2PriceRange,
      onlyOrganic: State.m2OnlyOrganic,
      dietGoal: State.m2DietGoal
    });
    if (State.route === "shop" && typeof window.nbRefreshShopGrid === "function") {
      const multiBar = document.getElementById("nbM2MultiFilterBar");
      if (multiBar && typeof window._nbBuildMultiFilterBarHtml === "function") {
        multiBar.outerHTML = window._nbBuildMultiFilterBarHtml();
      }
      document.querySelectorAll("[data-nb-organic-filter]").forEach((btn) => {
        const active = !!State.m2OnlyOrganic;
        btn.setAttribute("data-active", String(active));
        btn.classList.toggle("border-[#234d38]", active);
        btn.classList.toggle("bg-[#234d38]", active);
        btn.classList.toggle("text-white", active);
        btn.classList.toggle("shadow-2xs", active);
        btn.classList.toggle("border-[#d8dfcf]", !active);
        btn.classList.toggle("bg-white", !active);
        btn.classList.toggle("text-[#234d38]", !active);
      });
      window.nbRefreshShopGrid();
    } else if (typeof window.renderAll === "function") {
      window.renderAll();
    }
  };

  window.nbM2ApplySearchTerm = function (term) {
    const input = document.getElementById("headerSearch");
    if (input) input.value = term;
    if (typeof window.handleHeaderSearch === "function") window.handleHeaderSearch(term);
  };

  // Build BMI/TDEE-matched personalized combo from live catalog
  function buildPersonalizedCombo(avail, health) {
    const mealTarget = Math.round((health.target || 1800) / 2.6);

    // Filter out items matching user's 7-key allergens
    const safePool = avail.filter(p => !M2.productHasUserAllergen(p));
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

    // 1. Unified single-layer getFilteredProducts (search + M2 filters + Visual Search + Pro Sort + memoization)
    let _filterMemoKey = "";
    let _filterMemoSrc = null;
    let _filterMemoItems = null;
    window.nbInvalidateFilterCache = function () {
      _filterMemoKey = "";
      _filterMemoItems = null;
    };

    if (typeof window.getFilteredProducts === "function" && !window.getFilteredProducts.__m2Patched) {
      const origGetFiltered = window.getFilteredProducts;
      const wrappedGetFiltered = function () {
        initStateDefaults();
        const products = Array.isArray(State.products) ? State.products : [];
        const vs = State.visualSearch;
        const vsKey = vs && Array.isArray(vs.matchedIds) ? vs.matchedIds.join(",") : "";
        const proMode = (window.NBValueSorter && typeof window.NBValueSorter.getMode === "function")
          ? window.NBValueSorter.getMode() : "default";
        const sig = [
          State.search || "",
          State.category || "all",
          State.sort || "default",
          State.vitaminQuery || "",
          State.maxCalories == null ? "" : State.maxCalories,
          Array.isArray(State.diet) ? State.diet.join(",") : "",
          Array.isArray(State.avoid) ? State.avoid.join(",") : "",
          State.inStock ? "1" : "0",
          State.onlyWish ? "1" : "0",
          Array.isArray(State.wishlist) ? State.wishlist.join(",") : "",
          State.onlyFit ? "1" : "0",
          State.onlyRescue ? "1" : "0",
          typeof window.nbUserAllergens === "function" ? window.nbUserAllergens().join(",") : "",
          State.m2CalRange || "",
          State.m2PriceRange || "",
          State.m2OnlyOrganic ? "1" : "0",
          State.m2DietGoal || "",
          State.m2MinProtein || "",
          State.m2QuickSort || "",
          proMode,
          vsKey,
          products.length,
          State.language || "vi"
        ].join("|");

        if (_filterMemoItems && _filterMemoSrc === products && _filterMemoKey === sig) {
          return _filterMemoItems;
        }

        const q = (State.search || "").trim();
        const vit = (State.vitaminQuery || "").trim();
        const maxCal = (State.maxCalories !== "" && State.maxCalories !== null && State.maxCalories !== undefined)
          ? Number(State.maxCalories) : null;

        const scored = [];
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

        let result;
        if (State.m2QuickSort && State.m2QuickSort !== "default") {
          const list = scored.map(x => x.p);
          if (State.m2QuickSort === "kcal_asc") {
            result = list.sort((a, b) => (M2.getProductMacros(a).kcal || 9999) - (M2.getProductMacros(b).kcal || 9999));
          } else if (State.m2QuickSort === "pro_desc") {
            result = list.sort((a, b) => M2.getProductMacros(b).protein - M2.getProductMacros(a).protein);
          } else if (State.m2QuickSort === "price_asc") {
            result = list.sort((a, b) => M2.effectivePrice(a) - M2.effectivePrice(b));
          } else if (State.m2QuickSort === "pro_value") {
            const pv = p => { const pr = M2.effectivePrice(p); return pr > 0 ? M2.getProductMacros(p).protein / pr : 0; };
            result = list.sort((a, b) => pv(b) - pv(a));
          } else {
            result = list;
          }
        } else if (q && (!State.sort || State.sort === "default")) {
          scored.sort((a, b) => b.qScore - a.qScore);
          result = scored.map(x => x.p);
        } else {
          const list = scored.map(x => x.p);
          result = typeof window.nbSorter === "function" ? list.sort(window.nbSorter) : list;
        }

        // Visual Search AI priority order (merged from nb-nutrition-ai)
        if (vs && Array.isArray(vs.matchedIds) && vs.matchedIds.length) {
          const orderMap = new Map();
          vs.matchedIds.forEach((id, idx) => orderMap.set(Number(id), idx));
          const matched = result.filter(p => orderMap.has(Number(p.id)));
          if (matched.length) {
            matched.sort((a, b) => orderMap.get(Number(a.id)) - orderMap.get(Number(b.id)));
            result = matched;
          } else {
            const direct = vs.matchedIds
              .map(id => products.find(p => Number(p.id) === Number(id) && p.is_active))
              .filter(Boolean);
            if (direct.length) result = direct;
          }
        }

        // Nutrition Pro Sort (merged from NBValueSorter)
        if (proMode !== "default" && window.NBValueSorter && typeof window.NBValueSorter._sort === "function") {
          result = window.NBValueSorter._sort(result, proMode);
        }

        _filterMemoKey = sig;
        _filterMemoSrc = products;
        _filterMemoItems = result;
        return result;
      };
      wrappedGetFiltered.__m2Patched = true;
      wrappedGetFiltered.__orig = origGetFiltered;
      window.getFilteredProducts = wrappedGetFiltered;
    }

    // 2. Upgrade handleHeaderSearch (diacritic-insensitive live dropdown + badges + recent searches)
    if (typeof window.handleHeaderSearch === "function" && !window.handleHeaderSearch.__m2Patched) {
      const wrappedHeaderSearch = function (val) {
        initStateDefaults();
        const prevQ = (State.search || "").trim();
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
                    🔥 ${M2.tr5("Từ khóa tìm nhiều", "Trending Organic Keywords", "热门有机搜索词", "인기 유기농 키워드", "人気の検索キーワード")}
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
                    const name = typeof M2.prodName === "function" ? M2.prodName(p) : (p.name_vi || p.name_en || "");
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

        if (q === prevQ) return;
        if (window.__nbSearchGridTimer) clearTimeout(window.__nbSearchGridTimer);
        window.__nbSearchGridTimer = setTimeout(() => {
          M2.emit3DEvent("nb:search:updated", { query: q, count: window.getFilteredProducts ? window.getFilteredProducts().length : 0 });
          if (State.route === "shop" && typeof window.nbRefreshShopGrid === "function") {
            window.nbRefreshShopGrid();
          } else if (State.route !== "shop" && q.length >= 2 && typeof window.navigate === "function") {
            window.navigate("shop");
          } else if (typeof window.renderAll === "function") {
            window.renderAll();
          }
        }, 180);
      };
      wrappedHeaderSearch.__m2Patched = true;
      window.handleHeaderSearch = wrappedHeaderSearch;
    }

    // 3. Upgrade renderHealthyFilters to include Multi-Criteria Smart Filter Bar
    window._nbBuildMultiFilterBarHtml = function () {
      initStateDefaults();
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
        { id: "keto", label: M2.tr5("Keto / Ít tinh bột", "Keto / Low-Carb", "生酮低碳", "키토/저탄수", "ケト・低糖質") },
        { id: "vegan", label: M2.tr5("Thuần thực vật", "Plant-Based", "纯素轻食", "비건/식물성", "プラントベース") }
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

      return `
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
    };

    if (typeof window.renderHealthyFilters === "function" && !window.renderHealthyFilters.__m2Patched) {
      const origHealthyFilters = window.renderHealthyFilters;
      const wrappedHealthyFilters = function () {
        const baseHtml = origHealthyFilters.apply(this, arguments) || "";
        return baseHtml + window._nbBuildMultiFilterBarHtml();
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
        if (window.NBValueSorter && typeof window.NBValueSorter.setMode === "function") {
          window.NBValueSorter.setMode("default");
        } else if (typeof window.nbInvalidateFilterCache === "function") {
          window.nbInvalidateFilterCache();
        }
        return origReset.apply(this, arguments);
      };
      wrappedReset.__m2Patched = true;
      window.resetAllShopFilters = wrappedReset;
    }

    // 4b. #nbM2QuickBar merged into unified #nbProSortBar (single nutrition filter/sort bar)

    // 5. Upgrade renderSmartCombos with BMI/TDEE Personalized Combo (compact badge pointing to Dock)
    //    100% preserves Machine 1's #nbCombo3dStage, #nbCombo3dCanvas, #nbCombo3dTitle & NBFood3D.setComboTray
    if (typeof window.renderSmartCombos === "function" && !window.renderSmartCombos.__m2Patched) {
      const origRenderSmartCombos = window.renderSmartCombos;
      const wrappedSmartCombos = function () {
        initStateDefaults();
        const allAvail = (State.products || []).filter(p =>
          p && p.is_active &&
          !(typeof window.isSample === "function" && window.isSample(p)) &&
          p.stock_quantity > 0 &&
          (typeof window.nbExpiryInfo !== "function" || window.nbExpiryInfo(p).status !== "expired")
        );
        const safeAvail = allAvail.filter(p => !M2.productHasUserAllergen(p));
        const avail = safeAvail.length >= 3 ? safeAvail : allAvail;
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
        const nameOf = p => (typeof M2.prodName === "function" ? M2.prodName(p) : (p && (p.name_vi || p.name_en)) || "");
        const _comboRole = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
        const _hideBuyerTools = (_comboRole === "seller" || _comboRole === "owner" || _comboRole === "staff");

        const bmiBadge = _hideBuyerTools ? "" : `
          <div class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dce2d4] bg-white px-4 py-2.5 text-xs text-[#143324]">
            <span class="inline-flex items-center gap-2">${svg("target", "size-4 text-[#c8521f] shrink-0")}<span>${health.hasProfile
              ? M2.tr5(`Mục tiêu: <b class="tabular-nums">${health.target} kcal/ngày</b> (BMI ${health.bmi || "—"})`, `Goal: <b class="tabular-nums">${health.target} kcal/day</b> (BMI ${health.bmi || "—"})`, `目标：<b>${health.target} 千卡/天</b>`, `목표: <b>${health.target} kcal/일</b>`, `目標: <b>${health.target} kcal/日</b>`)
              : M2.tr5("Gợi ý Combo theo mục tiêu TDEE của bạn", "Personalize Combos by your TDEE goal", "按 TDEE 定制专属套餐", "TDEE 맞춤 콤보 추천", "TDEEで最適セットを提案")}</span></span>
            <button type="button" onclick="nbJumpToDockTdee()" class="inline-flex min-h-[34px] items-center rounded-full border border-[#143324]/20 bg-[#f4f7f1] px-3.5 py-1 text-[11px] font-bold text-[#143324] hover:bg-[#143324] hover:text-white transition-colors cursor-pointer">
              ${health.hasProfile ? M2.tr5("Chỉnh BMI/TDEE", "Edit BMI/TDEE", "修改 BMI/TDEE", "BMI/TDEE 수정", "BMI/TDEE変更") : M2.tr5("Tính nhanh TDEE", "Quick TDEE", "快速测算 TDEE", "빠른 TDEE", "TDEE計算")}
            </button>
          </div>`;

        return `
          <div id="nbSmartCombosSection" class="nb-combo-flagship nb-reveal-3d relative z-10 mt-12 mb-12 rounded-3xl p-5 sm:p-7">
            <div class="flex flex-wrap items-end justify-between gap-2 mb-4">
              <div>
                <p class="nb-eyebrow text-[#7c6a46] mb-1.5">${M2.tr5("Tuyển chọn dinh dưỡng · 1 chạm", "Curated Nutrition · 1-Tap", "甄选营养套装 · 一键配齐", "맞춤 영양 큐레이션 · 원터치", "厳選栄養セット・ワンタップ")}</p>
                <h2 class="nb-editorial-serif text-xl sm:text-2xl font-bold text-[#122c20] flex items-center gap-2.5">
                  <span class="flex size-8 items-center justify-center rounded-xl bg-[#122c20] text-[#d4b572] border border-[#b6914c]/30 shrink-0">${svg("bowl", "size-4")}</span>
                  <span>${M2.tr5("Combo Bữa Ăn ", "1-Tap ", "一键加购 ", "1터치 ", "ワンタップ ") }<em class="nb-editorial-italic font-semibold text-[#183929]">${M2.tr5("Thông Minh", "Smart Meal Combos", "智能轻食组合", "스마트 식단 콤보", "スマートミールセット")}</em>${M2.tr5(" 1 Chạm", "", "", "", "")}</span>
                </h2>
                <p class="text-xs text-[#526348] mt-1">${M2.tr5("Gợi ý bữa ăn trọn bộ theo BMI/TDEE, đủ chất dinh dưỡng và tối ưu chi phí", "BMI/TDEE-matched nutrient-balanced full meal combos", "结合 BMI/TDEE 的便捷营养轻食套装", "BMI/TDEE 기반 영양 균형 맞춤 식단 세트", "BMI/TDEEに合わせた栄養バランスの良いお得なセット")}</p>
              </div>
              <span class="nb-pill-3d hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#122c20] border border-[#b6914c]/35 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-[#e8d5a8]">
                ${svg("leaf", "size-3.5 text-[#d4b572]")} 3D Combo Tray
              </span>
            </div>

            ${bmiBadge}

            <!-- Khay thực phẩm 3D tương tác (Woven Rattan / Oak Tray — Machine 1 3D Stage + Loop #47 Mood Toggle preserved 100%) -->
            <div id="nbCombo3dStage" class="nb-combo-3d-stage">
              <canvas id="nbCombo3dCanvas" class="nb-combo-3d-canvas" aria-label="Interactive 3D Smart Combo Tray"></canvas>
              <div id="nbComboMobilePreview" class="grid grid-cols-3 gap-2 w-full md:hidden py-1.5">
                ${activeCombo.items.slice(0, 3).map(p => {
                  const thumbUrl = typeof window.imgSrc === "function" ? window.imgSrc(p, "thumb") : M2.escHtml(p.image_url || "");
                  return `
                    <div class="min-w-0 text-center">
                      <img src="${thumbUrl}" alt="${M2.escHtml(nameOf(p))}" loading="lazy" decoding="async" class="mx-auto size-16 sm:size-24 rounded-2xl object-cover border border-white shadow-sm">
                      <p class="mt-1 text-[10px] sm:text-xs font-semibold text-[#122c20] line-clamp-2 leading-tight">${M2.escHtml(nameOf(p))}</p>
                    </div>`;
                }).join("")}
              </div>
              <div class="pointer-events-none absolute inset-x-3 top-3 hidden md:flex items-center justify-between gap-2">
                <div class="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#122c20] border border-[#b6914c]/30 px-3 py-1 text-[11px] font-semibold text-[#fbfaf6] shadow-md">
                  <span class="size-1.5 shrink-0 rounded-full bg-[#d4b572]"></span>
                  <span id="nbCombo3dTitle" class="truncate">${activeCombo.title}</span>
                </div>
                ${typeof window.nbRenderMoodToggleBtn === "function" ? window.nbRenderMoodToggleBtn("combo") : ""}
              </div>
              <div class="pointer-events-none absolute right-3 bottom-2.5 hidden md:inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#234d38]/20 px-3 py-1 text-[11px] font-semibold text-[#173727] shadow-xs">
                <span>${M2.tr5("Kéo xoay khay 360° · Chọn combo để bày món", "Drag tray to spin 360° · Tap combo to swap", "拖动托盘 360° 旋转 · 点击套餐切换", "트레이 360° 드래그 · 콤보 선택 미리보기", "トレイを360°ドラッグ・セット切替")}</span>
              </div>
            </div>

            <div id="nbSmartCombosGrid" class="grid grid-cols-1 md:grid-cols-3 gap-5">
              ${displayCombos.map((cb, cbIdx) => {
                const totKcal = cb.items.reduce((s, p) => s + M2.getProductMacros(p).kcal, 0);
                const totPro = cb.items.reduce((s, p) => s + M2.getProductMacros(p).protein, 0);
                const totCarbs = cb.items.reduce((s, p) => s + M2.getProductMacros(p).carbs, 0);
                const totFat = cb.items.reduce((s, p) => s + M2.getProductMacros(p).fat, 0);
                const totPrice = cb.items.reduce((s, p) => s + M2.effectivePrice(p), 0);
                const ids = cb.items.map(p => p.id);
                const isAct = cb.id === activeCombo.id;

                return `
                  <div data-combo-id="${cb.id}" onmouseenter="nbSelectCombo3d('${cb.id}')" onclick="nbSelectCombo3d('${cb.id}')" class="nb-tilt-card nb-combo-card-editorial nb-reveal-3d ${isAct ? "nb-combo-card-active" : ""} ${cb.isPersonalized ? "nb-m2-combo-rec" : ""} flex flex-col justify-between rounded-2xl p-4 sm:p-5 cursor-pointer" style="--nb-stagger:${cbIdx}" data-nb-tilt data-nb-tilt-max="7.5">
                    <div class="nb-tilt-glare-wrap" aria-hidden="true"><div class="nb-tilt-glare"></div></div>
                    <div class="nb-depth-1">
                      <div class="nb-depth-2 flex items-center justify-between gap-2 mb-2">
                        <span class="nb-pill-3d rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cb.badgeCls}">${cb.badge}</span>
                        <span class="nb-price-badge-3d nb-price-main text-base font-extrabold">${M2.fmtMoney(totPrice)}</span>
                      </div>
                      <h3 class="text-sm sm:text-base font-bold text-[#143324] font-heading">${cb.title}</h3>
                      <p class="text-xs text-[#526348] leading-relaxed mt-1 line-clamp-2">${cb.sub}</p>

                      <div class="mt-3 space-y-1.5 border-t border-[#f0eee6] pt-2.5">
                        ${cb.items.map(p => `
                          <div class="flex items-center justify-between gap-2 text-xs">
                            <span class="text-[#30382e] truncate">• ${M2.escHtml(nameOf(p))}</span>
                            <span class="text-[11px] text-[#526348] shrink-0 tabular-nums">${p.calories_kcal || 0} kcal</span>
                          </div>
                        `).join("")}
                      </div>
                    </div>

                    <div class="nb-depth-2 mt-4 border-t border-[#f0eee6] pt-3">
                      <div class="flex items-center justify-between text-[11px] text-[#526348] mb-2.5 tabular-nums">
                        <span class="inline-flex items-center gap-1">${svg("flame", "size-3 text-[#c8521f]")} <b>${totKcal}</b> kcal</span>
                        <span><b>${totPro.toFixed(0)}g</b> P · <b>${totCarbs.toFixed(0)}g</b> C · <b>${totFat.toFixed(0)}g</b> F</span>
                      </div>
                      <button type="button" data-nb-magnetic onclick="event.stopPropagation(); nbSelectCombo3d('${cb.id}'); nbAddPlan([${ids.join(",")}]); nbTriggerCartBump();" class="nb-btn-shine nb-tactile-btn nb-card-add-btn inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer">
                        ${svg("bag", "size-4")} ${M2.tr5("+ Thêm trọn bộ", "+ Add whole combo", "+ 一键加购整套", "+ 세트 일괄 담기", "+ セットをまとめて追加")}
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

      // Radar SVG & Champion Card is rendered by __nbRadarPatched; only emit score event here
      const { goal, scored, winner } = scoreCompareProducts(items);
      M2.emit3DEvent("nb:compare:scored", {
        winnerId: winner.product.id,
        goal,
        scores: scored.map(s => ({ id: s.product.id, score: s.score, proPer100Kcal: s.proPer100Kcal }))
      });
      return html;
    };
    wrappedRenderCompare.__m2Patched = true;
    window.renderCompare = wrappedRenderCompare;
  }

  // ---- Product Detail (#/products/:id) handled by NBDetailEnhancer below ----

  // ---- Quick View 3D Smart Cross-Sell Companion Strip (nb:quickview-open) ---
  function pickQuickViewPairings(product) {
    if (!product || !window.State) return [];
    const health = M2.getHealthMetrics();
    const avail = (State.products || []).filter(p =>
      p && p.is_active &&
      p.id !== product.id &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (typeof window.nbExpiryInfo !== "function" || window.nbExpiryInfo(p).status !== "expired") &&
      !M2.productHasUserAllergen(p)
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

    const nameOf = p => (typeof M2.prodName === "function" ? M2.prodName(p) : (p && (p.name_vi || p.name_en)) || "");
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
    if (M2 && typeof M2.onLanguageChange === "function") {
      M2.onLanguageChange(() => {
        const dd = document.getElementById("nbSearchDropdown");
        if (dd) dd.classList.add("hidden");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      installSmartSearchHooks();
      installCompareHook();
      bindQuickViewCrossSell();
      bindSearchFocusDiscovery();
    });
  } else {
    installSmartSearchHooks();
    installCompareHook();
    bindQuickViewCrossSell();
    bindSearchFocusDiscovery();
  }
})();


// === features/nb-value-sorter.js ===
/* ============================================================================
 * NourishBitfe Organics — Sprint 10: Nutrition-Value Pro Sorter
 * (Cheapest Protein ₫/10g P, Highest Protein/100kcal, Lowest Kcal, Highest Fiber)
 * + Lightweight Memoized Filter Accelerator
 * (nb-value-sorter.js)
 *
 * Plug-and-play module — wraps getFilteredProducts & renderShop safely.
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbValueSorterLoaded) return;
  window.__nbValueSorterLoaded = true;

  let proSortMode = "default"; // default | protein_value | protein_density | low_kcal | high_fiber

  const getState = () => (window.NBM2 && window.NBM2.getState ? window.NBM2.getState() : window.State);

  const escHtml = (v) => window.NBM2.escHtml(v);

  const t5 = (vi, en, zh, ko, ja) => window.NBM2.tr5(vi, en, zh, ko, ja);

  const fmtMoney = (v) => window.NBM2.fmtMoney(v);

  const prodName = (p) => (window.NBM2 && window.NBM2.prodName ? window.NBM2.prodName(p) : (window.pname ? window.pname(p) : (p && (p.name_vi || p.name_en)) || ""));

  const effectivePrice = (p) => window.NBM2.effectivePrice(p);

  function metricFor(p, mode) {
    const prot = Number(p.protein_g);
    const kcal = Number(p.calories_kcal);
    const fiber = Number(p.fiber_g);
    const price = effectivePrice(p);

    if (mode === "protein_value") {
      if (!Number.isFinite(prot) || prot <= 0 || !Number.isFinite(price) || price <= 0) return Infinity;
      return (price / prot) * 10;
    }
    if (mode === "protein_density") {
      if (!Number.isFinite(prot) || !Number.isFinite(kcal) || kcal <= 0) return -1;
      return (prot / kcal) * 100;
    }
    if (mode === "low_kcal") {
      return Number.isFinite(kcal) && kcal > 0 ? kcal : Infinity;
    }
    if (mode === "high_fiber") {
      return Number.isFinite(fiber) ? fiber : -1;
    }
    return 0;
  }

  function sortProductsByProMode(list, mode) {
    if (!Array.isArray(list) || mode === "default") return list;
    const copy = list.slice();
    copy.sort((a, b) => {
      const ma = metricFor(a, mode);
      const mb = metricFor(b, mode);
      if (mode === "protein_value" || mode === "low_kcal") return ma - mb;
      return mb - ma;
    });
    return copy;
  }

  function buildLeaderText(topItem, mode) {
    if (!topItem || mode === "default") return "";
    const name = prodName(topItem);
    const val = metricFor(topItem, mode);
    if (!Number.isFinite(val) || val < 0) return "";

    if (mode === "protein_value") {
      return t5(
        `🏆 Quán quân Đạm rẻ nhất: ${name} — ${fmtMoney(Math.round(val))} / 10g Đạm (${topItem.protein_g}g P)`,
        `🏆 Best Protein Value: ${name} — ${fmtMoney(Math.round(val))} / 10g Protein (${topItem.protein_g}g P)`,
        `🏆 蛋白性价比冠军：${name} — ${fmtMoney(Math.round(val))} / 10g 蛋白`,
        `🏆 가성비 단백질 1위: ${name} — 10g당 ${fmtMoney(Math.round(val))}`,
        `🏆 たんぱく質コスパ1位：${name} — 10gあたり ${fmtMoney(Math.round(val))}`
      );
    }
    if (mode === "protein_density") {
      const v1 = Math.round(val * 10) / 10;
      return t5(
        `🎯 Đậm đặc Đạm nhất: ${name} — ${v1}g Đạm / 100 kcal`,
        `🎯 Highest Protein Density: ${name} — ${v1}g Protein / 100 kcal`,
        `🎯 蛋白密度冠军：${name} — 每100千卡含 ${v1}g 蛋白`,
        `🎯 단백질 밀도 1위: ${name} — 100kcal당 ${v1}g`,
        `🎯 たんぱく質密度1位：${name} — 100kcalあたり ${v1}g`
      );
    }
    if (mode === "low_kcal") {
      return t5(
        `🔥 Nhẹ Calo nhất: ${name} — chỉ ${Math.round(val)} kcal`,
        `🔥 Lowest Calorie Pick: ${name} — only ${Math.round(val)} kcal`,
        `🔥 最低热量之选：${name} — 仅 ${Math.round(val)} kcal`,
        `🔥 최저 칼로리 메뉴: ${name} — 단 ${Math.round(val)} kcal`,
        `🔥 最低カロリー：${name} — わずか ${Math.round(val)} kcal`
      );
    }
    if (mode === "high_fiber") {
      return t5(
        `🥦 Giàu Chất xơ nhất: ${name} — ${val}g chất xơ / phần`,
        `🥦 Highest Fiber Pick: ${name} — ${val}g fiber / serving`,
        `🥦 高纤冠军：${name} — 每份含 ${val}g 膳食纤维`,
        `🥦 식이섬유 1위: ${name} — 1인분 ${val}g`,
        `🥦 食物繊維1位：${name} — 1食 ${val}g`
      );
    }
    return "";
  }

  function buildProSortBarHtml() {
    const modes = [
      { id: "default", icon: "✨", vi: "Mặc định", en: "Default", zh: "默认", ko: "기본", ja: "標準" },
      { id: "protein_value", icon: "💪", vi: "Đạm rẻ nhất (₫/10g P)", en: "Best ₫/10g Protein", zh: "蛋白性价比最高", ko: "가성비 단백질", ja: "Pコスパ順" },
      { id: "protein_density", icon: "🎯", vi: "Đạm / 100 kcal", en: "Protein / 100 kcal", zh: "蛋白密度最高", ko: "단백질/100kcal", ja: "P密度順" },
      { id: "low_kcal", icon: "🔥", vi: "Calo thấp nhất", en: "Lowest Kcal", zh: "热量最低", ko: "저칼로리순", ja: "低カロリー順" },
      { id: "high_fiber", icon: "🥦", vi: "Giàu chất xơ", en: "Highest Fiber", zh: "高膳食纤维", ko: "고식이섬유", ja: "食物繊維順" }
    ];

    let leaderHtml = "";
    if (proSortMode !== "default" && typeof window.getFilteredProducts === "function") {
      const items = window.getFilteredProducts() || [];
      const top = items[0];
      const msg = buildLeaderText(top, proSortMode);
      if (top && msg) {
        leaderHtml = `
          <button id="nbProSortLeaderPill" type="button" onclick="navigate('detail', ${top.id})"
            class="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-xl border border-[#b7d9bc] bg-[#eef8ef] px-3 py-1.5 text-left text-xs font-bold text-[#173727] hover:bg-[#e1f3e3] cursor-pointer">
            <span class="truncate">${escHtml(msg)}</span>
            <span class="shrink-0 text-[#234d38]">→</span>
          </button>`;
      }
    }

    const organicActive = !!(window.State && window.State.m2OnlyOrganic);
    return `
      <div id="nbProSortBar" class="relative z-10 mb-4 rounded-2xl border border-[#dce2d4] bg-white/95 px-3 py-2.5 sm:px-4 shadow-2xs space-y-1">
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5" role="group" aria-label="Nutrition value sort">
          <span class="shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#173727] mr-1">${t5("Lọc & Xếp dinh dưỡng:", "Nutrition Filter & Sort:", "营养筛选与排序:", "영양 필터 & 정렬:", "栄養絞込・並び替え:")}</span>
          ${modes.map(m => {
            const active = proSortMode === m.id;
            return `
              <button type="button" data-nb-pro-sort="${m.id}" onclick="nbSetProSortMode('${m.id}')"
                class="inline-flex min-h-[40px] sm:min-h-[36px] shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${active ? "border-[#234d38] bg-[#234d38] text-white shadow-2xs" : "border-[#d8dfcf] bg-white text-[#234d38] hover:border-[#648358] hover:bg-[#f4f8f1]"}">
                <span>${m.icon}</span>
                <span>${t5(m.vi, m.en, m.zh, m.ko, m.ja)}</span>
              </button>`;
          }).join("")}
          <button type="button" data-nb-organic-filter="1" onclick="nbM2SetFilter('m2OnlyOrganic', true)" data-active="${organicActive}"
            class="inline-flex min-h-[40px] sm:min-h-[36px] shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${organicActive ? "border-[#234d38] bg-[#234d38] text-white shadow-2xs" : "border-[#d8dfcf] bg-white text-[#234d38] hover:border-[#648358] hover:bg-[#f4f8f1]"}">
            <span>🌿</span>
            <span>${t5("100% Hữu cơ", "100% Organic", "100%有机", "100% 유기농", "100%有機")}</span>
          </button>
          ${organicActive ? `<button type="button" onclick="resetAllShopFilters()" class="shrink-0 rounded-full bg-red-50 border border-red-200 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100 cursor-pointer">× ${t5("Xóa lọc", "Clear", "清除", "초기화", "解除")}</button>` : ""}
        </div>
        ${leaderHtml}
      </div>`;
  }

  window.nbBuildProSortBarHtml = buildProSortBarHtml;
  window.nbSetProSortMode = function (mode, opts) {
    proSortMode = (proSortMode === mode && mode !== "default") ? "default" : (mode || "default");
    if (proSortMode !== "default" && window.State) {
      window.State.sort = "default";
      window.State.m2QuickSort = "default";
    }
    if (typeof window.nbInvalidateFilterCache === "function") window.nbInvalidateFilterCache();
    if (opts && opts.silent) return;
    if (window.State && window.State.route === "shop" && typeof window.nbRefreshShopGrid === "function") {
      window.nbRefreshShopGrid();
    } else if (typeof window.renderAll === "function") {
      window.renderAll();
    }
  };

  function installHooks() {
    // Filtering & sorting unified inside nb-shop-ux's single getFilteredProducts wrapper
    if (typeof window.renderShop === "function" && !window.renderShop.__nbProSortBarPatched) {
      const origShop = window.renderShop;
      const wrappedShop = function () {
        if (typeof window.nbInvalidateFilterCache === "function") window.nbInvalidateFilterCache();
        const html = origShop.apply(this, arguments) || "";
        if (html.indexOf("nbProSortBar") !== -1) return html;
        const anchor = '<div id="nbMenuGridHeading"';
        const idx = html.indexOf(anchor);
        if (idx === -1) return html;
        const closeHeading = html.indexOf("</div>", idx);
        if (closeHeading === -1) return html;
        return html.slice(0, closeHeading + 6) + "\n" + buildProSortBarHtml() + html.slice(closeHeading + 6);
      };
      wrappedShop.__nbProSortBarPatched = true;
      window.renderShop = wrappedShop;
    }
  }

  window.NBValueSorter = {
    getMode: () => proSortMode,
    setMode: (m, opts) => window.nbSetProSortMode(m, opts),
    _sort: sortProductsByProMode,
    metricFor
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();


// === features/nb-visual-compare-time.js ===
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

  const getState = () => (window.NBM2 && window.NBM2.getState ? window.NBM2.getState() : window.State);

  function getLang() {
    const st = getState();
    return (st && st.language) || localStorage.getItem("nourish_language") || "vi";
  }

  const tr5 = (vi, en, zh, ko, ja) => window.NBM2.tr5(vi, en, zh, ko, ja);

  const escHtml = (s) => window.NBM2.escHtml(s);

  function fmtMoney(v) {
    if (typeof window.money === "function") return window.money(v);
    return Number(v || 0).toLocaleString("vi-VN") + " ₫";
  }

  const prodName = (p) => (window.NBM2 && window.NBM2.prodName ? window.NBM2.prodName(p) : (window.pname ? window.pname(p) : (p && (p.name_vi || p.name_en)) || ""));

  function prodImg(p, size) {
    if (!p) return "";
    if (typeof window.safeImgUrl === "function") return window.safeImgUrl(p.image_url, size || "card");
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
      if (window.NBM2 && typeof window.NBM2.productHasUserAllergen === "function" && window.NBM2.productHasUserAllergen(p)) return false;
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
                  <img src="${escHtml(prodImg(p, "thumb"))}" alt="${escHtml(prodName(p))}" loading="lazy" decoding="async" class="size-12 shrink-0 rounded-lg object-cover bg-[#f4f6f0]">
                  <div class="min-w-0">
                    <a href="#/products/${p.id}" onclick="event.preventDefault(); navigate('detail', ${p.id})" class="block text-xs font-bold text-[#173727] hover:text-[#ea580c] truncate">${escHtml(prodName(p))}</a>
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

  window.nbRefreshTimeOfDayStrip = function () {
    const strip = document.getElementById("nbTimeOfDayStrip");
    if (strip) strip.outerHTML = renderTimeOfDayStripHtml();
  };

  window.nbSelectTimeSlot = function (slot) {
    if (SLOT_META[slot]) {
      _selectedSlot = slot;
      const strip = document.getElementById("nbTimeOfDayStrip");
      if (strip) {
        strip.outerHTML = renderTimeOfDayStripHtml();
      } else if (typeof window.renderAll === "function") {
        window.renderAll();
      }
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
        let alt = '<div id="nbShopGridArea"';
        let idx2 = html.indexOf(alt);
        if (idx2 === -1) idx2 = html.indexOf('<div id="nbMenuGridHeading"');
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


// === features/nb-detail-enhancer.js ===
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

  const getState = () => (window.NBM2 && window.NBM2.getState ? window.NBM2.getState() : window.State);

  const escHtml = (v) => window.NBM2.escHtml(v);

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

  const fmtMoney = (v) => window.NBM2.fmtMoney(v);

  const prodName = (p) => (window.NBM2 && window.NBM2.prodName ? window.NBM2.prodName(p) : (window.pname ? window.pname(p) : (p && (p.name_vi || p.name_en)) || ""));

  function prodImg(p) {
    if (typeof window.safeImgUrl === "function") return window.safeImgUrl(p && p.image_url, "thumb");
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
    const M2Ref = window.NBM2;

    const eligible = all.filter(x => {
      if (!x || Number(x.id) === Number(p.id)) return false;
      if (!x.is_active || Number(x.stock_quantity) <= 0) return false;
      if (typeof window.isSample === "function" && window.isSample(x)) return false;
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(x).status === "expired") return false;
      if (M2Ref && typeof M2Ref.productHasUserAllergen === "function" && M2Ref.productHasUserAllergen(x)) return false;
      return true;
    });

    // Prefer complementary category across actual catalog (meals, snacks, supplements, ingredients)
    const prefCats = p.category === "meals"
      ? ["snacks", "supplements", "ingredients"]
      : p.category === "snacks"
        ? ["meals", "supplements", "ingredients"]
        : ["meals", "snacks", "supplements"];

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
              <div class="flex items-center gap-3 rounded-xl border border-[#dce2d4] bg-white p-3 shadow-2xs">
                <img src="${escHtml(prodImg(x))}" alt="${escHtml(prodName(x))}" loading="lazy" decoding="async"
                  onclick="navigate('detail', ${x.id})" class="size-16 shrink-0 rounded-xl object-cover cursor-pointer">
                <div class="min-w-0 flex-1 space-y-1">
                  <button type="button" onclick="navigate('detail', ${x.id})" class="block w-full text-left text-xs sm:text-sm font-bold leading-snug text-[#173727] hover:underline line-clamp-2 cursor-pointer">${escHtml(prodName(x))}</button>
                  <p class="text-[11px] text-[#526348] tabular-nums">${t5("Combo", "Combo", "组合", "조합", "合計")}: <b>${comboKcal} kcal</b> · <b>${comboProt}g P</b></p>
                  <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <span class="whitespace-nowrap text-xs font-extrabold text-[#ea580c] tabular-nums">${fmtMoney(price)}</span>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" onclick="openQuickView(${x.id}, '3d')" class="whitespace-nowrap rounded-full border border-[#d5decb] bg-[#f4f7ef] px-2 py-0.5 text-[10.5px] font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">3D</button>
                      <button type="button" onclick="nbAddPairToCart(${p.id}, ${x.id})" class="whitespace-nowrap rounded-full bg-[#1b4d2e] px-2.5 py-0.5 text-[10.5px] font-bold text-white hover:bg-[#173727] cursor-pointer">+ ${t5("Thêm đôi", "Add Pair", "一起加入", "함께 담기", "ペア追加")}</button>
                    </div>
                  </div>
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>`;
  }

  window.nbAddPairToCart = function (pidA, pidB) {
    if (typeof window.nbAddPlan === "function") {
      window.nbAddPlan([Number(pidA), Number(pidB)]);
    } else if (typeof window.addToCart === "function") {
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


// === features/nb-allergen-streak.js ===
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

  const getState = () => (window.NBM2 && window.NBM2.getState ? window.NBM2.getState() : window.State);

  function getLang() {
    const st = getState();
    return (st && st.language) || localStorage.getItem("nourish_language") || "vi";
  }

  const tr5 = (vi, en, zh, ko, ja) => window.NBM2.tr5(vi, en, zh, ko, ja);

  const escHtml = (s) => window.NBM2.escHtml(s);

  const prodName = (p) => (window.NBM2 && window.NBM2.prodName ? window.NBM2.prodName(p) : (window.pname ? window.pname(p) : (p && (p.name_vi || p.name_en)) || ""));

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
    if (window.NBM2 && typeof window.NBM2.getQuickAllergens === "function") {
      return window.NBM2.getQuickAllergens();
    }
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
    if (window.NBM2 && typeof window.NBM2.saveQuickAllergens === "function") {
      return window.NBM2.saveQuickAllergens(arr);
    }
    try { localStorage.setItem(ALLERGEN_KEY, JSON.stringify(arr)); } catch (_) {}
  }

  let _quickAllergens = loadQuickAllergens();
  let _shieldOpen = _quickAllergens.length > 0;
  let _bypassGuard = false;
  let _pendingOverride = null; // { id, qty }

  function getMergedAllergens() {
    if (window.NBM2 && typeof window.NBM2.getMergedAllergens === "function") {
      return window.NBM2.getMergedAllergens();
    }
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
    if (/lúa mì|gluten|bread|bánh mì/.test(text)) found.push("gluten");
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
  function renderAllergenShieldBarHtml(forceOpen) {
    const active = getMergedAllergens();
    const isOpen = forceOpen ? true : _shieldOpen;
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
          ${forceOpen ? "" : `
          <button id="nbAllergenShieldToggle" type="button" onclick="nbToggleAllergenShield()" class="nb-m2-chip !py-1 !px-2.5 !text-[11px]" data-active="${isOpen}">
            ${isOpen
              ? tr5("Thu gọn ▲", "Hide ▲", "收起 ▲", "접기 ▲", "閉じる ▲")
              : tr5("Chọn chất dị ứng ▼", "Pick allergens ▼", "选择过敏原 ▼", "알레르기 선택 ▼", "アレルゲン選択 ▼")}
          </button>`}
        </div>
        ${isOpen ? `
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
    const onEsc = (ev) => {
      if (ev.key === "Escape" && document.getElementById("nbAllergenGuardModal")) {
        window.nbCloseAllergenGuard(false);
      }
    };
    modal._nbEsc = onEsc;
    document.addEventListener("keydown", onEsc);
    document.body.appendChild(modal);
    if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") window.NBM2.syncBodyScrollLock();
  }

  window.nbCloseAllergenGuard = function (proceed) {
    const modal = document.getElementById("nbAllergenGuardModal");
    if (modal) {
      if (modal._nbEsc) document.removeEventListener("keydown", modal._nbEsc);
      modal.remove();
    }
    if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") window.NBM2.syncBodyScrollLock();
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
    const dock = document.getElementById("nbPersonalizationDock");
    if (dock && typeof window.nbBuildPersonalizationDockHtml === "function") {
      dock.outerHTML = window.nbBuildPersonalizationDockHtml();
      return;
    }
    const card = document.getElementById("nbAllergenShieldBar");
    if (card) {
      card.outerHTML = renderAllergenShieldBarHtml();
      return;
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function syncQuickHealthAllergens(nextList) {
    try {
      const raw = localStorage.getItem("nb_m2_quick_health_v1");
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === "object") {
          obj.allergens = nextList;
          if (window.NBM2 && typeof window.NBM2.saveQuickHealth === "function") {
            window.NBM2.saveQuickHealth(obj);
          } else {
            localStorage.setItem("nb_m2_quick_health_v1", JSON.stringify(obj));
          }
        }
      }
    } catch (_) {}
  }

  window.nbToggleQuickAllergen = function (key) {
    const _role = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_role === "seller" || _role === "owner" || _role === "staff") {
      if (typeof window.showToast === "function") {
        window.showToast(tr5("Tài khoản Seller/Staff không sử dụng hồ sơ dị ứng cá nhân.", "Seller/Staff accounts do not use personal allergy profiles.", "商家/员工账号不使用个人过敏原档案。", "판매자/직원 계정은 개인 알레르기 프로필을 사용하지 않습니다.", "店舗/スタッフアカウントは個人アレルギー設定を使用しません。"), "warn");
      }
      return;
    }
    const curMerged = getMergedAllergens();
    const wasActive = curMerged.includes(key);
    _quickAllergens = loadQuickAllergens();
    const idx = _quickAllergens.indexOf(key);
    if (wasActive) {
      if (idx >= 0) _quickAllergens.splice(idx, 1);
    } else if (idx < 0) {
      _quickAllergens.push(key);
    }
    const saved = saveQuickAllergens(_quickAllergens);
    if (Array.isArray(saved)) _quickAllergens = saved;

    const st = getState();
    const stripKey = (arr) => arr.filter(
      (x) => x !== key && !(x === "seafood" && (key === "fish" || key === "shellfish"))
    );
    if (st) {
      if (st.health && Array.isArray(st.health.allergens) && wasActive) {
        st.health.allergens = stripKey(st.health.allergens);
      }
      if (st.profile && Array.isArray(st.profile.allergens) && wasActive) {
        st.profile.allergens = stripKey(st.profile.allergens);
      }
    }
    const nextMerged = getMergedAllergens();
    if (st) {
      if (!st.health) st.health = {};
      st.health.allergens = nextMerged;
    }
    syncQuickHealthAllergens(nextMerged);
    if (typeof window.nbInvalidateFilterCache === "function") window.nbInvalidateFilterCache();
    try {
      window.dispatchEvent(new CustomEvent("nb:health:allergens-updated", { detail: { allergens: nextMerged, source: "dock" } }));
    } catch (_) {}
    if (st && st.route === "shop") {
      const dock = document.getElementById("nbPersonalizationDock");
      if (dock && typeof window.nbBuildPersonalizationDockHtml === "function") {
        dock.outerHTML = window.nbBuildPersonalizationDockHtml();
      }
      if (st.onlyFit && typeof window.nbRefreshShopGrid === "function") {
        window.nbRefreshShopGrid();
      } else {
        decorateProductCardsWithAllergenPills();
      }
      if (typeof window.nbRefreshSmartCombosSection === "function") window.nbRefreshSmartCombosSection();
      if (typeof window.nbRefreshTimeOfDayStrip === "function") window.nbRefreshTimeOfDayStrip();
      return;
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbClearQuickAllergens = function () {
    _quickAllergens = [];
    saveQuickAllergens([]);
    const st = getState();
    if (st) {
      if (st.health) st.health.allergens = [];
      if (st.profile && Array.isArray(st.profile.allergens)) st.profile.allergens = [];
    }
    syncQuickHealthAllergens([]);
    if (typeof window.nbInvalidateFilterCache === "function") window.nbInvalidateFilterCache();
    try {
      window.dispatchEvent(new CustomEvent("nb:health:allergens-updated", { detail: { allergens: [], source: "dock" } }));
    } catch (_) {}
    if (st && st.route === "shop") {
      const dock = document.getElementById("nbPersonalizationDock");
      if (dock && typeof window.nbBuildPersonalizationDockHtml === "function") {
        dock.outerHTML = window.nbBuildPersonalizationDockHtml();
      }
      if (st.onlyFit && typeof window.nbRefreshShopGrid === "function") {
        window.nbRefreshShopGrid();
      } else {
        decorateProductCardsWithAllergenPills();
      }
      if (typeof window.nbRefreshSmartCombosSection === "function") window.nbRefreshSmartCombosSection();
      if (typeof window.nbRefreshTimeOfDayStrip === "function") window.nbRefreshTimeOfDayStrip();
      return;
    }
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
                return false;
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
                return false;
              }
            }
          }
        }
        return origAddToCart.apply(this, arguments);
      };
      wrappedAdd.__nbShieldPatched = true;
      window.addToCart = wrappedAdd;
    }

    // 3. Register Allergen Shield into unified #nbPersonalizationDock
    if (window.NBM2) {
      window.NBM2._renderAllergenTab = renderAllergenShieldBarHtml;
    }
    if (typeof window.renderShop === "function" && !window.renderShop.__nbDockPatched) {
      const prevShop = window.renderShop;
      const wrappedShop = function () {
        let html = prevShop.apply(this, arguments) || "";
        const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
        if (_r === "seller" || _r === "owner" || _r === "staff") return html;
        // Compact 2-button USP quick-access pill bar right before #nbPromoBannerBox (aligned cleanly inside #catalog)
        if (html.indexOf("nbUspQuickBar") === -1 && typeof window.nbBuildUspQuickBarHtml === "function") {
          const promoAnchor = '<div id="nbPromoBannerBox"';
          const promoPos = html.indexOf(promoAnchor);
          if (promoPos !== -1) {
            html = html.slice(0, promoPos) + window.nbBuildUspQuickBarHtml() + "\n" + html.slice(promoPos);
          }
        }
        const dock = typeof window.nbBuildPersonalizationDockHtml === "function"
          ? window.nbBuildPersonalizationDockHtml()
          : renderAllergenShieldBarHtml();
        const anchor = '<div id="nbShopGridArea"';
        let idx = html.indexOf(anchor);
        if (idx === -1) idx = html.indexOf('<div id="nbMenuGridHeading"');
        if (idx !== -1) {
          return html.slice(0, idx) + dock + "\n" + html.slice(idx);
        }
        return html + dock;
      };
      wrappedShop.__nbDockPatched = true;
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

    // 5. Inject Healthy Streak Card in renderDiary & renderAccount (Buyer only)
    ["renderDiary", "renderAccount"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__nbStreakPatched) {
        const prev = window[fnName];
        const wrapped = function () {
          const html = prev.apply(this, arguments) || "";
          const role = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
          if (fnName === "renderAccount" && (role === "seller" || role === "owner" || role === "staff")) return html;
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

    window.addEventListener("nb:health:allergens-updated", () => {
      _quickAllergens = loadQuickAllergens();
      _shieldOpen = getMergedAllergens().length > 0;
    });
    if (window.NBM2 && typeof window.NBM2.onAfterRender === "function") {
      window.NBM2.onAfterRender(() => decorateProductCardsWithAllergenPills());
    } else {
      window.addEventListener("nb:products-rendered", decorateProductCardsWithAllergenPills);
    }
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


/* === Unified Personalization Dock (#nbPersonalizationDock) === */
(function () {
  "use strict";
  if (window.__nbDockInit) return;
  window.__nbDockInit = true;
  let _activeTab = ""; // "" | "tdee" | "allergen" | "planner"

  let _plannerLazyLoading = false;
  let _tdeeLazyLoading = false;
  function refreshDockNow() {
    const dock = document.getElementById("nbPersonalizationDock");
    if (dock && typeof window.nbBuildPersonalizationDockHtml === "function") {
      dock.outerHTML = window.nbBuildPersonalizationDockHtml();
    }
  }

  function ensureTdeeReadyAndRefresh() {
    const M2 = window.NBM2;
    if (M2 && typeof M2._renderQuickTdeeTab === "function") return;
    if (typeof window.nbEnsureCheckoutFlow === "function" && !_tdeeLazyLoading) {
      _tdeeLazyLoading = true;
      window.nbEnsureCheckoutFlow()
        .then(() => { _tdeeLazyLoading = false; refreshDockNow(); })
        .catch(() => { _tdeeLazyLoading = false; refreshDockNow(); });
    }
  }

  function ensurePlannerReadyAndRefresh() {
    const M2 = window.NBM2;
    if (M2 && typeof M2._renderMealPlannerTab === "function") return;
    if (typeof window.nbEnsureNutritionAi === "function" && !_plannerLazyLoading) {
      _plannerLazyLoading = true;
      window.nbEnsureNutritionAi()
        .then(() => { _plannerLazyLoading = false; refreshDockNow(); })
        .catch(() => { _plannerLazyLoading = false; refreshDockNow(); });
    }
  }

  window.nbTogglePersonalizationTab = function (tab) {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return;
    _activeTab = _activeTab === tab ? "" : tab;
    refreshDockNow();
    if (_activeTab === "tdee") ensureTdeeReadyAndRefresh();
    if (_activeTab === "planner") ensurePlannerReadyAndRefresh();
    if (!document.getElementById("nbPersonalizationDock") && typeof window.renderAll === "function") {
      window.renderAll();
    }
  };

  window.nbOpenPersonalizationTab = function (tab) {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return;
    _activeTab = tab || "";
    refreshDockNow();
    if (_activeTab === "tdee") ensureTdeeReadyAndRefresh();
    if (_activeTab === "planner") ensurePlannerReadyAndRefresh();
    if (!document.getElementById("nbPersonalizationDock") && typeof window.renderAll === "function") {
      window.renderAll();
    }
  };

  window.nbJumpToDockTdee = function () {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return;
    if (_activeTab !== "tdee") window.nbOpenPersonalizationTab("tdee");
    else ensureTdeeReadyAndRefresh();
    const dock = document.getElementById("nbPersonalizationDock");
    if (dock && typeof dock.scrollIntoView === "function") {
      dock.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  window.nbBuildPersonalizationDockHtml = function () {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return "";
    const M2 = window.NBM2;
    const t5 = M2 ? M2.tr5 : (vi, en) => en || vi;
    const hm = M2 && typeof M2.getHealthMetrics === "function" ? M2.getHealthMetrics() : { hasProfile: false };
    const allergens = M2 && typeof M2.getMergedAllergens === "function" ? M2.getMergedAllergens() : [];

    const hasTdee = !!(M2 && typeof M2._renderQuickTdeeTab === "function");
    const hasAllergen = !!(M2 && typeof M2._renderAllergenTab === "function");
    const hasPlanner = !!(M2 && typeof M2._renderMealPlannerTab === "function");

    let activeBody = "";
    if (_activeTab === "tdee") {
      if (hasTdee) {
        activeBody = M2._renderQuickTdeeTab();
      } else {
        activeBody = `<div class="py-3 text-center text-xs text-[#526348]">⏳ ${t5("Đang tải Công cụ tính nhanh BMI/TDEE...", "Loading Quick BMI/TDEE Calculator...", "正在加载快速 BMI/TDEE 测算...", "빠른 BMI/TDEE 계산기 로딩 중...", "クイックBMI/TDEE計算を読み込み中...")}</div>`;
      }
    } else if (_activeTab === "allergen" && hasAllergen) activeBody = M2._renderAllergenTab(true);
    else if (_activeTab === "planner") {
      if (hasPlanner) {
        activeBody = M2._renderMealPlannerTab(true);
      } else {
        activeBody = `<div class="py-3 text-center text-xs text-[#526348]">⏳ ${t5("Đang tải Lập thực đơn Ngân sách...", "Loading Budget Meal Planner...", "正在加载预算配餐...", "예산 식단 플래너 로딩 중...", "予算プランナーを読み込み中...")}</div>`;
      }
    }

    return `
      <section id="nbPersonalizationDock" class="relative z-10 mb-4 rounded-2xl border border-[#d6e2cf] bg-white/90 px-3.5 py-2.5 shadow-2xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mr-1">
              ${t5("Cá nhân hóa:", "Personalize:", "个性化:", "맞춤 설정:", "パーソナライズ:")}
            </span>
            <button type="button" onclick="nbTogglePersonalizationTab('tdee')" data-active="${_activeTab === 'tdee'}"
              class="nb-m2-chip !py-1 !px-2.5 !text-[11px] ${_activeTab === 'tdee' ? 'nb-m2-chip-accent' : ''}">
              ⚡ ${hm.hasProfile ? `${hm.target} kcal` : t5("Tính nhanh TDEE", "Quick TDEE", "快速TDEE", "빠른 TDEE", "TDEE計算")}
            </button>
            ${hasAllergen ? `
              <button type="button" onclick="nbTogglePersonalizationTab('allergen')" data-active="${_activeTab === 'allergen'}"
                class="nb-m2-chip !py-1 !px-2.5 !text-[11px] ${_activeTab === 'allergen' ? 'nb-m2-chip-accent' : ''}">
                🛡️ ${t5("Dị ứng", "Allergens", "过敏原", "알레르기", "アレルゲン")}${allergens.length ? ` (${allergens.length})` : ""}
              </button>` : ""}
            <button type="button" onclick="nbTogglePersonalizationTab('planner')" data-active="${_activeTab === 'planner'}"
              class="nb-m2-chip !py-1 !px-2.5 !text-[11px] ${_activeTab === 'planner' ? 'nb-m2-chip-accent' : ''}">
              🍱 ${t5("Thực đơn Ngân sách", "Budget Planner", "预算配餐", "예산 식단", "予算プランナー")}
            </button>
          </div>
          ${_activeTab ? `
            <button type="button" onclick="nbTogglePersonalizationTab('${_activeTab}')" class="text-[11px] font-semibold text-[#526348] hover:text-[#234d38] cursor-pointer">
              ${t5("Thu gọn ▲", "Collapse ▲", "收起 ▲", "접기 ▲", "閉じる ▲")}
            </button>` : ""}
        </div>
        ${activeBody ? `<div class="mt-3 border-t border-dashed border-[#dce2d4] pt-3">${activeBody}</div>` : ""}
      </section>`;
  };

  function mountHeaderVisualSearchStub() {
    const input = document.getElementById("headerSearch");
    if (!input || !input.parentElement) return;
    input.classList.add("nb-has-vision-btn");
    const M2 = window.NBM2;
    const label = M2 && typeof M2.tr5 === "function"
      ? M2.tr5("Tìm món bằng ảnh chụp (AI Vision)", "Search menu by food photo (AI Vision)", "拍照识食搜菜品（AI视觉）", "사진으로 메뉴 검색", "写真でメニューを検索")
      : "Search menu by food photo (AI Vision)";
    let btn = document.getElementById("nbVisualSearchBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "nbVisualSearchBtn";
      btn.type = "button";
      btn.setAttribute("data-nb-vision-stub", "1");
      btn.className = "nb-vision-cam-btn";
      btn.innerHTML = `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;
      btn.addEventListener("click", async (ev) => {
        if (btn._nbRealVisionBound) return;
        ev.preventDefault();
        ev.stopPropagation();
        btn.setAttribute("aria-busy", "true");
        try {
          if (typeof window.nbEnsureNutritionAi === "function") await window.nbEnsureNutritionAi();
        } finally {
          btn.removeAttribute("aria-busy");
        }
        const fi = document.getElementById("nbVisualSearchFile");
        if (fi) fi.click();
      });
      input.parentElement.appendChild(btn);
    }
    btn.title = label;
    btn.setAttribute("aria-label", label);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountHeaderVisualSearchStub);
  } else {
    mountHeaderVisualSearchStub();
  }
  if (window.NBM2 && typeof window.NBM2.onLanguageChange === "function") {
    window.NBM2.onLanguageChange(mountHeaderVisualSearchStub);
  }

  window.nbBuildUspQuickBarHtml = function () {
    const _r = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_r === "seller" || _r === "owner" || _r === "staff") return "";
    const M2 = window.NBM2;
    const t5 = M2 ? M2.tr5 : (vi, en) => en || vi;
    return `
      <div id="nbUspQuickBar" class="relative z-10 mb-5">
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#d6e2cf] bg-white/95 px-3.5 py-2 shadow-2xs">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#526348]">
            ✨ ${t5("Trợ lý Ăn Lành 1 chạm:", "1-Tap Clean-Eating Tools:", "一键轻食助手:", "원터치 클린식단 도구:", "ワンタップ栄養ツール:")}
          </span>
          <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button id="nbOpenFridgeChefBtn" type="button"
              class="nb-m2-chip !py-1 !px-3 !text-xs !border-emerald-600/40 !bg-emerald-50 !text-[#173727] hover:!bg-emerald-100">
              🍳 ${t5("Đầu bếp AI (Chụp nguyên liệu)", "AI Fridge Chef", "AI冰箱大厨", "AI 냉장고 셰프", "AI冷蔵庫シェフ")}
            </button>
            <button id="nbOpenCheatRescueBtn" type="button" onclick="nbOpenCheatRescue()"
              class="nb-m2-chip !py-1 !px-3 !text-xs !border-orange-500/40 !bg-orange-50 !text-[#9a3412] hover:!bg-orange-100">
              🚑 ${t5("Cứu cánh bữa lỡ", "Cheat-Meal Rescue", "大餐急救平衡", "치팅데이 구조", "チート食リカバリー")}
            </button>
          </div>
        </div>
      </div>`;
  };

  let _fridgeChefPromise = null;
  function waitForOpenFridgeChef(maxMs) {
    return new Promise((resolve, reject) => {
      if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
        resolve();
        return;
      }
      const deadline = Date.now() + (maxMs || 4000);
      const t = setInterval(() => {
        if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
          clearInterval(t);
          resolve();
        } else if (Date.now() >= deadline) {
          clearInterval(t);
          reject(new Error("Timed out waiting for nb-fridge-chef.js"));
        }
      }, 40);
    });
  }

  window.nbEnsureFridgeChef = function () {
    if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
      return Promise.resolve();
    }
    if (_fridgeChefPromise) return _fridgeChefPromise;
    _fridgeChefPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src*="nb-fridge-chef.js"]');
      if (existing) {
        waitForOpenFridgeChef(1200)
          .then(resolve)
          .catch(() => {
            // Earlier script tag may have executed before window.NBM2 was ready; reload cleanly.
            try { existing.remove(); } catch (_) {}
            const s = document.createElement("script");
            s.src = "./features/nb-fridge-chef.js?v=20261219f";
            s.async = true;
            s.onload = () => waitForOpenFridgeChef(4000).then(resolve).catch((err) => {
              _fridgeChefPromise = null;
              reject(err);
            });
            s.onerror = () => {
              _fridgeChefPromise = null;
              reject(new Error("Failed to load nb-fridge-chef.js"));
            };
            document.head.appendChild(s);
          });
        return;
      }
      const s = document.createElement("script");
      s.src = "./features/nb-fridge-chef.js?v=20261219f";
      s.async = true;
      s.onload = () => {
        waitForOpenFridgeChef(4000).then(resolve).catch((err) => {
          _fridgeChefPromise = null;
          reject(err);
        });
      };
      s.onerror = () => {
        _fridgeChefPromise = null;
        reject(new Error("Failed to load nb-fridge-chef.js"));
      };
      document.head.appendChild(s);
    });
    return _fridgeChefPromise;
  };

  window.nbOpenFridgeChef = function () {
    const btns = [document.getElementById("nbTopFridgeChefBtn"), document.getElementById("nbOpenFridgeChefBtn")].filter(Boolean);
    btns.forEach((b) => b.setAttribute("aria-busy", "true"));
    window.nbEnsureFridgeChef()
      .then(() => {
        btns.forEach((b) => b.removeAttribute("aria-busy"));
        if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
          window.NBM2.openFridgeChef();
        } else {
          console.warn("[nbOpenFridgeChef] NBM2.openFridgeChef unavailable after script load");
        }
      })
      .catch((err) => {
        console.warn("[nbOpenFridgeChef]", err);
        btns.forEach((b) => b.removeAttribute("aria-busy"));
        if (typeof window.showToast === "function") {
          const M2 = window.NBM2;
          const msg = M2 ? M2.tr5("Không thể tải Đầu bếp AI.", "Could not load AI Fridge Chef.", "无法加载 AI 冰箱大厨。", "AI 냉장고 셰프를 불러올 수 없습니다.", "AI冷蔵庫シェフを読み込めません。") : "Could not load AI Fridge Chef.";
          window.showToast(msg, "error");
        }
      });
  };

  let _cheatRescuePromise = null;
  window.nbEnsureCheatRescue = function () {
    if (window.NBM2 && typeof window.NBM2.openCheatRescue === "function") {
      return Promise.resolve();
    }
    if (_cheatRescuePromise) return _cheatRescuePromise;
    _cheatRescuePromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "./features/nb-cheat-rescue.js?v=20261219f";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        _cheatRescuePromise = null;
        reject(new Error("Failed to load nb-cheat-rescue.js"));
      };
      document.head.appendChild(s);
    });
    return _cheatRescuePromise;
  };

  window.nbOpenCheatRescue = function () {
    const btn = document.getElementById("nbOpenCheatRescueBtn");
    if (btn) btn.setAttribute("aria-busy", "true");
    window.nbEnsureCheatRescue()
      .then(() => {
        if (btn) btn.removeAttribute("aria-busy");
        if (window.NBM2 && typeof window.NBM2.openCheatRescue === "function") {
          window.NBM2.openCheatRescue();
        }
      })
      .catch(() => {
        if (btn) btn.removeAttribute("aria-busy");
        if (typeof window.showToast === "function") {
          const M2 = window.NBM2;
          const msg = M2 ? M2.tr5("Không thể tải Cứu cánh bữa lỡ.", "Could not load Cheat-Meal Rescue.", "无法加载大餐急救模块。", "치팅데이 구조 모듈을 불러올 수 없습니다.", "チート食リカバリーを読み込めません。") : "Could not load Cheat-Meal Rescue.";
          window.showToast(msg, "error");
        }
      });
  };
})();
