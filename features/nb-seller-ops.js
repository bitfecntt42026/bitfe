// === features/nb-admin-tools.js ===
/* ============================================================================
 * NourishBitfe Organics — Cycle 4: Seller & Staff Operations Toolkit
 * (nb-admin-tools.js)
 *
 * 100% compliant with Supabase nb2_* schema & RLS:
 *   - Uses native RPCs (quickRestockProduct / nb2_adjust_stock,
 *     handleSellerTabReply / nb2_reply_review, nb2_list_stock_logs)
 *   - Never alters nb2_settings schema (operator notification preferences
 *     stay safely in localStorage nb_m2_notify_cfg_v1)
 *
 * Plug-and-play module that upgrades:
 *   1. Seller Orders Quick Filters (Urgent >15m SLA, Unpaid VietQR, High COD, Today)
 *      + Diacritic-insensitive order search
 *   2. Stock Log (nb2_stock_logs) Multi-Filter (kind: import/loss/adjust,
 *      date presets, reason search) + Low-Stock Alert Center with 1-click restock
 *   3. 5-Language Curated Review Reply Templates (5★ / 4★ / 1–3★ / Delivery / Freshness)
 *   4. Telegram & Email Operational Digest Composer + Test/Send Dispatcher
 *   5. CustomEvents: nb:admin:low-stock, nb:admin:review-replied, nb:admin:notify-ready
 * ============================================================================ */
