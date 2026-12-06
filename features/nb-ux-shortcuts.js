/* ============================================================================
 * NourishBitfe Organics — Sprint 5: Global Keyboard Shortcuts (/, ?, Esc, Alt+1..5),
 * Smooth Scroll Reading Progress Bar & 5-Language i18n Dictionary Enhancer
 * (nb-ux-shortcuts.js)
 *
 * Plug-and-play module — zero modifications to 3D engine or Supabase nb2_* core.
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbUxShortcutsLoaded) return;
  window.__nbUxShortcutsLoaded = true;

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

  // ---- 1. 5-Language Dictionary Enhancer for 2-arg nbT(vi, en) calls --------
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
          return origNbT.call(
            this,
            vi,
            en,
            zh || entry.zh,
            ko || entry.ko,
            ja || entry.ja
          );
        }
        return origNbT.apply(this, arguments);
      };
      wrappedNbT.__nbUx5LangPatched = true;
      window.nbT = wrappedNbT;
    }
  }

  // ---- 2. Reading / Catalog Scroll Progress Hairline ------------------------
  let progressRaf = 0;

  function ensureScrollProgressBar() {
    if (document.getElementById("nbScrollProgressBar")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bar = document.createElement("div");
    bar.id = "nbScrollProgressBar";
    bar.setAttribute("aria-hidden", "true");
    bar.style.cssText = [
      "position:fixed",
      "top:0",
      "left:0",
      "height:2.5px",
      "width:0%",
      "z-index:70",
      "pointer-events:none",
      "background:linear-gradient(90deg,#234d38 0%,#4f9d69 65%,#ea580c 100%)",
      "transition:opacity 200ms ease",
      "opacity:0"
    ].join(";");
    document.body.appendChild(bar);

    const update = () => {
      progressRaf = 0;
      const doc = document.documentElement;
      const max = Math.max(0, doc.scrollHeight - window.innerHeight);
      if (max <= 40) {
        bar.style.width = "0%";
        bar.style.opacity = "0";
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      bar.style.width = pct.toFixed(1) + "%";
      bar.style.opacity = pct > 1 ? "0.95" : "0";
    };

    window.addEventListener("scroll", () => {
      if (!progressRaf) progressRaf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("hashchange", () => setTimeout(update, 80));
  }

  // ---- 3. Subtle `/` Hint Inside Header Search (Desktop Only) ---------------
  function enhanceHeaderSearchHint() {
    const inp = document.getElementById("headerSearch");
    if (!inp || !inp.parentElement) return;
    if (document.getElementById("nbSearchSlashHint")) return;

    const kbd = document.createElement("kbd");
    kbd.id = "nbSearchSlashHint";
    kbd.textContent = "/";
    kbd.title = t5("Nhấn / để tìm nhanh", "Press / to search", "按 / 快速搜索", "/ 키로 빠른 검색", "/ キーで検索");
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

  // ---- 4. Footer Trigger Button for Keyboard Shortcuts ----------------------
  function ensureFooterShortcutButton() {
    const footer = document.querySelector("footer");
    if (!footer || document.getElementById("nbShortcutsFooterBtn")) return;
    const container = footer.querySelector(".relative.z-10") || footer;

    const wrap = document.createElement("div");
    wrap.className = "mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526348]";
    wrap.innerHTML = `
      <span id="nbShortcutsFooterHint">${t5("Mẹo nhanh: Nhấn phím / để tìm món, nhấn ? để xem toàn bộ phím tắt.", "Quick tip: Press / to search dishes, or ? for all keyboard shortcuts.", "快捷提示：按 / 搜索菜品，按 ? 查看全部快捷键。", "빠른 팁: / 키로 검색, ? 키로 단축키 보기.", "ヒント：/ で検索、? でショートカット一覧を表示。")}</span>
      <button id="nbShortcutsFooterBtn" type="button" onclick="nbToggleShortcutsModal()"
        class="inline-flex items-center gap-1.5 rounded-full border border-[#d5decb] bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">
        ⌨️ <span id="nbShortcutsFooterBtnText">${t5("Phím tắt (?)", "Shortcuts (?)", "快捷键 (?)", "단축키 (?)", "ショートカット (?)")}</span>
      </button>`;
    container.appendChild(wrap);
  }

  function refreshFooterShortcutTexts() {
    const hint = document.getElementById("nbShortcutsFooterHint");
    const btnTxt = document.getElementById("nbShortcutsFooterBtnText");
    const kbd = document.getElementById("nbSearchSlashHint");
    if (hint) {
      hint.textContent = t5(
        "Mẹo nhanh: Nhấn phím / để tìm món, nhấn ? để xem toàn bộ phím tắt.",
        "Quick tip: Press / to search dishes, or ? for all keyboard shortcuts.",
        "快捷提示：按 / 搜索菜品，按 ? 查看全部快捷键。",
        "빠른 팁: / 키로 검색, ? 키로 단축키 보기.",
        "ヒント：/ で検索、? でショートカット一覧を表示。"
      );
    }
    if (btnTxt) {
      btnTxt.textContent = t5("Phím tắt (?)", "Shortcuts (?)", "快捷键 (?)", "단축키 (?)", "ショートカット (?)");
    }
    if (kbd) {
      kbd.title = t5("Nhấn / để tìm nhanh", "Press / to search", "按 / 快速搜索", "/ 키로 빠른 검색", "/ キーで検索");
    }
  }

  // ---- 5. Keyboard Shortcuts Overlay Modal (`#nbShortcutsModal`) ------------
  function buildShortcutsModalHtml() {
    const groups = [
      {
        title: t5("Tìm kiếm & Điều hướng nhanh", "Search & Quick Navigation", "搜索与快速导航", "검색 및 빠른 이동", "検索・クイック移動"),
        items: [
          { keys: ["/"], desc: t5("Tập trung ngay vào ô tìm kiếm món ăn", "Focus the dish search bar", "聚焦商品搜索框", "상품 검색창으로 바로 이동", "検索バーにフォーカス") },
          { keys: ["?"], desc: t5("Mở / đóng bảng phím tắt này", "Toggle this shortcuts guide", "打开 / 关闭快捷键面板", "단축키 안내 열기 / 닫기", "ショートカット一覧を表示 / 非表示") },
          { keys: ["Esc"], desc: t5("Đóng hộp thoại đang mở hoặc thoát ô tìm kiếm", "Close open modal or unfocus search", "关闭弹窗或退出搜索框", "열린 모달 닫기 또는 검색 종료", "モーダルを閉じる / 検索終了") },
          { keys: ["Alt", "1"], desc: t5("Về trang Cửa hàng", "Go to Shop", "前往商店", "스토어로 이동", "ショップへ移動") },
          { keys: ["Alt", "2"], desc: t5("Mở trang So sánh dinh dưỡng", "Open Nutrition Compare", "打开营养对比", "영양 비교 열기", "栄養比較を開く") },
          { keys: ["Alt", "3"], desc: t5("Mở công cụ Tính BMI & TDEE", "Open BMI & TDEE Calculator", "打开 BMI/TDEE 计算器", "BMI/TDEE 계산기 열기", "BMI・TDEE計算を開く") },
          { keys: ["Alt", "4"], desc: t5("Mở Nhật ký ăn uống", "Open Food Diary", "打开饮食日记", "식단 일기 열기", "食事日記を開く") },
          { keys: ["Alt", "5"], desc: t5("Mở Giỏ hàng", "Open Shopping Cart", "打开购物车", "장바구니 열기", "カートを開く") },
          { keys: ["Alt", "6"], desc: t5("Mở trang Chính sách & Liên hệ", "Open Policy & Contact", "打开政策与联系", "정책 및 문의 열기", "ポリシー・お問い合わせ") }
        ]
      },
      {
        title: t5("Trình xem thực phẩm 3D Studio (Quick View 360°)", "3D Food Studio Viewer (Quick View 360°)", "3D 餐品全景预览", "3D 푸드 스튜디오 뷰어", "3Dフードビューア"),
        items: [
          { keys: ["1", "2", "3"], sep: "/", desc: t5("Đổi góc máy Studio (Chính diện / Góc trên / Cận cảnh)", "Switch studio camera angle", "切换摄影机视角", "스튜디오 카메라 각도 전환", "カメラアングル切替") },
          { keys: ["Space"], desc: t5("Tạm dừng / tiếp tục xoay đĩa 360°", "Pause / resume 360° turntable", "暂停 / 继续 360° 旋转", "360° 자동 회전 일시정지 / 재생", "360°回転の一時停止 / 再開") },
          { keys: ["R"], desc: t5("Đặt lại góc nhìn chuẩn ban đầu", "Reset default studio view", "重置默认视角", "기본 시점으로 재설정", "標準視点にリセット") }
        ]
      }
    ];

    return `
      <div class="w-full max-w-xl rounded-2xl border border-[#dce2d4] bg-[#fafaf5] p-5 sm:p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between gap-2 border-b border-[#e4eadc] pb-3">
          <div class="flex items-center gap-2.5">
            <span class="inline-flex size-9 items-center justify-center rounded-xl bg-[#234d38] text-white text-base">⌨️</span>
            <div>
              <h3 class="text-base sm:text-lg font-extrabold text-[#173727]">${t5("Phím tắt NourishBitfe Organics", "NourishBitfe Keyboard Shortcuts", "NourishBitfe 快捷键一览", "NourishBitfe 키보드 단축키", "NourishBitfe キーボードショートカット")}</h3>
              <p class="text-xs text-[#526348]">${t5("Thao tác tìm món, so sánh dinh dưỡng và xem 3D siêu nhanh", "Search dishes, compare macros, and inspect 3D models faster", "更快搜索轻食、对比营养与预览 3D", "메뉴 검색, 영양 비교, 3D 탐색을 더 빠르게", "検索・栄養比較・3Dプレビューを素早く操作")}</p>
            </div>
          </div>
          <button type="button" onclick="nbCloseShortcutsModal()" aria-label="Close"
            class="inline-flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">✕</button>
        </div>

        <div class="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          ${groups.map(g => `
            <div class="space-y-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-[#526348]">${escHtml(g.title)}</h4>
              <div class="divide-y divide-[#ebf0e4] rounded-xl border border-[#dce2d4] bg-white">
                ${g.items.map(it => `
                  <div class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs sm:text-sm">
                    <span class="text-[#232d20]">${escHtml(it.desc)}</span>
                    <span class="shrink-0 inline-flex items-center gap-1">
                      ${it.keys.map(k => `<kbd class="inline-flex min-w-[26px] items-center justify-center rounded-md border border-[#cdd8c4] bg-[#f4f7ef] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#173727] shadow-2xs">${escHtml(k)}</kbd>`).join(`<span class="text-[10px] text-[#7a8b71]">${it.sep || "+"}</span>`)}
                    </span>
                  </div>`).join("")}
              </div>
            </div>`).join("")}
        </div>

        <div class="flex justify-end pt-1">
          <button type="button" onclick="nbCloseShortcutsModal()" class="rounded-full bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
            ${t5("Đã hiểu (Esc)", "Got it (Esc)", "知道了 (Esc)", "확인 (Esc)", "閉じる (Esc)")}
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
  };

  window.nbCloseShortcutsModal = function () {
    const modal = document.getElementById("nbShortcutsModal");
    if (modal) modal.remove();
  };

  window.nbToggleShortcutsModal = function () {
    if (document.getElementById("nbShortcutsModal")) window.nbCloseShortcutsModal();
    else window.nbOpenShortcutsModal();
  };

  // ---- 6. Global Safe Keydown Listener --------------------------------------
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
      // Escape always works cleanly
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

      if (isTypingTarget(e.target)) return;
      if (e.ctrlKey || e.metaKey) return;

      // Alt+1..6 quick route navigation
      if (e.altKey && !e.shiftKey) {
        const routes = { "1": "shop", "2": "compare", "3": "health", "4": "diary", "5": "cart", "6": "policy" };
        if (routes[e.key] && typeof window.navigate === "function") {
          e.preventDefault();
          window.navigate(routes[e.key]);
        }
        return;
      }

      // Single-key shortcuts (skip when 3D Quick View is open except '?')
      if (e.key === "/" && !e.shiftKey && !e.altKey) {
        if (isQuickViewOpen()) return;
        const search = document.getElementById("headerSearch");
        if (search) {
          e.preventDefault();
          e.stopImmediatePropagation();
          setTimeout(() => {
            search.focus();
            search.select();
          }, 0);
        }
        return;
      }

      if (e.key === "?" && !e.altKey) {
        e.preventDefault();
        window.nbToggleShortcutsModal();
      }
    }, true);
  }

  // ---- 7. Init & Language Sync Hook -----------------------------------------
  function init() {
    patchNbT5Lang();
    ensureScrollProgressBar();
    enhanceHeaderSearchHint();
    ensureFooterShortcutButton();
    bindKeyboardShortcuts();

    if (typeof window.selectLanguage === "function" && !window.selectLanguage.__nbUxSyncPatched) {
      const origSel = window.selectLanguage;
      const wrappedSel = function () {
        const res = origSel.apply(this, arguments);
        setTimeout(() => {
          refreshFooterShortcutTexts();
          if (document.getElementById("nbShortcutsModal")) {
            window.nbOpenShortcutsModal();
          }
        }, 0);
        return res;
      };
      wrappedSel.__nbUxSyncPatched = true;
      window.selectLanguage = wrappedSel;
    }
  }

  window.NBUxShortcuts = {
    openModal: () => window.nbOpenShortcutsModal(),
    closeModal: () => window.nbCloseShortcutsModal(),
    toggleModal: () => window.nbToggleShortcutsModal(),
    extraDictCount: Object.keys(EXTRA_I18N).length
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
