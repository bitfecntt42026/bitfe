/* ============================================================================
 * NourishBitfe Organics — Sprint 9: Guest Instant BMI/TDEE Quick Calculator
 * (Asia-Pacific BMI + Mifflin-St Jeor -> 1-Tap Apply to Meal Planner)
 * + Best-Coupon Auto-Apply Engine on Cart & Checkout
 * (nb-coupon-quick-tdee.js)
 *
 * Plug-and-play module — preserves Supabase nb2_* RPCs, 3D system, Auth gates,
 * and 5 languages (vi, en, zh, ko, ja).
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbCouponTdeeLoaded) return;
  window.__nbCouponTdeeLoaded = true;

  const TDEE_KEY = "nb_guest_tdee_v1";
  const AUTO_COUPON_KEY = "nb_auto_coupon_v1";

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

  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "info");
  }

  // ---- 1. Guest Instant BMI / TDEE Calculator -------------------------------
  function loadTdeeProfile() {
    try {
      const raw = localStorage.getItem(TDEE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && Number(p.height) > 0 && Number(p.weight) > 0) return p;
      }
    } catch (_) {}
    return { gender: "female", age: 26, height: 162, weight: 56, activity: 1.375, goal: "lose" };
  }

  let tdeeForm = loadTdeeProfile();

  function computeMetrics(cfg) {
    const h = Math.min(230, Math.max(120, Number(cfg.height) || 165));
    const w = Math.min(220, Math.max(30, Number(cfg.weight) || 60));
    const age = Math.min(95, Math.max(14, Number(cfg.age) || 26));
    const act = Number(cfg.activity) || 1.375;
    const isMale = cfg.gender === "male";

    const bmi = Math.round((w / Math.pow(h / 100, 2)) * 10) / 10;
    const bmr = Math.round(10 * w + 6.25 * h - 5 * age + (isMale ? 5 : -161));
    const tdee = Math.round(bmr * act);

    let targetKcal = tdee;
    let proteinFactor = 1.6;
    if (cfg.goal === "lose") {
      targetKcal = Math.max(1200, tdee - 350);
      proteinFactor = 1.8;
    } else if (cfg.goal === "gain") {
      targetKcal = tdee + 300;
      proteinFactor = 2.0;
    }
    const targetProtein = Math.round(w * proteinFactor);

    // WHO Asia-Pacific BMI classification
    let bmiCat;
    if (bmi < 18.5) {
      bmiCat = { color: "text-sky-700 bg-sky-50 border-sky-200", label: t5("Thiếu cân", "Underweight", "偏瘦", "저체중", "低体重") };
    } else if (bmi < 23) {
      bmiCat = { color: "text-[#234d38] bg-[#e8f5e9] border-[#b7d9bc]", label: t5("Cân đối lý tưởng", "Healthy (Ideal)", "标准健康", "정상 체중", "適正体重") };
    } else if (bmi < 25) {
      bmiCat = { color: "text-amber-800 bg-amber-50 border-amber-200", label: t5("Hơi thừa cân", "Slightly Overweight", "轻度超重", "과체중 주의", "やや過体重") };
    } else {
      bmiCat = { color: "text-red-700 bg-red-50 border-red-200", label: t5("Cần giảm mỡ", "Fat-Loss Focus", "建议减脂", "체지방 감량 권장", "減量推奨") };
    }

    return { h, w, age, bmi, bmr, tdee, targetKcal, targetProtein, bmiCat };
  }

  function saveTdeeProfile(cfg) {
    const m = computeMetrics(cfg);
    tdeeForm = Object.assign({}, cfg, { tdee_kcal: m.tdee, target_kcal: m.targetKcal, bmi: m.bmi });
    try { localStorage.setItem(TDEE_KEY, JSON.stringify(tdeeForm)); } catch (_) {}
    // Share target_kcal gently with guest session State.profile if empty
    const st = getState();
    if (st && st.profile && !st.profile.tdee_kcal) {
      st.profile.tdee_kcal = m.tdee;
      st.profile.target_kcal = m.targetKcal;
    }
    return m;
  }

  function buildQuickTdeeBannerHtml() {
    const m = computeMetrics(tdeeForm);
    const hasSaved = !!(tdeeForm && tdeeForm.tdee_kcal);
    return `
      <div id="nbQuickTdeeStrip" class="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#d4e2cf] bg-gradient-to-r from-[#f4faf3] via-[#fafaf5] to-[#fff8ee] px-4 py-3 shadow-2xs">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#234d38] text-white text-sm">⚡</span>
          <div class="min-w-0">
            <p class="text-xs sm:text-sm font-extrabold text-[#173727]">
              ${t5("Tính nhanh BMI & TDEE trong 5 giây (Không cần đăng nhập)", "5-Second BMI & TDEE Quick Calculator (No Sign-In Needed)", "5秒快速测算 BMI 与 TDEE（无需登录）", "5초 BMI & TDEE 빠른 계산기 (로그인 불필요)", "5秒BMI・TDEEクイック計算（ログイン不要）")}
            </p>
            <p class="text-[11px] text-[#526348] tabular-nums">
              ${hasSaved
                ? t5(`Hồ sơ nhanh của bạn: BMI ${m.bmi} (${m.bmiCat.label}) · Mục tiêu ${m.targetKcal} kcal/ngày · ${m.targetProtein}g Đạm`, `Your quick profile: BMI ${m.bmi} (${m.bmiCat.label}) · Target ${m.targetKcal} kcal/day · ${m.targetProtein}g Protein`, `您的速算档案：BMI ${m.bmi} · 目标 ${m.targetKcal} kcal/天 · ${m.targetProtein}g 蛋白`, `내 프로필: BMI ${m.bmi} · 목표 ${m.targetKcal} kcal/일 · 단백질 ${m.targetProtein}g`, `あなたの設定：BMI ${m.bmi}・目標 ${m.targetKcal} kcal/日・P ${m.targetProtein}g`)
                : t5("Nhập chiều cao & cân nặng để biết ngay lượng Kcal/Đạm phù hợp và tự ghép bữa ăn sạch", "Enter height & weight to get your daily Kcal/Protein target and auto-plan meals", "输入身高体重即可获取每日热量与蛋白建议并一键配餐", "키와 몸무게를 입력해 일일 권장 칼로리와 맞춤 식단을 받아보세요", "身長・体重から1日の目標カロリーとおすすめ食事を提案")}
            </p>
          </div>
        </div>
        <button id="nbOpenQuickTdeeBtn" type="button" onclick="nbOpenQuickTdeeModal()"
          class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#234d38] px-4 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
          🧮 ${hasSaved ? t5("Xem / Chỉnh TDEE", "Edit BMI/TDEE", "查看/修改", "수정하기", "確認・編集") : t5("Tính BMI & TDEE ngay", "Calculate Now", "立即测算", "지금 계산하기", "今すぐ計算")}
        </button>
      </div>`;
  }

  function renderQuickTdeeModalContent() {
    const modal = document.getElementById("nbQuickTdeeModal");
    if (!modal) return;
    const m = computeMetrics(tdeeForm);
    const mealSlotKcal = Math.min(1200, Math.max(550, Math.round(m.targetKcal * 0.55)));

    modal.innerHTML = `
      <div class="w-full max-w-lg rounded-2xl border border-[#dce2d4] bg-[#fafaf5] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between gap-2 border-b border-[#e4eadc] pb-3">
          <div>
            <h3 class="text-base sm:text-lg font-extrabold text-[#173727]">🧮 ${t5("Tính nhanh BMI & TDEE (Mifflin-St Jeor)", "Quick BMI & TDEE Calculator", "快速 BMI & TDEE 计算器", "빠른 BMI & TDEE 계산기", "クイック BMI・TDEE 計算")}</h3>
            <p class="text-xs text-[#526348]">${t5("Chuẩn BMI Châu Á WHO · Tự đồng bộ vào Lập thực đơn", "WHO Asia-Pacific BMI · Syncs with Smart Meal Planner", "WHO 亚太 BMI 标准 · 一键同步至配餐", "WHO 아시아태평양 기준 · 식단 플래너 연동", "WHOアジア基準・ミールプランナー連携")}</p>
          </div>
          <button type="button" onclick="nbCloseQuickTdeeModal()" aria-label="Close"
            class="inline-flex size-10 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-sm font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">✕</button>
        </div>

        <!-- Form inputs -->
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Giới tính", "Gender", "性别", "성별", "性別")}</label>
            <select id="nbQtGender" onchange="nbUpdateQuickTdeeField('gender', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm text-[#173727]">
              <option value="female" ${tdeeForm.gender === "female" ? "selected" : ""}>${t5("Nữ", "Female", "女", "여성", "女性")}</option>
              <option value="male" ${tdeeForm.gender === "male" ? "selected" : ""}>${t5("Nam", "Male", "男", "남성", "男性")}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Tuổi", "Age", "年龄", "나이", "年齢")}</label>
            <input id="nbQtAge" type="number" min="14" max="95" value="${escHtml(tdeeForm.age)}" oninput="nbUpdateQuickTdeeField('age', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm tabular-nums">
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Chiều cao (cm)", "Height (cm)", "身高 (cm)", "키 (cm)", "身長 (cm)")}</label>
            <input id="nbQtHeight" type="number" min="120" max="230" value="${escHtml(tdeeForm.height)}" oninput="nbUpdateQuickTdeeField('height', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm tabular-nums">
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Cân nặng (kg)", "Weight (kg)", "体重 (kg)", "체중 (kg)", "体重 (kg)")}</label>
            <input id="nbQtWeight" type="number" min="30" max="220" value="${escHtml(tdeeForm.weight)}" oninput="nbUpdateQuickTdeeField('weight', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-sm tabular-nums">
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Mức vận động", "Activity Level", "运动强度", "활동량", "活動レベル")}</label>
            <select id="nbQtActivity" onchange="nbUpdateQuickTdeeField('activity', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-xs sm:text-sm text-[#173727]">
              <option value="1.2" ${Number(tdeeForm.activity) === 1.2 ? "selected" : ""}>${t5("Ít vận động (Văn phòng)", "Sedentary (Office)", "久坐办公", "좌식 생활", "デスクワーク")}</option>
              <option value="1.375" ${Number(tdeeForm.activity) === 1.375 ? "selected" : ""}>${t5("Nhẹ (1–3 buổi/tuần)", "Light (1–3 days/wk)", "轻度运动", "가벼운 운동", "軽い運動")}</option>
              <option value="1.55" ${Number(tdeeForm.activity) === 1.55 ? "selected" : ""}>${t5("Vừa (3–5 buổi/tuần)", "Moderate (3–5 days/wk)", "中度运动", "보통 운동", "中程度の運動")}</option>
              <option value="1.725" ${Number(tdeeForm.activity) === 1.725 ? "selected" : ""}>${t5("Năng động (6–7 buổi)", "Active (6–7 days/wk)", "高强度运动", "활동적", "活発")}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block font-semibold text-[#526348]">${t5("Mục tiêu", "Goal", "目标", "목표", "目標")}</label>
            <select id="nbQtGoal" onchange="nbUpdateQuickTdeeField('goal', this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 text-xs sm:text-sm text-[#173727]">
              <option value="lose" ${tdeeForm.goal === "lose" ? "selected" : ""}>${t5("Giảm cân nhẹ (−350 kcal)", "Fat Loss (−350 kcal)", "轻度减脂", "체중 감량", "ダイエット")}</option>
              <option value="maintain" ${tdeeForm.goal === "maintain" ? "selected" : ""}>${t5("Giữ dáng cân bằng", "Maintain Weight", "保持体形", "체중 유지", "現状維持")}</option>
              <option value="gain" ${tdeeForm.goal === "gain" ? "selected" : ""}>${t5("Tăng cơ (+300 kcal)", "Lean Muscle (+300 kcal)", "增肌塑形", "근육 증가", "筋力アップ")}</option>
            </select>
          </div>
        </div>

        <!-- Live Result Card -->
        <div id="nbQtResultBox" class="rounded-2xl border border-[#c6dcc8] bg-white p-4 space-y-3 tabular-nums">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-xs text-[#526348]">BMI:</span>
              <span id="nbQtBmiVal" class="ml-1 text-xl font-black text-[#173727]">${m.bmi}</span>
            </div>
            <span id="nbQtBmiCat" class="rounded-full border px-3 py-1 text-xs font-bold ${m.bmiCat.color}">${escHtml(m.bmiCat.label)}</span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl bg-[#f4f8f1] p-2.5">
              <p class="text-[10.5px] font-semibold text-[#526348]">TDEE</p>
              <p id="nbQtTdeeVal" class="text-sm sm:text-base font-extrabold text-[#173727]">${m.tdee}</p>
              <p class="text-[10px] text-[#6b7c63]">kcal/ngày</p>
            </div>
            <div class="rounded-xl bg-[#fff7ed] p-2.5 border border-[#fed7aa]">
              <p class="text-[10.5px] font-semibold text-[#c2410c]">${t5("Mục tiêu", "Target", "目标", "목표", "目標")}</p>
              <p id="nbQtTargetKcal" class="text-sm sm:text-base font-extrabold text-[#ea580c]">${m.targetKcal}</p>
              <p class="text-[10px] text-[#9a3412]">kcal/ngày</p>
            </div>
            <div class="rounded-xl bg-[#e8f5e9] p-2.5 border border-[#c8e6c9]">
              <p class="text-[10.5px] font-semibold text-[#234d38]">${t5("Đạm gợi ý", "Protein", "推荐蛋白", "권장 단백질", "推奨P")}</p>
              <p id="nbQtProteinVal" class="text-sm sm:text-base font-extrabold text-[#173727]">${m.targetProtein}g</p>
              <p class="text-[10px] text-[#43684f]">/ ngày</p>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap justify-end gap-2 pt-1">
          <button type="button" onclick="nbCloseQuickTdeeModal()" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#d8dfcf] bg-white px-4 text-xs font-bold text-[#526348] cursor-pointer">
            ${t5("Đóng", "Close", "关闭", "닫기", "閉じる")}
          </button>
          <button id="nbApplyTdeeToPlannerBtn" type="button" onclick="nbApplyQuickTdeeToPlanner(${mealSlotKcal})"
            class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#ea580c] px-5 text-xs font-extrabold text-white hover:bg-[#c2410c] cursor-pointer">
            ✨ ${t5(`Áp vào Lập thực đơn (~${mealSlotKcal} kcal)`, `Apply to Meal Planner (~${mealSlotKcal} kcal)`, `应用至智能配餐 (~${mealSlotKcal} kcal)`, `식단 플래너에 적용 (~${mealSlotKcal} kcal)`, `プランナーに適用 (~${mealSlotKcal} kcal)`)}
          </button>
        </div>
      </div>`;
  }

  window.nbOpenQuickTdeeModal = function () {
    let modal = document.getElementById("nbQuickTdeeModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "nbQuickTdeeModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.className = "fixed inset-0 z-[87] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs";
      modal.addEventListener("click", (e) => { if (e.target === modal) window.nbCloseQuickTdeeModal(); });
      document.body.appendChild(modal);
    }
    renderQuickTdeeModalContent();
  };

  window.nbCloseQuickTdeeModal = function () {
    const modal = document.getElementById("nbQuickTdeeModal");
    if (modal) modal.remove();
  };

  window.nbUpdateQuickTdeeField = function (field, val) {
    if (field === "gender" || field === "goal") tdeeForm[field] = String(val);
    else tdeeForm[field] = Number(val) || tdeeForm[field];
    saveTdeeProfile(tdeeForm);
    // Re-render only result box & apply button to keep input focus intact
    const m = computeMetrics(tdeeForm);
    const mealSlotKcal = Math.min(1200, Math.max(550, Math.round(m.targetKcal * 0.55)));
    const bmiEl = document.getElementById("nbQtBmiVal");
    const catEl = document.getElementById("nbQtBmiCat");
    const tdeeEl = document.getElementById("nbQtTdeeVal");
    const targetEl = document.getElementById("nbQtTargetKcal");
    const protEl = document.getElementById("nbQtProteinVal");
    const btnEl = document.getElementById("nbApplyTdeeToPlannerBtn");
    if (bmiEl) bmiEl.textContent = String(m.bmi);
    if (catEl) {
      catEl.textContent = m.bmiCat.label;
      catEl.className = `rounded-full border px-3 py-1 text-xs font-bold ${m.bmiCat.color}`;
    }
    if (tdeeEl) tdeeEl.textContent = String(m.tdee);
    if (targetEl) targetEl.textContent = String(m.targetKcal);
    if (protEl) protEl.textContent = `${m.targetProtein}g`;
    if (btnEl) {
      btnEl.setAttribute("onclick", `nbApplyQuickTdeeToPlanner(${mealSlotKcal})`);
      btnEl.textContent = `✨ ${t5(`Áp vào Lập thực đơn (~${mealSlotKcal} kcal)`, `Apply to Meal Planner (~${mealSlotKcal} kcal)`, `应用至智能配餐 (~${mealSlotKcal} kcal)`, `식단 플래너에 적용 (~${mealSlotKcal} kcal)`, `プランナーに適用 (~${mealSlotKcal} kcal)`)}`;
    }
  };

  window.nbApplyQuickTdeeToPlanner = function (kcalForPlanner) {
    const m = saveTdeeProfile(tdeeForm);
    window.nbCloseQuickTdeeModal();
    const goalMap = { lose: "lose", maintain: "balanced", gain: "muscle" };
    if (typeof window.nbUpdateMealPlanner === "function") {
      window.nbUpdateMealPlanner("targetKcal", Number(kcalForPlanner) || 900);
      window.nbUpdateMealPlanner("goal", goalMap[tdeeForm.goal] || "balanced");
    }
    if (typeof window.renderAll === "function") window.renderAll();
    const plannerEl = document.getElementById("nbBudgetPlannerCard");
    if (plannerEl && plannerEl.scrollIntoView) {
      plannerEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    toast(t5(`Đã lưu BMI ${m.bmi} · Mục tiêu ${m.targetKcal} kcal/ngày vào Lập thực đơn!`, `Saved BMI ${m.bmi} · Target ${m.targetKcal} kcal/day to Meal Planner!`, `已保存 BMI ${m.bmi} · 目标 ${m.targetKcal} kcal/天！`, `BMI ${m.bmi} · 목표 ${m.targetKcal} kcal 저장 완료!`, `BMI ${m.bmi}・目標 ${m.targetKcal} kcal を保存しました！`), "success");
  };

  // ---- 2. Best-Coupon Auto-Apply Engine on Cart & Checkout ------------------
  function isAutoCouponEnabled() {
    try { return localStorage.getItem(AUTO_COUPON_KEY) !== "0"; } catch (_) { return true; }
  }

  function findBestCouponForSubtotal(subtotal) {
    const st = getState();
    if (!st || subtotal <= 0) return null;
    const deleted = st.deletedCoupons || [];
    const active = (st.coupons || []).filter(c => c && c.active && !deleted.includes(c.code));
    const shipFee = Number((st.settings && st.settings.shipping_fee) ?? 30000);
    const freeMin = Number((st.settings && st.settings.free_shipping_min) ?? 300000);

    let best = null;
    active.forEach(c => {
      const minSub = Number(c.min_subtotal) || 0;
      if (subtotal < minSub) return;
      let saving = 0;
      if (c.kind === "freeship") saving = subtotal >= freeMin ? 0 : shipFee;
      else if (c.kind === "percent") saving = Math.min(subtotal, Math.round(subtotal * (Number(c.value) || 0) / 100));
      else if (c.kind === "fixed") saving = Math.min(subtotal, Number(c.value) || 0);
      if (saving > 0 && (!best || saving > best.saving)) {
        best = { code: c.code, kind: c.kind, saving, coupon: c };
      }
    });
    return best;
  }

  function buildBestCouponAutoBarHtml() {
    const st = getState();
    const items = typeof window.getCartItems === "function" ? window.getCartItems().filter(i => i.selected) : [];
    const subtotal = items.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    const best = findBestCouponForSubtotal(subtotal);
    if (!best) return "";
    const alreadyBest = st && st.coupon === best.code && st.couponInfo && st.couponInfo.ok;
    const autoOn = isAutoCouponEnabled();

    return `
      <div id="nbBestCouponAutoBar" class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#b7d9bc] bg-[#eef8ef] px-4 py-3 text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-base">🎟️</span>
          <div>
            <p class="font-extrabold text-[#173727]">
              ${alreadyBest
                ? t5(`Đang áp mã tốt nhất: ${best.code} (Tiết kiệm ${fmtMoney(best.saving)})`, `Best coupon active: ${best.code} (Save ${fmtMoney(best.saving)})`, `已应用最优券：${best.code}（省 ${fmtMoney(best.saving)}）`, `최적 쿠폰 적용 중: ${best.code} (${fmtMoney(best.saving)} 절약)`, `最適クーポン適用中：${best.code}（${fmtMoney(best.saving)}お得）`)
                : t5(`Tìm thấy mã tốt nhất: ${best.code} — Tiết kiệm ${fmtMoney(best.saving)}`, `Best coupon found: ${best.code} — Save ${fmtMoney(best.saving)}`, `发现最优券：${best.code} — 省 ${fmtMoney(best.saving)}`, `최적 쿠폰 발견: ${best.code} — ${fmtMoney(best.saving)} 절약`, `最適クーポン：${best.code}（${fmtMoney(best.saving)}お得）`)}
            </p>
            <label class="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-[#526348] cursor-pointer">
              <input type="checkbox" ${autoOn ? "checked" : ""} onchange="nbToggleAutoBestCoupon(this.checked)" class="size-3.5 accent-[#234d38]">
              <span>${t5("Tự động chọn mã giảm cao nhất", "Auto-apply highest discount coupon", "自动应用最高立减优惠券", "최대 할인 쿠폰 자동 적용", "最大割引クーポンを自動適用")}</span>
            </label>
          </div>
        </div>
        ${!alreadyBest ? `
          <button type="button" onclick="nbApplyBestCouponNow('${escHtml(best.code)}')"
            class="inline-flex min-h-[40px] items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
            ✨ ${t5(`Áp mã ${best.code}`, `Apply ${best.code}`, `使用 ${best.code}`, `${best.code} 적용`, `${best.code}を適用`)}
          </button>` : `<span class="rounded-full bg-[#234d38] px-3 py-1 text-[11px] font-bold text-white">✓ ${t5("Tối ưu", "Optimal", "最优", "최적", "最適")}</span>`}
      </div>`;
  }

  window.nbToggleAutoBestCoupon = function (checked) {
    try { localStorage.setItem(AUTO_COUPON_KEY, checked ? "1" : "0"); } catch (_) {}
    if (checked && typeof window.renderAll === "function") window.renderAll();
  };

  window.nbApplyBestCouponNow = function (code) {
    if (typeof window.nbM2ApplyBestCoupon === "function") {
      window.nbM2ApplyBestCoupon(code);
      return;
    }
    const st = getState();
    const c = ((st && st.coupons) || []).find(x => x && x.code === code);
    if (c && st) {
      st.coupon = c.code;
      st.couponInfo = Object.assign({ ok: true }, c);
      if (typeof window.renderAll === "function") window.renderAll();
    }
  };

  function maybeAutoApplyBestCoupon() {
    if (!isAutoCouponEnabled()) return;
    const st = getState();
    if (!st || (st.route !== "cart" && st.route !== "checkout")) return;
    if (st.coupon && st.couponInfo && st.couponInfo.ok) return;
    const items = typeof window.getCartItems === "function" ? window.getCartItems().filter(i => i.selected) : [];
    const subtotal = items.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    const best = findBestCouponForSubtotal(subtotal);
    if (best && best.coupon) {
      st.coupon = best.code;
      st.couponInfo = Object.assign({ ok: true }, best.coupon);
    }
  }

  // ---- 3. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    // Hydrate saved guest TDEE into guest profile once if empty
    if (tdeeForm && tdeeForm.tdee_kcal) {
      const st = getState();
      if (st && st.profile && !st.profile.tdee_kcal) {
        st.profile.tdee_kcal = tdeeForm.tdee_kcal;
        st.profile.target_kcal = tdeeForm.target_kcal;
      }
    }

    if (typeof window.renderShop === "function" && !window.renderShop.__nbQuickTdeePatched) {
      const origShop = window.renderShop;
      const wrappedShop = function () {
        const html = origShop.apply(this, arguments) || "";
        const strip = buildQuickTdeeBannerHtml();
        const anchor = '<div id="nbBudgetPlannerCard"';
        const idx = html.indexOf(anchor);
        if (idx !== -1) return html.slice(0, idx) + strip + "\n" + html.slice(idx);
        const gridAnchor = '<div id="nbMenuGridHeading"';
        const gIdx = html.indexOf(gridAnchor);
        if (gIdx !== -1) return html.slice(0, gIdx) + strip + "\n" + html.slice(gIdx);
        return strip + html;
      };
      wrappedShop.__nbQuickTdeePatched = true;
      window.renderShop = wrappedShop;
    }

    ["renderCart", "renderCheckout"].forEach(fnName => {
      if (typeof window[fnName] === "function" && !window[fnName].__nbBestCouponPatched) {
        const orig = window[fnName];
        const wrapped = function () {
          maybeAutoApplyBestCoupon();
          const html = orig.apply(this, arguments) || "";
          const bar = buildBestCouponAutoBarHtml();
          if (!bar) return html;
          const h1End = html.indexOf("</h1>");
          if (h1End !== -1) return html.slice(0, h1End + 5) + "\n" + bar + html.slice(h1End + 5);
          return bar + html;
        };
        wrapped.__nbBestCouponPatched = true;
        window[fnName] = wrapped;
      }
    });

    if (!window.__nbQuickTdeeEscBound) {
      window.__nbQuickTdeeEscBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && document.getElementById("nbQuickTdeeModal")) {
          window.nbCloseQuickTdeeModal();
        }
      });
    }
  }

  window.NBCouponQuickTdee = {
    computeMetrics,
    openTdeeModal: () => window.nbOpenQuickTdeeModal(),
    closeTdeeModal: () => window.nbCloseQuickTdeeModal(),
    findBestCouponForSubtotal
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
