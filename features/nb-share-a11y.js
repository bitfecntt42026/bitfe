/* ============================================================================
 * NourishBitfe Organics — Sprint 7: Shareable Compare URL (#/compare/1-3-5)
 * + Accessibility pass (skip link, live region for cart, toast role=status)
 * (nb-share-a11y.js)
 *
 * Plug-and-play: wraps window.renderCompare only. No core / 3D / Supabase edits.
 * ============================================================================ */
(function () {
  "use strict";
  if (window.__nbShareA11yLoaded) return;
  window.__nbShareA11yLoaded = true;

  function getState() {
    try { return typeof State !== "undefined" ? State : window.State; } catch (_) { return window.State; }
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

  // ---- 1. Shareable compare URL --------------------------------------------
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
    const st = getState();
    if (!st || st.route !== "compare") return;
    const hash = window.location.hash || "";
    if (hash === lastAppliedHash) return;
    const ids = parseCompareHash();
    if (!ids) { lastAppliedHash = hash; return; }
    const products = st.products || [];
    const valid = ids.filter(id => products.some(p => Number(p.id) === id));
    // Products may still be loading — retry on the next render instead of discarding.
    if (valid.length < 2) return;
    st.compare = valid;
    lastAppliedHash = hash;
  }

  function syncStateToHash() {
    const st = getState();
    if (!st || st.route !== "compare") return;
    const target = compareHashFor((st.compare || []).slice(0, 3));
    if ((window.location.hash || "") !== target) {
      try { history.replaceState(null, "", target); } catch (_) {}
    }
    lastAppliedHash = target;
  }

  function shareButtonHtml() {
    return `<button id="nbShareCompareBtn" type="button" onclick="nbShareCompare()"
      class="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#234d38]/30 bg-white px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">
      🔗 ${t5("Chia sẻ bảng so sánh", "Share this comparison", "分享对比结果", "비교 결과 공유", "比較を共有")}
    </button>`;
  }

  window.nbShareCompare = function () {
    const st = getState();
    const ids = ((st && st.compare) || []).slice(0, 3);
    if (ids.length < 2) return;
    const url = window.location.origin + window.location.pathname + window.location.search + compareHashFor(ids);
    const ok = () => {
      if (typeof window.showToast === "function") {
        window.showToast(t5("Đã chép liên kết so sánh!", "Comparison link copied!", "已复制对比链接！", "비교 링크가 복사되었습니다!", "比較リンクをコピーしました！"), "success");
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
      const st = getState();
      if (!st || (st.compare || []).length < 2) return html;
      const idx = html.indexOf("</h1>");
      return idx === -1 ? html : html.slice(0, idx + 5) + shareButtonHtml() + html.slice(idx + 5);
    };
    wrapped.__nbSharePatched = true;
    window.renderCompare = wrapped;
  }

  // ---- 2. Accessibility -----------------------------------------------------
  function ensureSkipLink() {
    const main = document.getElementById("appRoot");
    if (!main || document.getElementById("nbSkipLink")) return;
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    const a = document.createElement("a");
    a.id = "nbSkipLink";
    a.href = "#appRoot";
    a.textContent = t5("Bỏ qua đến nội dung chính", "Skip to main content", "跳到主要内容", "본문으로 건너뛰기", "メインコンテンツへスキップ");
    a.style.cssText = "position:fixed;left:12px;top:-60px;z-index:100;padding:10px 16px;border-radius:999px;background:#234d38;color:#fff;font-size:13px;font-weight:700;transition:top .15s";
    a.addEventListener("focus", () => { a.style.top = "12px"; });
    a.addEventListener("blur", () => { a.style.top = "-60px"; });
    a.addEventListener("click", (e) => {
      e.preventDefault();
      main.focus({ preventScroll: false });
    });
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

    const announce = () => {
      setTimeout(() => {
        const cnt = (document.getElementById("headerCartCount") || {}).textContent || "";
        live.textContent = "";
        setTimeout(() => {
          live.textContent = t5(`Đã thêm vào giỏ. Giỏ hàng có ${cnt} món.`, `Added to cart. Cart has ${cnt} items.`, `已加入购物车，共 ${cnt} 件。`, `장바구니에 담았습니다. 총 ${cnt}개.`, `カートに追加しました。合計${cnt}点。`);
        }, 40);
      }, 120);
    };
    window.addEventListener("nb:cart-added", announce);
  }

  function init() {
    patchCompare();
    ensureSkipLink();
    ensureLiveRegion();
    if (!window.__nbShareHashBound) {
      window.__nbShareHashBound = true;
      window.addEventListener("hashchange", () => {
        const st = getState();
        if (st && st.route === "compare" && (window.location.hash || "") !== lastAppliedHash) {
          applyHashToState();
          if (typeof window.renderAll === "function") window.renderAll();
        }
      });
    }
    if (typeof window.selectLanguage === "function" && !window.selectLanguage.__nbShareA11yLangPatched) {
      const origSel = window.selectLanguage;
      const wrappedSel = function () {
        const res = origSel.apply(this, arguments);
        setTimeout(() => {
          const skip = document.getElementById("nbSkipLink");
          if (skip) skip.textContent = t5("Bỏ qua đến nội dung chính", "Skip to main content", "跳到主要内容", "본문으로 건너뛰기", "メインコンテンツへスキップ");
        }, 0);
        return res;
      };
      wrappedSel.__nbShareA11yLangPatched = true;
      window.selectLanguage = wrappedSel;
    }
  }

  window.NBShareA11y = { share: () => window.nbShareCompare(), parseCompareHash };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
