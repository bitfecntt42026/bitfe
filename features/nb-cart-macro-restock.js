/* ============================================================================
 * NourishBitfe Organics — Sprint 8: Live Shop Cart Nutrition & Freeship Bar
 * + Guest Quick-Bag Drawer + Seller 1-Tap Smart Restock & Expiry Action Hub
 * (nb-cart-macro-restock.js)
 *
 * Plug-and-play module — preserves Supabase nb2_* RPCs, 3D system, Auth gates,
 * and 5 languages (vi, en, zh, ko, ja).
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbCartRestockLoaded) return;
  window.__nbCartRestockLoaded = true;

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

  function prodImg(p) {
    if (typeof window.imgSrc === "function") return window.imgSrc(p, "thumb");
    return (p && p.image_url) || "";
  }

  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "info");
  }

  function getCartSummary() {
    const items = typeof window.getCartItems === "function" ? window.getCartItems() : [];
    const st = getState();
    const freeMin = Number((st && st.settings && st.settings.free_shipping_min) ?? 300000);
    let units = 0, subtotal = 0, kcal = 0, protein = 0, carbs = 0, fat = 0;

    items.forEach(it => {
      const q = Math.max(0, Number(it.quantity) || 0);
      if (!q) return;
      units += q;
      subtotal += (Number(it.price_vnd) || 0) * q;
      kcal += (Number(it.calories_kcal) || 0) * q;
      protein += (Number(it.protein_g) || 0) * q;
      carbs += (Number(it.carbohydrate_g ?? it.carbs_g) || 0) * q;
      fat += (Number(it.fat_g) || 0) * q;
    });

    const gap = Math.max(0, freeMin - subtotal);
    const pct = freeMin > 0 ? Math.min(100, Math.round((subtotal / freeMin) * 100)) : 100;
    return {
      items,
      units,
      subtotal: Math.round(subtotal),
      kcal: Math.round(kcal),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      freeMin,
      gap: Math.round(gap),
      pct
    };
  }

  // ---- 1. Live Shop Cart Nutrition & Freeship Progress Strip ----------------
  function buildLiveCartMacroBarHtml() {
    const s = getCartSummary();
    if (!s.units) return "";

    const shipText = s.gap > 0
      ? t5(
          `Thêm ${fmtMoney(s.gap)} để Miễn phí giao hàng`,
          `Add ${fmtMoney(s.gap)} more for Free Delivery`,
          `再买 ${fmtMoney(s.gap)} 即享免配送费`,
          `${fmtMoney(s.gap)} 추가 시 무료배송`,
          `あと${fmtMoney(s.gap)}で送料無料`
        )
      : t5(
          "🎉 Đã đạt Miễn phí giao hàng!",
          "🎉 Unlocked Free Delivery!",
          "🎉 已享免配送费！",
          "🎉 무료배송 달성!",
          "🎉 送料無料を達成！"
        );

    return `
      <section id="nbLiveCartMacroBar" class="mb-5 rounded-2xl border border-[#c6dcc8] bg-gradient-to-r from-[#eef7ef] via-[#fafaf5] to-[#fff6ec] p-3.5 sm:p-4 shadow-2xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-1.5 min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
              <span class="font-extrabold text-[#173727]">🛍️ ${t5("Giỏ dinh dưỡng của bạn", "Your Nutrition Bag", "您的营养购物袋", "내 영양 장바구니", "栄養バッグ")}:</span>
              <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">${s.units} ${t5("món", "items", "件", "개", "点")}</span>
              <span class="font-bold text-[#ea580c] tabular-nums">🔥 ${s.kcal} kcal</span>
              <span class="font-bold text-[#234d38] tabular-nums">💪 ${s.protein}g P</span>
              <span class="font-extrabold text-[#173727] tabular-nums">· ${fmtMoney(s.subtotal)}</span>
            </div>
            <div class="flex items-center gap-2.5">
              <div class="h-2 flex-1 max-w-sm overflow-hidden rounded-full bg-[#dce6d8]">
                <div class="h-full rounded-full transition-all duration-300 ${s.gap === 0 ? "bg-[#234d38]" : "bg-[#ea580c]"}" style="width:${s.pct}%"></div>
              </div>
              <span class="text-[11px] font-semibold ${s.gap === 0 ? "text-[#234d38]" : "text-[#9a3412]"}">${escHtml(shipText)}</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button id="nbOpenQuickBagBtn" type="button" onclick="nbOpenQuickBagDrawer()"
              class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#234d38]/30 bg-white px-4 py-2 text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">
              👁️ ${t5("Xem nhanh giỏ", "Quick Bag", "快速查看", "빠른 장바구니", "クイック確認")}
            </button>
            <button type="button" onclick="navigate('cart')"
              class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#234d38] px-4 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
              ${t5("Thanh toán", "Checkout", "去结算", "결제하기", "レジへ")} →
            </button>
          </div>
        </div>
      </section>`;
  }

  // ---- 2. Guest-Friendly Quick Bag Nutrition Drawer (`#nbQuickBagDrawer`) ---
  function renderQuickBagDrawerContent() {
    const drawer = document.getElementById("nbQuickBagDrawer");
    if (!drawer) return;
    const s = getCartSummary();

    drawer.innerHTML = `
      <div class="ml-auto flex h-full w-full max-w-md flex-col bg-[#fafaf5] shadow-2xl border-l border-[#dce2d4]">
        <div class="flex items-center justify-between border-b border-[#e2eadc] bg-white px-5 py-4">
          <div>
            <h3 class="text-base font-extrabold text-[#173727]">🛍️ ${t5("Giỏ dinh dưỡng nhanh", "Quick Nutrition Bag", "快捷营养购物袋", "빠른 영양 장바구니", "クイック栄養バッグ")}</h3>
            <p class="text-xs text-[#526348] tabular-nums">${s.units} ${t5("món", "items", "件", "개", "点")} · ${s.kcal} kcal · ${s.protein}g ${t5("Đạm", "Protein", "蛋白", "단백질", "P")}</p>
          </div>
          <button type="button" onclick="nbCloseQuickBagDrawer()" aria-label="Close"
            class="inline-flex size-11 items-center justify-center rounded-full border border-[#dce2d4] bg-[#fafaf5] text-sm font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">✕</button>
        </div>

        <!-- Macro Summary Pills -->
        <div class="grid grid-cols-3 gap-2 border-b border-[#e8eee2] bg-[#f4f8f1] px-5 py-3 text-center tabular-nums">
          <div class="rounded-xl bg-white border border-[#dce2d4] py-2 px-1">
            <p class="text-[10.5px] font-bold text-[#234d38]">${t5("Đạm", "Protein", "蛋白", "단백질", "P")}</p>
            <p class="text-sm font-extrabold text-[#173727]">${s.protein}g</p>
          </div>
          <div class="rounded-xl bg-white border border-[#f5dec9] py-2 px-1">
            <p class="text-[10.5px] font-bold text-[#c2410c]">${t5("Tinh bột", "Carbs", "碳水", "탄수화물", "C")}</p>
            <p class="text-sm font-extrabold text-[#9a3412]">${s.carbs}g</p>
          </div>
          <div class="rounded-xl bg-white border border-[#f3e8b5] py-2 px-1">
            <p class="text-[10.5px] font-bold text-[#a16207]">${t5("Chất béo", "Fat", "脂肪", "지방", "F")}</p>
            <p class="text-sm font-extrabold text-[#854d0e]">${s.fat}g</p>
          </div>
        </div>

        <!-- Item List -->
        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          ${s.items.length ? s.items.map(it => `
            <div class="flex items-center gap-3 rounded-2xl border border-[#dce2d4] bg-white p-3">
              <img src="${escHtml(prodImg(it))}" alt="${escHtml(prodName(it))}" loading="lazy" decoding="async"
                onclick="nbCloseQuickBagDrawer();navigate('detail', ${it.id})" class="size-14 shrink-0 rounded-xl object-cover cursor-pointer">
              <div class="min-w-0 flex-1">
                <p class="truncate text-xs sm:text-sm font-bold text-[#173727]">${escHtml(prodName(it))}</p>
                <p class="text-[11px] text-[#526348] tabular-nums">${Math.round((Number(it.calories_kcal) || 0) * it.quantity)} kcal · ${Math.round((Number(it.protein_g) || 0) * it.quantity * 10) / 10}g P</p>
                <p class="text-xs font-extrabold text-[#ea580c] mt-0.5 tabular-nums">${fmtMoney(it.price_vnd * it.quantity)}</p>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" onclick="nbQuickBagAdjust(${it.id}, -1)" aria-label="Decrease"
                  class="inline-flex size-9 items-center justify-center rounded-full border border-[#dce2d4] bg-[#fafaf5] text-sm font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">−</button>
                <span class="w-6 text-center text-xs font-extrabold text-[#173727] tabular-nums">${it.quantity}</span>
                <button type="button" onclick="nbQuickBagAdjust(${it.id}, 1)" aria-label="Increase"
                  class="inline-flex size-9 items-center justify-center rounded-full border border-[#dce2d4] bg-[#fafaf5] text-sm font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">+</button>
              </div>
            </div>`).join("") : `
            <div class="rounded-2xl border border-dashed border-[#cfd9c7] bg-white p-8 text-center text-sm text-[#526348]">
              ${t5("Giỏ hàng của bạn đang trống.", "Your bag is currently empty.", "您的购物袋为空。", "장바구니가 비어 있습니다.", "バッグは空です。")}
            </div>`}
        </div>

        <!-- Footer Totals -->
        <div class="border-t border-[#dce2d4] bg-white px-5 py-4 space-y-3">
          <div class="flex items-center justify-between text-sm">
            <span class="font-semibold text-[#526348]">${t5("Tạm tính", "Subtotal", "小计", "소계", "小計")}</span>
            <span class="text-lg font-extrabold text-[#ea580c] tabular-nums">${fmtMoney(s.subtotal)}</span>
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="nbCloseQuickBagDrawer()" class="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[#d8dfcf] bg-[#fafaf5] px-4 text-xs font-bold text-[#234d38] cursor-pointer">
              ${t5("Xem tiếp", "Keep browsing", "继续浏览", "계속 보기", "買い物を続ける")}
            </button>
            <button type="button" onclick="nbCloseQuickBagDrawer();navigate('cart')" class="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#234d38] px-4 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
              ${t5("Mở giỏ & Thanh toán", "Go to Cart", "前往结算", "장바구니 이동", "カートへ進む")} →
            </button>
          </div>
        </div>
      </div>`;
  }

  window.nbOpenQuickBagDrawer = function () {
    let drawer = document.getElementById("nbQuickBagDrawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "nbQuickBagDrawer";
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.className = "fixed inset-0 z-[86] flex bg-black/45 backdrop-blur-xs";
      drawer.addEventListener("click", (e) => { if (e.target === drawer) window.nbCloseQuickBagDrawer(); });
      document.body.appendChild(drawer);
    }
    renderQuickBagDrawerContent();
  };

  window.nbCloseQuickBagDrawer = function () {
    const drawer = document.getElementById("nbQuickBagDrawer");
    if (drawer) drawer.remove();
  };

  window.nbQuickBagAdjust = function (pid, delta) {
    if (typeof window.updateCartQty === "function") {
      window.updateCartQty(Number(pid), Number(delta));
    }
    if (document.getElementById("nbQuickBagDrawer")) {
      renderQuickBagDrawerContent();
    }
  };

  // ---- 3. Seller 1-Tap Smart Restock & Expiry Action Hub --------------------
  function collectRestockAlerts() {
    const st = getState();
    const prods = ((st && st.products) || []).filter(p =>
      p && p.is_active && !(typeof window.isSample === "function" && window.isSample(p))
    );
    const outOfStock = [];
    const lowStock = [];
    const nearExpiry = [];
    const expired = [];

    prods.forEach(p => {
      const qty = Math.max(0, Number(p.stock_quantity) || 0);
      if (qty === 0) outOfStock.push(p);
      else if (qty <= 5) lowStock.push(p);

      if (typeof window.nbExpiryInfo === "function") {
        const exp = window.nbExpiryInfo(p) || {};
        if (exp.status === "expired") expired.push({ p, exp });
        else if (exp.status === "near") nearExpiry.push({ p, exp });
      }
    });

    return { outOfStock, lowStock, nearExpiry, expired };
  }

  function buildRestockOrderText() {
    const a = collectRestockAlerts();
    const needRestock = [...a.outOfStock, ...a.lowStock];
    const today = new Date().toLocaleDateString("vi-VN");
    const lines = [
      `📦 PHIẾU ĐẶT NHẬP KHO — NOURISHBITFE ORGANICS (${today})`,
      `────────────────────`,
      ...(needRestock.length
        ? needRestock.map((p, idx) => {
            const cur = Math.max(0, Number(p.stock_quantity) || 0);
            const suggest = cur === 0 ? 20 : 15;
            return `${idx + 1}. ${prodName(p)} — Tồn: ${cur} → Đề xuất nhập: +${suggest}`;
          })
        : ["✅ Tất cả sản phẩm đang đủ tồn kho (>5 suất)."]),
      ...(a.nearExpiry.length
        ? ["────────────────────", "⏳ Món cận date cần đẩy bán ưu đãi:", ...a.nearExpiry.map(x => `• ${prodName(x.p)} (HSD: ${x.p.expires_at || "?"})`)]
        : []),
      ...(a.expired.length
        ? ["────────────────────", "⛔ Món đã hết hạn cần ẩn khỏi kệ:", ...a.expired.map(x => `• ${prodName(x.p)} (HSD: ${x.p.expires_at || "?"})`)]
        : [])
    ];
    return lines.join("\n");
  }

  window.nbCopyRestockOrderList = function () {
    const txt = buildRestockOrderText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    toast(t5("Đã chép phiếu đặt nhập kho — sẵn sàng dán gửi Zalo NCC!", "Copied Restock Order List — ready to paste into Zalo!", "已复制补货清单，可直接发送给供应商！", "발주 목록 복사 완료!", "発注リストをコピーしました！"), "success");
  };

  function buildSmartRestockHubHtml() {
    const a = collectRestockAlerts();
    const totalIssues = a.outOfStock.length + a.lowStock.length + a.nearExpiry.length + a.expired.length;
    if (!totalIssues) return "";

    const restockItems = [...a.outOfStock, ...a.lowStock];

    return `
      <section id="nbSmartRestockHub" class="mt-4 mb-5 rounded-2xl border border-amber-300 bg-gradient-to-br from-[#fffbeb] via-white to-[#fef2f2] p-4 sm:p-5 space-y-3 shadow-2xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm sm:text-base font-extrabold text-[#173727]">🚨 ${t5("Trung tâm Xử lý Tồn kho thấp (≤5) & Cận Date", "Smart Low-Stock (≤5) & Expiry Action Hub", "低库存 (≤5) 与临期一键处理中心", "재고 부족(≤5) & 유통기한 임박 대응 센터", "低在庫(≤5)・賞味期限間近アクションハブ")}</h3>
            <p class="text-xs text-[#526348] tabular-nums">
              ${t5(`Hết hàng: ${a.outOfStock.length} · Sắp hết (≤5): ${a.lowStock.length} · Cận date: ${a.nearExpiry.length} · Hết hạn: ${a.expired.length}`, `Out: ${a.outOfStock.length} · Low (≤5): ${a.lowStock.length} · Near Expiry: ${a.nearExpiry.length} · Expired: ${a.expired.length}`, `售罄: ${a.outOfStock.length} · 低库存: ${a.lowStock.length} · 临期: ${a.nearExpiry.length} · 过期: ${a.expired.length}`, `품절: ${a.outOfStock.length} · 부족: ${a.lowStock.length} · 임박: ${a.nearExpiry.length} · 만료: ${a.expired.length}`, `欠品: ${a.outOfStock.length} · 僅少: ${a.lowStock.length} · 間近: ${a.nearExpiry.length} · 期限切れ: ${a.expired.length}`)}
            </p>
          </div>
          <button type="button" onclick="nbCopyRestockOrderList()"
            class="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
            📋 ${t5("Chép phiếu nhập hàng (Zalo)", "Copy Supplier Order (Zalo)", "复制补货单", "발주서 복사", "発注リストコピー")}
          </button>
        </div>

        ${restockItems.length ? `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            ${restockItems.map(p => {
              const qty = Math.max(0, Number(p.stock_quantity) || 0);
              return `
                <div class="flex items-center justify-between gap-2 rounded-xl border ${qty === 0 ? "border-red-200 bg-red-50/70" : "border-amber-200 bg-amber-50/60"} px-3 py-2">
                  <div class="min-w-0">
                    <p class="truncate text-xs font-bold text-[#173727]">${escHtml(prodName(p))}</p>
                    <p class="text-[11px] font-semibold ${qty === 0 ? "text-red-700" : "text-amber-800"} tabular-nums">${qty === 0 ? t5("Đã hết hàng (0)", "Out of stock (0)", "已售罄 (0)", "품절 (0)", "在庫切れ (0)") : t5(`Còn ${qty} suất`, `${qty} left`, `仅剩 ${qty} 份`, `${qty}개 남음`, `残り${qty}点`)}</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="quickRestockProduct && quickRestockProduct(${p.id}, 10)" class="rounded-full bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173727] cursor-pointer">+10</button>
                    <button type="button" onclick="quickRestockProduct && quickRestockProduct(${p.id}, 20)" class="rounded-full border border-[#234d38] bg-white px-2.5 py-1 text-[11px] font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">+20</button>
                  </div>
                </div>`;
            }).join("")}
          </div>` : ""}

        ${a.expired.length ? `
          <div class="space-y-1.5 pt-2 border-t border-red-200">
            <p class="text-xs font-bold text-red-700">⛔ ${t5("Sản phẩm đã hết hạn — nên ẩn ngay khỏi kệ:", "Expired products — archive immediately:", "已过期商品 — 建议立即下架:", "유통기한 만료 — 즉시 숨김 권장:", "期限切れ商品 — 非公開推奨:")}</p>
            <div class="flex flex-wrap gap-2">
              ${a.expired.map(({ p }) => `
                <button type="button" onclick="toggleArchiveProduct && toggleArchiveProduct(${p.id})"
                  class="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-white px-3 py-1 text-xs font-bold text-red-700 hover:bg-red-50 cursor-pointer">
                  🗑️ ${escHtml(prodName(p))} (${t5("Ẩn khỏi kệ", "Archive", "下架", "숨기기", "非公開")})
                </button>`).join("")}
            </div>
          </div>` : ""}
      </section>`;
  }

  // ---- 4. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    if (typeof window.renderShop === "function" && !window.renderShop.__nbCartBarPatched) {
      const origShop = window.renderShop;
      const wrappedShop = function () {
        const html = origShop.apply(this, arguments) || "";
        const bar = buildLiveCartMacroBarHtml();
        if (!bar) return html;
        const anchor = '<div id="nbMenuGridHeading"';
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          return html.slice(0, idx) + bar + "\n" + html.slice(idx);
        }
        return bar + html;
      };
      wrappedShop.__nbCartBarPatched = true;
      window.renderShop = wrappedShop;
    }

    if (typeof window.renderStockTab === "function" && !window.renderStockTab.__nbRestockHubPatched) {
      const origStock = window.renderStockTab;
      const wrappedStock = function () {
        const html = origStock.apply(this, arguments) || "";
        return buildSmartRestockHubHtml() + html;
      };
      wrappedStock.__nbRestockHubPatched = true;
      window.renderStockTab = wrappedStock;
    }

    if (!window.__nbQuickBagEscBound) {
      window.__nbQuickBagEscBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && document.getElementById("nbQuickBagDrawer")) {
          window.nbCloseQuickBagDrawer();
        }
      });
    }
  }

  window.NBCartMacroRestock = {
    getCartSummary,
    openQuickBag: () => window.nbOpenQuickBagDrawer(),
    closeQuickBag: () => window.nbCloseQuickBagDrawer(),
    collectRestockAlerts,
    buildRestockOrderText
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
