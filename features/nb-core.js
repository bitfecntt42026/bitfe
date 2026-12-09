/* ============================================================================
 * NourishBitfe Organics — Core Bundle (nb-core.js)
 * Consolidates: nb-m2-core.js + nb-ux-shortcuts.js + nb-share-a11y.js
 * Includes:
 *   - NBM2 Core Bus, 5-language helper, pre-computed search index cache
 *   - Unified 7-key Allergen source of truth + legacy "seafood" migration
 *   - Unified Quick Health sync (NBM2.saveQuickHealth + State.health + State.profile.target_kcal)
 *   - Eco Mode controller (nb_eco_mode_v1)
 *   - Global keyboard shortcuts (/, ?, Esc, Alt+1..6) — duplicate scroll bar removed
 *   - Shareable compare URL (#/compare/1-3-5) & Accessibility (skip link, live region)
 * ============================================================================ */
(function () {
  "use strict";

  /* --------------------------------------------------------------------------
   * 1. NBM2 CORE BUS
   * -------------------------------------------------------------------------- */
  if (!(window.NBM2 && window.NBM2.__loaded)) {
    const QUICK_HEALTH_KEY = "nb_m2_quick_health_v1";
    const QUICK_ALLERGEN_KEY = "nb_quick_allergens_v1";
    const ECO_MODE_KEY = "nb_eco_mode_v1";
    const ALLERGEN_KEYS = ["fish", "shellfish", "nuts", "dairy", "egg", "gluten", "soy"];
    const ALLERGEN_SET = new Set(ALLERGEN_KEYS);

    function lang() {
      return (window.State && window.State.language) || localStorage.getItem("nourish_language") || "vi";
    }

    function tr5(vi, en, zh, ko, ja) {
      const l = lang();
      if (l === "ja") return ja || en || vi;
      if (l === "ko") return ko || en || vi;
      if (l === "zh") return zh || en || vi;
      if (l === "en") return en || vi;
      return vi;
    }

    function stripVN(str) {
      if (!str) return "";
      return String(str)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    function levenshtein1(a, b) {
      if (a === b) return 0;
      const la = a.length, lb = b.length;
      if (Math.abs(la - lb) > 1) return 2;
      let i = 0, j = 0, edits = 0;
      while (i < la && j < lb) {
        if (a[i] === b[j]) { i++; j++; }
        else {
          edits++;
          if (edits > 1) return 2;
          if (la > lb) i++;
          else if (lb > la) j++;
          else { i++; j++; }
        }
      }
      if (i < la || j < lb) edits++;
      return edits;
    }

    function fuzzyTokenMatch(hayNorm, hayWords, tokenNorm) {
      if (!tokenNorm) return true;
      if (hayNorm.includes(tokenNorm)) return true;
      if (tokenNorm.length >= 4) {
        for (let i = 0; i < hayWords.length; i++) {
          const w = hayWords[i];
          if (w.length < 3) continue;
          if (w.startsWith(tokenNorm) || levenshtein1(w, tokenNorm) <= 1) return true;
        }
      }
      return false;
    }

    // Pre-computed search index cache keyed by products array reference & length
    let _searchCacheRef = null;
    let _searchCacheLen = -1;
    let _searchCacheMap = new Map();

    function buildProductSearchEntry(p) {
      const nameRaw = [p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja].filter(Boolean).join(" ");
      const extraRaw = [
        p.description_vi, p.description_en, p.description_zh, p.description_ko, p.description_ja,
        p.ingredients_vi, p.ingredients_en, p.ingredients_zh, p.ingredients_ko, p.ingredients_ja,
        p.vitamins_vi, p.vitamins_en, p.vitamins_zh, p.vitamins_ko, p.vitamins_ja,
        p.category
      ].filter(Boolean).join(" ");
      const nameNorm = stripVN(nameRaw);
      const fullNorm = stripVN(nameRaw + " " + extraRaw);
      const rawLower = (nameRaw + " " + extraRaw).toLowerCase();
      return {
        nameNorm,
        nameWords: nameNorm ? nameNorm.split(" ") : [],
        fullNorm,
        rawLower,
        words: fullNorm ? fullNorm.split(" ") : []
      };
    }

    function getProductSearchIndex(p) {
      if (!p) return { nameNorm: "", nameWords: [], fullNorm: "", rawLower: "", words: [] };
      const st = window.State;
      const prods = st && Array.isArray(st.products) ? st.products : null;
      if (prods && (_searchCacheRef !== prods || _searchCacheLen !== prods.length)) {
        _searchCacheRef = prods;
        _searchCacheLen = prods.length;
        _searchCacheMap = new Map();
      }
      const key = p.id != null ? p.id : p;
      let entry = _searchCacheMap.get(key);
      if (!entry) {
        entry = buildProductSearchEntry(p);
        _searchCacheMap.set(key, entry);
      }
      return entry;
    }

    function invalidateSearchIndex() {
      _searchCacheRef = null;
      _searchCacheLen = -1;
      _searchCacheMap.clear();
    }

    // Unified 7-key Allergen normalization & legacy "seafood" migration
    function normalizeAllergenList(list) {
      if (!Array.isArray(list)) return [];
      const out = [];
      const seen = new Set();
      for (let i = 0; i < list.length; i++) {
        const k = String(list[i] || "").trim().toLowerCase();
        if (k === "seafood") {
          ["fish", "shellfish"].forEach((mapped) => {
            if (!seen.has(mapped)) { seen.add(mapped); out.push(mapped); }
          });
        } else if (ALLERGEN_SET.has(k) && !seen.has(k)) {
          seen.add(k);
          out.push(k);
        }
      }
      return out;
    }

    function migrateAllergenStorage() {
      try {
        const rawQuick = localStorage.getItem(QUICK_ALLERGEN_KEY);
        if (rawQuick) {
          const parsed = JSON.parse(rawQuick);
          if (Array.isArray(parsed) && parsed.includes("seafood")) {
            localStorage.setItem(QUICK_ALLERGEN_KEY, JSON.stringify(normalizeAllergenList(parsed)));
          }
        }
      } catch (_) {}
      try {
        const rawH = localStorage.getItem(QUICK_HEALTH_KEY);
        if (rawH) {
          const parsedH = JSON.parse(rawH);
          if (parsedH && Array.isArray(parsedH.allergens) && parsedH.allergens.includes("seafood")) {
            parsedH.allergens = normalizeAllergenList(parsedH.allergens);
            localStorage.setItem(QUICK_HEALTH_KEY, JSON.stringify(parsedH));
          }
        }
      } catch (_) {}
    }

    function getQuickAllergens() {
      try {
        const arr = JSON.parse(localStorage.getItem(QUICK_ALLERGEN_KEY) || "[]");
        return normalizeAllergenList(arr);
      } catch (_) {
        return [];
      }
    }

    function saveQuickAllergens(arr) {
      const clean = normalizeAllergenList(arr);
      try { localStorage.setItem(QUICK_ALLERGEN_KEY, JSON.stringify(clean)); } catch (_) {}
      return clean;
    }

    function getMergedAllergens() {
      const out = new Set(getQuickAllergens());
      try {
        const st = window.State;
        if (st && st.profile && Array.isArray(st.profile.allergens)) {
          normalizeAllergenList(st.profile.allergens).forEach((k) => out.add(k));
        }
        if (st && st.health && Array.isArray(st.health.allergens)) {
          normalizeAllergenList(st.health.allergens).forEach((k) => out.add(k));
        }
      } catch (_) {}
      return Array.from(out);
    }

    function productHasUserAllergen(p, customAllergens) {
      if (!p) return false;
      const userList = Array.isArray(customAllergens)
        ? normalizeAllergenList(customAllergens)
        : getMergedAllergens();
      if (!userList.length) return false;
      let prodList = [];
      if (typeof window.nbAllergens === "function") {
        prodList = normalizeAllergenList(window.nbAllergens(p));
      } else if (Array.isArray(p.allergens_declared)) {
        prodList = normalizeAllergenList(p.allergens_declared);
      }
      return prodList.some((k) => userList.includes(k));
    }

    const ALLERGEN_LABEL_MAP = {
      fish: () => tr5("Cá", "Fish", "鱼类", "생선", "魚"),
      shellfish: () => tr5("Tôm/Hải sản", "Shellfish", "虾/贝类", "갑각류/해산물", "甲殻類・貝類"),
      nuts: () => tr5("Hạt/Đậu phộng", "Nuts", "坚果/花生", "견과류/땅콩", "ナッツ・ピーナッツ"),
      dairy: () => tr5("Sữa", "Dairy", "乳制品", "유제품", "乳製品"),
      egg: () => tr5("Trứng", "Egg", "蛋类", "계란", "卵"),
      gluten: () => tr5("Gluten", "Gluten", "麸质", "글루텐", "グルテン"),
      soy: () => tr5("Đậu nành", "Soy", "大豆", "대두", "大豆")
    };

    function formatAllergenLabels(keys) {
      return normalizeAllergenList(keys)
        .map((k) => (ALLERGEN_LABEL_MAP[k] ? ALLERGEN_LABEL_MAP[k]() : k))
        .join(", ");
    }

    const eventLog = [];
    function emit3DEvent(name, detail) {
      const payload = Object.assign({ timestamp: Date.now(), source: "M2" }, detail || {});
      eventLog.push({ name, detail: payload });
      if (eventLog.length > 50) eventLog.shift();
      try {
        window.dispatchEvent(new CustomEvent(name, { detail: payload, bubbles: true }));
      } catch (_) {}
      return payload;
    }

    function getState() {
      try { return typeof State !== "undefined" ? State : window.State; } catch (_) { return window.State; }
    }

    function prodName(p) {
      if (!p) return "";
      if (typeof window.trf === "function") return window.trf(p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja);
      const l = lang();
      return p["name_" + l] || p.name_en || p.name_vi || "";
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
      return new Intl.NumberFormat("vi-VN").format(Math.round(Number(v) || 0)) + "đ";
    }

    function effectivePrice(p) {
      if (!p) return 0;
      if (typeof window.nbExpiryInfo === "function") {
        try { return Number(window.nbExpiryInfo(p).effectivePrice) || Number(p.price_vnd) || 0; } catch (_) {}
      }
      return Number(p.price_vnd) || 0;
    }

    function isOrganicProduct(p) {
      if (!p) return false;
      if (p.is_organic === true || p.nutrition_verified === true) return true;
      const raw = [
        p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja,
        p.description_vi, p.description_en, p.ingredients_vi, p.ingredients_en,
        p.origin_vi, p.origin_en
      ].filter(Boolean).join(" ");
      const norm = stripVN(raw);
      return /(huu co|organic|usda|bio|vietgap|globalgap|sach|thien nhien|有机|유기농|オーガニック)/i.test(norm) ||
        /(有机|유기농|オーガニック)/.test(raw);
    }

    function getProductMacros(p) {
      if (!p) return { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 };
      return {
        kcal: Number(p.calories_kcal) || 0,
        protein: Number(p.protein_g) || 0,
        carbs: Number(p.carbohydrate_g ?? p.carbs_g ?? p.carb_g) || 0,
        fat: Number(p.fat_g) || 0,
        fiber: Number(p.fiber_g) || 0,
        sugar: Number(p.sugar_g) || 0,
        sodium: Number(p.sodium_mg) || 0
      };
    }

    function loadQuickHealth() {
      try {
        const raw = localStorage.getItem(QUICK_HEALTH_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    function saveQuickHealth(data) {
      const clean = Object.assign({}, data || {});
      if (Array.isArray(clean.allergens)) {
        clean.allergens = normalizeAllergenList(clean.allergens);
      }
      try { localStorage.setItem(QUICK_HEALTH_KEY, JSON.stringify(clean)); } catch (_) {}
      if (window.State) {
        window.State.health = Object.assign({}, window.State.health || {}, clean);
        window.State.healthResult = Object.assign({}, window.State.healthResult || {}, {
          bmi: Number(clean.bmi).toFixed(1),
          bmr: clean.bmr,
          tdee: clean.tdee,
          goal: clean.goal,
          target: clean.target,
          allergens: clean.allergens || (window.State.health && window.State.health.allergens) || []
        });
        if (window.State.profile && clean.target) {
          window.State.profile.target_kcal = Number(clean.target);
        }
      }
      emit3DEvent("nb:health:updated", clean);
    }

    function getHealthMetrics() {
      const st = window.State || {};
      const h = (st.health && (st.health.target || st.health.tdee || st.health.bmi)) ? st.health : null;
      const r = (st.healthResult && (st.healthResult.target || st.healthResult.tdee || st.healthResult.bmi)) ? st.healthResult : null;
      const q = loadQuickHealth();
      const src = r || h || q;
      if (!src) {
        return { hasProfile: false, bmi: null, tdee: null, target: null, goal: "keep", allergens: [] };
      }
      const bmi = Number(src.bmi) || null;
      const tdee = Number(src.tdee) || null;
      const goal = src.goal || (bmi && bmi >= 25 ? "lose" : bmi && bmi < 18.5 ? "gain" : "keep");
      const target = Number(src.target) || (tdee ? Math.round(tdee * ({ lose: 0.85, keep: 1, gain: 1.12 }[goal] || 1)) : 1800);
      const allergens = normalizeAllergenList(
        Array.isArray(src.allergens)
          ? src.allergens
          : (st.health && Array.isArray(st.health.allergens) ? st.health.allergens : [])
      );
      return {
        hasProfile: !!(bmi || tdee || target),
        bmi,
        tdee: tdee || target,
        target,
        goal,
        weight: Number(src.weight) || null,
        height: Number(src.height) || null,
        allergens
      };
    }

    function computeQuickBmiTdee(heightCm, weightKg, goal, activity) {
      const h = Math.max(120, Math.min(230, Number(heightCm) || 168));
      const w = Math.max(30, Math.min(200, Number(weightKg) || 60));
      const act = Number(activity) || 1.375;
      const bmi = +(w / ((h / 100) * (h / 100))).toFixed(1);
      const bmr = Math.round(10 * w + 6.25 * h - 5 * 28 + 5);
      const tdee = Math.round(bmr * act);
      const g = goal || (bmi >= 25 ? "lose" : bmi < 18.5 ? "gain" : "keep");
      const factor = g === "lose" ? 0.84 : g === "gain" ? 1.12 : 1.0;
      const target = Math.max(1200, Math.round(tdee * factor));
      return { height: h, weight: w, activity: act, bmi, bmr, tdee, goal: g, target, updatedAt: Date.now() };
    }

    // Eco Mode Controller
    function isEcoMode() {
      try { return localStorage.getItem(ECO_MODE_KEY) === "1"; } catch (_) { return false; }
    }

    function applyEcoClass(on) {
      if (document.documentElement) {
        document.documentElement.classList.toggle("nb-eco-mode", !!on);
      }
      const btn = document.getElementById("nbEcoModeBtn");
      if (btn) {
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.dataset.active = on ? "true" : "false";
        const lbl = btn.querySelector("[data-nb-eco-label]");
        if (lbl) {
          lbl.textContent = on
            ? tr5("Nhẹ: BẬT", "Eco: ON", "节能: 开", "에코: 켜짐", "エコ: ON")
            : tr5("Chế độ Nhẹ", "Eco Mode", "轻量模式", "에코 모드", "エコモード");
        }
      }
    }

    function setEcoMode(on) {
      const flag = !!on;
      try { localStorage.setItem(ECO_MODE_KEY, flag ? "1" : "0"); } catch (_) {}
      applyEcoClass(flag);
      emit3DEvent("nb:eco-changed", { eco: flag });
      if (window.NB3D && typeof window.NB3D.setEcoMode === "function") {
        try { window.NB3D.setEcoMode(flag); } catch (_) {}
      }
      if (window.NBFood3D && typeof window.NBFood3D.setEcoMode === "function") {
        try { window.NBFood3D.setEcoMode(flag); } catch (_) {}
      }
      return flag;
    }

    function toggleEcoMode() {
      const next = !isEcoMode();
      setEcoMode(next);
      if (typeof window.showToast === "function") {
        window.showToast(
          next
            ? tr5("Đã bật Chế độ Nhẹ (tắt 3D nền & hiệu ứng nghiêng, vẫn mở được 3D 360°).", "Eco Mode ON (background 3D & tilt disabled; 3D 360° still works).", "已开启轻量模式（关闭背景3D与倾斜，3D 360°仍可用）。", "에코 모드 켜짐 (배경 3D/틸트 중지, 3D 360°는 사용 가능).", "エコモードON（背景3Dと傾きを停止、3D 360°は利用可能）。")
            : tr5("Đã tắt Chế độ Nhẹ — bật lại đồ họa 3D đầy đủ.", "Eco Mode OFF — full 3D graphics restored.", "已关闭轻量模式 — 恢复完整3D效果。", "에코 모드 꺼짐 — 전체 3D 그래픽 복원.", "エコモードOFF — 3Dグラフィックを再開。"),
          "info"
        );
      }
      return next;
    }

    // Post-render hook pipeline (coalesced per microtask to prevent double-firing)
    const postRenderHooks = [];
    let renderWrapped = false;
    let postRenderScheduled = false;
    let pendingPostRoute = null;
    let pendingPostDetail = null;

    function flushPostRenderHooks() {
      postRenderScheduled = false;
      const route = pendingPostRoute || (window.State ? window.State.route : "shop");
      const detail = pendingPostDetail || {};
      pendingPostRoute = null;
      pendingPostDetail = null;
      for (let i = 0; i < postRenderHooks.length; i++) {
        try { postRenderHooks[i](route, detail); } catch (e) { console.error("[NBM2 postRender]", e); }
      }
    }

    function schedulePostRender(route, detail) {
      if (route) pendingPostRoute = route;
      if (detail && typeof detail === "object") {
        pendingPostDetail = Object.assign(pendingPostDetail || {}, detail);
      }
      if (postRenderScheduled) return;
      postRenderScheduled = true;
      if (typeof queueMicrotask === "function") queueMicrotask(flushPostRenderHooks);
      else Promise.resolve().then(flushPostRenderHooks);
    }

    function installRenderHook() {
      if (renderWrapped || typeof window.renderAll !== "function") return;
      renderWrapped = true;
      const origRenderAll = window.renderAll;
      window.renderAll = function () {
        const res = origRenderAll.apply(this, arguments);
        const route = window.State ? window.State.route : "shop";
        schedulePostRender(route);
        return res;
      };
    }

    function onAfterRender(fn) {
      if (typeof fn === "function") postRenderHooks.push(fn);
      installRenderHook();
    }

    // Unified language-change listener (replaces stacked selectLanguage wrappers)
    const langChangeHooks = [];
    let langWrapped = false;

    function installLangHook() {
      if (langWrapped || typeof window.selectLanguage !== "function") return;
      if (window.selectLanguage.__nbM2LangPatched) {
        langWrapped = true;
        return;
      }
      langWrapped = true;
      const origSel = window.selectLanguage;
      const wrappedSel = function () {
        const res = origSel.apply(this, arguments);
        const runHooks = () => {
          const cur = lang();
          for (let i = 0; i < langChangeHooks.length; i++) {
            try { langChangeHooks[i](cur); } catch (e) { console.error("[NBM2 langHook]", e); }
          }
        };
        Promise.resolve(res).then(runHooks);
        return res;
      };
      wrappedSel.__nbM2LangPatched = true;
      window.selectLanguage = wrappedSel;
    }

    function onLanguageChange(fn) {
      if (typeof fn === "function") langChangeHooks.push(fn);
      installLangHook();
    }

    function safeRerender() {
      if (typeof window.renderAll === "function" && window.State && !window.State.loading) {
        window.renderAll();
      }
    }

    function hydrateQuickHealth() {
      migrateAllergenStorage();
      const q = loadQuickHealth();
      if (q && window.State && (!window.State.health || !window.State.health.target)) {
        window.State.health = Object.assign({}, window.State.health || {}, q);
        if (window.State.profile && q.target && !window.State.profile.target_kcal) {
          window.State.profile.target_kcal = Number(q.target);
        }
      }
      applyEcoClass(isEcoMode());
    }

    function bindMachine1Hooks() {
      window.addEventListener("nb:mood-changed", (e) => {
        const mood = e && e.detail && e.detail.mood;
        if (document.body) document.body.classList.toggle("nb-m2-mood-golden", mood === "golden");
      });
      window.addEventListener("nb:products-rendered", (e) => {
        const route = (e && e.detail && e.detail.route) || (window.State ? window.State.route : "shop");
        schedulePostRender(route, (e && e.detail) || {});
      });
      window.addEventListener("nb:3d-ready", (e) => {
        eventLog.push({ name: "nb:3d-ready", detail: (e && e.detail) || {} });
        if (eventLog.length > 50) eventLog.shift();
      });
      window.addEventListener("nb:3d-snapshot", (e) => {
        eventLog.push({ name: "nb:3d-snapshot", detail: (e && e.detail) || {} });
        if (eventLog.length > 50) eventLog.shift();
      });
    }

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
          installRenderHook();
          installLangHook();
          hydrateQuickHealth();
          bindMachine1Hooks();
        });
      } else {
        installRenderHook();
        installLangHook();
        hydrateQuickHealth();
        bindMachine1Hooks();
      }

    function diagnostics() {
      const htmlOverflowX = document.documentElement ? getComputedStyle(document.documentElement).overflowX : "";
      const food3dStats = (window.NBFood3D && typeof window.NBFood3D.getStats === "function")
        ? window.NBFood3D.getStats() : null;
      const loadedModules = Object.keys(window.NBM2.modules || {});
      return {
        ok: loadedModules.length >= 3 && htmlOverflowX !== "hidden",
        version: "2.1.0",
        language: lang(),
        route: window.State ? window.State.route : null,
        modules: loadedModules,
        ecoMode: isEcoMode(),
        hasNB3D: !!window.NB3D,
        hasNBFood3D: !!window.NBFood3D,
        food3dStats,
        stickyHeaderSafe: htmlOverflowX !== "hidden",
        anchors: {
          heroCanvas: !!document.getElementById("nbHeroFoodCanvas"),
          comboCanvas: !!document.getElementById("nbCombo3dCanvas"),
          headerSearch: !!document.getElementById("headerSearch"),
          langSelector: !!document.getElementById("langSelector")
        },
        eventCount: eventLog.length
      };
    }

    window.nbToggleEcoMode = toggleEcoMode;

    window.NBM2 = {
      __loaded: true,
      version: "2.1.0",
      ALLERGEN_KEYS,
      lang,
      tr5,
      stripVN,
      fuzzyTokenMatch,
      getProductSearchIndex,
      invalidateSearchIndex,
      normalizeAllergenList,
      getQuickAllergens,
      saveQuickAllergens,
      getMergedAllergens,
      productHasUserAllergen,
      formatAllergenLabels,
      emit3DEvent,
      eventLog,
      getState,
      prodName,
      escHtml,
      fmtMoney,
      effectivePrice,
      isOrganicProduct,
      getProductMacros,
      getHealthMetrics,
      computeQuickBmiTdee,
      saveQuickHealth,
      isEcoMode,
      setEcoMode,
      syncBodyScrollLock: function () {
        if (typeof document === "undefined") return;
        const ids = ["nbFridgeChefModal", "nbCheatRescueModal", "nbQuickTdeeModal", "nbAllergenGuardModal", "nbShortcutsModal", "nbKdsModal", "nbZaloEodModal"];
        const hasDynamic = ids.some((id) => {
          const el = document.getElementById(id);
          return !!(el && !el.classList.contains("hidden"));
        });
        const qv = document.getElementById("nbQuickViewModal");
        const bag = document.getElementById("nbQuickBagDrawer");
        const hasOpen = hasDynamic ||
          !!(qv && !qv.classList.contains("hidden")) ||
          !!(bag && !bag.classList.contains("hidden"));
        document.body.style.overflow = hasOpen ? "hidden" : "";
      },
      toggleEcoMode,
      onAfterRender,
      onLanguageChange,
      safeRerender,
      diagnostics,
      modules: {}
    };
  }

  /* --------------------------------------------------------------------------
   * 2. UX SHORTCUTS & 5-LANG DICTIONARY ENHANCER (no duplicate scroll bar)
   * -------------------------------------------------------------------------- */
  if (!window.__nbUxShortcutsLoaded) {
    window.__nbUxShortcutsLoaded = true;
    const M2 = window.NBM2;

    const EXTRA_I18N = {
      "Quay lại giỏ hàng": { zh: "返回购物车", ko: "장바구니로 돌아가기", ja: "カートに戻る" },
      "Người nhận": { zh: "收件人信息", ko: "받는 분", ja: "お届け先" },
      "Họ và tên *": { zh: "姓名 *", ko: "성명 *", ja: "お名前 *" },
      "Số điện thoại *": { zh: "联系电话 *", ko: "전화번호 *", ja: "電話番号 *" },
      "Email nhận thông báo": { zh: "通知邮箱", ko: "알림 이메일", ja: "通知用メール" },
      "Giao hàng tại Việt Nam": { zh: "越南境内配送", ko: "베트남 배송 정보", ja: "ベトナム国内配送" },
      "Số nhà, tên đường *": { zh: "详细地址 *", ko: "상세 주소 *", ja: "番地・通り名 *" },
      "Phường / xã *": { zh: "坊 / 乡 *", ko: "동 / 읍 *", ja: "区 / 町 *" },
      "Quận / huyện *": { zh: "郡 / 县 *", ko: "구 / 군 *", ja: "郡 / 区 *" },
      "Tỉnh / thành phố *": { zh: "省 / 市 *", ko: "시 / 도 *", ja: "省 / 市 *" },
      "Mã bưu chính": { zh: "邮政编码", ko: "우편번호", ja: "郵便番号" },
      "Ghi chú giao hàng": { zh: "配送备注", ko: "배송 메모", ja: "配送メモ" },
      "Lưu thông tin này vào hồ sơ cho lần sau": { zh: "保存信息供下次使用", ko: "다음 주문을 위해 프로필에 저장", ja: "次回のためプロフィールに保存" },
      "Phương thức thanh toán": { zh: "支付方式", ko: "결제 수단", ja: "お支払い方法" },
      "Thanh toán khi nhận hàng (COD)": { zh: "货到付款 (COD)", ko: "착불 결제 (COD)", ja: "代金引換 (COD)" },
      "Trả tiền mặt khi shipper giao": { zh: "配送员送达时付现金", ko: "배송 기사님께 현금 결제", ja: "配達時に現金でお支払い" },
      "Chuyển khoản ngân hàng": { zh: "银行转账", ko: "계좌 이체", ja: "銀行振込" },
      "Quét mã VietQR tức thì": { zh: "即时扫码 VietQR", ko: "VietQR 즉시 스캔", ja: "VietQR 即時スキャン" },
      "Đặt hàng · Trả khi nhận hàng": { zh: "确认下单 · 货到付款", ko: "주문하기 · 착불 결제", ja: "注文する · 代金引換" },
      "Đặt hàng · Chuyển khoản": { zh: "确认下单 · 银行转账", ko: "주문하기 · 계좌 이체", ja: "注文する · 銀行振込" },
      "Tóm tắt đơn hàng": { zh: "订单摘要", ko: "주문 요약", ja: "注文概要" },
      "Tạm tính": { zh: "小计", ko: "소계", ja: "小計" },
      "Phí giao hàng": { zh: "配送费", ko: "배송비", ja: "配送料" },
      "Giảm giá": { zh: "优惠减免", ko: "할인", ja: "割引" },
      "Miễn phí giao hàng": { zh: "免配送费", ko: "무료 배송", ja: "送料無料" },
      "Mã giảm giá": { zh: "优惠码", ko: "쿠폰 코드", ja: "クーポンコード" },
      "Áp dụng": { zh: "使用", ko: "적용", ja: "適用" },
      "Tổng cộng": { zh: "应付总额", ko: "총 결제 금액", ja: "合計金額" },
      "Cửa hàng": { zh: "商店", ko: "스토어", ja: "ショップ" },
      "So sánh dinh dưỡng": { zh: "营养对比", ko: "영양 비교", ja: "栄養比較" },
      "Chính sách & liên hệ": { zh: "政策与联系", ko: "정책 및 문의", ja: "ポリシー・お問い合わせ" },
      "Chi tiết sản phẩm": { zh: "商品详情", ko: "상품 상세", ja: "商品詳細" },
      "Thêm vào giỏ": { zh: "加入购物车", ko: "장바구니 담기", ja: "カートに追加" }
    };

    function patchNbT5Lang() {
      if (typeof window.nbT === "function" && !window.nbT.__nbUx5LangPatched) {
        const origNbT = window.nbT;
        const wrappedNbT = function (vi, en, zh, ko, ja) {
          const entry = EXTRA_I18N[vi];
          if (entry) {
            return origNbT.call(this, vi, en, zh || entry.zh, ko || entry.ko, ja || entry.ja);
          }
          return origNbT.apply(this, arguments);
        };
        wrappedNbT.__nbUx5LangPatched = true;
        window.nbT = wrappedNbT;
      }
    }

    function enhanceHeaderSearchHint() {
      const inp = document.getElementById("headerSearch");
      if (!inp || !inp.parentElement || document.getElementById("nbSearchSlashHint")) return;
      const kbd = document.createElement("kbd");
      kbd.id = "nbSearchSlashHint";
      kbd.textContent = "/";
      kbd.title = M2.tr5("Nhấn / để tìm nhanh", "Press / to search", "按 / 快速搜索", "/ 키로 빠른 검색", "/ キーで検索");
      kbd.className = "hidden xl:inline-flex pointer-events-none select-none items-center justify-center absolute right-12 h-5 min-w-[20px] rounded-md border border-[#d4decb] bg-[#f4f7ef] px-1.5 font-mono text-[10px] font-bold text-[#526348]";
      inp.parentElement.appendChild(kbd);

      const syncVisibility = () => {
        const hasVal = !!(inp.value && inp.value.trim());
        const focused = document.activeElement === inp;
        kbd.style.opacity = (hasVal || focused) ? "0" : "1";
      };
      inp.addEventListener("focus", syncVisibility);
      inp.addEventListener("blur", syncVisibility);
      inp.addEventListener("input", syncVisibility);
      syncVisibility();
    }

    function ensureFooterControls() {
      const footer = document.querySelector("footer");
      if (!footer || document.getElementById("nbShortcutsFooterBtn")) return;
      const container = footer.querySelector(".relative.z-10") || footer;
      const ecoOn = M2.isEcoMode();

      const wrap = document.createElement("div");
      wrap.className = "mb-6 pb-4 border-b border-[#dce2d4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526348]";
      wrap.innerHTML = `
        <span id="nbShortcutsFooterHint">${M2.tr5("Mẹo nhanh: Nhấn phím / để tìm món, nhấn ? để xem toàn bộ phím tắt.", "Quick tip: Press / to search dishes, or ? for all keyboard shortcuts.", "快捷提示：按 / 搜索菜品，按 ? 查看全部快捷键。", "빠른 팁: / 키로 검색, ? 키로 단축키 보기.", "ヒント：/ で検索、? でショートカット一覧を表示。")}</span>
        <div class="flex flex-wrap items-center gap-2">
          <button id="nbEcoModeBtn" type="button" onclick="nbToggleEcoMode()" aria-pressed="${ecoOn ? "true" : "false"}" data-active="${ecoOn ? "true" : "false"}"
            class="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#d5decb] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">
            🌿 <span data-nb-eco-label>${ecoOn ? M2.tr5("Nhẹ: BẬT", "Eco: ON", "节能: 开", "에코: 켜짐", "エコ: ON") : M2.tr5("Chế độ Nhẹ", "Eco Mode", "轻量模式", "에코 모드", "エコモード")}</span>
          </button>
          <button id="nbShortcutsFooterBtn" type="button" onclick="nbToggleShortcutsModal()"
            class="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#d5decb] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">
            ⌨️ <span id="nbShortcutsFooterBtnText">${M2.tr5("Phím tắt (?)", "Shortcuts (?)", "快捷键 (?)", "단축키 (?)", "ショートカット (?)")}</span>
          </button>
        </div>`;
      if (container.firstChild) container.insertBefore(wrap, container.firstChild);
      else container.appendChild(wrap);
    }

    function refreshFooterShortcutTexts() {
      const hint = document.getElementById("nbShortcutsFooterHint");
      const btnTxt = document.getElementById("nbShortcutsFooterBtnText");
      const kbd = document.getElementById("nbSearchSlashHint");
      const ecoLbl = document.querySelector("#nbEcoModeBtn [data-nb-eco-label]");
      if (hint) {
        hint.textContent = M2.tr5(
          "Mẹo nhanh: Nhấn phím / để tìm món, nhấn ? để xem toàn bộ phím tắt.",
          "Quick tip: Press / to search dishes, or ? for all keyboard shortcuts.",
          "快捷提示：按 / 搜索菜品，按 ? 查看全部快捷键。",
          "빠른 팁: / 키로 검색, ? 키로 단축키 보기.",
          "ヒント：/ で検索、? でショートカット一覧を表示。"
        );
      }
      if (btnTxt) btnTxt.textContent = M2.tr5("Phím tắt (?)", "Shortcuts (?)", "快捷键 (?)", "단축키 (?)", "ショートカット (?)");
      if (kbd) kbd.title = M2.tr5("Nhấn / để tìm nhanh", "Press / to search", "按 / 快速搜索", "/ 키로 빠른 검색", "/ キーで検索");
      if (ecoLbl) {
        const ecoOn = M2.isEcoMode();
        ecoLbl.textContent = ecoOn
          ? M2.tr5("Nhẹ: BẬT", "Eco: ON", "节能: 开", "에코: 켜짐", "エコ: ON")
          : M2.tr5("Chế độ Nhẹ", "Eco Mode", "轻量模式", "에코 모드", "エコモード");
      }
    }

    function buildShortcutsModalHtml() {
      const groups = [
        {
          title: M2.tr5("Tìm kiếm & Điều hướng nhanh", "Search & Quick Navigation", "搜索与快速导航", "검색 및 빠른 이동", "検索・クイック移動"),
          items: [
            { keys: ["/"], desc: M2.tr5("Tập trung ngay vào ô tìm kiếm món ăn", "Focus the dish search bar", "聚焦商品搜索框", "상품 검색창으로 바로 이동", "検索バーにフォーカス") },
            { keys: ["?"], desc: M2.tr5("Mở / đóng bảng phím tắt này", "Toggle this shortcuts guide", "打开 / 关闭快捷键面板", "단축키 안내 열기 / 닫기", "ショートカット一覧を表示 / 非表示") },
            { keys: ["Esc"], desc: M2.tr5("Đóng hộp thoại đang mở hoặc thoát ô tìm kiếm", "Close open modal or unfocus search", "关闭弹窗或退出搜索框", "열린 모달 닫기 또는 검색 종료", "モーダルを閉じる / 検索終了") },
            { keys: ["Alt", "1"], desc: M2.tr5("Về trang Cửa hàng", "Go to Shop", "前往商店", "스토어로 이동", "ショップへ移動") },
            { keys: ["Alt", "2"], desc: M2.tr5("Mở trang So sánh dinh dưỡng", "Open Nutrition Compare", "打开营养对比", "영양 비교 열기", "栄養比較を開く") },
            { keys: ["Alt", "3"], desc: M2.tr5("Mở công cụ Tính BMI & TDEE", "Open BMI & TDEE Calculator", "打开 BMI/TDEE 计算器", "BMI/TDEE 계산기 열기", "BMI・TDEE計算を開く") },
            { keys: ["Alt", "4"], desc: M2.tr5("Mở Nhật ký ăn uống", "Open Food Diary", "打开饮食日记", "식단 일기 열기", "食事日記を開く") },
            { keys: ["Alt", "5"], desc: M2.tr5("Mở Giỏ hàng", "Open Shopping Cart", "打开购物车", "장바구니 열기", "カートを開く") },
            { keys: ["Alt", "6"], desc: M2.tr5("Mở trang Chính sách & Liên hệ", "Open Policy & Contact", "打开政策与联系", "정책 및 문의 열기", "ポリシー・お問い合わせ") }
          ]
        },
        {
          title: M2.tr5("Trình xem thực phẩm 3D Studio (Quick View 360°)", "3D Food Studio Viewer (Quick View 360°)", "3D 餐品全景预览", "3D 푸드 스튜디오 뷰어", "3Dフードビューア"),
          items: [
            { keys: ["1", "2", "3", "4"], sep: "/", desc: M2.tr5("Đổi góc máy Studio (Chính diện / Góc trên / Cận cảnh / Thành phần)", "Switch studio camera angle (Front / Top / Close-up / Ingredients)", "切换摄影机视角（正面 / 俯视 / 特写 / 成分）", "스튜디오 카메라 각도 전환 (정면 / 상단 / 클로즈업 / 성분)", "カメラアングル切替（正面 / 上面 / クローズアップ / 成分）") },
            { keys: ["←", "→"], sep: "/", desc: M2.tr5("Chuyển nhanh sang món trước / món sau trong Quick View", "Previous / next product inside Quick View", "在 3D 预览中切换上一件 / 下一件商品", "Quick View 내 이전 / 다음 상품으로 이동", "クイックビューで前後の商品へ切替") },
            { keys: ["L"], desc: M2.tr5("Chuyển ánh sáng Nắng sớm ↔ Nắng chiều vàng", "Toggle Morning ↔ Golden Hour studio lighting", "切换清晨柔光 ↔ 金色夕阳灯光", "아침 햇살 ↔ 골든아워 조명 전환", "朝の光 ↔ ゴールデンアワー照明切替") },
            { keys: ["S"], desc: M2.tr5("Chụp ảnh Studio 3D 1080×1080 PNG", "Capture 1080×1080 Studio 3D PNG snapshot", "拍摄 1080×1080 3D 棚拍 PNG", "1080×1080 스튜디오 3D PNG 스냅샷 저장", "1080×1080 3DスタジオPNGを撮影") },
            { keys: ["Space"], desc: M2.tr5("Tạm dừng / tiếp tục xoay đĩa 360°", "Pause / resume 360° turntable", "暂停 / 继续 360° 旋转", "360° 자동 회전 일시정지 / 재생", "360°回転の一時停止 / 再開") },
            { keys: ["R"], desc: M2.tr5("Đặt lại góc nhìn chuẩn ban đầu", "Reset default studio view", "重置默认视角", "기본 시점으로 재설정", "標準視点にリセット") }
          ]
        }
      ];

      return `
        <div class="w-full max-w-xl rounded-2xl border border-[#dce2d4] bg-[#fafaf5] p-5 sm:p-6 shadow-2xl space-y-4">
          <div class="flex items-center justify-between gap-2 border-b border-[#e4eadc] pb-3">
            <div class="flex items-center gap-2.5">
              <span class="inline-flex size-9 items-center justify-center rounded-xl bg-[#234d38] text-white text-base">⌨️</span>
              <div>
                <h3 class="text-base sm:text-lg font-extrabold text-[#173727]">${M2.tr5("Phím tắt NourishBitfe Organics", "NourishBitfe Keyboard Shortcuts", "NourishBitfe 快捷键一览", "NourishBitfe 키보드 단축키", "NourishBitfe キーボードショートカット")}</h3>
                <p class="text-xs text-[#526348]">${M2.tr5("Thao tác tìm món, so sánh dinh dưỡng và xem 3D siêu nhanh", "Search dishes, compare macros, and inspect 3D models faster", "更快搜索轻食、对比营养与预览 3D", "메뉴 검색, 영양 비교, 3D 탐색을 더 빠르게", "検索・栄養比較・3Dプレビューを素早く操作")}</p>
              </div>
            </div>
            <button type="button" onclick="nbCloseShortcutsModal()" aria-label="Close"
              class="inline-flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">✕</button>
          </div>
          <div class="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            ${groups.map(g => `
              <div class="space-y-2">
                <h4 class="text-xs font-bold uppercase tracking-wider text-[#526348]">${M2.escHtml(g.title)}</h4>
                <div class="divide-y divide-[#ebf0e4] rounded-xl border border-[#dce2d4] bg-white">
                  ${g.items.map(it => `
                    <div class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs sm:text-sm">
                      <span class="text-[#232d20]">${M2.escHtml(it.desc)}</span>
                      <span class="shrink-0 inline-flex items-center gap-1">
                        ${it.keys.map(k => `<kbd class="inline-flex min-w-[26px] items-center justify-center rounded-md border border-[#cdd8c4] bg-[#f4f7ef] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#173727] shadow-2xs">${M2.escHtml(k)}</kbd>`).join(`<span class="text-[10px] text-[#7a8b71]">${it.sep || "+"}</span>`)}
                      </span>
                    </div>`).join("")}
                </div>
              </div>`).join("")}
          </div>
          <div class="flex justify-end pt-1">
            <button type="button" onclick="nbCloseShortcutsModal()" class="rounded-full bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
              ${M2.tr5("Đã hiểu (Esc)", "Got it (Esc)", "知道了 (Esc)", "확인 (Esc)", "閉じる (Esc)")}
            </button>
          </div>
        </div>`;
    }

    window.nbOpenShortcutsModal = function () {
      let modal = document.getElementById("nbShortcutsModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "nbShortcutsModal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.className = "fixed inset-0 z-[85] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs";
        modal.addEventListener("click", (e) => { if (e.target === modal) window.nbCloseShortcutsModal(); });
        document.body.appendChild(modal);
      }
      modal.innerHTML = buildShortcutsModalHtml();
      if (typeof M2.syncBodyScrollLock === "function") M2.syncBodyScrollLock();
    };

    window.nbCloseShortcutsModal = function () {
      const modal = document.getElementById("nbShortcutsModal");
      if (modal) modal.remove();
      if (typeof M2.syncBodyScrollLock === "function") M2.syncBodyScrollLock();
    };

    window.nbToggleShortcutsModal = function () {
      if (document.getElementById("nbShortcutsModal")) window.nbCloseShortcutsModal();
      else window.nbOpenShortcutsModal();
    };

    function isTypingTarget(el) {
      if (!el) return false;
      const tag = (el.tagName || "").toLowerCase();
      return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
    }

    function isQuickViewOpen() {
      const qv = document.getElementById("nbQuickViewModal");
      return !!(qv && !qv.classList.contains("hidden") && qv.innerHTML.trim());
    }

    function bindKeyboardShortcuts() {
      if (window.__nbUxKeydownBound) return;
      window.__nbUxKeydownBound = true;

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (document.getElementById("nbShortcutsModal")) {
            window.nbCloseShortcutsModal();
            return;
          }
          const search = document.getElementById("headerSearch");
          if (search && document.activeElement === search) {
            search.blur();
            const dd = document.getElementById("nbSearchDropdown");
            if (dd) dd.classList.add("hidden");
          }
          return;
        }
        if (isTypingTarget(e.target) || e.ctrlKey || e.metaKey) return;

        if (e.altKey && !e.shiftKey) {
          const routes = { "1": "shop", "2": "compare", "3": "health", "4": "diary", "5": "cart", "6": "policy" };
          if (routes[e.key] && typeof window.navigate === "function") {
            e.preventDefault();
            window.navigate(routes[e.key]);
          }
          return;
        }

        if (e.key === "/" && !e.shiftKey && !e.altKey) {
          if (isQuickViewOpen()) return;
          const search = document.getElementById("headerSearch");
          if (search) {
            e.preventDefault();
            e.stopImmediatePropagation();
            setTimeout(() => { search.focus(); search.select(); }, 0);
          }
          return;
        }

        if (e.key === "?" && !e.altKey) {
          e.preventDefault();
          window.nbToggleShortcutsModal();
        }
      }, true);
    }

    function initUx() {
      patchNbT5Lang();
      enhanceHeaderSearchHint();
      ensureFooterControls();
      bindKeyboardShortcuts();

      if (typeof M2.onLanguageChange === "function") {
        M2.onLanguageChange(() => {
          refreshFooterShortcutTexts();
          if (document.getElementById("nbShortcutsModal")) window.nbOpenShortcutsModal();
        });
      }
    }

    window.NBUxShortcuts = {
      openModal: () => window.nbOpenShortcutsModal(),
      closeModal: () => window.nbCloseShortcutsModal(),
      toggleModal: () => window.nbToggleShortcutsModal(),
      extraDictCount: Object.keys(EXTRA_I18N).length
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initUx);
    else initUx();
  }

  /* --------------------------------------------------------------------------
   * 3. SHAREABLE COMPARE URL & ACCESSIBILITY
   * -------------------------------------------------------------------------- */
  if (!window.__nbShareA11yLoaded) {
    window.__nbShareA11yLoaded = true;
    const M2 = window.NBM2;
    let lastAppliedHash = "";

    function parseCompareHash() {
      const m = String(window.location.hash || "").match(/^#\/compare\/([0-9-]+)/);
      if (!m) return null;
      const ids = m[1].split("-").map(Number).filter(n => Number.isInteger(n) && n > 0);
      return ids.length ? Array.from(new Set(ids)).slice(0, 3) : null;
    }

    function compareHashFor(ids) {
      return ids && ids.length ? "#/compare/" + ids.join("-") : "#/compare";
    }

    function applyHashToState() {
      const st = window.State;
      if (!st || st.route !== "compare") return;
      const hash = window.location.hash || "";
      if (hash === lastAppliedHash) return;
      const ids = parseCompareHash();
      if (!ids) { lastAppliedHash = hash; return; }
      const products = st.products || [];
      const valid = ids.filter(id => products.some(p => Number(p.id) === id));
      if (valid.length < 2) return;
      st.compare = valid;
      lastAppliedHash = hash;
    }

    function syncStateToHash() {
      const st = window.State;
      if (!st || st.route !== "compare") return;
      const target = compareHashFor((st.compare || []).slice(0, 3));
      if ((window.location.hash || "") !== target) {
        try { history.replaceState(null, "", target); } catch (_) {}
      }
      lastAppliedHash = target;
    }

    window.nbShareCompare = function () {
      const st = window.State;
      const ids = ((st && st.compare) || []).slice(0, 3);
      if (ids.length < 2) return;
      const url = window.location.origin + window.location.pathname + window.location.search + compareHashFor(ids);
      const ok = () => {
        if (typeof window.showToast === "function") {
          window.showToast(M2.tr5("Đã chép liên kết so sánh!", "Comparison link copied!", "已复制对比链接！", "비교 링크가 복사되었습니다!", "比較リンクをコピーしました！"), "success");
        }
      };
      if (navigator.share && window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
        navigator.share({ title: "NourishBitfe — So sánh dinh dưỡng", url }).catch(() => {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(ok, () => window.prompt("URL", url));
      } else {
        window.prompt("URL", url);
      }
    };

    function patchCompare() {
      if (typeof window.renderCompare !== "function" || window.renderCompare.__nbSharePatched) return;
      const orig = window.renderCompare;
      const wrapped = function () {
        applyHashToState();
        const html = orig.apply(this, arguments) || "";
        setTimeout(syncStateToHash, 0);
        const st = window.State;
        if (!st || (st.compare || []).length < 2) return html;
        const idx = html.indexOf("</h1>");
        const btn = `<button id="nbShareCompareBtn" type="button" onclick="nbShareCompare()" class="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#234d38]/30 bg-white px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">🔗 ${M2.tr5("Chia sẻ bảng so sánh", "Share this comparison", "分享对比结果", "비교 결과 공유", "比較を共有")}</button>`;
        return idx === -1 ? html : html.slice(0, idx + 5) + btn + html.slice(idx + 5);
      };
      wrapped.__nbSharePatched = true;
      window.renderCompare = wrapped;
    }

    function ensureSkipLink() {
      const main = document.getElementById("appRoot");
      if (!main || document.getElementById("nbSkipLink")) return;
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      const a = document.createElement("a");
      a.id = "nbSkipLink";
      a.href = "#appRoot";
      a.textContent = M2.tr5("Bỏ qua đến nội dung chính", "Skip to main content", "跳到主要内容", "본문으로 건너뛰기", "メインコンテンツへスキップ");
      a.style.cssText = "position:fixed;left:12px;top:-60px;z-index:100;padding:10px 16px;border-radius:999px;background:#234d38;color:#fff;font-size:13px;font-weight:700;transition:top .15s";
      a.addEventListener("focus", () => { a.style.top = "12px"; });
      a.addEventListener("blur", () => { a.style.top = "-60px"; });
      a.addEventListener("click", (e) => { e.preventDefault(); main.focus({ preventScroll: false }); });
      document.body.insertBefore(a, document.body.firstChild);
    }

    function ensureLiveRegion() {
      if (document.getElementById("nbA11yLive")) return;
      const live = document.createElement("div");
      live.id = "nbA11yLive";
      live.setAttribute("role", "status");
      live.setAttribute("aria-live", "polite");
      live.setAttribute("aria-atomic", "true");
      live.style.cssText = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0";
      document.body.appendChild(live);

      const toastBox = document.getElementById("nbToastContainer");
      if (toastBox && !toastBox.hasAttribute("role")) {
        toastBox.setAttribute("role", "status");
        toastBox.setAttribute("aria-live", "polite");
      }

      window.addEventListener("nb:cart-added", () => {
        setTimeout(() => {
          const cnt = (document.getElementById("headerCartCount") || {}).textContent || "";
          live.textContent = "";
          setTimeout(() => {
            live.textContent = M2.tr5(`Đã thêm vào giỏ. Giỏ hàng có ${cnt} món.`, `Added to cart. Cart has ${cnt} items.`, `已加入购物车，共 ${cnt} 件。`, `장바구니에 담았습니다. 총 ${cnt}개.`, `カートに追加しました。合計${cnt}点。`);
          }, 40);
        }, 120);
      });
    }

    function initShareA11y() {
      patchCompare();
      ensureSkipLink();
      ensureLiveRegion();
      if (!window.__nbShareHashBound) {
        window.__nbShareHashBound = true;
        window.addEventListener("hashchange", () => {
          const st = window.State;
          if (st && st.route === "compare" && (window.location.hash || "") !== lastAppliedHash) {
            applyHashToState();
            if (typeof window.renderAll === "function") window.renderAll();
          }
        });
      }
      if (typeof M2.onLanguageChange === "function") {
        M2.onLanguageChange(() => {
          const skip = document.getElementById("nbSkipLink");
          if (skip) skip.textContent = M2.tr5("Bỏ qua đến nội dung chính", "Skip to main content", "跳到主要内容", "본문으로 건너뛰기", "メインコンテンツへスキップ");
        });
      }
    }

    window.NBShareA11y = { share: () => window.nbShareCompare(), parseCompareHash };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initShareA11y);
    else initShareA11y();
  }
})();
