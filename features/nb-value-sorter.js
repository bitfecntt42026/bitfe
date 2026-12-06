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
  let memoKey = "";
  let memoResult = null;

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

  function prodName(p) {
    if (typeof window.pname === "function") return window.pname(p);
    return (p && (p.name_vi || p.name_en)) || "";
  }

  function effectivePrice(p) {
    if (typeof window.nbExpiryInfo === "function") {
      return Number(window.nbExpiryInfo(p).effectivePrice) || Number(p.price_vnd) || 0;
    }
    return Number(p && p.price_vnd) || 0;
  }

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

  function buildFilterSignature(st) {
    if (!st) return "";
    const vs = st.visualSearch && Array.isArray(st.visualSearch.matchedIds) ? st.visualSearch.matchedIds.join(",") : "";
    return [
      proSortMode,
      st.category || "",
      st.search || "",
      st.sort || "",
      st.goalFilter || "",
      st.kcalFilter || "",
      st.proteinFilter || "",
      st.dietFilter || "",
      st.m2OrganicOnly ? "1" : "0",
      st.m2QuickFilter || "",
      st.m2Sort || "",
      vs,
      (st.products || []).length,
      st.language || "vi"
    ].join("|");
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

    return `
      <div id="nbProSortBar" class="relative z-10 mb-4 space-y-1">
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="group" aria-label="Nutrition value sort">
          <span class="shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#526348] mr-1">${t5("Xếp theo dinh dưỡng:", "Sort by nutrition:", "营养排序:", "영양 정렬:", "栄養順:")}</span>
          ${modes.map(m => {
            const active = proSortMode === m.id;
            return `
              <button type="button" data-nb-pro-sort="${m.id}" onclick="nbSetProSortMode('${m.id}')"
                class="inline-flex min-h-[40px] sm:min-h-[36px] shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${active ? "border-[#234d38] bg-[#234d38] text-white shadow-2xs" : "border-[#d8dfcf] bg-white text-[#234d38] hover:border-[#648358] hover:bg-[#f4f8f1]"}">
                <span>${m.icon}</span>
                <span>${t5(m.vi, m.en, m.zh, m.ko, m.ja)}</span>
              </button>`;
          }).join("")}
        </div>
        ${leaderHtml}
      </div>`;
  }

  window.nbSetProSortMode = function (mode) {
    proSortMode = (proSortMode === mode && mode !== "default") ? "default" : (mode || "default");
    memoKey = "";
    memoResult = null;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function installHooks() {
    if (typeof window.getFilteredProducts === "function" && !window.getFilteredProducts.__nbProSortPatched) {
      const origFiltered = window.getFilteredProducts;
      const wrappedFiltered = function () {
        const st = getState();
        const sig = buildFilterSignature(st);
        // Memoize within same filter signature when products array reference unchanged
        if (memoResult && sig && sig === memoKey && memoResult._srcRef === (st && st.products)) {
          return memoResult.items;
        }
        const base = origFiltered.apply(this, arguments) || [];
        const sorted = sortProductsByProMode(base, proSortMode);
        memoKey = sig;
        memoResult = { _srcRef: st && st.products, items: sorted };
        return sorted;
      };
      wrappedFiltered.__nbProSortPatched = true;
      window.getFilteredProducts = wrappedFiltered;
    }

    if (typeof window.renderShop === "function" && !window.renderShop.__nbProSortBarPatched) {
      const origShop = window.renderShop;
      const wrappedShop = function () {
        // Invalidate memo at start of fresh renderShop so live edits/stock always reflect
        memoKey = "";
        memoResult = null;
        const html = origShop.apply(this, arguments) || "";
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
    setMode: (m) => window.nbSetProSortMode(m),
    metricFor
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