(function () {
  "use strict";

  const M2 = window.NBM2;
  if (!M2 || M2.modules.adminTools) return;
  M2.modules.adminTools = true;

  const NOTIFY_CFG_KEY = "nb_m2_notify_cfg_v1";

  function initAdminState() {
    if (!window.State) return;
    if (State.m2OrderQuickFilter === undefined) State.m2OrderQuickFilter = "all"; // all | urgent_15m | vietqr_unpaid | high_cod | today
    if (State.m2OrderSlotFilter === undefined) State.m2OrderSlotFilter = "all";   // all | morning | lunch | evening
    if (State.m2StockThreshold === undefined) State.m2StockThreshold = 5;
    if (State.m2StockKindFilter === undefined) State.m2StockKindFilter = "all";   // all | import | loss | adjust
    if (State.m2StockReasonQuery === undefined) State.m2StockReasonQuery = "";
    if (State.m2ReviewSearch === undefined) State.m2ReviewSearch = "";
    if (State.m2ReviewStarMode === undefined) State.m2ReviewStarMode = "all";     // all | unreplied | low | high
  }

  window.nbM2SetReviewFilter = function (key, val) {
    initAdminState();
    State[key] = key === "m2ReviewStarMode" && State[key] === val ? "all" : val;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function detectOrderSlot(o) {
    const txt = M2.stripVN(`${o && (o.delivery_notes || o.notes || "")}`);
    if (/(sang|08 00|morning)/.test(txt)) return "morning";
    if (/(chieu|toi|17 00|evening)/.test(txt)) return "evening";
    if (/(trua|11 00|lunch)/.test(txt)) return "lunch";
    return "lunch";
  }

  window.nbM2SetOrderSlotFilter = function (slot) {
    initAdminState();
    State.m2OrderSlotFilter = State.m2OrderSlotFilter === slot ? "all" : slot;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.exportOpsSummaryCsv = function () {
    const orders = ((window.State && State.orders) || []).filter(o => o && o.status !== "cancelled");
    const slots = { morning: 0, lunch: 0, evening: 0 };
    let vietqr = 0, cod = 0, paid = 0, rev = 0;
    orders.forEach(o => {
      slots[detectOrderSlot(o)]++;
      if (o.method === "bank_transfer") vietqr++; else cod++;
      if (o.payment === "paid") paid++;
      rev += Number(o.total) || 0;
    });
    const csvCell = v => {
      let s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = [
      [M2.tr5("Chỉ số vận hành", "Ops Metric", "运营指标", "운영 지표", "運営指標"), M2.tr5("Giá trị", "Value", "数值", "값", "値")],
      [M2.tr5("Tổng đơn hợp lệ", "Active Orders", "有效订单总数", "유효 주문 수", "有効注文数"), orders.length],
      [M2.tr5("Giá trị đơn TB (AOV)", "Average Order Value", "客单价 (AOV)", "평균 주문 금액", "平均注文単価"), orders.length ? Math.round(rev / orders.length) : 0],
      ["VietQR", `${vietqr} (${orders.length ? Math.round(vietqr / orders.length * 100) : 0}%)`],
      ["COD", `${cod} (${orders.length ? Math.round(cod / orders.length * 100) : 0}%)`],
      [M2.tr5("Tỉ lệ đã thanh toán", "Paid Rate", "已付款率", "결제 완료율", "決済完了率"), `${orders.length ? Math.round(paid / orders.length * 100) : 0}%`],
      [M2.tr5("Khung Sáng (08–10h)", "Morning Slot", "早间时段", "오전 슬롯", "午前枠"), slots.morning],
      [M2.tr5("Khung Trưa (11–13h)", "Lunch Slot", "午间时段", "점심 슬롯", "昼枠"), slots.lunch],
      [M2.tr5("Khung Chiều tối (17–19h)", "Evening Slot", "晚间时段", "저녁 슬롯", "夕方枠"), slots.evening]
    ];
    const blob = new Blob(["\uFEFF" + rows.map(r => r.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nourishbitfe_ops_insights_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5("Đã xuất CSV tổng hợp Vận hành & Khung giờ!", "Exported Ops & Delivery Slot CSV!", "已导出运营与配送时段 CSV！", "운영 및 배송 슬롯 CSV 내보내기 완료!", "運営・配送枠サマリーCSVを出力しました！"),
        "success"
      );
    }
  };

  function aggregateKitchenPrep() {
    const list = (typeof window.nbFilteredOrders === "function" ? window.nbFilteredOrders() : (window.State && State.orders) || [])
      .filter(o => o && (o.status === "pending" || o.status === "confirmed"));
    const products = (window.State && State.products) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);
    const map = {};
    let totalUnits = 0;
    list.forEach(o => {
      (o.items || []).forEach(it => {
        const pid = Number(it.id || it.product_id);
        const qty = Number(it.qty || it.quantity) || 1;
        const p = products.find(x => Number(x.id) === pid);
        const name = p ? nameOf(p) : (it.name || `#${pid}`);
        if (!map[pid]) map[pid] = { id: pid, name, qty: 0 };
        map[pid].qty += qty;
        totalUnits += qty;
      });
    });
    const skus = Object.values(map).sort((a, b) => b.qty - a.qty);
    return { orderCount: list.length, skus, totalUnits };
  }

  window.nbM2CopyPrepList = function () {
    const prep = aggregateKitchenPrep();
    const lines = [
      `🍳 NOURISHBITFE — ${M2.tr5("PHIẾU TỔNG HỢP BẾP", "KITCHEN PREP SUMMARY", "厨房备餐汇总", "주방 조리 요약표", "キッチン仕込み集計")} (${prep.orderCount} ${M2.tr5("đơn", "orders", "单", "건", "件")} · ${prep.totalUnits} ${M2.tr5("phần", "portions", "份", "인분", "食")})`,
      ...prep.skus.map(s => `• ${s.name}: × ${s.qty}`)
    ];
    const txt = lines.join("\n");
    if (typeof window.nbCopyText === "function") {
      window.nbCopyText(txt, "phiếu tổng hợp bếp", "kitchen prep list");
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
  };

  window.nbM2PrintPrepSheet = function () {
    const prep = aggregateKitchenPrep();
    const w = window.open("", "_blank", "width=640,height=720");
    if (!w) { window.nbM2CopyPrepList(); return; }
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Kitchen Prep Sheet</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#111}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#f4f6f0}</style></head><body><h2>NourishBitfe Organics — ${M2.escHtml(M2.tr5("Phiếu Tổng Hợp Chuẩn Bị Bếp", "Kitchen Prep Pick-List", "厨房备餐总表", "주방 조리 집계표", "キッチン準備リスト"))}</h2><p>${new Date().toLocaleString("vi-VN")} · ${prep.orderCount} orders · ${prep.totalUnits} units</p><table><thead><tr><th>#</th><th>${M2.escHtml(M2.tr5("Tên món", "Dish", "菜品", "메뉴", "商品名"))}</th><th>${M2.escHtml(M2.tr5("Tổng SL", "Total Qty", "总数量", "총 수량", "合計数"))}</th></tr></thead><tbody>${prep.skus.map((s, i) => `<tr><td>${i + 1}</td><td>${M2.escHtml(s.name)}</td><td><b>× ${s.qty}</b></td></tr>`).join("")}</tbody></table></body></html>`);
    w.document.close();
  };

  function buildKitchenPrepCard() {
    const prep = aggregateKitchenPrep();
    if (!prep.skus.length) return "";
    M2.emit3DEvent("nb:admin:prep-summary", { orderCount: prep.orderCount, skuCount: prep.skus.length, totalUnits: prep.totalUnits });
    return `
      <div id="nbM2KitchenPrepCard" class="rounded-2xl border border-[#cfe0cf] bg-[#f4faf4] p-3 text-xs space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-[#173727]">🍳 ${M2.tr5(`Phiếu Tổng Hợp Bếp (${prep.orderCount} đơn chờ/xác nhận · ${prep.totalUnits} phần)`, `Kitchen Prep Pick-List (${prep.orderCount} active orders · ${prep.totalUnits} portions)`, `厨房备餐汇总（${prep.orderCount} 单 · 共 ${prep.totalUnits} 份）`, `주방 조리 집계표 (${prep.orderCount}건 · 총 ${prep.totalUnits}개)`, `キッチン仕込み集計（${prep.orderCount}件・計${prep.totalUnits}食）`)}</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="nbM2CopyPrepList()" class="nb-m2-chip text-[11px]">📋 ${M2.tr5("Chép phiếu bếp", "Copy Prep", "复制备餐单", "조리표 복사", "リストコピー")}</button>
            <button type="button" onclick="nbM2PrintPrepSheet()" class="nb-m2-chip nb-m2-chip-active text-[11px]">🖨️ ${M2.tr5("In phiếu", "Print", "打印", "인쇄", "印刷")}</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${prep.skus.map(s => `<span class="inline-flex items-center gap-1.5 rounded-xl border border-[#d5dec9] bg-white px-2.5 py-1 text-[11px] text-[#173727]"><span class="font-semibold">${M2.escHtml(s.name)}</span><b class="rounded-md bg-[#234d38] px-1.5 py-0.5 text-[10px] text-white tabular-nums">×${s.qty}</b></span>`).join("")}
        </div>
      </div>`;
  }

  function buildOpsInsightsStrip() {
    initAdminState();
    const orders = ((window.State && State.orders) || []).filter(o => o && o.status !== "cancelled");
    if (!orders.length) return "";
    const slots = { morning: 0, lunch: 0, evening: 0 };
    let vietqr = 0, cod = 0, rev = 0;
    orders.forEach(o => {
      slots[detectOrderSlot(o)]++;
      if (o.method === "bank_transfer") vietqr++; else cod++;
      rev += Number(o.total) || 0;
    });
    const vPct = Math.round((vietqr / orders.length) * 100);
    const cPct = 100 - vPct;
    const aov = Math.round(rev / orders.length);

    // Category volume mix across active orders
    const prods = (window.State && State.products) || [];
    const catCounts = {};
    let totalUnits = 0;
    orders.forEach(o => {
      (o.items || []).forEach(it => {
        const p = prods.find(x => Number(x.id) === Number(it.id || it.product_id));
        const cat = (p && p.category) || "other";
        const q = Number(it.qty || it.quantity) || 1;
        catCounts[cat] = (catCounts[cat] || 0) + q;
        totalUnits += q;
      });
    });
    const catLabel = c => ({
      meals: M2.tr5("Món chín", "Meals", "熟食", "식사", "主食"),
      snacks: M2.tr5("Ăn vặt", "Snacks", "轻食零食", "간식", "スナック"),
      drinks: M2.tr5("Đồ uống", "Drinks", "饮品", "음료", "ドリンク"),
      groceries: M2.tr5("Nguyên liệu", "Groceries", "食材", "식재료", "食材")
    }[c] || c);
    const topCats = Object.keys(catCounts).map(c => ({
      cat: c, label: catLabel(c), qty: catCounts[c], pct: totalUnits ? Math.round((catCounts[c] / totalUnits) * 100) : 0
    })).sort((a, b) => b.qty - a.qty).slice(0, 4);

    M2.emit3DEvent("nb:admin:ops-insights", { totalOrders: orders.length, vietqrPct: vPct, codPct: cPct, aov, slots, topCats });

    return `
      <div id="nbM2OpsInsights" class="rounded-2xl border border-[#dce2d4] bg-white p-3 text-xs space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-[#173727]">📊 ${M2.tr5("Hiệu suất Khung giờ & Tỉ lệ Thanh toán", "Delivery Slots & Payment Mix", "配送时段与支付占比", "배송 시간대 & 결제 비율", "配送枠＆決済比率")}</span>
          <div class="flex flex-wrap items-center gap-2 tabular-nums">
            <span class="text-[11px] text-[#526348]">AOV: <b class="text-[#ea580c]">${M2.fmtMoney(aov)}</b> · VietQR <b class="text-[#234d38]">${vPct}%</b> / COD <b>${cPct}%</b></span>
            <button type="button" onclick="exportOpsSummaryCsv()" class="rounded-full border border-[#234d38] bg-[#fafcf7] px-2.5 py-0.5 text-[10.5px] font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">↓ ${M2.tr5("CSV Vận hành", "Ops CSV", "运营CSV", "운영 CSV", "運営CSV")}</button>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-semibold text-[#526348] mr-1">${M2.tr5("Lọc khung giờ:", "Slot:", "时段:", "시간대:", "枠:")}</span>
          ${[
            { id: "morning", lbl: `${M2.tr5("Sáng 08–10h", "Morning", "早间", "오전", "午前")} (${slots.morning})` },
            { id: "lunch", lbl: `${M2.tr5("Trưa 11–13h", "Lunch", "午间", "점심", "昼")} (${slots.lunch})` },
            { id: "evening", lbl: `${M2.tr5("Chiều tối 17–19h", "Evening", "晚间", "저녁", "夕方")} (${slots.evening})` }
          ].map(s => `<button type="button" onclick="nbM2SetOrderSlotFilter('${s.id}')" data-active="${State.m2OrderSlotFilter === s.id}" class="nb-m2-chip text-[11px]">${s.lbl}</button>`).join("")}
        </div>
        ${topCats.length ? `
          <div id="nbM2CatMixStrip" class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#eef2e8] text-[11px] tabular-nums">
            <span class="font-semibold text-[#526348] mr-1">🏷️ ${M2.tr5("Tỉ trọng danh mục:", "Category Mix:", "品类占比:", "카테고리 비중:", "カテゴリ比率:")}</span>
            ${topCats.map(c => `<span class="rounded-full bg-[#f4f7ef] border border-[#dce2d4] px-2.5 py-0.5 font-semibold text-[#173727]">${M2.escHtml(c.label)}: <b class="text-[#234d38]">${c.pct}%</b> (${c.qty})</span>`).join("")}
          </div>` : ""}
      </div>`;
  }

  function loadNotifyCfg() {
    try {
      const raw = localStorage.getItem(NOTIFY_CFG_KEY);
      return raw ? JSON.parse(raw) : { tgToken: "", tgChatId: "", alertEmail: "", autoDigest: true };
    } catch (_) {
      return { tgToken: "", tgChatId: "", alertEmail: "", autoDigest: true };
    }
  }

  function saveNotifyCfg(cfg) {
    try { localStorage.setItem(NOTIFY_CFG_KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  function getLowStockProducts(threshold) {
    const th = Number(threshold ?? (window.State ? State.m2StockThreshold : 5)) || 5;
    return ((window.State && State.products) || [])
      .filter(p => p && p.is_active && !(typeof window.isSample === "function" && window.isSample(p)) && Number(p.stock_quantity || 0) <= th)
      .sort((a, b) => (Number(a.stock_quantity) || 0) - (Number(b.stock_quantity) || 0));
  }

  function getExpiryAlertProducts() {
    if (typeof window.nbExpiryInfo !== "function") return { near: [], expired: [] };
    const near = [];
    const expired = [];
    ((window.State && State.products) || []).forEach(p => {
      if (!p || !p.is_active || (typeof window.isSample === "function" && window.isSample(p))) return;
      const info = window.nbExpiryInfo(p) || {};
      if (info.status === "expired") expired.push({ product: p, info });
      else if (info.status === "near") near.push({ product: p, info });
    });
    return { near, expired };
  }

  window.nbM2PrefillLossForm = function (productId) {
    if (window.State) State.stockModalProdId = Number(productId);
    const prodSel = document.getElementById("stk_prod");
    const kindSel = document.getElementById("stk_kind");
    const qtyInp = document.getElementById("stk_qty");
    const reasonInp = document.getElementById("stk_reason");
    if (prodSel) prodSel.value = String(productId);
    if (kindSel) kindSel.value = "loss";
    if (qtyInp) qtyInp.value = "1";
    if (reasonInp) {
      reasonInp.value = M2.tr5("Hủy / xả hàng cận hạn sử dụng", "Expired / near-expiry write-off", "临期/过期损耗登记", "유통기한 임박/만료 폐기", "賞味期限切れ・見切り廃棄");
      reasonInp.focus();
    }
  };

  function buildExpiryRadarBanner() {
    const { near, expired } = getExpiryAlertProducts();
    if (!near.length && !expired.length) return "";
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);
    M2.emit3DEvent("nb:admin:expiry-alert", {
      nearCount: near.length,
      expiredCount: expired.length,
      productIds: [...expired, ...near].map(x => x.product.id)
    });
    return `
      <div id="nbM2ExpiryRadar" class="rounded-2xl border border-orange-200 bg-orange-50/90 p-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="font-bold text-orange-950">
            ⏳ ${M2.tr5(`Radar Hạn Sử Dụng (${near.length} cận hạn · ${expired.length} hết hạn)`, `Expiry Radar (${near.length} near-expiry · ${expired.length} expired)`, `效期雷达（${near.length} 临期 · ${expired.length} 过期）`, `유통기한 레이더 (임박 ${near.length} · 만료 ${expired.length})`, `消費期限レーダー（間近 ${near.length}・期限切れ ${expired.length}）`)}
          </span>
        </div>
        <div class="flex flex-wrap gap-2">
          ${[...expired, ...near].slice(0, 6).map(({ product, info }) => {
            const isExp = info.status === "expired";
            return `
              <div class="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[11px] ${isExp ? "nb-m2-stock-crit" : "nb-m2-stock-low"}">
                <span class="font-bold">${M2.escHtml(nameOf(product))}</span>
                <span class="tabular-nums">${isExp ? M2.tr5("Hết hạn", "Expired", "已过期", "만료", "期限切れ") : M2.tr5(`Còn ${info.daysLeft ?? 1} ngày`, `${info.daysLeft ?? 1}d left`, `剩${info.daysLeft ?? 1}天`, `${info.daysLeft ?? 1}일 남음`, `残${info.daysLeft ?? 1}日`)}</span>
                <button type="button" onclick="nbM2PrefillLossForm(${product.id})" class="rounded-lg bg-white border border-orange-300 px-2 py-0.5 text-[10px] font-bold text-orange-900 hover:bg-orange-100 cursor-pointer">${M2.tr5("Xử lý", "Handle", "处理", "처리", "対応")}</button>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  function isTodayVN(isoStr) {
    if (!isoStr) return false;
    const today = typeof window.nbTodayVN === "function" ? window.nbTodayVN() : new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    try {
      const d = new Date(new Date(isoStr).getTime() + 7 * 3600000).toISOString().slice(0, 10);
      return d === today;
    } catch (_) { return false; }
  }

  function isOver15MinPending(o) {
    if (!o || o.status !== "pending") return false;
    const meta = window.State && State.orderMeta && State.orderMeta.orders && State.orderMeta.orders[String(o.id)];
    const createdAt = (meta && meta.created_at) || o.created_at;
    if (!createdAt) return false;
    return (Date.now() - new Date(createdAt).getTime()) > 15 * 60000;
  }

  // ---- Global Admin Helpers for inline onclick ------------------------------
  window.nbM2SetOrderQuickFilter = function (mode) {
    initAdminState();
    State.m2OrderQuickFilter = State.m2OrderQuickFilter === mode ? "all" : mode;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbM2SetStockFilter = function (key, val) {
    initAdminState();
    State[key] = val;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbM2PrefillRestockForm = function (productId, qty) {
    if (window.State) State.stockModalProdId = Number(productId);
    const prodSel = document.getElementById("stk_prod");
    const kindSel = document.getElementById("stk_kind");
    const qtyInp = document.getElementById("stk_qty");
    const reasonInp = document.getElementById("stk_reason");
    if (prodSel) prodSel.value = String(productId);
    if (kindSel) kindSel.value = "import";
    if (qtyInp) qtyInp.value = String(qty || 15);
    if (reasonInp) {
      reasonInp.value = M2.tr5(
        "Nhập bổ sung lô mới (cảnh báo sắp hết hàng)",
        "Restock batch (low-stock alert)",
        "低库存补货入库",
        "재고 부족 긴급 입고",
        "在庫不足による緊急補充"
      );
      reasonInp.focus();
    }
    if (typeof window.showToast === "function") {
      window.showToast(M2.tr5("Đã điền sẵn biểu mẫu nhập kho!", "Restock form pre-filled!", "已自动填充补货表单！", "입고 양식이 자동 입력되었습니다!", "入庫フォームに自動入力しました！"), "success");
    }
  };

  // Curated 5-language Review Reply Templates
  const REVIEW_TEMPLATES = [
    {
      id: "thanks_5star",
      label: () => M2.tr5("★5 Cảm ơn nhiệt tình", "★5 Warm Thanks", "★5 热情致谢", "★5 감사 인사", "★5 感謝の返信"),
      text: () => M2.tr5(
        "NourishBitfe Organics chân thành cảm ơn bạn đã tin chọn và đánh giá 5 sao! Chúc bạn luôn tràn đầy năng lượng lành mạnh. Hẹn gặp lại bạn ở bữa ăn tươi ngon tiếp theo nhé 🌿",
        "Thank you so much for your 5-star review and support! Wishing you vibrant energy and clean eating every day. We look forward to serving your next fresh meal 🌿",
        "非常感谢您对 NourishBitfe Organics 的五星好评与支持！祝您每天活力满满，期待再次为您奉上新鲜有机轻食 🌿",
        "NourishBitfe Organics에 별점 5점 리뷰를 남겨주셔서 진심으로 감사합니다! 늘 건강한 에너지 가득하시길 바라며, 다음에도 신선한 식단으로 찾아뵙겠습니다 🌿",
        "NourishBitfe Organicsへの5つ星レビューありがとうございます！毎日健やかなエネルギーでお過ごしください。次回のご注文も心よりお待ちしております 🌿"
      )
    },
    {
      id: "improve_4star",
      label: () => M2.tr5("★4 Cảm ơn & cải thiện", "★4 Thanks & Improve", "★4 感谢并持续优化", "★4 감사 및 개선 약속", "★4 感謝と改善約束"),
      text: () => M2.tr5(
        "Cảm ơn bạn đã chia sẻ trải nghiệm cùng NourishBitfe! Bếp luôn lắng nghe góp ý của bạn để nâng cao hương vị và đóng gói mỗi ngày. Rất mong lần sau sẽ mang đến trải nghiệm trọn vẹn 5 sao ạ 💚",
        "Thank you for sharing your feedback with NourishBitfe! Our kitchen values every suggestion to keep improving taste and freshness. Hope to earn a full 5-star experience next time 💚",
        "感谢您分享宝贵体验！我们的厨房会持续优化口味与包装，期待下次为您带来满分的五星体验 💚",
        "소중한 후기 감사드립니다! 남겨주신 의견을 반영해 맛과 신선도를 더욱 높여 다음엔 5점 만점으로 보답하겠습니다 💚",
        "貴重なご感想ありがとうございます！いただいたご意見を活かし、次回は5つ星のご満足をお届けできるよう改善に努めます 💚"
      )
    },
    {
      id: "apology_low",
      label: () => M2.tr5("★1–3 Xin lỗi & hỗ trợ ngay", "★1–3 Apology & Support", "★1–3 致歉与售后支持", "★1–3 사과 및 즉시 지원", "★1–3 お詫びとサポート"),
      text: () => M2.tr5(
        "NourishBitfe thành thật xin lỗi vì trải nghiệm chưa như kỳ vọng của bạn. Shop đã ghi nhận ngay và rất mong được hỗ trợ đổi mới/bù ưu đãi — bạn vui lòng nhắn tin trong đơn hoặc gọi hotline của shop để xử lý liền tay nhé 🙏",
        "We sincerely apologize that your order fell short of expectations. We've logged this right away and would love to make it right — please message us via your order chat or store hotline for immediate support 🙏",
        "非常抱歉此次餐品未能达到您的预期！我们已第一时间记录，请通过订单留言或门店热线联系我们，我们将立即为您妥善处理 🙏",
        "기대에 미치지 못한 경험을 드려 진심으로 사과드립니다. 주문 채팅 또는 매장 연락처로 말씀해 주시면 즉시 확인하여 보상 및 해결해 드리겠습니다 🙏",
        "ご期待に沿えず大変申し訳ございません。至急確認のうえ対応いたしますので、注文チャットまたは店舗連絡先までご連絡ください 🙏"
      )
    },
    {
      id: "delivery_delay",
      label: () => M2.tr5("🚚 Xin lỗi giao trễ", "🚚 Delivery Delay", "🚚 配送延迟致歉", "🚚 배송 지연 사과", "🚚 配送遅延のお詫び"),
      text: () => M2.tr5(
        "Cảm ơn bạn đã thông cảm và góp ý về thời gian giao hàng. Shop đang làm việc lại với đối tác vận chuyển để đảm bảo món luôn đến tay bạn đúng khung giờ và còn ấm nóng ạ!",
        "Thank you for your patience and feedback on delivery timing. We're coordinating with our couriers to ensure every order arrives right on schedule and fresh!",
        "感谢您的包容与反馈，我们已与配送团队优化衔接流程，确保餐品准时新鲜送达！",
        "배송 시간 관련 소중한 의견 감사드립니다. 정시에 신선하게 도착할 수 있도록 배송 파트너와 더욱 꼼꼼히 관리하겠습니다!",
        "お届け時間につきましてご不便をおかけしました。今後は時間通りに新鮮な状態でお届けできるよう配送体制を改善いたします。"
      )
    }
  ];

  window.nbM2FillReviewTemplate = function (reviewId, templateId) {
    const tpl = REVIEW_TEMPLATES.find(t => t.id === templateId);
    if (!tpl) return;
    const text = tpl.text();
    let inp = reviewId ? document.getElementById("mng_reply_" + reviewId) : null;
    if (!inp) {
      inp = document.querySelector('input[id^="mng_reply_"]');
    }
    if (inp) {
      inp.value = text;
      inp.focus();
      M2.emit3DEvent("nb:admin:review-replied", { reviewId: reviewId || inp.id, templateId, language: M2.lang() });
      if (typeof window.showToast === "function") {
        window.showToast(M2.tr5("Đã chèn mẫu phản hồi nhanh!", "Inserted quick reply template!", "已插入快捷回复模板！", "빠른 답글 템플릿이 입력되었습니다!", "返信テンプレートを挿入しました！"), "success");
      }
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
      if (typeof window.showToast === "function") {
        window.showToast(M2.tr5("Đã sao chép mẫu phản hồi vào clipboard!", "Copied reply template to clipboard!", "已复制回复模板！", "답글 템플릿이 복사되었습니다!", "返信テンプレートをコピーしました！"), "success");
      }
    }
  };

  // ---- Telegram & Email Digest Builder --------------------------------------
  function buildOperationalDigestText() {
    const orders = (window.State && State.orders) || [];
    const pending = orders.filter(o => o.status === "pending");
    const urgent = pending.filter(isOver15MinPending);
    const unpaidQr = orders.filter(o => o.method === "bank_transfer" && o.payment === "unpaid" && o.status !== "cancelled");
    const lowStock = getLowStockProducts(State ? State.m2StockThreshold : 5);
    const expRadar = getExpiryAlertProducts();
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);

    const lines = [
      `🌿 NOURISHBITFE ORGANICS — ${M2.tr5("BÁO CÁO VẬN HÀNH NHANH", "LIVE OPS DIGEST", "实时运营快报", "실시간 운영 리포트", "運営速報ダイジェスト")}`,
      `⏰ ${new Date().toLocaleString("vi-VN")}`,
      `• ${M2.tr5("Đơn chờ xác nhận", "Pending orders", "待确认订单", "확인 대기 주문", "確認待ち注文")}: ${pending.length} (${M2.tr5("quá 15 phút", ">15m SLA", "超时15分", "15분 초과", "15分超過")}: ${urgent.length})`,
      `• ${M2.tr5("Chờ chuyển khoản VietQR", "Unpaid VietQR", "待收 VietQR", "VietQR 입금 대기", "VietQR入金待ち")}: ${unpaidQr.length}`,
      `• ${M2.tr5("Sản phẩm sắp hết / hết hàng", "Low / Out of stock", "低库存/售罄商品", "재고 부족/품절", "在庫僅少・品切れ")}: ${lowStock.length}`,
      `• ${M2.tr5("Cận hạn / hết hạn sử dụng", "Near-expiry / Expired", "临期/过期商品", "유통기한 임박/만료", "期限間近・期限切れ")}: ${expRadar.near.length} / ${expRadar.expired.length}`
    ];
    if (lowStock.length) {
      lines.push(lowStock.slice(0, 5).map(p => `   - ${nameOf(p)}: ${p.stock_quantity} ${M2.tr5("còn lại", "left", "剩余", "남음", "残り")}`).join("\n"));
    }
    M2.emit3DEvent("nb:admin:notify-ready", {
      pendingCount: pending.length,
      urgentCount: urgent.length,
      lowStockCount: lowStock.length
    });
    return lines.join("\n");
  }

  window.nbM2SaveNotifyCfg = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    const cfg = {
      tgToken: (document.getElementById("nbM2TgToken")?.value || "").trim(),
      tgChatId: (document.getElementById("nbM2TgChatId")?.value || "").trim(),
      alertEmail: (document.getElementById("nbM2AlertEmail")?.value || "").trim(),
      autoDigest: true
    };
    saveNotifyCfg(cfg);
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5("Đã lưu cấu hình thông báo Telegram/Email cục bộ!", "Saved local Telegram/Email alert settings!", "已保存本地 Telegram/邮件通知设置！", "Telegram/이메일 알림 설정이 저장되었습니다!", "Telegram/メール通知設定を保存しました！"),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbM2CopyDigest = function () {
    const text = buildOperationalDigestText();
    if (typeof window.nbCopyText === "function") {
      window.nbCopyText(text, "báo cáo Telegram/Email", "Telegram/Email digest");
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  window.nbM2SendTelegramDigest = async function () {
    const cfg = loadNotifyCfg();
    const text = buildOperationalDigestText();
    if (!cfg.tgToken || !cfg.tgChatId) {
      window.nbM2CopyDigest();
      if (typeof window.showNotice === "function") {
        window.showNotice(
          "Chưa cấu hình Telegram Bot Token/Chat ID — đã tự động sao chép nội dung thông báo để dán nhanh!",
          "Telegram Bot Token/Chat ID not set — copied digest to clipboard for quick paste!",
          false
        );
      }
      return;
    }
    try {
      const resp = await fetch(`https://api.telegram.org/bot${encodeURIComponent(cfg.tgToken)}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: cfg.tgChatId, text })
      });
      if (!resp.ok) throw new Error("Telegram HTTP " + resp.status);
      if (typeof window.showToast === "function") {
        window.showToast(M2.tr5("Đã gửi báo cáo qua Telegram thành công!", "Sent Telegram alert successfully!", "Telegram 提醒发送成功！", "Telegram 알림을 전송했습니다!", "Telegram通知を送信しました！"), "success");
      }
    } catch (err) {
      window.nbM2CopyDigest();
      if (typeof window.showNotice === "function") {
        window.showNotice(
          "Không gọi trực tiếp được Telegram API (" + (err.message || "network") + "). Đã sao chép báo cáo vào clipboard.",
          "Could not reach Telegram API directly. Digest copied to clipboard instead.",
          true
        );
      }
    }
  };

  window.nbM2OpenEmailDigest = function () {
    const cfg = loadNotifyCfg();
    const to = cfg.alertEmail || (window.State && State.settings && State.settings.store_email) || "";
    const subject = encodeURIComponent("[NourishBitfe Ops] " + M2.tr5("Cảnh báo đơn hàng & tồn kho", "Orders & Low-Stock Alert", "订单与库存预警", "주문 및 재고 알림", "注文・在庫アラート"));
    const body = encodeURIComponent(buildOperationalDigestText());
    window.open(`mailto:${encodeURIComponent(to)}?subject=${subject}&body=${body}`, "_blank", "noopener");
  };

  // ---- UI Builders ----------------------------------------------------------
  function buildOrdersQuickToolbar() {
    initAdminState();
    const orders = (window.State && State.orders) || [];
    const urgentCount = orders.filter(isOver15MinPending).length;
    const qrUnpaidCount = orders.filter(o => o.method === "bank_transfer" && o.payment === "unpaid" && o.status !== "cancelled").length;
    const highCodCount = orders.filter(o => o.method === "cod" && Number(o.total || 0) >= 300000 && o.status !== "cancelled").length;
    const todayCount = orders.filter(o => isTodayVN(o.created_at)).length;
    const lowStock = getLowStockProducts(State.m2StockThreshold);
    const critStock = lowStock.filter(p => Number(p.stock_quantity || 0) <= 0);
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);

    if (lowStock.length) {
      M2.emit3DEvent("nb:admin:low-stock", {
        threshold: State.m2StockThreshold,
        criticalCount: critStock.length,
        lowCount: lowStock.length,
        productIds: lowStock.map(p => p.id)
      });
    }

    const pills = [
      { id: "all", label: `${M2.tr5("Tất cả đơn", "All Orders", "全部订单", "전체 주문", "全注文")} (${orders.length})` },
      { id: "urgent_15m", label: `🔥 ${M2.tr5("Quá hạn SLA >15p", "SLA >15m Urgent", "超时 >15分", "15분 초과 긴급", "15分超過緊急")} (${urgentCount})` },
      { id: "vietqr_unpaid", label: `🏦 ${M2.tr5("Chờ VietQR", "Unpaid VietQR", "待收 VietQR", "VietQR 미결제", "VietQR未入金")} (${qrUnpaidCount})` },
      { id: "high_cod", label: `💵 ${M2.tr5("COD ≥ 300k", "High COD ≥300k", "大额 COD", "고액 COD", "高額COD")} (${highCodCount})` },
      { id: "today", label: `📅 ${M2.tr5("Đơn hôm nay", "Today", "今日订单", "오늘 주문", "本日分")} (${todayCount})` }
    ];

    return `
      <div id="nbM2AdminOrdersBar" class="nb-m2-panel mb-5 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold text-[#173727]">⚡ ${M2.tr5("Bộ lọc vận hành nhanh (Seller / Staff)", "Quick Ops Filter Bar (Seller / Staff)", "运营快捷筛选栏", "운영 퀵 필터", "運営クイックフィルター")}</span>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="nbM2SendTelegramDigest()" class="nb-m2-chip text-[11px]">✈️ Telegram</button>
            <button type="button" onclick="nbM2OpenEmailDigest()" class="nb-m2-chip text-[11px]">✉️ Email</button>
            <button type="button" onclick="nbM2CopyDigest()" class="nb-m2-chip text-[11px]">📋 ${M2.tr5("Chép báo cáo", "Copy Digest", "复制快报", "리포트 복사", "速報コピー")}</button>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          ${pills.map(p => `
            <button type="button" onclick="nbM2SetOrderQuickFilter('${p.id}')" data-active="${State.m2OrderQuickFilter === p.id}" class="nb-m2-chip text-[11px]">
              ${p.label}
            </button>`).join("")}
        </div>

        ${buildOpsInsightsStrip()}
        ${buildKitchenPrepCard()}
        ${lowStock.length ? `
          <div id="nbM2LowStockBanner" class="rounded-2xl border border-amber-200 bg-amber-50/90 p-3 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="font-bold text-amber-900">
                📦 ${M2.tr5(`Cảnh báo tồn kho thấp (${lowStock.length} món ≤ ${State.m2StockThreshold} · ${critStock.length} hết hàng)`, `Low-Stock Watch (${lowStock.length} items ≤ ${State.m2StockThreshold} · ${critStock.length} out of stock)`, `低库存预警（${lowStock.length} 款 ≤ ${State.m2StockThreshold} · ${critStock.length} 款售罄）`, `재고 부족 경고 (${lowStock.length}개 ≤ ${State.m2StockThreshold} · 품절 ${critStock.length}개)`, `在庫アラート（${lowStock.length}品 ≤ ${State.m2StockThreshold}・品切れ ${critStock.length}品）`)}
              </span>
            </div>
            <div class="flex flex-wrap gap-2">
              ${lowStock.slice(0, 6).map(p => {
                const isZero = Number(p.stock_quantity || 0) <= 0;
                return `
                  <div class="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[11px] ${isZero ? "nb-m2-stock-crit" : "nb-m2-stock-low"}">
                    <span class="font-bold">${M2.escHtml(nameOf(p))}</span>
                    <span class="tabular-nums font-extrabold">(${p.stock_quantity})</span>
                    <button type="button" onclick="if(typeof quickRestockProduct==='function')quickRestockProduct(${p.id}, 10)" class="rounded-lg bg-[#234d38] px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#173727] cursor-pointer">+10</button>
                  </div>`;
              }).join("")}
            </div>
          </div>` : ""}
        ${buildExpiryRadarBanner()}
      </div>`;
  }

  function buildStockOpsPanel() {
    initAdminState();
    const lowStock = getLowStockProducts(State.m2StockThreshold);
    const logs = (window.State && State.stockLogs) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);

    const filteredLogs = logs.filter(l => {
      if (State.m2StockKindFilter !== "all" && l.kind !== State.m2StockKindFilter) return false;
      if (State.m2StockReasonQuery) {
        const hay = M2.stripVN(`${l.reason || ""} ${l.product_name || ""}`);
        if (!hay.includes(M2.stripVN(State.m2StockReasonQuery))) return false;
      }
      return true;
    });

    const sumImport = filteredLogs.filter(l => l.kind === "import").reduce((s, l) => s + Math.abs(Number(l.delta || l.quantity || 0)), 0);
    const sumLoss = filteredLogs.filter(l => l.kind === "loss").reduce((s, l) => s + Math.abs(Number(l.delta || l.quantity || 0)), 0);

    return `
      <div id="nbM2StockOpsPanel" class="nb-m2-panel p-4 sm:p-5 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-[#173727]">📦 ${M2.tr5("Trung tâm Cảnh báo Tồn kho & Lọc nhanh nb2_stock_logs", "Low-Stock Watch & Quick Stock-Log Filters", "低库存预警与库存日志快筛", "재고 부족 센터 & 로그 빠른 필터", "在庫アラート＆在庫ログ高速フィルター")}</h3>
            <p class="text-[11px] text-[#526348] tabular-nums">${M2.tr5(`Khớp ${filteredLogs.length}/${logs.length} bản ghi · Tổng nhập: +${sumImport} · Hao hụt: −${sumLoss}`, `Matched ${filteredLogs.length}/${logs.length} logs · Imported: +${sumImport} · Loss: −${sumLoss}`, `匹配 ${filteredLogs.length}/${logs.length} 条记录 · 入库 +${sumImport} · 损耗 −${sumLoss}`, `일치 로그 ${filteredLogs.length}/${logs.length}건 · 입고 +${sumImport} · 손실 −${sumLoss}`, `一致ログ ${filteredLogs.length}/${logs.length}件・入庫 +${sumImport}・ロス −${sumLoss}`)}</p>
          </div>
          <div class="flex items-center gap-1.5 text-xs">
            <span class="text-[#526348] font-semibold">${M2.tr5("Ngưỡng cảnh báo:", "Threshold:", "预警阈值:", "임계값:", "閾値:")}</span>
            ${[3, 5, 10].map(th => `
              <button type="button" onclick="nbM2SetStockFilter('m2StockThreshold', ${th})" data-active="${State.m2StockThreshold === th}" class="nb-m2-chip text-[11px]">≤ ${th}</button>
            `).join("")}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          ${[
            { id: "all", label: M2.tr5("Mọi thao tác", "All actions", "全部类型", "전체 유형", "すべて") },
            { id: "import", label: M2.tr5("+ Nhập kho", "+ Import", "+ 入库", "+ 입고", "+ 入庫") },
            { id: "loss", label: M2.tr5("− Hao hụt", "− Loss", "− 损耗", "− 손실", "− ロス") },
            { id: "adjust", label: M2.tr5("⇄ Kiểm kê", "⇄ Adjust", "⇄ 盘点", "⇄ 조정", "⇄ 棚卸") }
          ].map(k => `<button type="button" onclick="nbM2SetStockFilter('m2StockKindFilter','${k.id}')" data-active="${State.m2StockKindFilter === k.id}" class="nb-m2-chip text-[11px]">${k.label}</button>`).join("")}
          <input type="search" value="${M2.escHtml(State.m2StockReasonQuery || "")}" oninput="nbM2SetStockFilter('m2StockReasonQuery', this.value)" placeholder="${M2.tr5("Tìm nhanh lý do trong nhật ký kho...", "Filter stock log reasons...", "按原因搜索库存日志...", "재고 사유 검색...", "在庫理由を検索...")}" class="min-h-[34px] flex-1 min-w-[180px] rounded-full border border-[#dce2d4] bg-white px-3.5 py-1 text-xs focus:border-[#234d38] focus:outline-none">
        </div>

        ${buildOpsInsightsStrip()}
        ${buildKitchenPrepCard()}
        ${lowStock.length ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            ${lowStock.slice(0, 6).map(p => {
              const zero = Number(p.stock_quantity || 0) <= 0;
              return `
                <div class="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ${zero ? "nb-m2-stock-crit" : "nb-m2-stock-low"}">
                  <div class="min-w-0">
                    <p class="font-bold truncate">${M2.escHtml(nameOf(p))}</p>
                    <p class="text-[11px] tabular-nums">${M2.tr5("Tồn hiện tại:", "Current:", "当前库存:", "현재 재고:", "現在在庫:")} <b>${p.stock_quantity}</b></p>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" onclick="nbM2PrefillRestockForm(${p.id}, 15)" class="rounded-lg bg-white border border-[#234d38]/30 px-2 py-1 text-[10px] font-bold text-[#234d38] hover:bg-[#edf2e7] cursor-pointer">${M2.tr5("Điền form", "Prefill", "填充", "입력", "入力")}</button>
                    <button type="button" onclick="if(typeof quickRestockProduct==='function')quickRestockProduct(${p.id}, 10)" class="rounded-lg bg-[#234d38] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#173727] cursor-pointer">+10</button>
                  </div>
                </div>`;
            }).join("")}
          </div>` : `<p class="text-xs font-semibold text-emerald-700">✓ ${M2.tr5(`Tất cả sản phẩm đều có tồn kho > ${State.m2StockThreshold}.`, `All active products have stock > ${State.m2StockThreshold}.`, `所有在售商品库存均高于 ${State.m2StockThreshold}。`, `모든 상품의 재고가 ${State.m2StockThreshold}개 초과입니다.`, `全商品の在庫が ${State.m2StockThreshold} を上回っています。`)}</p>`}
        ${buildExpiryRadarBanner()}
      </div>`;
  }

  function buildReviewTemplatesBar() {
    initAdminState();
    const reviews = (window.State && State.allSellerReviews) || [];
    const total = reviews.length;
    const avg = total ? +(reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / total).toFixed(1) : 0;
    const replied = reviews.filter(r => r && r.seller_reply && String(r.seller_reply).trim()).length;
    const unreplied = total - replied;
    const replyRate = total ? Math.round((replied / total) * 100) : 0;
    const firstUnreplied = reviews.find(r => r && !r.seller_reply);
    const targetId = firstUnreplied ? firstUnreplied.id : 0;

    M2.emit3DEvent("nb:admin:review-analytics", { total, avgRating: avg, replyRate, unrepliedCount: unreplied });

    return `
      <div id="nbM2ReviewTplBar" class="nb-m2-panel mb-4 p-4 space-y-3">
        <div id="nbM2ReviewAnalytics" class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#e5eadf] text-xs tabular-nums">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-bold text-[#173727]">⭐ ${M2.tr5("Tổng quan Đánh giá:", "Review Health:", "评价概览：", "리뷰 현황:", "レビュー概要:")}</span>
            <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[11px] font-extrabold text-white">${avg}★ (${total})</span>
            <span class="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-bold text-[#234d38]">${M2.tr5(`Đã phản hồi: ${replyRate}%`, `Replied: ${replyRate}%`, `回复率: ${replyRate}%`, `답변율: ${replyRate}%`, `返信率: ${replyRate}%`)}</span>
            ${unreplied > 0 ? `<span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">${M2.tr5(`Chờ trả lời: ${unreplied}`, `Unreplied: ${unreplied}`, `待回复: ${unreplied}`, `미답변: ${unreplied}`, `未返信: ${unreplied}`)}</span>` : ""}
          </div>
          <input type="search" value="${M2.escHtml(State.m2ReviewSearch || "")}" oninput="nbM2SetReviewFilter('m2ReviewSearch', this.value)" placeholder="${M2.tr5("Tìm đánh giá không dấu (vd: giao tre, ca hoi)...", "Search reviews by keyword...", "按关键词搜索评价...", "리뷰 키워드 검색...", "レビューをキーワード検索...")}" class="min-h-[34px] min-w-[200px] flex-1 sm:flex-none rounded-full border border-[#dce2d4] bg-white px-3.5 py-1 text-xs focus:border-[#234d38] focus:outline-none">
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          ${[
            { id: "all", lbl: M2.tr5("Tất cả", "All", "全部", "전체", "すべて") },
            { id: "unreplied", lbl: M2.tr5("Chưa trả lời", "Unreplied", "未回复", "미답변", "未返信") },
            { id: "low", lbl: M2.tr5("1–3★ Cần xử lý", "1–3★ Attention", "1–3★ 需关注", "1–3★ 주의", "1–3★ 要対応") },
            { id: "high", lbl: M2.tr5("4–5★ Tích cực", "4–5★ Positive", "4–5★ 好评", "4–5★ 긍정", "4–5★ 高評価") }
          ].map(f => `<button type="button" onclick="nbM2SetReviewFilter('m2ReviewStarMode','${f.id}')" data-active="${State.m2ReviewStarMode === f.id}" class="nb-m2-chip text-[11px]">${f.lbl}</button>`).join("")}
        </div>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-bold text-[#173727]">💬 ${M2.tr5("Thư viện Mẫu Trả Lời Đánh Giá Nhanh (5 Ngôn Ngữ)", "5-Language Curated Review Reply Templates", "五语种评价快捷回复模板库", "5개 국어 리뷰 빠른 답글 템플릿", "5言語対応レビュー返信テンプレート")}</span>
            <span class="text-[11px] text-[#526348]">${M2.tr5("1 chạm điền ngay vào ô phản hồi đang mở", "1-tap fill into the active reply input", "一键填入当前回复框", "클릭 시 답글 입력창에 즉시 입력", "ワンタップで返信欄に入力")}</span>
          </div>
          <div class="flex flex-wrap gap-2">
            ${REVIEW_TEMPLATES.map(tpl => `
              <button type="button" onclick="nbM2FillReviewTemplate(${targetId}, '${tpl.id}')" class="nb-m2-chip text-[11px]">
                ${tpl.label()}
              </button>`).join("")}
          </div>
        </div>
      </div>`;
  }

  // ---- VIP Customer Tiering & Loyalty Outreach ------------------------------
  function classifyVipCustomers() {
    const list = (window.State && State.customers) || [];
    let diamond = 0, gold = 0, loyal = 0, totalSpent = 0;
    const enriched = list.map(c => {
      const orders = Number(c.order_count || c.orders_count || c.orders || 0);
      const spent = Number(c.total_spent || c.spent || c.total || 0);
      totalSpent += spent;
      let tier = "loyal";
      if (orders >= 10 || spent >= 3000000) { tier = "diamond"; diamond++; }
      else if (orders >= 5 || spent >= 1200000) { tier = "gold"; gold++; }
      else { loyal++; }
      return Object.assign({}, c, { _orders: orders, _spent: spent, _tier: tier });
    }).sort((a, b) => b._spent - a._spent);
    return { enriched, diamond, gold, loyal, totalSpent };
  }

  window.nbM2CopyVipOutreach = function () {
    const { enriched } = classifyVipCustomers();
    const topVips = enriched.filter(c => c._tier === "diamond" || c._tier === "gold").slice(0, 5);
    const activeCoupon = ((window.State && State.coupons) || []).find(c => c && c.active);
    const code = activeCoupon ? activeCoupon.code : "ORGANIC15";
    const msg = M2.tr5(
      `🌿 Tri ân Khách hàng VIP NourishBitfe Organics (${topVips.length} khách tiêu biểu): Cảm ơn bạn đã đồng hành! Tặng mã ưu đãi ${code} cho đơn tiếp theo.\nDanh sách: ${topVips.map(c => `${c.display_name || c.email} (${c._orders} đơn · ${M2.fmtMoney(c._spent)})`).join("; ")}`,
      `🌿 NourishBitfe VIP Appreciation (${topVips.length} top VIPs): Thank you for choosing organic! Enjoy code ${code} on your next order.\nVIPs: ${topVips.map(c => `${c.display_name || c.email} (${c._orders} orders · ${M2.fmtMoney(c._spent)})`).join("; ")}`,
      `🌿 NourishBitfe VIP 感恩回馈（${topVips.length} 位核心客户）：感谢您的支持！赠专属优惠码 ${code}。\n名单：${topVips.map(c => `${c.display_name || c.email} (${c._orders}单)`).join("；")}`,
      `🌿 NourishBitfe VIP 감사 메시지 (${topVips.length}명): 이용 감사드립니다! 전용 쿠폰 ${code}를 사용해 보세요.\n명단: ${topVips.map(c => `${c.display_name || c.email} (${c._orders}회)`).join(", ")}`,
      `🌿 NourishBitfe VIP感謝メッセージ（${topVips.length}名様）：ご愛顧ありがとうございます！特典コード ${code} をご利用ください。\n対象：${topVips.map(c => `${c.display_name || c.email} (${c._orders}回)`).join("、")}`
    );
    if (typeof window.nbCopyText === "function") {
      window.nbCopyText(msg, "tin tri ân VIP", "VIP outreach message");
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).catch(() => {});
    }
  };

  window.exportVipCustomersCsv = function () {
    const { enriched } = classifyVipCustomers();
    if (!enriched.length) return;
    const csvCell = v => {
      let s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const tierLbl = t => t === "diamond" ? M2.tr5("Kim Cương", "Diamond", "钻石", "다이아", "ダイヤ") : (t === "gold" ? M2.tr5("Vàng", "Gold", "黄金", "골드", "ゴールド") : M2.tr5("Thân thiết", "Loyal", "常客", "단골", "リピーター"));
    const rows = [
      [M2.tr5("Khách hàng", "Customer", "客户", "고객", "顧客"), "Email", M2.tr5("Hạng VIP", "VIP Tier", "等级", "등급", "ランク"), M2.tr5("Số đơn", "Orders", "订单数", "주문수", "注文数"), M2.tr5("Tổng chi tiêu", "Total Spent", "累计消费", "총 구매액", "累計金額")],
      ...enriched.map(c => [c.display_name || "", c.email || "", tierLbl(c._tier), c._orders, c._spent])
    ];
    const blob = new Blob(["\uFEFF" + rows.map(r => r.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nourishbitfe_vip_customers_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5("Đã xuất CSV danh sách phân hạng Khách hàng VIP!", "Exported VIP Customer Tier CSV!", "已导出 VIP 客户分级 CSV！", "VIP 고객 등급 CSV 내보내기 완료!", "VIP顧客ランクCSVを出力しました！"),
        "success"
      );
    }
  };

  function buildVipSummaryCard() {
    const { enriched, diamond, gold, loyal, totalSpent } = classifyVipCustomers();
    if (!enriched.length) return "";
    M2.emit3DEvent("nb:admin:vip-segmented", { diamond, gold, loyal, totalSpent });
    return `
      <div id="nbM2VipSummary" class="nb-m2-panel mb-5 p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-[#173727]">💎 ${M2.tr5("Phân Hạng Khách Hàng VIP & Chăm Sóc Thân Thiết", "VIP Customer Tiering & Loyalty Outreach", "VIP 客户分级与回馈触达", "VIP 고객 등급 & 로열티 관리", "VIP顧客ランク＆ロイヤリティ管理")}</h3>
            <p class="text-[11px] text-[#526348] tabular-nums">${M2.tr5("Tổng doanh thu nhóm khách quen:", "Repeat customer revenue:", "老客累计营收：", "단골 고객 매출:", "リピーター累計売上:")} <b class="text-[#ea580c]">${M2.fmtMoney(totalSpent)}</b></p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="nbM2CopyVipOutreach()" class="nb-m2-chip text-[11px]">📋 ${M2.tr5("Chép tin tri ân VIP", "Copy VIP Outreach", "复制VIP关怀语", "VIP 감사 문구 복사", "VIPお礼文コピー")}</button>
            <button type="button" onclick="exportVipCustomersCsv()" class="nb-m2-chip nb-m2-chip-active text-[11px]">↓ ${M2.tr5("CSV VIP", "VIP CSV", "导出VIP CSV", "VIP CSV", "VIP CSV")}</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
          <div class="rounded-2xl border border-[#234d38]/30 bg-[#f4faf4] p-3">
            <p class="text-[11px] font-bold text-[#234d38]">💎 ${M2.tr5("Kim Cương (≥10 đơn / ≥3tr)", "Diamond (≥10 / ≥3M)", "钻石 (≥10单 / ≥300万)", "다이아 (≥10회 / ≥300만)", "ダイヤ (≥10回 / ≥300万)")}</p>
            <p class="mt-1 text-lg font-extrabold text-[#173727]">${diamond}</p>
          </div>
          <div class="rounded-2xl border border-amber-200 bg-amber-50/80 p-3">
            <p class="text-[11px] font-bold text-amber-900">🥇 ${M2.tr5("Vàng (≥5 đơn / ≥1.2tr)", "Gold (≥5 / ≥1.2M)", "黄金 (≥5单 / ≥120万)", "골드 (≥5회 / ≥120만)", "ゴールド (≥5回 / ≥120万)")}</p>
            <p class="mt-1 text-lg font-extrabold text-amber-950">${gold}</p>
          </div>
          <div class="rounded-2xl border border-[#dce2d4] bg-white p-3">
            <p class="text-[11px] font-bold text-[#526348]">🌿 ${M2.tr5("Thân thiết (<5 đơn)", "Loyal (<5 orders)", "常客 (<5单)", "단골 (<5회)", "リピーター (<5回)")}</p>
            <p class="mt-1 text-lg font-extrabold text-[#173727]">${loyal}</p>
          </div>
        </div>
      </div>`;
  }

  // ---- Catalog Health & Organic / Macro Audit Bar (renderManage) ------------
  window.exportCatalogHealthCsv = function () {
    const prods = ((window.State && State.products) || []).filter(p => p && !(typeof window.isSample === "function" && window.isSample(p)));
    if (!prods.length) return;
    const csvCell = v => {
      let s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);
    const rows = [
      ["ID", M2.tr5("Tên món", "Product", "商品", "상품명", "商品名"), M2.tr5("Danh mục", "Category", "分类", "카테고리", "カテゴリ"), M2.tr5("Giá (VND)", "Price", "价格", "가격", "価格"), M2.tr5("Tồn kho", "Stock", "库存", "재고", "在庫"), "Kcal", M2.tr5("Đạm (g)", "Protein", "蛋白", "단백질", "P(g)"), M2.tr5("Hữu cơ", "Organic", "有机", "유기농", "有機")],
      ...prods.map(p => {
        const m = M2.getProductMacros(p);
        return [p.id, nameOf(p), p.category || "", M2.effectivePrice(p), Number(p.stock_quantity) || 0, m.kcal, m.protein, M2.isOrganicProduct(p) ? "YES" : "NO"];
      })
    ];
    const blob = new Blob(["\uFEFF" + rows.map(r => r.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nourishbitfe_catalog_health_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5("Đã xuất CSV kiểm toán Danh mục & Dinh dưỡng!", "Exported Catalog & Nutrition Audit CSV!", "已导出商品与营养审计 CSV！", "카탈로그 및 영양 감사 CSV 내보내기 완료!", "商品・栄養監査CSVを出力しました！"),
        "success"
      );
    }
  };

  function buildCatalogHealthBar() {
    const prods = ((window.State && State.products) || []).filter(p => p && !(typeof window.isSample === "function" && window.isSample(p)));
    if (!prods.length) return "";
    const active = prods.filter(p => p.is_active);
    const organic = active.filter(p => M2.isOrganicProduct(p));
    const organicPct = active.length ? Math.round((organic.length / active.length) * 100) : 0;
    const outOfStock = active.filter(p => Number(p.stock_quantity || 0) <= 0).length;
    const lowStock = active.filter(p => Number(p.stock_quantity || 0) > 0 && Number(p.stock_quantity || 0) <= 5).length;
    const missingNutri = active.filter(p => !Number(p.calories_kcal)).length;

    M2.emit3DEvent("nb:admin:catalog-health", { activeCount: active.length, organicPct, outOfStock, lowStock, missingNutrition: missingNutri });

    return `
      <div id="nbM2CatalogHealth" class="nb-m2-panel mb-5 p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-bold text-[#173727]">🩺 ${M2.tr5("Kiểm Toán Sức Khỏe Danh Mục & Dinh Dưỡng", "Catalog & Nutrition Data Health Audit", "商品目录与营养数据体检", "카탈로그 & 영양 데이터 점검", "商品カタログ＆栄養データ診断")}</span>
          <button type="button" onclick="exportCatalogHealthCsv()" class="nb-m2-chip nb-m2-chip-active text-[11px]">↓ ${M2.tr5("CSV Danh mục", "Catalog CSV", "导出目录CSV", "카탈로그 CSV", "カタログCSV")}</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
          <div class="rounded-2xl border border-[#dce2d4] bg-white p-3">
            <p class="text-[11px] text-[#526348]">${M2.tr5("Đang kinh doanh", "Active SKUs", "在售商品", "판매 중", "販売中")}</p>
            <p class="mt-1 text-lg font-extrabold text-[#173727]">${active.length}</p>
          </div>
          <div class="rounded-2xl border border-[#234d38]/25 bg-[#f4faf4] p-3">
            <p class="text-[11px] text-[#234d38] font-semibold">🌿 ${M2.tr5("Tỉ lệ Hữu cơ", "Organic Ratio", "有机占比", "유기농 비율", "有機比率")}</p>
            <p class="mt-1 text-lg font-extrabold text-[#234d38]">${organicPct}%</p>
          </div>
          <div class="rounded-2xl border ${outOfStock ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"} p-3">
            <p class="text-[11px] ${outOfStock ? "text-red-800" : "text-amber-900"} font-semibold">${M2.tr5("Hết / Sắp hết", "Out / Low Stock", "售罄 / 低库存", "품절 / 부족", "品切 / 僅少")}</p>
            <p class="mt-1 text-lg font-extrabold ${outOfStock ? "text-red-900" : "text-amber-950"}">${outOfStock} / ${lowStock}</p>
          </div>
          <div class="rounded-2xl border border-[#dce2d4] bg-white p-3">
            <p class="text-[11px] text-[#526348]">${M2.tr5("Thiếu Kcal/Macro", "Missing Macros", "缺营养数据", "영양 정보 누락", "栄養未入力")}</p>
            <p class="mt-1 text-lg font-extrabold ${missingNutri ? "text-amber-700" : "text-emerald-700"}">${missingNutri}</p>
          </div>
        </div>
      </div>`;
  }

  function buildNotificationSettingsCard() {
    const cfg = loadNotifyCfg();
    const storeEmail = (window.State && State.settings && State.settings.store_email) || "";
    return `
      <div id="nbM2NotifyHub" class="nb-m2-panel mt-8 p-6 sm:p-8">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-semibold text-[#234d38]">🔔 ${M2.tr5("Tối ưu Thông báo Vận hành (Telegram & Email)", "Operations Notifications Hub (Telegram & Email)", "运营通知中心（Telegram 与邮件）", "운영 알림 센터 (Telegram & 이메일)", "運営通知ハブ（Telegram＆メール）")}</h2>
            <p class="mt-1 text-xs text-[#526348]">${M2.tr5("Gửi tóm tắt đơn chờ >15p, VietQR chưa thanh toán & sản phẩm sắp hết hàng. Lưu cục bộ trên thiết bị quản trị, bảo toàn 100% schema Supabase nb2_settings.", "Dispatch instant digests for >15m pending orders, unpaid VietQR & low stock. Stored locally on admin device — 100% Supabase nb2_settings schema safe.", "一键推送超时订单、待收 VietQR 与低库存摘要。本地安全保存，完全兼容 Supabase 架构。", "15분 초과 주문, 미결제 VietQR, 재고 부족 요약을 즉시 발송합니다. Supabase 스키마를 안전하게 유지합니다.", "遅延注文・未入金VietQR・在庫僅少を即時通知。Supabaseスキーマを100%保護します。")}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="nbM2SendTelegramDigest()" class="nb-m2-chip nb-m2-chip-active text-xs">✈️ ${M2.tr5("Gửi thử Telegram", "Send Telegram Digest", "发送 Telegram 测试", "Telegram 발송", "Telegram送信")}</button>
            <button type="button" onclick="nbM2OpenEmailDigest()" class="nb-m2-chip text-xs">✉️ ${M2.tr5("Mở Email báo cáo", "Compose Email Digest", "打开邮件报告", "이메일 작성", "メール作成")}</button>
          </div>
        </div>
        <form onsubmit="nbM2SaveNotifyCfg(event)" class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label class="block text-xs font-medium text-[#526348] mb-1">Telegram Bot Token</label>
            <input id="nbM2TgToken" type="password" autocomplete="off" value="${M2.escHtml(cfg.tgToken || "")}" placeholder="123456:ABC-DEF..." class="min-h-[42px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-2 text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#526348] mb-1">Telegram Chat ID</label>
            <input id="nbM2TgChatId" type="text" value="${M2.escHtml(cfg.tgChatId || "")}" placeholder="-1001234567890" class="min-h-[42px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-2 text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#526348] mb-1">${M2.tr5("Email nhận cảnh báo", "Alert Email", "预警接收邮箱", "알림 수신 이메일", "通知先メール")}</label>
            <input id="nbM2AlertEmail" type="email" value="${M2.escHtml(cfg.alertEmail || storeEmail)}" placeholder="ops@nourishbitfe.vn" class="min-h-[42px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-2 text-xs">
          </div>
          <div class="sm:col-span-3">
            <button type="submit" class="inline-flex min-h-[40px] items-center rounded-full bg-[#234d38] px-5 py-2 text-xs font-semibold text-white hover:bg-[#173727] cursor-pointer">
              ${M2.tr5("Lưu cấu hình thông báo", "Save notification settings", "保存通知配置", "알림 설정 저장", "通知設定を保存")}
            </button>
          </div>
        </form>
      </div>`;
  }

  function installAdminHooks() {
    initAdminState();

    // 1. Enhance nbFilteredOrders with M2 Quick Filters + diacritic-insensitive search
    if (typeof window.nbFilteredOrders === "function" && !window.nbFilteredOrders.__m2Patched) {
      const origFilteredOrders = window.nbFilteredOrders;
      const wrappedFilteredOrders = function () {
        initAdminState();
        let list = origFilteredOrders.apply(this, arguments) || [];
        const qf = State.m2OrderQuickFilter;
        if (qf === "urgent_15m") list = list.filter(isOver15MinPending);
        else if (qf === "vietqr_unpaid") list = list.filter(o => o.method === "bank_transfer" && o.payment === "unpaid" && o.status !== "cancelled");
        else if (qf === "high_cod") list = list.filter(o => o.method === "cod" && Number(o.total || 0) >= 300000 && o.status !== "cancelled");
        else if (qf === "today") list = list.filter(o => isTodayVN(o.created_at));
        if (State.m2OrderSlotFilter && State.m2OrderSlotFilter !== "all") {
          list = list.filter(o => detectOrderSlot(o) === State.m2OrderSlotFilter);
        }
        return list;
      };
      wrappedFilteredOrders.__m2Patched = true;
      window.nbFilteredOrders = wrappedFilteredOrders;
    }

    // 2. Enhance renderSellerOrders with Quick Ops Filter Bar & Low-Stock Watch
    if (typeof window.renderSellerOrders === "function" && !window.renderSellerOrders.__m2Patched) {
      const origRenderSellerOrders = window.renderSellerOrders;
      const wrappedRenderSellerOrders = function () {
        const html = origRenderSellerOrders.apply(this, arguments) || "";
        const toolbar = buildOrdersQuickToolbar();
        const idx = html.indexOf("</h1>");
        if (idx !== -1) {
          const sectionHeaderEnd = html.indexOf("</div>", html.indexOf("</div>", idx) + 6);
          if (sectionHeaderEnd !== -1) {
            return html.slice(0, sectionHeaderEnd + 6) + "\n" + toolbar + html.slice(sectionHeaderEnd + 6);
          }
        }
        return toolbar + html;
      };
      wrappedRenderSellerOrders.__m2Patched = true;
      window.renderSellerOrders = wrappedRenderSellerOrders;
    }

    // 3. Enhance renderStockTab with Low-Stock Watch & Stock-Log Multi-Filter
    if (typeof window.renderStockTab === "function" && !window.renderStockTab.__m2Patched) {
      const origRenderStockTab = window.renderStockTab;
      const wrappedRenderStockTab = function () {
        initAdminState();
        const origLogs = State.stockLogs;
        if (Array.isArray(origLogs) && (State.m2StockKindFilter !== "all" || State.m2StockReasonQuery)) {
          State.stockLogs = origLogs.filter(l => {
            if (State.m2StockKindFilter !== "all" && l.kind !== State.m2StockKindFilter) return false;
            if (State.m2StockReasonQuery) {
              const hay = M2.stripVN(`${l.reason || ""} ${l.product_name || ""}`);
              if (!hay.includes(M2.stripVN(State.m2StockReasonQuery))) return false;
            }
            return true;
          });
        }
        let html = "";
        try {
          html = origRenderStockTab.apply(this, arguments) || "";
        } finally {
          State.stockLogs = origLogs;
        }
        const panel = buildStockOpsPanel();
        return `<div class="mt-6">${panel}</div>` + html;
      };
      wrappedRenderStockTab.__m2Patched = true;
      window.renderStockTab = wrappedRenderStockTab;
    }

    // 4. Enhance renderSellerReviewsTab with Analytics + Diacritic-Free Filter + 5-Language Templates
    if (typeof window.renderSellerReviewsTab === "function" && !window.renderSellerReviewsTab.__m2Patched) {
      const origRenderReviews = window.renderSellerReviewsTab;
      const wrappedRenderReviews = function () {
        initAdminState();
        const bar = buildReviewTemplatesBar();
        const origAll = State.allSellerReviews;
        if (Array.isArray(origAll) && (State.m2ReviewSearch || State.m2ReviewStarMode !== "all")) {
          const qNorm = M2.stripVN(State.m2ReviewSearch || "");
          State.allSellerReviews = origAll.filter(r => {
            if (!r) return false;
            if (State.m2ReviewStarMode === "unreplied" && r.seller_reply) return false;
            if (State.m2ReviewStarMode === "low" && Math.round(Number(r.rating) || 0) > 3) return false;
            if (State.m2ReviewStarMode === "high" && Math.round(Number(r.rating) || 0) < 4) return false;
            if (qNorm) {
              const hay = M2.stripVN(`${r.buyer_name || ""} ${r.comment || ""} ${r.seller_reply || ""}`);
              const tokens = qNorm.split(" ").filter(Boolean);
              if (!tokens.every(tk => hay.includes(tk))) return false;
            }
            return true;
          });
        }
        let html = "";
        try {
          html = origRenderReviews.apply(this, arguments) || "";
        } finally {
          State.allSellerReviews = origAll;
        }
        return bar + html;
      };
      wrappedRenderReviews.__m2Patched = true;
      window.renderSellerReviewsTab = wrappedRenderReviews;
    }

    // 5. Enhance renderSellerSettings with Telegram & Email Notification Hub
    if (typeof window.renderSellerSettings === "function" && !window.renderSellerSettings.__m2Patched) {
      const origRenderSettings = window.renderSellerSettings;
      const wrappedRenderSettings = function () {
        const html = origRenderSettings.apply(this, arguments) || "";
        const hub = buildNotificationSettingsCard();
        const endIdx = html.lastIndexOf("</section>");
        if (endIdx !== -1) {
          return html.slice(0, endIdx) + "\n" + hub + "\n" + html.slice(endIdx);
        }
        return html + hub;
      };
      wrappedRenderSettings.__m2Patched = true;
      window.renderSellerSettings = wrappedRenderSettings;
    }
    // 6. Enhance renderSellerCustomersBlock with VIP Customer Tiering & Outreach
    if (typeof window.renderSellerCustomersBlock === "function" && !window.renderSellerCustomersBlock.__m2Patched) {
      const origCustomers = window.renderSellerCustomersBlock;
      const wrappedCustomers = function () {
        const html = origCustomers.apply(this, arguments) || "";
        return buildVipSummaryCard() + html;
      };
      wrappedCustomers.__m2Patched = true;
      window.renderSellerCustomersBlock = wrappedCustomers;
    }
    // 7. Enhance renderManage with Catalog Health & Nutrition Data Audit Bar
    if (typeof window.renderManage === "function" && !window.renderManage.__m2Patched) {
      const origManage = window.renderManage;
      const wrappedManage = function () {
        const html = origManage.apply(this, arguments) || "";
        const bar = buildCatalogHealthBar();
        if (!bar) return html;
        const h1End = html.indexOf("</h1>");
        if (h1End !== -1) {
          return html.slice(0, h1End + 5) + "\n<div class='mt-4'>" + bar + "</div>" + html.slice(h1End + 5);
        }
        return bar + html;
      };
      wrappedManage.__m2Patched = true;
      window.renderManage = wrappedManage;
    }
  }

  M2.admin = {
    getLowStockProducts,
    buildOperationalDigestText,
    REVIEW_TEMPLATES
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installAdminHooks);
  } else {
    installAdminHooks();
  }
})();


// === features/nb-subscription-kds.js ===
/* ============================================================================
 * NourishBitfe Organics — Sprint 4: Weekly Meal Subscription Picker at Checkout,
 * Seller Kitchen Display System (KDS) & 1-Tap Zalo End-of-Day Report
 * (nb-subscription-kds.js)
 *
 * Plug-and-play module — 100% compatible with Supabase nb2_* RPCs, 3D system,
 * VietQR (transform: none), and 5 languages (vi, en, zh, ko, ja).
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbSubKdsLoaded) return;
  window.__nbSubKdsLoaded = true;

  const SUB_KEY = "nb_weekly_sub_v1";
  const KDS_DONE_PREFIX = "nb_kds_done_";
  const SUB_TAG_RE = /\[LỊCH ĐỊNH KỲ:[^\]]*\]\s*/g;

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

  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "info");
  }

  function vnTodayStr() {
    const now = new Date();
    const vn = new Date(now.getTime() + 7 * 3600 * 1000);
    return vn.toISOString().slice(0, 10);
  }

  function isTodayVN(iso) {
    if (!iso) return false;
    try {
      const d = new Date(iso);
      const vn = new Date(d.getTime() + 7 * 3600 * 1000);
      return vn.toISOString().slice(0, 10) === vnTodayStr();
    } catch (_) {
      return false;
    }
  }

  function stripVN(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  // ---- 1. Recurring Weekly Meal Subscription Picker -------------------------
  const PLANS = [
    {
      id: "once",
      icon: "🥗",
      tagVi: "",
      mealsPerWeek: 1,
      vi: "Đặt 1 lần",
      en: "One-time",
      zh: "单次订购",
      ko: "1회 주문",
      ja: "1回のみ",
      subVi: "Giao hôm nay",
      subEn: "Today only",
      subZh: "仅限今日",
      subKo: "오늘 1회",
      subJa: "本日のみ"
    },
    {
      id: "mwf",
      icon: "📅",
      tagVi: "Thứ 2-4-6",
      mealsPerWeek: 3,
      vi: "Thứ 2-4-6",
      en: "Mon-Wed-Fri",
      zh: "周一/三/五",
      ko: "월·수·금",
      ja: "月・水・金",
      subVi: "3 bữa/tuần",
      subEn: "3 meals/wk",
      subZh: "每周3餐",
      subKo: "주 3식",
      subJa: "週3食"
    },
    {
      id: "weekdays",
      icon: "💼",
      tagVi: "Thứ 2–Thứ 6 (Văn phòng)",
      mealsPerWeek: 5,
      vi: "Thứ 2–6 Văn phòng",
      en: "Mon–Fri Office",
      zh: "周一至五办公餐",
      ko: "평일 직장인",
      subVi: "5 bữa/tuần",
      subEn: "5 meals/wk",
      subZh: "每周5餐",
      subKo: "주 5식",
      subJa: "週5食",
      ja: "平日オフィス"
    },
    {
      id: "daily",
      icon: "🔥",
      tagVi: "Cả tuần (T2–CN)",
      mealsPerWeek: 7,
      vi: "Cả tuần (T2–CN)",
      en: "Daily (Mon–Sun)",
      zh: "每日配送(周一至日)",
      ko: "매일 (월~일)",
      ja: "毎日 (月〜日)",
      subVi: "7 bữa/tuần",
      subEn: "7 meals/wk",
      subZh: "每周7餐",
      subKo: "주 7식",
      subJa: "週7食"
    }
  ];

  function loadSubState() {
    try {
      const raw = localStorage.getItem(SUB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            plan: PLANS.some(p => p.id === parsed.plan) ? parsed.plan : "once",
            weeks: [1, 2, 4].includes(Number(parsed.weeks)) ? Number(parsed.weeks) : 2,
            userNote: typeof parsed.userNote === "string" ? parsed.userNote : ""
          };
        }
      }
    } catch (_) {}
    return { plan: "once", weeks: 2, userNote: "" };
  }

  let subState = loadSubState();

  function saveSubState() {
    try { localStorage.setItem(SUB_KEY, JSON.stringify(subState)); } catch (_) {}
  }

  function currentSlotViLabel() {
    const st = getState();
    const slotId = (st && st.deliverySlot) || "lunch";
    if (slotId === "morning") return "Ca Sáng (08-10h)";
    if (slotId === "evening") return "Ca Chiều tối (17-19h)";
    return "Ca Trưa (11-13h)";
  }

  function buildSubTag() {
    const planObj = PLANS.find(p => p.id === subState.plan);
    if (!planObj || planObj.id === "once") return "";
    return `[LỊCH ĐỊNH KỲ: ${planObj.tagVi} · ${subState.weeks} tuần · ${currentSlotViLabel()}]`;
  }

  function syncSubscriptionToNotesInput() {
    const inp = document.getElementById("ck_notes");
    if (!inp) return;
    const rawVal = inp.value || "";
    const cleaned = rawVal.replace(SUB_TAG_RE, "").trim();
    if (cleaned || rawVal) {
      subState.userNote = cleaned;
    }
    const tag = buildSubTag();
    const nextVal = [tag, subState.userNote].filter(Boolean).join(" ").slice(0, 500);
    if (inp.value !== nextVal) {
      inp.value = nextVal;
    }
    saveSubState();
  }

  function buildWeeklySubCardHtml() {
    const curPlan = PLANS.find(p => p.id === subState.plan) || PLANS[0];
    const isRecurring = curPlan.id !== "once";
    const totalMeals = curPlan.mealsPerWeek * subState.weeks;
    const tagPreview = buildSubTag();

    return `
      <div id="nbWeeklySubCard" class="sm:col-span-2 rounded-2xl border border-[#cfe0cf] bg-gradient-to-br from-[#f6faf3] to-[#fafaf5] p-3.5 sm:p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="inline-flex size-7 items-center justify-center rounded-xl bg-[#234d38] text-white text-xs">🔄</span>
            <div>
              <p class="text-xs sm:text-sm font-bold text-[#173727]">${t5("Lịch giao ăn định kỳ theo tuần", "Weekly Meal Subscription Schedule", "每周定期送餐计划", "주간 정기 식단 배송", "週次定期デリバリー設定")}</p>
              <p class="text-[11px] text-[#526348]">${t5("Giữ suất Eat Clean tươi mới mỗi ngày · Tạm dừng linh hoạt qua Zalo", "Fresh Eat Clean meals reserved daily · Pause anytime via Zalo", "每日预留新鲜轻食 · 支持随时通过 Zalo 暂停", "매일 신선한 식단 예약 · 언제든 변경 가능", "毎日新鮮なお食事を確保・いつでも変更可能")}</p>
            </div>
          </div>
          ${isRecurring ? `<span class="inline-flex items-center rounded-full bg-[#e8f5e9] border border-[#b7d6bd] px-2.5 py-0.5 text-[11px] font-bold text-[#234d38] tabular-nums">${t5(`${totalMeals} bữa / ${subState.weeks} tuần`, `${totalMeals} meals / ${subState.weeks} wks`, `${subState.weeks}周共${totalMeals}餐`, `${subState.weeks}주 총 ${totalMeals}식`, `${subState.weeks}週間・計${totalMeals}食`)}</span>` : ""}
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          ${PLANS.map(p => {
            const active = p.id === subState.plan;
            return `
              <button type="button" data-nb-sub-plan="${p.id}" onclick="nbSelectWeeklySub('${p.id}')"
                class="flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${active ? "border-[#234d38] bg-[#234d38] text-white shadow-xs" : "border-[#dce2d4] bg-white text-[#234d38] hover:border-[#648358]"}">
                <span class="text-xs font-bold leading-snug">${p.icon} ${t5(p.vi, p.en, p.zh, p.ko, p.ja)}</span>
                <span class="text-[10.5px] mt-0.5 ${active ? "text-[#d9ead8]" : "text-[#526348]"}">${t5(p.subVi, p.subEn, p.subZh, p.subKo, p.subJa)}</span>
              </button>`;
          }).join("")}
        </div>

        ${isRecurring ? `
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#e2eadc]">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[11px] font-semibold text-[#526348]">${t5("Thời hạn:", "Duration:", "周期:", "기간:", "期間:")}</span>
              ${[1, 2, 4].map(w => `
                <button type="button" data-nb-sub-weeks="${w}" onclick="nbSelectWeeklySubWeeks(${w})"
                  class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${subState.weeks === w ? "border-[#ea580c] bg-[#ea580c] text-white" : "border-[#d8dfcf] bg-white text-[#234d38] hover:bg-[#f2f6ee]"}">
                  ${t5(`${w} tuần`, `${w} wk${w > 1 ? "s" : ""}`, `${w}周`, `${w}주`, `${w}週間`)}
                </button>`).join("")}
            </div>
            <span class="text-[11px] font-medium text-[#234d38] bg-white border border-[#dce2d4] rounded-lg px-2 py-0.5 truncate max-w-full">${escHtml(tagPreview)}</span>
          </div>` : ""}
      </div>`;
  }

  window.nbSelectWeeklySub = function (planId) {
    if (!PLANS.some(p => p.id === planId)) return;
    const inp = document.getElementById("ck_notes");
    if (inp) subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
    subState.plan = planId;
    saveSubState();
    const card = document.getElementById("nbWeeklySubCard");
    if (card) {
      card.outerHTML = buildWeeklySubCardHtml();
    }
    syncSubscriptionToNotesInput();
  };

  window.nbSelectWeeklySubWeeks = function (weeks) {
    if (![1, 2, 4].includes(Number(weeks))) return;
    const inp = document.getElementById("ck_notes");
    if (inp) subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
    subState.weeks = Number(weeks);
    saveSubState();
    const card = document.getElementById("nbWeeklySubCard");
    if (card) {
      card.outerHTML = buildWeeklySubCardHtml();
    }
    syncSubscriptionToNotesInput();
  };

  function bindCheckoutNotesListener() {
    const inp = document.getElementById("ck_notes");
    if (!inp) return;
    if (!inp.__nbSubBound) {
      inp.__nbSubBound = true;
      inp.addEventListener("input", () => {
        subState.userNote = (inp.value || "").replace(SUB_TAG_RE, "").trim();
        saveSubState();
      });
    }
    syncSubscriptionToNotesInput();
  }

  // ---- 2. Seller Kitchen Display System (KDS) & Zalo End-of-Day Report ------
  let kdsShiftFilter = "all"; // all | morning | lunch | evening
  let zaloScope = "today"; // today | all
  let kdsClockTimer = null;

  function detectOrderShift(o) {
    const txt = stripVN(`${o && (o.delivery_notes || o.notes || "")}`);
    if (/(sang|08[\s:-]?10|08:00|morning)/.test(txt)) return "morning";
    if (/(chieu|toi|17[\s:-]?19|17:00|evening)/.test(txt)) return "evening";
    return "lunch";
  }

  function extractRecurringTag(o) {
    const raw = String((o && (o.delivery_notes || o.notes)) || "");
    const m = raw.match(/\[LỊCH ĐỊNH KỲ:([^\]]+)\]/);
    return m ? m[1].trim() : "";
  }

  function extractKitchenNote(o) {
    const raw = String((o && (o.delivery_notes || o.notes)) || "");
    const m = raw.match(/\[Bếp:([^\]]+)\]/);
    return m ? m[1].trim() : "";
  }

  function loadKdsDoneMap() {
    try {
      const raw = localStorage.getItem(KDS_DONE_PREFIX + vnTodayStr());
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveKdsDoneMap(map) {
    try { localStorage.setItem(KDS_DONE_PREFIX + vnTodayStr(), JSON.stringify(map)); } catch (_) {}
  }

  function getActiveOrdersForKds(shift) {
    const st = getState();
    const all = ((st && st.orders) || []).filter(o => o && (o.status === "pending" || o.status === "confirmed"));
    if (!shift || shift === "all") return all;
    return all.filter(o => detectOrderShift(o) === shift);
  }

  function aggregateKdsItems(orders) {
    const st = getState();
    const products = (st && st.products) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi || p.name_en || `#${p.id}`);
    const map = {};
    let totalUnits = 0;

    orders.forEach(o => {
      (o.items || []).forEach(it => {
        const pid = String(it.id || it.product_id || it.name || "item");
        const qty = Math.max(1, Number(it.qty || it.quantity) || 1);
        const p = products.find(x => String(x.id) === pid);
        const name = p ? nameOf(p) : (it.name || `#${pid}`);
        if (!map[pid]) map[pid] = { id: pid, name, qty: 0, orderCount: 0 };
        map[pid].qty += qty;
        map[pid].orderCount += 1;
        totalUnits += qty;
      });
    });

    const skus = Object.values(map).sort((a, b) => b.qty - a.qty);
    return { skus, totalUnits };
  }

  function shiftBadgeLabel(shift) {
    if (shift === "morning") return t5("🌅 Sáng 08–10h", "🌅 Morning 08–10", "🌅 早间 08–10", "🌅 오전 08–10", "🌅 午前 08–10");
    if (shift === "evening") return t5("🌙 Chiều tối 17–19h", "🌙 Evening 17–19", "🌙 晚间 17–19", "🌙 저녁 17–19", "🌙 夕方 17–19");
    return t5("☀️ Trưa 11–13h", "☀️ Lunch 11–13", "☀️ 午间 11–13", "☀️ 점심 11–13", "☀️ 昼 11–13");
  }

  function renderKdsModalContent() {
    const modal = document.getElementById("nbKdsModal");
    if (!modal) return;

    const allActive = getActiveOrdersForKds("all");
    const counts = { all: allActive.length, morning: 0, lunch: 0, evening: 0 };
    allActive.forEach(o => { counts[detectOrderShift(o)] += 1; });

    const filtered = getActiveOrdersForKds(kdsShiftFilter);
    const agg = aggregateKdsItems(filtered);
    const doneMap = loadKdsDoneMap();
    const nowTime = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    const st = getState();
    const products = (st && st.products) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi || `#${p.id}`);

    modal.innerHTML = `
      <div class="flex h-full w-full flex-col bg-[#0f1f17] text-[#f5f8f2]">
        <!-- Top KDS Header -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#254233] bg-[#14291f] px-4 py-3 sm:px-6">
          <div class="flex items-center gap-3">
            <span class="inline-flex size-10 items-center justify-center rounded-xl bg-[#ea580c] text-xl font-bold text-white shadow-sm">🍳</span>
            <div>
              <h2 class="text-base sm:text-xl font-extrabold tracking-tight text-white">
                ${t5("MÀN HÌNH BẾP KDS — NOURISHBITFE", "KITCHEN DISPLAY (KDS) — NOURISHBITFE", "厨房备餐大屏 (KDS)", "주방 디스플레이 (KDS)", "キッチンディスプレイ (KDS)")}
              </h2>
              <p class="text-xs text-[#b7cfb9] tabular-nums">
                <span id="nbKdsClock">${escHtml(nowTime)}</span> · ${filtered.length} ${t5("đơn đang chờ/xác nhận", "active orders", "笔待备单", "건 진행중", "件進行中")} · <b class="text-[#fbbf24]">${agg.totalUnits} ${t5("suất cần ra bếp", "portions to prep", "份待出餐", "인분 조리", "食準備")}</b>
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="nbKdsRefresh()" class="rounded-xl border border-[#365e48] bg-[#1d3b2c] px-3 py-2 text-xs font-bold text-white hover:bg-[#274f3b] cursor-pointer">
              🔄 ${t5("Làm mới", "Refresh", "刷新", "새로고침", "更新")}
            </button>
            <button type="button" onclick="nbKdsToggleFullscreen()" class="rounded-xl border border-[#365e48] bg-[#1d3b2c] px-3 py-2 text-xs font-bold text-white hover:bg-[#274f3b] cursor-pointer hidden sm:inline-flex">
              ⛶ ${t5("Toàn màn hình", "Fullscreen", "全屏", "전체화면", "全画面")}
            </button>
            <button type="button" onclick="nbCloseKdsMode()" class="rounded-xl bg-[#ea580c] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#c2410c] cursor-pointer">
              ✕ ${t5("Đóng (Esc)", "Close (Esc)", "关闭", "닫기", "閉じる")}
            </button>
          </div>
        </div>

        <!-- Shift Tabs -->
        <div class="flex flex-wrap items-center gap-2 border-b border-[#213b2d] bg-[#12241b] px-4 py-2.5 sm:px-6">
          ${[
            { id: "all", label: `${t5("Tất cả ca", "All Shifts", "全部时段", "전체", "全シフト")} (${counts.all})` },
            { id: "morning", label: `${shiftBadgeLabel("morning")} (${counts.morning})` },
            { id: "lunch", label: `${shiftBadgeLabel("lunch")} (${counts.lunch})` },
            { id: "evening", label: `${shiftBadgeLabel("evening")} (${counts.evening})` }
          ].map(tab => `
            <button type="button" onclick="nbKdsSetShift('${tab.id}')"
              class="rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${kdsShiftFilter === tab.id ? "bg-[#fbbf24] text-[#17281e]" : "bg-[#1d3528] text-[#d5e6d7] hover:bg-[#294938]"}">
              ${tab.label}
            </button>`).join("")}
        </div>

        <!-- Main KDS Split Grid -->
        <div class="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] gap-5">
          <!-- Column 1: Big-Text Dish Prep Board -->
          <section class="rounded-2xl border border-[#294a38] bg-[#152b20] p-4 space-y-3 h-fit">
            <div class="flex items-center justify-between border-b border-[#294a38] pb-2.5">
              <h3 class="text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#fbbf24]">
                🔥 ${t5("Tổng số lượng từng món", "Total Portions by Dish", "各菜品总份数", "메뉴별 총 수량", "メニュー別合計数")}
              </h3>
              <span class="text-xs font-bold text-[#a7c4aa] tabular-nums">${agg.skus.length} SKU</span>
            </div>

            ${agg.skus.length ? `
              <div class="space-y-2.5">
                ${agg.skus.map(s => {
                  const doneKey = `${kdsShiftFilter}:${s.id}`;
                  const isDone = !!doneMap[doneKey];
                  return `
                    <button type="button" onclick="nbKdsToggleSkuDone('${escHtml(doneKey)}')"
                      class="w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer ${isDone ? "border-[#2f6f4f] bg-[#173526] opacity-60 line-through" : "border-[#315843] bg-[#1b3628] hover:border-[#fbbf24]"}">
                      <div class="min-w-0 flex-1">
                        <p class="text-base sm:text-lg font-extrabold text-white leading-snug break-words">${escHtml(s.name)}</p>
                        <p class="text-xs text-[#a9c4ac] mt-0.5">${s.orderCount} ${t5("đơn có món này", "orders", "单包含", "개 주문", "件の注文")}</p>
                      </div>
                      <span class="shrink-0 inline-flex min-w-[58px] items-center justify-center rounded-xl ${isDone ? "bg-[#2f7d4f] text-white" : "bg-[#ea580c] text-white"} px-3 py-1.5 text-xl sm:text-2xl font-black tabular-nums">
                        ${isDone ? "✓" : `×${s.qty}`}
                      </span>
                    </button>`;
                }).join("")}
              </div>` : `
              <div class="rounded-xl border border-dashed border-[#345945] p-6 text-center text-sm text-[#a7c4aa]">
                ✅ ${t5("Không còn món chờ chuẩn bị trong ca này!", "No pending dishes in this shift!", "该时段暂无待备菜品！", "이 시간대에 대기 중인 메뉴가 없습니다!", "この枠に準備待ちの料理はありません！")}
              </div>`}
          </section>

          <!-- Column 2: Order Ticket Cards -->
          <section class="space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#9ce0a8]">
              🧾 ${t5("Chi tiết phiếu đơn theo ca", "Order Tickets by Shift", "分时段订单卡片", "시간대별 주문 티켓", "シフト別注文チケット")} (${filtered.length})
            </h3>
            ${filtered.length ? `
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                ${filtered.map(o => {
                  const shift = detectOrderShift(o);
                  const recTag = extractRecurringTag(o);
                  const kitchenNote = extractKitchenNote(o);
                  const timeStr = o.created_at ? new Date(o.created_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "--:--";
                  return `
                    <article class="rounded-2xl border ${o.status === "pending" ? "border-[#f59e0b]/60" : "border-[#34d399]/40"} bg-[#172f23] p-4 space-y-2.5 shadow-sm">
                      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#284a39] pb-2">
                        <div>
                          <span class="text-base font-black text-white tabular-nums">#${escHtml(o.number || o.id)}</span>
                          <span class="ml-2 text-xs text-[#b5cfb8] tabular-nums">${escHtml(timeStr)}</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5">
                          <span class="rounded-full px-2 py-0.5 text-[11px] font-bold ${o.status === "pending" ? "bg-[#f59e0b] text-[#17261d]" : "bg-[#22c55e] text-[#102617]"}">
                            ${o.status === "pending" ? t5("Chờ duyệt", "Pending", "待确认", "대기", "保留") : t5("Đã xác nhận", "Confirmed", "已确认", "확정", "確定")}
                          </span>
                          <span class="rounded-full bg-[#244534] px-2 py-0.5 text-[11px] font-semibold text-[#d9eedc]">
                            ${shiftBadgeLabel(shift)}
                          </span>
                        </div>
                      </div>

                      ${recTag ? `<div class="rounded-lg bg-[#2a4a21] border border-[#4d853a] px-2.5 py-1 text-xs font-bold text-[#d8f8b0]">🔄 ${escHtml(recTag)}</div>` : ""}

                      <ul class="space-y-1.5">
                        ${(o.items || []).map(it => {
                          const pid = String(it.id || it.product_id || "");
                          const p = products.find(x => String(x.id) === pid);
                          const dName = p ? nameOf(p) : (it.name || `#${pid}`);
                          const qty = Math.max(1, Number(it.qty || it.quantity) || 1);
                          return `<li class="flex items-center justify-between gap-2 text-sm sm:text-base"><span class="font-bold text-[#f3f8f3]">${escHtml(dName)}</span><span class="shrink-0 rounded-lg bg-[#254937] px-2 py-0.5 font-black text-[#fbbf24] tabular-nums">×${qty}</span></li>`;
                        }).join("")}
                      </ul>

                      ${kitchenNote ? `<div class="rounded-lg bg-[#3b2914] border border-[#b45309] px-2.5 py-1.5 text-xs font-semibold text-[#fde68a]">📝 ${escHtml(kitchenNote)}</div>` : ""}

                      <div class="flex items-center justify-between pt-1.5 border-t border-[#254534] text-xs text-[#b6d0b9]">
                        <span>${escHtml((o.shipping && o.shipping.name) || o.buyer_name || "Khách hàng")}</span>
                        <span class="font-bold ${o.method === "bank_transfer" ? "text-[#93c5fd]" : "text-[#fcd34d]"}">
                          ${o.method === "bank_transfer" ? "VietQR" : "COD"} · ${fmtMoney(o.total)}
                        </span>
                      </div>
                    </article>`;
                }).join("")}
              </div>` : `
              <div class="rounded-2xl border border-dashed border-[#345945] bg-[#14291f] p-8 text-center text-sm text-[#a7c4aa]">
                ${t5("Chưa có phiếu đơn nào đang chờ chế biến.", "No order tickets waiting for prep.", "暂无待制作订单。", "대기 중인 주문 티켓이 없습니다.", "準備待ちの注文チケットはありません。")}
              </div>`}
          </section>
        </div>
      </div>`;
  }

  window.nbOpenKdsMode = function () {
    let modal = document.getElementById("nbKdsModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "nbKdsModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.className = "fixed inset-0 z-[90] overflow-hidden";
      document.body.appendChild(modal);
    }
    renderKdsModalContent();
    if (kdsClockTimer) clearInterval(kdsClockTimer);
    kdsClockTimer = setInterval(() => {
      const el = document.getElementById("nbKdsClock");
      if (!el) { clearInterval(kdsClockTimer); kdsClockTimer = null; return; }
      el.textContent = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }, 1000);
  };

  window.nbCloseKdsMode = function () {
    if (kdsClockTimer) { clearInterval(kdsClockTimer); kdsClockTimer = null; }
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    const modal = document.getElementById("nbKdsModal");
    if (modal) modal.remove();
  };

  window.nbKdsSetShift = function (shift) {
    kdsShiftFilter = shift || "all";
    renderKdsModalContent();
  };

  window.nbKdsToggleSkuDone = function (doneKey) {
    const map = loadKdsDoneMap();
    map[doneKey] = !map[doneKey];
    saveKdsDoneMap(map);
    renderKdsModalContent();
  };

  window.nbKdsRefresh = async function () {
    if (typeof window.nbLoadOrders === "function") {
      try { await window.nbLoadOrders(); } catch (_) {}
    }
    renderKdsModalContent();
    toast(t5("Đã làm mới dữ liệu Bếp KDS!", "Kitchen Display refreshed!", "已刷新厨房大屏！", "주방 화면 새로고침 완료!", "キッチン画面を更新しました！"), "success");
  };

  window.nbKdsToggleFullscreen = function () {
    const el = document.getElementById("nbKdsModal") || document.documentElement;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  // ---- 3. 1-Tap Zalo End-of-Day Summary Export ------------------------------
  function buildZaloEodSummaryText(scope) {
    const st = getState();
    const rawOrders = (st && st.orders) || [];
    const useScope = scope || zaloScope;
    const todayOrders = rawOrders.filter(o => o && isTodayVN(o.created_at));
    const orders = (useScope === "today" && todayOrders.length) ? todayOrders : rawOrders;
    const effectiveLabel = (useScope === "today" && todayOrders.length)
      ? `${t5("Hôm nay", "Today", "今日", "오늘", "本日")} (${vnTodayStr()})`
      : `${t5("Tổng hợp toàn bộ đơn đã tải", "All loaded orders", "全部已加载订单", "전체 주문 요약", "読み込み済み全注文")} (${vnTodayStr()})`;

    const valid = orders.filter(o => o && o.status !== "cancelled");
    const cancelled = orders.filter(o => o && o.status === "cancelled").length;
    const delivered = valid.filter(o => o.status === "delivered").length;
    const active = valid.filter(o => o.status === "pending" || o.status === "confirmed" || o.status === "shipping").length;

    let totalRev = 0, paidRev = 0, vietqr = 0, cod = 0, recurringCount = 0;
    const slots = { morning: 0, lunch: 0, evening: 0 };
    const dishCounts = {};
    const products = (st && st.products) || [];
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi || `#${p.id}`);

    valid.forEach(o => {
      const amt = Number(o.total) || 0;
      totalRev += amt;
      if (o.payment === "paid") paidRev += amt;
      if (o.method === "bank_transfer") vietqr++; else cod++;
      slots[detectOrderShift(o)]++;
      if (extractRecurringTag(o)) recurringCount++;
      (o.items || []).forEach(it => {
        const pid = String(it.id || it.product_id || it.name || "item");
        const q = Math.max(1, Number(it.qty || it.quantity) || 1);
        const p = products.find(x => String(x.id) === pid);
        const name = p ? nameOf(p) : (it.name || `#${pid}`);
        dishCounts[name] = (dishCounts[name] || 0) + q;
      });
    });

    const topDishes = Object.entries(dishCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const aov = valid.length ? Math.round(totalRev / valid.length) : 0;

    const lines = [
      `🌿 BÁO CÁO CUỐI NGÀY — NOURISHBITFE ORGANICS`,
      `📅 ${effectiveLabel}`,
      `────────────────────`,
      `📦 Tổng đơn hợp lệ: ${valid.length} đơn (Hoàn tất: ${delivered} · Đang xử lý: ${active} · Hủy: ${cancelled})`,
      `💰 Doanh thu hợp lệ: ${fmtMoney(totalRev)} (Đã thu tiền: ${fmtMoney(paidRev)})`,
      `📊 Giá trị đơn TB (AOV): ${fmtMoney(aov)}`,
      `💳 Thanh toán: VietQR ${vietqr} đơn · COD ${cod} đơn`,
      `🕒 Ca giao: Sáng ${slots.morning} · Trưa ${slots.lunch} · Chiều tối ${slots.evening}${recurringCount ? ` · 🔄 Định kỳ: ${recurringCount}` : ""}`,
      `────────────────────`,
      `🔥 Top món bán chạy:`,
      ...(topDishes.length
        ? topDishes.map(([n, q], idx) => `  ${idx + 1}. ${n}: ×${q}`)
        : ["  (Chưa có món phát sinh)"]),
      `────────────────────`,
      `✅ Xuất từ NourishBitfe KDS & Ops Toolkit`
    ];
    return lines.join("\n");
  }

  function renderZaloModal() {
    let modal = document.getElementById("nbZaloEodModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "nbZaloEodModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.className = "fixed inset-0 z-[88] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs";
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    }
    const text = buildZaloEodSummaryText(zaloScope);
    modal.innerHTML = `
      <div class="w-full max-w-lg rounded-2xl border border-[#dce2d4] bg-[#fafaf5] p-5 shadow-2xl space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-base font-extrabold text-[#173727]">💬 ${t5("Báo cáo cuối ngày chuẩn Zalo", "Zalo End-of-Day Summary", "Zalo 日结报表", "Zalo 일일 마감 리포트", "Zalo 1日締めレポート")}</h3>
          <button type="button" onclick="document.getElementById('nbZaloEodModal')?.remove()" class="inline-flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-xs font-bold text-[#234d38] cursor-pointer">✕</button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" onclick="nbSetZaloEodScope('today')" class="rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${zaloScope === "today" ? "bg-[#234d38] text-white" : "border border-[#d8dfcf] bg-white text-[#234d38]"}">${t5("Đơn hôm nay", "Today's Orders", "今日订单", "오늘 주문", "本日の注文")}</button>
          <button type="button" onclick="nbSetZaloEodScope('all')" class="rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${zaloScope === "all" ? "bg-[#234d38] text-white" : "border border-[#d8dfcf] bg-white text-[#234d38]"}">${t5("Tất cả đơn đang tải", "All Loaded Orders", "全部订单", "전체 주문", "全注文")}</button>
        </div>
        <textarea id="nbZaloEodTextarea" readonly rows="12" class="w-full rounded-xl border border-[#d8dfcf] bg-white p-3 font-mono text-xs leading-relaxed text-[#173727]">${escHtml(text)}</textarea>
        <div class="flex flex-wrap justify-end gap-2">
          <button type="button" onclick="document.getElementById('nbZaloEodModal')?.remove()" class="rounded-full border border-[#d8dfcf] bg-white px-4 py-2 text-xs font-semibold text-[#526348] cursor-pointer">${t5("Đóng", "Close", "关闭", "닫기", "閉じる")}</button>
          <button type="button" onclick="nbCopyZaloEodSummary(true)" class="rounded-full bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">📋 ${t5("Chép dán vào Zalo ngay", "Copy for Zalo", "一键复制", "Zalo용 복사", "コピーする")}</button>
        </div>
      </div>`;
  }

  window.nbSetZaloEodScope = function (scope) {
    zaloScope = scope === "all" ? "all" : "today";
    renderZaloModal();
  };

  window.nbCopyZaloEodSummary = function (fromModal) {
    const txt = buildZaloEodSummaryText(zaloScope);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    } else {
      const ta = document.getElementById("nbZaloEodTextarea");
      if (ta) { ta.select(); try { document.execCommand("copy"); } catch (_) {} }
    }
    toast(t5("Đã chép báo cáo cuối ngày — sẵn sàng dán vào nhóm Zalo!", "Copied End-of-Day report — ready to paste into Zalo!", "已复制日结报表，可直接粘贴至 Zalo！", "일일 마감 리포트 복사 완료!", "日次レポートをコピーしました！"), "success");
    if (!fromModal) renderZaloModal();
  };

  function buildSellerKdsOpsBar() {
    const activeCount = getActiveOrdersForKds("all").length;
    return `
      <div id="nbKdsOpsBar" class="mt-3 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#234d38]/20 bg-gradient-to-r from-[#173727] to-[#234d38] px-4 py-3 text-white shadow-xs">
        <div class="flex items-center gap-2.5">
          <span class="inline-flex size-8 items-center justify-center rounded-xl bg-[#ea580c] text-sm">📺</span>
          <div>
            <p class="text-xs sm:text-sm font-bold">${t5("Vận hành Bếp trực tiếp & Báo cáo cuối ngày", "Live Kitchen Display (KDS) & Zalo EOD", "厨房大屏 (KDS) 与 Zalo 日结", "주방 KDS & Zalo 일일 마감", "キッチンKDS＆Zalo日次報告")}</p>
            <p class="text-[11px] text-[#cce2cf]">${t5(`Hiện có ${activeCount} đơn đang chờ/xác nhận cần chuẩn bị theo ca`, `${activeCount} active orders queued for shift prep`, `当前有 ${activeCount} 笔待备餐订单`, `현재 ${activeCount}건의 조리 대기 주문`, `現在${activeCount}件の調理待ち注文`)}</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="nbOpenKdsMode()" class="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#fbbf24] px-3.5 py-1.5 text-xs font-extrabold text-[#17281e] hover:bg-[#f59e0b] cursor-pointer">
            📺 ${t5("Mở Màn hình Bếp KDS", "Open Kitchen KDS", "打开厨房大屏", "주방 KDS 열기", "キッチンKDSを開く")}
          </button>
          <button type="button" onclick="nbCopyZaloEodSummary()" class="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20 cursor-pointer">
            💬 ${t5("Xuất Zalo cuối ngày", "Zalo EOD Report", "导出 Zalo 日报", "Zalo 마감 리포트", "Zalo日次出力")}
          </button>
        </div>
      </div>`;
  }

  // ---- 4. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    // Wrap renderCheckout to inject #nbWeeklySubCard right above #ck_notes
    if (typeof window.renderCheckout === "function" && !window.renderCheckout.__nbSubPatched) {
      const origRenderCheckout = window.renderCheckout;
      const wrappedRenderCheckout = function () {
        const html = origRenderCheckout.apply(this, arguments) || "";
        const anchor = '<div class="sm:col-span-2"><div><label class="mb-1 block text-xs font-medium">';
        const notesPos = html.indexOf('id="ck_notes"');
        if (notesPos !== -1) {
          const wrapStart = html.lastIndexOf('<div class="sm:col-span-2">', notesPos);
          if (wrapStart !== -1) {
            setTimeout(bindCheckoutNotesListener, 0);
            return html.slice(0, wrapStart) + buildWeeklySubCardHtml() + "\n" + html.slice(wrapStart);
          }
        }
        if (html.includes(anchor)) {
          setTimeout(bindCheckoutNotesListener, 0);
          return html.replace(anchor, buildWeeklySubCardHtml() + "\n" + anchor);
        }
        return html;
      };
      wrappedRenderCheckout.__nbSubPatched = true;
      window.renderCheckout = wrappedRenderCheckout;
    }

    // Wrap submitCheckout to ensure subscription tag is synced before submit and reset after success
    if (typeof window.submitCheckout === "function" && !window.submitCheckout.__nbSubPatched) {
      const origSubmit = window.submitCheckout;
      const wrappedSubmit = async function () {
        syncSubscriptionToNotesInput();
        const beforeOrders = ((getState() && getState().orders) || []).length;
        const res = await origSubmit.apply(this, arguments);
        const afterOrders = ((getState() && getState().orders) || []).length;
        if (afterOrders > beforeOrders) {
          subState = { plan: "once", weeks: 2, userNote: "" };
          saveSubState();
        }
        return res;
      };
      wrappedSubmit.__nbSubPatched = true;
      window.submitCheckout = wrappedSubmit;
    }

    // Wrap renderSellerOrders to inject KDS & Zalo EOD bar
    if (typeof window.renderSellerOrders === "function" && !window.renderSellerOrders.__nbKdsPatched) {
      const origSellerOrders = window.renderSellerOrders;
      const wrappedSellerOrders = function () {
        const html = origSellerOrders.apply(this, arguments) || "";
        const bar = buildSellerKdsOpsBar();
        const h1End = html.indexOf("</h1>");
        if (h1End !== -1) {
          const divAfter = html.indexOf("</div>", h1End);
          if (divAfter !== -1) {
            return html.slice(0, divAfter + 6) + "\n" + bar + html.slice(divAfter + 6);
          }
        }
        return bar + html;
      };
      wrappedSellerOrders.__nbKdsPatched = true;
      window.renderSellerOrders = wrappedSellerOrders;
    }

    // Escape key closes KDS or Zalo EOD modal cleanly
    if (!window.__nbSubKdsEscBound) {
      window.__nbSubKdsEscBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (document.getElementById("nbKdsModal")) {
          window.nbCloseKdsMode();
        } else if (document.getElementById("nbZaloEodModal")) {
          document.getElementById("nbZaloEodModal").remove();
        }
      });
    }
  }

  window.NBSubKds = {
    getState: () => Object.assign({}, subState),
    setWeeklyPlan: (plan, weeks) => {
      if (plan) window.nbSelectWeeklySub(plan);
      if (weeks) window.nbSelectWeeklySubWeeks(weeks);
      return buildSubTag();
    },
    buildSubTag,
    openKds: () => window.nbOpenKdsMode(),
    closeKds: () => window.nbCloseKdsMode(),
    buildZaloEodText: buildZaloEodSummaryText,
    copyZaloEod: () => window.nbCopyZaloEodSummary()
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
