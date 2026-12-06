/* ============================================================================
 * NourishBitfe Organics — M2 Feature Core Bus (nb-m2-core.js)
 * Provides:
 *   - Vietnamese diacritic normalization (stripVN) & fuzzy token matching
 *   - 5-language helper (vi, en, zh, ko, ja)
 *   - Standardized CustomEvent dispatcher for Machine 1's 3D engine
 *   - Unified BMI/TDEE & product nutrition helpers
 *   - Safe post-render hook pipeline preserving NB3D.onRouteRender
 * ============================================================================ */
(function () {
  "use strict";

  if (window.NBM2 && window.NBM2.__loaded) return;

  const QUICK_HEALTH_KEY = "nb_m2_quick_health_v1";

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

  const eventLog = [];
  function emit3DEvent(name, detail) {
    const payload = Object.assign({ timestamp: Date.now(), source: "M2" }, detail || {});
    eventLog.push({ name, detail: payload });
    if (eventLog.length > 50) eventLog.shift();
    try {
      window.dispatchEvent(new CustomEvent(name, { detail: payload, bubbles: true }));
    } catch (_) {
      // ignore older env
    }
    return payload;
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
    const kcal = Number(p.calories_kcal) || 0;
    const protein = Number(p.protein_g) || 0;
    const carbs = Number(p.carbohydrate_g ?? p.carbs_g ?? p.carb_g) || 0;
    const fat = Number(p.fat_g) || 0;
    const fiber = Number(p.fiber_g) || 0;
    const sugar = Number(p.sugar_g) || 0;
    const sodium = Number(p.sodium_mg) || 0;
    return { kcal, protein, carbs, fat, fiber, sugar, sodium };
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
    try {
      localStorage.setItem(QUICK_HEALTH_KEY, JSON.stringify(data));
    } catch (_) {}
    if (window.State) {
      window.State.health = Object.assign({}, window.State.health || {}, data);
      window.State.healthResult = Object.assign({}, window.State.healthResult || {}, {
        bmi: Number(data.bmi).toFixed(1),
        bmr: data.bmr,
        tdee: data.tdee,
        goal: data.goal,
        target: data.target,
        allergens: data.allergens || []
      });
    }
    emit3DEvent("nb:health:updated", data);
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
    const allergens = Array.isArray(src.allergens)
      ? src.allergens
      : (st.health && Array.isArray(st.health.allergens) ? st.health.allergens : []);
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

  // Post-render hook pipeline (wraps window.renderAll once without breaking NB3D)
  const postRenderHooks = [];
  let renderWrapped = false;

  function installRenderHook() {
    if (renderWrapped || typeof window.renderAll !== "function") return;
    renderWrapped = true;
    const origRenderAll = window.renderAll;
    window.renderAll = function () {
      const res = origRenderAll.apply(this, arguments);
      const route = window.State ? window.State.route : "shop";
      for (let i = 0; i < postRenderHooks.length; i++) {
        try { postRenderHooks[i](route); } catch (e) { console.error("[NBM2 postRender]", e); }
      }
      return res;
    };
  }

  function onAfterRender(fn) {
    if (typeof fn === "function") postRenderHooks.push(fn);
    installRenderHook();
  }

  function safeRerender() {
    if (typeof window.renderAll === "function" && window.State && !window.State.loading) {
      window.renderAll();
    }
  }

  // Hydrate quick health into State if State.health is empty
  function hydrateQuickHealth() {
    const q = loadQuickHealth();
    if (q && window.State && (!window.State.health || !window.State.health.target)) {
      window.State.health = Object.assign({}, window.State.health || {}, q);
    }
  }

  // Subscribe to Machine 1's official 3D Hook Bus (3d_hooks_for_m2.md)
  function bindMachine1Hooks() {
    window.addEventListener("nb:mood-changed", (e) => {
      const mood = e && e.detail && e.detail.mood;
      if (document.body) {
        document.body.classList.toggle("nb-m2-mood-golden", mood === "golden");
      }
    });
    window.addEventListener("nb:products-rendered", (e) => {
      const route = (e && e.detail && e.detail.route) || (window.State ? window.State.route : "shop");
      for (let i = 0; i < postRenderHooks.length; i++) {
        try { postRenderHooks[i](route, e.detail || {}); } catch (err) { console.error("[NBM2 hook]", err); }
      }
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
      hydrateQuickHealth();
      bindMachine1Hooks();
    });
  } else {
    installRenderHook();
    hydrateQuickHealth();
    bindMachine1Hooks();
  }

  function diagnostics() {
    const htmlOverflowX = document.documentElement ? getComputedStyle(document.documentElement).overflowX : "";
    const food3dStats = (window.NBFood3D && typeof window.NBFood3D.getStats === "function")
      ? window.NBFood3D.getStats() : null;
    const loadedModules = Object.keys(window.NBM2.modules || {});
    return {
      ok: loadedModules.length >= 4 && htmlOverflowX !== "hidden",
      version: "2.0.0",
      language: lang(),
      route: window.State ? window.State.route : null,
      modules: loadedModules,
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

  window.NBM2 = {
    __loaded: true,
    version: "2.0.0",
    lang,
    tr5,
    stripVN,
    fuzzyTokenMatch,
    emit3DEvent,
    eventLog,
    escHtml,
    fmtMoney,
    effectivePrice,
    isOrganicProduct,
    getProductMacros,
    getHealthMetrics,
    computeQuickBmiTdee,
    saveQuickHealth,
    onAfterRender,
    safeRerender,
    diagnostics,
    modules: {}
  };
})();
