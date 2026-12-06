/* ============================================================================
 * NourishBitfe Organics — Cycle 2: Food Diary Macro Analytics, TDEE Alerts,
 * Upgraded CSV Export & AI Nutrition Assistant (nb-food-diary-ai.js)
 *
 * Plug-and-play module that upgrades:
 *   1. Food Diary (nb2_food_log): Macro breakdown (Protein/Carb/Fat grams + %),
 *      TDEE surplus/deficit coaching alerts, 1-click gap-fill meal suggestions,
 *      and seamless guest localStorage draft fallback (100% Supabase RLS safe)
 *   2. exportDiaryCsv(): 5-language headers, macro %, TDEE summary footer,
 *      UTF-8 BOM + CSV formula injection guard
 *   3. AI Nutrition Assistant (submitAdviceChat): accent-free VN + 5-lang NLP,
 *      live catalog macro math, TDEE remaining gap, allergen-safe meal plans,
 *      and 1-click Add-to-Cart / Log-to-Diary / 3D Quick View action chips
 *   4. CustomEvents: nb:diary:macro-alert, nb:diary:exported, nb:ai:replied
 * ============================================================================ */
(function () {
  "use strict";

  const M2 = window.NBM2;
  if (!M2 || M2.modules.foodDiaryAi) return;
  M2.modules.foodDiaryAi = true;

  const GUEST_DIARY_KEY = "nb_m2_guest_diary_v1";
  const WATER_STORAGE_KEY = "nb_m2_water_v1";

  function loadWaterMap() {
    try { return JSON.parse(localStorage.getItem(WATER_STORAGE_KEY) || "{}") || {}; } catch (_) { return {}; }
  }

  function getWaterMl(dateStr) {
    const map = loadWaterMap();
    return Math.max(0, Number(map[dateStr]) || 0);
  }

  function getWaterTargetMl() {
    const h = M2.getHealthMetrics();
    const w = Number(h.weight) || 60;
    return Math.max(1800, Math.min(3500, Math.round((w * 35) / 50) * 50));
  }

  window.nbM2AdjustWater = function (deltaMl) {
    const date = (window.State && State.diaryDate) || todayStr();
    const map = loadWaterMap();
    const next = Math.max(0, Math.min(5000, (Number(map[date]) || 0) + Number(deltaMl || 0)));
    map[date] = next;
    try { localStorage.setItem(WATER_STORAGE_KEY, JSON.stringify(map)); } catch (_) {}
    const targetMl = getWaterTargetMl();
    const pct = Math.min(100, Math.round((next / targetMl) * 100));
    M2.emit3DEvent("nb:diary:hydration-updated", { date, ml: next, targetMl, pct });
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(`Đã cập nhật nước uống: ${next} / ${targetMl} ml (${pct}%)`, `Hydration updated: ${next} / ${targetMl} ml (${pct}%)`, `已更新饮水量：${next} / ${targetMl} ml（${pct}%）`, `수분 섭취 업데이트: ${next} / ${targetMl} ml (${pct}%)`, `水分摂取を更新：${next} / ${targetMl} ml（${pct}%）`),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function buildHydrationWidget(st) {
    const date = (window.State && State.diaryDate) || todayStr();
    const ml = getWaterMl(date);
    const targetMl = getWaterTargetMl();
    const pct = Math.min(100, Math.round((ml / targetMl) * 100));
    const glasses = Math.round(ml / 250);
    const targetGlasses = Math.max(6, Math.round(targetMl / 250));

    // Daily Clean-Eating Score (0-100): TDEE alignment (45) + Protein progress (35) + Hydration (20)
    const kcalScore = st.tot.kcal <= 0 ? 0 : (st.pct >= 80 && st.pct <= 110 ? 45 : Math.max(10, 45 - Math.round(Math.abs(st.pct - 95) * 0.5)));
    const proScore = st.targetPro > 0 ? Math.min(35, Math.round((st.tot.pro / st.targetPro) * 35)) : 0;
    const waterScore = Math.round((pct / 100) * 20);
    const cleanScore = Math.min(100, kcalScore + proScore + waterScore);

    const vnHour = new Date(Date.now() + 7 * 3600000).getUTCHours();
    const dayProgress = Math.max(0.15, Math.min(1, (vnHour - 6) / 15));
    const expectedMl = Math.round((targetMl * dayProgress) / 50) * 50;
    const paceTip = ml < expectedMl - 250
      ? M2.tr5(
        `Nhịp uống nước đang chậm hơn mục tiêu (~${expectedMl} ml lúc ${vnHour}h) — uống thêm 1 ly 250ml ngay nhé!`,
        `Slightly behind hydration pace (~${expectedMl} ml by ${vnHour}:00) — grab a 250ml glass now!`,
        `当前饮水进度略慢（${vnHour}点建议达 ${expectedMl} ml）— 建议现在补充一杯 250ml！`,
        `${vnHour}시 권장 수분량(~${expectedMl} ml)보다 조금 부족합니다 — 지금 250ml 한 잔 마셔보세요!`,
        `${vnHour}時の目安（約${expectedMl} ml）より少なめです — 今すぐ250ml飲みましょう！`
      )
      : M2.tr5(
        `Nhịp uống nước rất tốt! ${vnHour < 11 ? "Chuẩn bị bữa trưa giàu đạm lúc 11:30–12:30." : vnHour < 16 ? "Bữa phụ chiều nhẹ với hạt/trà không đường giúp giữ đường huyết ổn định." : "Ưu tiên bữa tối nhẹ trước 19:30 để ngủ sâu và tiêu hóa tốt."}`,
        `Great hydration pace! ${vnHour < 11 ? "Plan a high-protein lunch around 11:30–12:30." : vnHour < 16 ? "A light afternoon snack keeps blood sugar steady." : "Aim for a light dinner before 19:30 for restful sleep."}`,
        `饮水节奏很棒！${vnHour < 11 ? "建议 11:30–12:30 享用高蛋白午餐。" : vnHour < 16 ? "下午可加一份无糖坚果或绿茶稳定精力。" : "建议 19:30 前完成清淡晚餐助眠。"}`,
        `수분 섭취 페이스가 좋습니다! ${vnHour < 11 ? "11:30–12:30에 고단백 점심을 챙겨보세요." : vnHour < 16 ? "오후 가벼운 간식으로 에너지를 유지하세요." : "숙면을 위해 19:30 이전 가벼운 저녁을 권장합니다."}`,
        `良い水分ペースです！${vnHour < 11 ? "11:30〜12:30に高タンパクな昼食がおすすめです。" : vnHour < 16 ? "午後は無糖のお茶やナッツで集中力を維持しましょう。" : "質の良い睡眠のため19:30前の軽めな夕食がおすすめです。"}`
      );

    return `
      <div id="nbM2HydrationWidget" class="mt-4 rounded-2xl border border-[#cde3dc] bg-gradient-to-r from-[#f0f9f7] to-[#fafcf7] p-3.5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div class="flex items-center gap-2">
            <span class="font-bold text-[#173727]">💧 ${M2.tr5("Theo dõi Nước uống & Điểm Ăn Lành", "Hydration & Daily Clean-Eating Score", "饮水追踪与每日健康评分", "수분 섭취 & 클린 식단 점수", "水分トラッカー＆健康スコア")}</span>
            <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[11px] font-extrabold text-white tabular-nums">${M2.tr5("Điểm hôm nay:", "Score:", "今日评分:", "오늘 점수:", "本日スコア:")} ${cleanScore}/100</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="nbM2AdjustWater(-250)" class="rounded-lg border border-[#234d38]/30 bg-white px-2 py-1 text-[11px] font-bold text-[#234d38] hover:bg-[#edf2e7] cursor-pointer">−250ml</button>
            <button type="button" onclick="nbM2AdjustWater(250)" class="rounded-lg bg-[#0284c7] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#0369a1] cursor-pointer">+250ml 💧</button>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526348] mb-1.5 tabular-nums">
          <span><b class="text-[#0369a1]">${ml} ml</b> / ${targetMl} ml (${glasses}/${targetGlasses} ${M2.tr5("ly", "glasses", "杯", "잔", "杯")})</span>
          <span class="font-bold text-[#0369a1]">${pct}%</span>
        </div>
        <div class="nb-m2-progress-track">
          <div style="width:${pct}%;height:100%;border-radius:9999px;background:linear-gradient(90deg,#0284c7,#10b981);transition:width 260ms ease"></div>
        </div>
        <p id="nbM2MealTimingCoach" class="mt-2 text-[11px] text-[#234d38] font-medium">⏱️ ${paceTip}</p>
      </div>`;
  }

  function todayStr() {
    if (typeof window.nbTodayVN === "function") return window.nbTodayVN();
    const d = new Date(Date.now() + 7 * 3600000);
    return d.toISOString().slice(0, 10);
  }

  function isSignedIn() {
    return !!(window.State && window.State.signedIn);
  }

  function loadGuestDiary() {
    try {
      const arr = JSON.parse(localStorage.getItem(GUEST_DIARY_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function saveGuestDiary(rows) {
    try { localStorage.setItem(GUEST_DIARY_KEY, JSON.stringify(rows.slice(-200))); } catch (_) {}
  }

  function getActiveDiaryRows() {
    const date = (window.State && State.diaryDate) || todayStr();
    if (isSignedIn()) {
      return Array.isArray(State.diary) ? State.diary : [];
    }
    const localRows = loadGuestDiary().filter(r => r.log_date === date);
    if (window.State && (!State.diary || !State.diary.length) && localRows.length) {
      State.diary = localRows;
    }
    return Array.isArray(State.diary) && State.diary.length ? State.diary : localRows;
  }

  function computeDiaryStats(rows) {
    const tot = (rows || []).reduce((a, r) => {
      const q = Number(r.quantity) || 1;
      a.kcal += (Number(r.kcal) || 0) * q;
      a.pro += (Number(r.protein_g) || 0) * q;
      a.carb += (Number(r.carb_g) || 0) * q;
      a.fat += (Number(r.fat_g) || 0) * q;
      return a;
    }, { kcal: 0, pro: 0, carb: 0, fat: 0 });

    const pKcal = tot.pro * 4;
    const cKcal = tot.carb * 4;
    const fKcal = tot.fat * 9;
    const macroKcal = pKcal + cKcal + fKcal;
    const pPct = macroKcal > 0 ? Math.round((pKcal / macroKcal) * 100) : 0;
    const cPct = macroKcal > 0 ? Math.round((cKcal / macroKcal) * 100) : 0;
    const fPct = macroKcal > 0 ? Math.max(0, 100 - pPct - cPct) : 0;

    const health = M2.getHealthMetrics();
    const target = health.target || 1800;
    const goal = health.goal || "keep";
    const idealSplit = goal === "lose"
      ? { p: 35, c: 35, f: 30 }
      : goal === "gain"
        ? { p: 30, c: 45, f: 25 }
        : { p: 25, c: 45, f: 30 };

    const targetPro = Math.round((target * (idealSplit.p / 100)) / 4);
    const targetCarb = Math.round((target * (idealSplit.c / 100)) / 4);
    const targetFat = Math.round((target * (idealSplit.f / 100)) / 9);

    const pct = target > 0 ? Math.round((tot.kcal / target) * 100) : 0;
    const delta = Math.round(tot.kcal - target);
    let status = "empty";
    if (rows && rows.length > 0) {
      if (pct > 110) status = "over";
      else if (pct > 100) status = "slight_over";
      else if (pct >= 80) status = "optimal";
      else status = "under";
    }

    return {
      tot,
      pPct, cPct, fPct,
      idealSplit,
      target, targetPro, targetCarb, targetFat,
      pct, delta, remaining: Math.max(0, Math.round(target - tot.kcal)),
      status, health
    };
  }

  // Quick log product to diary (works for both Signed-in Supabase nb2_food_log AND guest draft)
  window.nbM2QuickLogProduct = async function (productId) {
    const p = (State.products || []).find(x => Number(x.id) === Number(productId));
    if (!p) return;
    const m = M2.getProductMacros(p);
    const date = State.diaryDate || todayStr();
    const mealType = typeof window.nbDefaultMealByHour === "function" ? window.nbDefaultMealByHour() : "lunch";
    const name = typeof window.pname === "function" ? window.pname(p) : p.name_vi;

    if (isSignedIn() && typeof window.nbAddDiary === "function") {
      await window.nbAddDiary({
        meal_type: mealType,
        name,
        product_id: p.id,
        quantity: 1,
        kcal: m.kcal,
        protein_g: m.protein,
        carb_g: m.carbs,
        fat_g: m.fat
      });
      return;
    }

    // Guest local draft (zero Supabase write, 100% RLS compliant)
    const all = loadGuestDiary();
    const item = {
      id: "local_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      log_date: date,
      meal_type: mealType,
      name,
      product_id: p.id,
      quantity: 1,
      kcal: m.kcal,
      protein_g: m.protein,
      carb_g: m.carbs,
      fat_g: m.fat,
      _local: true
    };
    all.push(item);
    saveGuestDiary(all);
    State.diary = all.filter(r => r.log_date === date);
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(
          `Đã ghi "${name}" vào nhật ký hôm nay (${m.kcal} kcal)!`,
          `Logged "${name}" to today's diary (${m.kcal} kcal)!`,
          `已将“${name}”记录到今日饮食日记（${m.kcal} 千卡）！`,
          `"${name}" (${m.kcal} kcal) 식단 일기에 기록되었습니다!`,
          `「${name}」（${m.kcal} kcal）を食事記録に追加しました！`
        ),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbM2DeleteLocalDiary = function (id) {
    const date = State.diaryDate || todayStr();
    const next = loadGuestDiary().filter(r => String(r.id) !== String(id));
    saveGuestDiary(next);
    State.diary = next.filter(r => r.log_date === date);
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function pickGapFillProducts(remainingKcal, remainingPro) {
    const health = M2.getHealthMetrics();
    const allergens = health.allergens || [];
    const avail = (State.products || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (Number(p.calories_kcal) || 0) > 0 &&
      !(Array.isArray(p.allergens_declared) && p.allergens_declared.some(a => allergens.includes(a)))
    );
    const fits = avail.filter(p => Number(p.calories_kcal) <= Math.max(250, remainingKcal + 80));
    const pool = fits.length ? fits : avail;
    return [...pool].sort((a, b) => {
      const ma = M2.getProductMacros(a), mb = M2.getProductMacros(b);
      const sa = (remainingPro > 15 ? ma.protein * 3 : 0) - Math.abs(ma.kcal - Math.min(remainingKcal, 480)) * 0.25;
      const sb = (remainingPro > 15 ? mb.protein * 3 : 0) - Math.abs(mb.kcal - Math.min(remainingKcal, 480)) * 0.25;
      return sb - sa;
    }).slice(0, 2);
  }

  window.exportWeeklyDiaryCsv = function () {
    const endDateStr = (window.State && State.diaryDate) || todayStr();
    const endObj = new Date(endDateStr + "T00:00:00Z");
    const allLogs = isSignedIn()
      ? (Array.isArray(window.State && State.diary7Days) ? State.diary7Days : (State.diary || []))
      : (Array.isArray(window.State && State.diary7Days) && State.diary7Days.length ? State.diary7Days : loadGuestDiary());
    const health = M2.getHealthMetrics();
    const target = health.target || 1800;

    const byDate = {};
    allLogs.forEach(r => {
      if (!r || !r.log_date) return;
      const q = Number(r.quantity) || 1;
      if (!byDate[r.log_date]) byDate[r.log_date] = { count: 0, kcal: 0, pro: 0, carb: 0, fat: 0 };
      byDate[r.log_date].count += 1;
      byDate[r.log_date].kcal += (Number(r.kcal) || 0) * q;
      byDate[r.log_date].pro += (Number(r.protein_g) || 0) * q;
      byDate[r.log_date].carb += (Number(r.carb_g) || 0) * q;
      byDate[r.log_date].fat += (Number(r.fat_g) || 0) * q;
    });

    const csvCell = v => {
      let s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const headers = [
      M2.tr5("Ngày", "Date", "日期", "날짜", "日付"),
      M2.tr5("Số món", "Entries", "记录数", "항목 수", "件数"),
      M2.tr5("Tổng Kcal", "Total Kcal", "总热量", "총 칼로리", "総カロリー"),
      M2.tr5("Đạm (g)", "Protein (g)", "蛋白质(g)", "단백질(g)", "タンパク質(g)"),
      M2.tr5("Carb (g)", "Carbs (g)", "碳水(g)", "탄수화물(g)", "炭水化物(g)"),
      M2.tr5("Béo (g)", "Fat (g)", "脂肪(g)", "지방(g)", "脂質(g)"),
      M2.tr5("% TDEE", "% TDEE", "TDEE 占比", "TDEE 비율", "TDEE比"),
      M2.tr5("Chênh lệch Kcal", "Kcal Delta", "热量差值", "칼로리 차이", "カロリー差")
    ];
    const lines = [headers.map(csvCell).join(",")];
    let activeDays = 0, sumKcal = 0, sumPro = 0, sumCarb = 0, sumFat = 0;

    for (let offset = 6; offset >= 0; offset--) {
      const iso = new Date(endObj.getTime() - offset * 86400000).toISOString().slice(0, 10);
      const rec = byDate[iso] || { count: 0, kcal: 0, pro: 0, carb: 0, fat: 0 };
      const kcal = Math.round(rec.kcal);
      const pct = target > 0 ? Math.round((kcal / target) * 100) : 0;
      const delta = kcal > 0 ? kcal - target : 0;
      if (kcal > 0) { activeDays++; sumKcal += kcal; sumPro += rec.pro; sumCarb += rec.carb; sumFat += rec.fat; }
      lines.push([iso, rec.count, kcal, +rec.pro.toFixed(1), +rec.carb.toFixed(1), +rec.fat.toFixed(1), `${pct}%`, kcal > 0 ? `${delta >= 0 ? "+" : ""}${delta}` : "0"].map(csvCell).join(","));
    }

    const avgKcal = activeDays ? Math.round(sumKcal / activeDays) : 0;
    const avgPro = activeDays ? +(sumPro / activeDays).toFixed(1) : 0;
    const avgCarb = activeDays ? +(sumCarb / activeDays).toFixed(1) : 0;
    const avgFat = activeDays ? +(sumFat / activeDays).toFixed(1) : 0;
    lines.push("");
    lines.push([
      M2.tr5("TRUNG BÌNH 7 NGÀY", "7-DAY AVERAGE", "7日均值", "7일 평균", "7日間平均"),
      `${activeDays}/7`,
      avgKcal, avgPro, avgCarb, avgFat,
      `${target > 0 ? Math.round((avgKcal / target) * 100) : 0}%`,
      `${avgKcal - target >= 0 ? "+" : ""}${avgKcal - target}`
    ].map(csvCell).join(","));

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nourishbitfe_diary_7days_${endDateStr}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    M2.emit3DEvent("nb:diary:weekly-exported", { endDate: endDateStr, activeDays, avgKcal, language: M2.lang() });
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5("Đã xuất báo cáo CSV tổng hợp 7 ngày!", "Exported 7-day weekly diary CSV!", "已导出7日饮食汇总 CSV！", "7일 식단 요약 CSV 내보내기 완료!", "7日間の食事サマリーCSVを出力しました！"),
        "success"
      );
    }
  };

  function build7DayTrendHtml(target) {
    const endDateStr = (window.State && State.diaryDate) || todayStr();
    const endObj = new Date(endDateStr + "T00:00:00Z");
    const allLogs = isSignedIn()
      ? (Array.isArray(window.State && State.diary7Days) ? State.diary7Days : (State.diary || []))
      : (Array.isArray(window.State && State.diary7Days) && State.diary7Days.length ? State.diary7Days : loadGuestDiary());

    const byDate = {};
    allLogs.forEach(r => {
      if (!r || !r.log_date) return;
      const q = Number(r.quantity) || 1;
      if (!byDate[r.log_date]) byDate[r.log_date] = { kcal: 0, pro: 0 };
      byDate[r.log_date].kcal += (Number(r.kcal) || 0) * q;
      byDate[r.log_date].pro += (Number(r.protein_g) || 0) * q;
    });

    const days = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(endObj.getTime() - offset * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const label = iso.slice(5); // MM-DD
      const rec = byDate[iso] || { kcal: 0, pro: 0 };
      days.push({ iso, label, kcal: Math.round(rec.kcal), pro: Math.round(rec.pro), isCurrent: iso === endDateStr });
    }

    const activeDays = days.filter(d => d.kcal > 0);
    const avgKcal = activeDays.length ? Math.round(activeDays.reduce((s, d) => s + d.kcal, 0) / activeDays.length) : 0;
    const avgPro = activeDays.length ? Math.round(activeDays.reduce((s, d) => s + d.pro, 0) / activeDays.length) : 0;
    const onTrackCount = days.filter(d => d.kcal >= target * 0.75 && d.kcal <= target * 1.1).length;
    const maxVal = Math.max(target * 1.2, ...days.map(d => d.kcal), 500);
    const targetBottomPct = Math.min(92, Math.max(10, Math.round((target / maxVal) * 70)));

    return `
      <div id="nbM2Diary7DayChart" class="mt-4 border-t border-[#e5eadf] pt-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-bold text-[#173727]">📊 ${M2.tr5("Xu hướng 7 ngày gần nhất (vs TDEE)", "7-Day Calorie Trend (vs TDEE)", "近7日热量趋势（对比 TDEE）", "최근 7일 칼로리 추이 (vs TDEE)", "直近7日間のカロリー推移（TDEE比）")}</span>
          <div class="flex flex-wrap items-center gap-2 text-[11px] text-[#526348] tabular-nums">
            <span>${M2.tr5("TB ngày:", "Daily avg:", "日均:", "일평균:", "1日平均:")} <b class="text-[#173727]">${avgKcal} kcal</b> · <b>${avgPro}g P</b></span>
            <span class="rounded-full bg-[#e8f5e9] px-2 py-0.5 font-bold text-[#234d38]">${M2.tr5(`Đạt chuẩn: ${onTrackCount}/7 ngày`, `On-track: ${onTrackCount}/7d`, `达标: ${onTrackCount}/7天`, `달성: ${onTrackCount}/7일`, `達成: ${onTrackCount}/7日`)}</span>
            <button type="button" onclick="exportWeeklyDiaryCsv()" class="rounded-full border border-[#234d38] bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer">↓ ${M2.tr5("CSV 7 ngày", "7d CSV", "7日CSV", "7일 CSV", "7日CSV")}</button>
          </div>
        </div>
        <div class="nb-m2-7day-wrap">
          <div class="nb-m2-7day-target-line" style="bottom:${targetBottomPct + 22}px" title="TDEE ${target} kcal"></div>
          ${days.map(d => {
            const hPct = d.kcal > 0 ? Math.max(8, Math.min(100, Math.round((d.kcal / maxVal) * 100))) : 0;
            const barColor = d.kcal > target * 1.1 ? "#dc2626" : (d.kcal >= target * 0.75 ? "#234d38" : "#d97706");
            return `
              <button type="button" onclick="if(typeof setDiaryDate==='function')setDiaryDate('${d.iso}')" class="nb-m2-7day-col" title="${d.iso}: ${d.kcal} kcal / ${d.pro}g P">
                <span class="text-[10px] font-bold tabular-nums ${d.isCurrent ? "text-[#ea580c]" : "text-[#526348]"}">${d.kcal || "—"}</span>
                <div class="nb-m2-7day-bar-track ${d.isCurrent ? "ring-2 ring-[#234d38]/40" : ""}">
                  <div class="nb-m2-7day-bar-fill" style="height:${hPct}%;background:${barColor}"></div>
                </div>
                <span class="text-[10px] tabular-nums ${d.isCurrent ? "font-extrabold text-[#173727]" : "text-[#526348]"}">${d.label}</span>
              </button>`;
          }).join("")}
        </div>
      </div>`;
  }

  function buildDiaryAnalyticsWidget() {
    const rows = getActiveDiaryRows();
    const st = computeDiaryStats(rows);
    const date = State.diaryDate || todayStr();
    const nameOf = typeof window.pname === "function" ? window.pname : (p => p.name_vi);

    M2.emit3DEvent("nb:diary:macro-alert", {
      date,
      kcal: Math.round(st.tot.kcal),
      protein: Math.round(st.tot.pro),
      carb: Math.round(st.tot.carb),
      fat: Math.round(st.tot.fat),
      target: st.target,
      pct: st.pct,
      delta: st.delta,
      status: st.status
    });

    let alertCls = "nb-m2-alert-ok";
    let alertTitle = "";
    let alertDesc = "";
    if (st.status === "empty") {
      alertCls = "nb-m2-alert-warn";
      alertTitle = M2.tr5("Chưa ghi nhận bữa ăn nào hôm nay", "No meals logged yet today", "今日暂未记录餐食", "오늘 기록된 식사가 없습니다", "本日の食事記録はまだありません");
      alertDesc = M2.tr5(
        `Mục tiêu hôm nay của bạn là ${st.target} kcal (${st.targetPro}g Đạm · ${st.targetCarb}g Carb · ${st.targetFat}g Béo). Hãy thêm nhanh 1 món bên dưới để bắt đầu theo dõi Macro!`,
        `Today's target is ${st.target} kcal (${st.targetPro}g P · ${st.targetCarb}g C · ${st.targetFat}g F). Quick-log a meal below to track your macros!`,
        `今日目标 ${st.target} 千卡（蛋白 ${st.targetPro}g · 碳水 ${st.targetCarb}g · 脂肪 ${st.targetFat}g）。点击下方快捷添加开始记录！`,
        `오늘 목표는 ${st.target} kcal (단백질 ${st.targetPro}g · 탄수화물 ${st.targetCarb}g · 지방 ${st.targetFat}g)입니다. 아래에서 빠르게 기록해 보세요!`,
        `本日の目標は ${st.target} kcal（P ${st.targetPro}g・C ${st.targetCarb}g・F ${st.targetFat}g）です。下から簡単に記録を始めましょう！`
      );
    } else if (st.status === "over") {
      alertCls = "nb-m2-alert-danger";
      alertTitle = M2.tr5(`Cảnh báo vượt TDEE (+${st.delta} kcal)`, `TDEE Surplus Alert (+${st.delta} kcal)`, `超出 TDEE 预警 (+${st.delta} 千卡)`, `TDEE 초과 경고 (+${st.delta} kcal)`, `TDEE超過アラート (+${st.delta} kcal)`);
      alertDesc = M2.tr5(
        `Bạn đã nạp ${Math.round(st.tot.kcal)} / ${st.target} kcal (${st.pct}%). Gợi ý: ưu tiên uống nước lọc/trà thảo mộc không đường và đi bộ nhẹ 25 phút để cân bằng năng lượng.`,
        `You logged ${Math.round(st.tot.kcal)} / ${st.target} kcal (${st.pct}%). Tip: hydrate with unsweetened herbal tea and add a 25-min brisk walk to balance intake.`,
        `当前已摄入 ${Math.round(st.tot.kcal)} / ${st.target} 千卡（${st.pct}%）。建议多喝无糖花草茶并散步 25 分钟平衡热量。`,
        `현재 ${Math.round(st.tot.kcal)} / ${st.target} kcal (${st.pct}%) 섭취했습니다. 무가당 허브티와 25분 가벼운 산책을 권장합니다.`,
        `${Math.round(st.tot.kcal)} / ${st.target} kcal（${st.pct}%）を摂取しました。無糖ハーブティーや25分の軽いウォーキングでバランスを整えましょう。`
      );
    } else if (st.status === "slight_over") {
      alertCls = "nb-m2-alert-warn";
      alertTitle = M2.tr5(`Sát ngưỡng TDEE (+${st.delta} kcal)`, `Slightly Above Target (+${st.delta} kcal)`, `略高于目标 (+${st.delta} 千卡)`, `목표치 소폭 초과 (+${st.delta} kcal)`, `目標をわずかに超過 (+${st.delta} kcal)`);
      alertDesc = M2.tr5(
        `Mức nạp ${st.pct}% vẫn trong vùng kiểm soát. Giữ bữa phụ nhẹ với rau xanh hoặc nước ép không đường nhé.`,
        `${st.pct}% of target is still manageable. Keep any remaining snack light and sugar-free.`,
        `当前达标率 ${st.pct}% 仍可控，后续加餐建议选择低卡无糖轻食。`,
        `${st.pct}% 수준으로 관리 가능합니다. 남은 간식은 가볍게 드세요.`,
        `${st.pct}%で管理可能な範囲です。間食は軽めで無糖のものをおすすめします。`
      );
    } else if (st.status === "optimal") {
      alertCls = "nb-m2-alert-ok";
      alertTitle = M2.tr5(`Tuyệt vời! Năng lượng trong vùng chuẩn TDEE (${st.pct}%)`, `On Track! Optimal TDEE Zone (${st.pct}%)`, `表现很棒！处于理想 TDEE 区间 (${st.pct}%)`, `완벽해요! 적정 TDEE 구간 (${st.pct}%)`, `素晴らしい！理想的なTDEEゾーン (${st.pct}%)`);
      alertDesc = M2.tr5(
        `Còn lại ${st.remaining} kcal dự phòng. Tỉ lệ Macro hiện tại: ${st.pPct}% Đạm · ${st.cPct}% Carb · ${st.fPct}% Béo.`,
        `${st.remaining} kcal buffer left. Current macro split: ${st.pPct}% P · ${st.cPct}% C · ${st.fPct}% F.`,
        `剩余 ${st.remaining} 千卡空间。当前三大营养素占比：蛋白 ${st.pPct}% · 碳水 ${st.cPct}% · 脂肪 ${st.fPct}%。`,
        `여유 열량 ${st.remaining} kcal 남음. 현재 비율: 단백질 ${st.pPct}% · 탄수화물 ${st.cPct}% · 지방 ${st.fPct}%.`,
        `残り ${st.remaining} kcal。現在のPFCバランス：P ${st.pPct}%・C ${st.cPct}%・F ${st.fPct}%。`
      );
    } else {
      alertCls = "nb-m2-alert-warn";
      alertTitle = M2.tr5(`Đang thiếu ${st.remaining} kcal so với mục tiêu TDEE`, `${st.remaining} kcal Remaining to TDEE Goal`, `距离 TDEE 目标还差 ${st.remaining} 千卡`, `TDEE 목표까지 ${st.remaining} kcal 부족`, `TDEE目標まで残り ${st.remaining} kcal`);
      alertDesc = M2.tr5(
        `Nạp quá ít năng lượng có thể gây mệt mỏi và mất cơ. Cần bổ sung thêm khoảng ${Math.max(0, Math.round(st.targetPro - st.tot.pro))}g Đạm từ thực đơn bên dưới.`,
        `Eating too little can reduce energy and lean mass. Consider adding ~${Math.max(0, Math.round(st.targetPro - st.tot.pro))}g Protein from the suggestions below.`,
        `热量缺口过大易疲劳，建议从下方推荐中补充约 ${Math.max(0, Math.round(st.targetPro - st.tot.pro))}g 优质蛋白。`,
        `열량이 너무 부족하면 피로할 수 있습니다. 아래 추천 메뉴로 단백질 약 ${Math.max(0, Math.round(st.targetPro - st.tot.pro))}g을 보충해 보세요.`,
        `摂取不足は疲労の原因になります。下のおすすめからタンパク質約${Math.max(0, Math.round(st.targetPro - st.tot.pro))}gを補いましょう。`
      );
    }

    const gapItems = st.remaining >= 120 ? pickGapFillProducts(st.remaining, Math.max(0, st.targetPro - st.tot.pro)) : [];
    const guestNote = !isSignedIn() && rows.some(r => r._local)
      ? `<p class="mt-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">${M2.tr5("Đang lưu bản nháp cục bộ (trình duyệt). Đăng nhập để đồng bộ lên Supabase nb2_food_log.", "Saved in local browser draft. Sign in to sync with Supabase nb2_food_log.", "当前保存在浏览器本地草稿，登录后可同步至云端。", "브라우저 임시 저장 중입니다. 로그인하면 클라우드에 동기화됩니다.", "ローカル下書き保存中です。ログインするとクラウド同期されます。")}</p>`
      : "";

    const localRowsHtml = (!isSignedIn() && rows.some(r => r._local))
      ? `
        <div class="mt-3 space-y-1.5 border-t border-[#e5eadf] pt-3">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#526348]">${M2.tr5("Món vừa ghi nhanh hôm nay", "Quick-logged items today", "今日快捷记录", "오늘 빠른 기록 항목", "本日のクイック記録")}</p>
          ${rows.filter(r => r._local).map(r => `
            <div class="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#e3e7db] px-3 py-2 text-xs">
              <div class="min-w-0">
                <span class="font-semibold text-[#173727] truncate block">${M2.escHtml(r.name)}</span>
                <span class="text-[11px] text-[#526348] tabular-nums">${Math.round(r.kcal)} kcal · P ${Math.round(r.protein_g)}g · C ${Math.round(r.carb_g)}g · F ${Math.round(r.fat_g)}g</span>
              </div>
              <button type="button" onclick="nbM2DeleteLocalDiary('${M2.escHtml(r.id)}')" class="shrink-0 rounded-lg border border-red-200 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer">×</button>
            </div>`).join("")}
        </div>` : "";

    return `
      <div id="nbM2DiaryAnalytics" class="nb-m2-panel mt-5 p-4 sm:p-5">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 class="text-sm sm:text-base font-bold text-[#173727] font-heading">
            ${M2.tr5("Phân tích Macro (Đạm / Carb / Béo) & Cảnh báo TDEE", "Macro Breakdown (P / C / F) & TDEE Coaching", "三大营养素分析与 TDEE 预警", "탄단지 매크로 분석 & TDEE 코칭", "PFCマクロ分析＆TDEEコーチング")}
          </h2>
          <button type="button" onclick="exportDiaryCsv()" class="nb-m2-chip nb-m2-chip-active text-[11px]">
            ↓ ${M2.tr5("Xuất báo cáo CSV chuẩn Macro", "Export Macro CSV Report", "导出营养素 CSV 报表", "매크로 CSV 리포트 내보내기", "PFCレポートCSV出力")}
          </button>
        </div>

        <div class="nb-m2-alert-card ${alertCls} mb-4">
          <p class="font-bold">${alertTitle}</p>
          <p class="mt-0.5 text-xs">${alertDesc}</p>
        </div>

        <!-- Stacked Macro Split Bar -->
        <div class="mb-3">
          <div class="flex items-center justify-between text-[11px] font-semibold text-[#526348] mb-1.5 tabular-nums">
            <span>${M2.tr5("Tỉ lệ Macro thực tế", "Actual Macro Split", "实际营养占比", "실제 탄단지 비율", "実際のPFC比率")}</span>
            <span>${M2.tr5("Chuẩn mục tiêu", "Ideal Split", "推荐比例", "권장 비율", "推奨比率")}: ${st.idealSplit.p}% P · ${st.idealSplit.c}% C · ${st.idealSplit.f}% F</span>
          </div>
          <div class="nb-m2-macro-bar" role="img" aria-label="Macro distribution bar">
            <div class="nb-m2-macro-p" style="width:${st.pPct}%"></div>
            <div class="nb-m2-macro-c" style="width:${st.cPct}%"></div>
            <div class="nb-m2-macro-f" style="width:${st.fPct}%"></div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs tabular-nums">
          <div class="nb-metric-card-3d rounded-2xl p-3 border border-[#e3e7db] bg-white">
            <div class="flex items-center justify-between">
              <span class="font-bold text-[#234d38]">● ${M2.tr5("Chất đạm (Protein)", "Protein", "蛋白质", "단백질", "タンパク質")}</span>
              <span class="font-extrabold text-[#234d38]">${st.pPct}%</span>
            </div>
            <p class="mt-1 text-base font-extrabold text-[#173727]">${Math.round(st.tot.pro)}g <span class="text-xs font-normal text-[#526348]">/ ${st.targetPro}g</span></p>
          </div>
          <div class="nb-metric-card-3d rounded-2xl p-3 border border-[#e3e7db] bg-white">
            <div class="flex items-center justify-between">
              <span class="font-bold text-[#b45309]">● ${M2.tr5("Tinh bột (Carb)", "Carbs", "碳水化合物", "탄수화물", "炭水化物")}</span>
              <span class="font-extrabold text-[#b45309]">${st.cPct}%</span>
            </div>
            <p class="mt-1 text-base font-extrabold text-[#173727]">${Math.round(st.tot.carb)}g <span class="text-xs font-normal text-[#526348]">/ ${st.targetCarb}g</span></p>
          </div>
          <div class="nb-metric-card-3d rounded-2xl p-3 border border-[#e3e7db] bg-white">
            <div class="flex items-center justify-between">
              <span class="font-bold text-[#0369a1]">● ${M2.tr5("Chất béo (Fat)", "Fat", "优质脂肪", "지방", "脂質")}</span>
              <span class="font-extrabold text-[#0369a1]">${st.fPct}%</span>
            </div>
            <p class="mt-1 text-base font-extrabold text-[#173727]">${Math.round(st.tot.fat)}g <span class="text-xs font-normal text-[#526348]">/ ${st.targetFat}g</span></p>
          </div>
        </div>

        ${gapItems.length ? `
          <div class="mt-4 border-t border-[#e5eadf] pt-3.5">
            <p class="text-xs font-bold text-[#173727] mb-2">
              ${M2.tr5(`Gợi ý bù món vừa khít ${st.remaining} kcal còn lại:`, `Suggested meals fitting your remaining ${st.remaining} kcal:`, `契合剩余 ${st.remaining} 千卡的推荐餐品：`, `남은 ${st.remaining} kcal에 딱 맞는 추천 메뉴:`, `残り ${st.remaining} kcal に合うおすすめメニュー:`)}
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${gapItems.map(p => {
                const m = M2.getProductMacros(p);
                return `
                  <div class="flex items-center justify-between gap-2 rounded-2xl border border-[#dce2d4] bg-white p-2.5">
                    <div class="min-w-0">
                      <p class="text-xs font-bold text-[#173727] truncate">${M2.escHtml(nameOf(p))}</p>
                      <p class="text-[11px] text-[#526348] tabular-nums">${m.kcal} kcal · ${m.protein}g P · ${m.carbs}g C · ${m.fat}g F</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" onclick="nbM2QuickLogProduct(${p.id})" class="rounded-xl bg-[#e8f5e9] px-2.5 py-1.5 text-[11px] font-bold text-[#234d38] hover:bg-[#d1ebd5] cursor-pointer">+ ${M2.tr5("Ghi", "Log", "记录", "기록", "記録")}</button>
                      <button type="button" onclick="addToCart(${p.id}, 1)" class="rounded-xl bg-[#234d38] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#173727] cursor-pointer">+ ${M2.tr5("Giỏ", "Bag", "加购", "담기", "追加")}</button>
                    </div>
                  </div>`;
              }).join("")}
            </div>
          </div>` : ""}

        ${buildHydrationWidget(st)}
        ${build7DayTrendHtml(st.target)}
        ${localRowsHtml}
        ${guestNote}
      </div>`;
  }

  // Enhanced AI Nutrition Reply Engine (5 languages + accent-free VN + live catalog + TDEE gap)
  function buildSmartAiReply(rawQuestion) {
    const qNorm = M2.stripVN(rawQuestion).trim();
    const qRaw = String(rawQuestion || "").trim().toLowerCase();

    // Handle casual greetings & polite acknowledgments cleanly without dumping a 3-dish table
    const isGreetingOnly = /^(?:(?:xin )?chao(?: ban| shop| ad| nhe| a| em| anh| chi)?|alo+|hi+|hello+|hey+|good (?:morning|afternoon|evening)|cam on(?: ban| shop| nhieu)?|thanks?(?: you)?|ok(?:e|i|la)?|tam biet|bye+|你好|您好|谢谢|안녕(?:하세요)?|감사(?:합니다)?|こんにちは|おはよう|こんばんは|ありがとう)$/.test(qNorm) ||
      /^(?:chao|hi|hello|hey)\b[^a-z0-9]*(?:ban|shop|ad|moi nguoi)?[!?. ]*$/.test(qNorm);
    if (isGreetingOnly) {
      const targetKcal = (M2.getHealthMetrics().target || 1800);
      const replyGreeting = {
        vi: `<p class="font-bold text-[#234d38]">🌿 Xin chào bạn! Mình là Trợ lý Dinh dưỡng NourishBitfe Organics.</p><p class="mt-1 text-xs text-[#526348]">Mình có thể gợi ý thực đơn theo mục tiêu của bạn (hiện tại ~<b>${targetKcal} kcal/ngày</b>): thử hỏi <i>"Gợi ý món giảm cân dưới 300 kcal"</i>, <i>"Món giàu đạm tăng cơ"</i>, hoặc <i>"Lập thực đơn 3 bữa hôm nay"</i> nhé!</p>`,
        en: `<p class="font-bold text-[#234d38]">🌿 Hello! I'm the NourishBitfe Organics Nutrition Assistant.</p><p class="mt-1 text-xs text-[#526348]">I can recommend meals tailored to your goal (~<b>${targetKcal} kcal/day</b>): try asking <i>"Fat-loss meals under 300 kcal"</i>, <i>"High-protein dishes"</i>, or <i>"Plan 3 meals for today"</i>!</p>`,
        zh: `<p class="font-bold text-[#234d38]">🌿 您好！我是 NourishBitfe Organics 营养助手。</p><p class="mt-1 text-xs text-[#526348]">可根据您的目标（约 <b>${targetKcal} 千卡/天</b>）推荐餐单，欢迎提问减脂、增肌或纯素搭配！</p>`,
        ko: `<p class="font-bold text-[#234d38]">🌿 안녕하세요! NourishBitfe Organics 영양 어시스턴트입니다.</p><p class="mt-1 text-xs text-[#526348]">목표(약 <b>${targetKcal} kcal/일</b>)에 맞춰 감량·고단백·비건 식단을 추천해 드릴 수 있어요!</p>`,
        ja: `<p class="font-bold text-[#234d38]">🌿 こんにちは！NourishBitfe Organics 栄養アシスタントです。</p><p class="mt-1 text-xs text-[#526348]">目標（約 <b>${targetKcal} kcal/日</b>）に合わせて、減量・高タンパク・ヴィーガン食をご提案できます！</p>`
      };
      M2.emit3DEvent("nb:ai:replied", { intent: "greeting", recommendedIds: [], totalKcal: 0, language: M2.lang() });
      return replyGreeting;
    }

    const health = M2.getHealthMetrics();
    const diaryStats = computeDiaryStats(getActiveDiaryRows());
    const allergens = health.allergens || [];

    const avail = (State.products || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      !(Array.isArray(p.allergens_declared) && p.allergens_declared.some(a => allergens.includes(a)))
    );

    let intent = "balanced";
    if (/(giam can|giam mo|it calo|an kieng|diet|lose|fat loss|low cal|减脂|减肥|低卡|다이어트|감량|저칼로리|減量|ダイエット|低カロリー)/.test(qNorm + " " + qRaw)) {
      intent = "lose";
    } else if (/(tang co|tap gym|tap ta|giau dam|protein|muscle|bulk|workout|增肌|高蛋白|健身|근육|단백질|헬스|筋肉|高タンパク|筋トレ)/.test(qNorm + " " + qRaw)) {
      intent = "muscle";
    } else if (/(keto|low carb|it tinh bot|khong duong|tieu duong|sugar free|diabetic|生酮|低碳|无糖|키토|저탄수|무설탕|ケト|低糖質|無糖)/.test(qNorm + " " + qRaw)) {
      intent = "keto";
    } else if (/(chay|vegan|plant|detox|chat xo|thanh dam|rau cu|素食|纯素|排毒|비건|채식|디톡스|ヴィーガン|植物性|デトックス)/.test(qNorm + " " + qRaw)) {
      intent = "vegan";
    } else if (/(hom nay|tdee|nhat ky|con bao nhieu|bu calo|today|diary|remaining|plan|thuc don|今日|今天|计划|오늘|식단|今日|プラン)/.test(qNorm + " " + qRaw)) {
      intent = "tdee_plan";
    } else if (/(re|tiet kiem|budget|cheap|gia tot|便宜|划算|가성비|저렴|コスパ|安い)/.test(qNorm + " " + qRaw)) {
      intent = "budget";
    }

    let picks = [];
    if (intent === "lose") {
      picks = [...avail].sort((a, b) => (M2.getProductMacros(a).kcal || 999) - (M2.getProductMacros(b).kcal || 999)).slice(0, 3);
    } else if (intent === "muscle") {
      picks = [...avail].sort((a, b) => M2.getProductMacros(b).protein - M2.getProductMacros(a).protein).slice(0, 3);
    } else if (intent === "keto") {
      picks = [...avail].sort((a, b) => M2.getProductMacros(a).carbs - M2.getProductMacros(b).carbs).slice(0, 3);
    } else if (intent === "vegan") {
      const veg = avail.filter(p => !/(ca hoi|salmon|uc ga|chicken|tom|shrimp|thit|beef|pork|trung|egg)/i.test(M2.stripVN(p.name_vi + " " + p.ingredients_vi)));
      picks = (veg.length ? veg : avail).slice(0, 3);
    } else if (intent === "budget") {
      picks = [...avail].sort((a, b) => M2.effectivePrice(a) - M2.effectivePrice(b)).slice(0, 3);
    } else if (intent === "tdee_plan") {
      picks = pickGapFillProducts(diaryStats.remaining || 600, Math.max(20, diaryStats.targetPro - diaryStats.tot.pro));
      if (picks.length < 2) picks = avail.slice(0, 3);
    } else {
      // Try keyword match against catalog first
      const kwMatches = avail.filter(p => {
        const idx = M2.stripVN([p.name_vi, p.name_en, p.ingredients_vi, p.ingredients_en].join(" "));
        const tokens = qNorm.split(" ").filter(w => w.length >= 2);
        return tokens.some(t => idx.includes(t));
      });
      picks = (kwMatches.length ? kwMatches : avail).slice(0, 3);
    }

    const totKcal = picks.reduce((s, p) => s + M2.getProductMacros(p).kcal, 0);
    const totPro = picks.reduce((s, p) => s + M2.getProductMacros(p).protein, 0);
    const totCarb = picks.reduce((s, p) => s + M2.getProductMacros(p).carbs, 0);
    const totFat = picks.reduce((s, p) => s + M2.getProductMacros(p).fat, 0);
    const ids = picks.map(p => p.id);

    const renderCards = (langCode) => {
      const nameFor = (p) => {
        if (langCode === "ja") return p.name_ja || p.name_en || p.name_vi;
        if (langCode === "ko") return p.name_ko || p.name_en || p.name_vi;
        if (langCode === "zh") return p.name_zh || p.name_en || p.name_vi;
        if (langCode === "en") return p.name_en || p.name_vi;
        return p.name_vi;
      };
      const lblBag = { vi: "+ Giỏ", en: "+ Bag", zh: "+ 加购", ko: "+ 담기", ja: "+ カート" }[langCode];
      const lblLog = { vi: "+ Nhật ký", en: "+ Diary", zh: "+ 日记", ko: "+ 일기", ja: "+ 記録" }[langCode];
      const lbl3d = { vi: "3D", en: "3D", zh: "3D", ko: "3D", ja: "3D" }[langCode];
      const lblAll = {
        vi: "Thêm cả thực đơn gợi ý vào giỏ",
        en: "Add entire suggested plan to bag",
        zh: "一键加购整套推荐餐单",
        ko: "추천 식단 전체 장바구니 담기",
        ja: "おすすめプランをまとめてカートへ"
      }[langCode];

      return `
        <div class="mt-2.5 space-y-2">
          ${picks.map(p => {
            const m = M2.getProductMacros(p);
            return `
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce2d4] bg-white/95 px-3 py-2 text-xs">
                <div class="min-w-0">
                  <p class="font-bold text-[#173727] truncate">${M2.escHtml(nameFor(p))}</p>
                  <p class="text-[11px] text-[#526348] tabular-nums">${m.kcal} kcal · ${m.protein}g P · ${m.carbs}g C · ${m.fat}g F · <b class="text-[#ea580c]">${M2.fmtMoney(M2.effectivePrice(p))}</b></p>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" onclick="openQuickView(${p.id})" class="rounded-lg border border-[#dce2d4] px-2 py-1 text-[10px] font-bold text-[#234d38] hover:bg-[#f4f7ef] cursor-pointer">${lbl3d}</button>
                  <button type="button" onclick="nbM2QuickLogProduct(${p.id})" class="rounded-lg bg-[#e8f5e9] px-2 py-1 text-[10px] font-bold text-[#234d38] hover:bg-[#d1ebd5] cursor-pointer">${lblLog}</button>
                  <button type="button" onclick="addToCart(${p.id}, 1)" class="rounded-lg bg-[#234d38] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#173727] cursor-pointer">${lblBag}</button>
                </div>
              </div>`;
          }).join("")}
          ${ids.length > 1 ? `
            <button type="button" onclick="nbAddPlan([${ids.join(",")}]);nbTriggerCartBump();" class="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
              + ${lblAll} (${totKcal} kcal · ${Math.round(totPro)}g P)
            </button>` : ""}
        </div>`;
    };

    const goalMap = {
      lose: { vi: "Giảm cân / Thâm hụt Calo", en: "Fat Loss / Calorie Deficit", zh: "减脂低卡", ko: "체지방 감량 / 저칼로리", ja: "減量・低カロリー" },
      muscle: { vi: "Tăng cơ / Giàu Đạm", en: "Muscle Building / High Protein", zh: "增肌高蛋白", ko: "근육 증가 / 고단백", ja: "筋力アップ・高タンパク" },
      keto: { vi: "Keto / Ít tinh bột", en: "Keto / Low-Carb", zh: "生酮低碳", ko: "키토 / 저탄수화물", ja: "ケト・低糖質" },
      vegan: { vi: "Thuần thực vật / Thanh lọc", en: "Plant-Based / Detox", zh: "纯素轻食 / 排毒", ko: "식물성 / 디톡스", ja: "プラントベース・デトックス" },
      tdee_plan: { vi: "Bù năng lượng chuẩn TDEE hôm nay", en: "Today's TDEE Gap Plan", zh: "今日 TDEE 热量补齐", ko: "오늘의 TDEE 맞춤 식단", ja: "本日のTDEEバランス調整" },
      budget: { vi: "Tiết kiệm tối ưu dinh dưỡng", en: "Budget-Friendly Clean Eating", zh: "高性价比健康餐", ko: "가성비 클린 식단", ja: "コスパ重視クリーン食事" },
      balanced: { vi: "Cân bằng dinh dưỡng Hữu cơ", en: "Balanced Organic Nutrition", zh: "均衡有机营养", ko: "균형 잡힌 유기농 식단", ja: "バランス重視オーガニック" }
    }[intent];

    const summaryLine = {
      vi: `<p class="font-bold text-[#234d38]">🌿 Phân tích AI · Mục tiêu: ${goalMap.vi}</p><p class="mt-1 text-xs text-[#526348]">Hồ sơ của bạn: mục tiêu <b>${health.target || 1800} kcal/ngày</b> · Nhật ký hôm nay còn trống <b>${diaryStats.remaining} kcal</b>. Tổng combo gợi ý: <b>${totKcal} kcal</b> (${Math.round(totPro)}g Đạm · ${Math.round(totCarb)}g Carb · ${Math.round(totFat)}g Béo).</p>`,
      en: `<p class="font-bold text-[#234d38]">🌿 AI Analysis · Focus: ${goalMap.en}</p><p class="mt-1 text-xs text-[#526348]">Your profile: <b>${health.target || 1800} kcal/day</b> goal · <b>${diaryStats.remaining} kcal</b> left in today's diary. Suggested set totals <b>${totKcal} kcal</b> (${Math.round(totPro)}g P · ${Math.round(totCarb)}g C · ${Math.round(totFat)}g F).</p>`,
      zh: `<p class="font-bold text-[#234d38]">🌿 AI 营养分析 · 目标：${goalMap.zh}</p><p class="mt-1 text-xs text-[#526348]">您的档案：每日目标 <b>${health.target || 1800} 千卡</b> · 今日剩余 <b>${diaryStats.remaining} 千卡</b>。推荐组合总计 <b>${totKcal} 千卡</b>（蛋白 ${Math.round(totPro)}g · 碳水 ${Math.round(totCarb)}g · 脂肪 ${Math.round(totFat)}g）。</p>`,
      ko: `<p class="font-bold text-[#234d38]">🌿 AI 영양 분석 · 목표: ${goalMap.ko}</p><p class="mt-1 text-xs text-[#526348]">내 프로필: 일일 목표 <b>${health.target || 1800} kcal</b> · 오늘 남은 열량 <b>${diaryStats.remaining} kcal</b>. 추천 조합 합계: <b>${totKcal} kcal</b> (단백질 ${Math.round(totPro)}g · 탄수화물 ${Math.round(totCarb)}g · 지방 ${Math.round(totFat)}g).</p>`,
      ja: `<p class="font-bold text-[#234d38]">🌿 AI栄養分析・テーマ：${goalMap.ja}</p><p class="mt-1 text-xs text-[#526348]">プロフィール：目標 <b>${health.target || 1800} kcal/日</b>・本日の残り <b>${diaryStats.remaining} kcal</b>。提案セット合計 <b>${totKcal} kcal</b>（P ${Math.round(totPro)}g・C ${Math.round(totCarb)}g・F ${Math.round(totFat)}g）。</p>`
    };

    M2.emit3DEvent("nb:ai:replied", { intent, recommendedIds: ids, totalKcal: totKcal, language: M2.lang() });

    return {
      vi: summaryLine.vi + renderCards("vi"),
      en: summaryLine.en + renderCards("en"),
      zh: summaryLine.zh + renderCards("zh"),
      ko: summaryLine.ko + renderCards("ko"),
      ja: summaryLine.ja + renderCards("ja")
    };
  }

  window.nbM2QuickLogPlan = async function (ids) {
    if (!Array.isArray(ids) || !ids.length) return;
    for (let i = 0; i < ids.length; i++) {
      await window.nbM2QuickLogProduct(ids[i]);
    }
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(`Đã ghi trọn bộ ${ids.length} bữa vào Nhật ký hôm nay!`, `Logged all ${ids.length} meals to today's diary!`, `已将全部 ${ids.length} 餐记录到今日饮食日记！`, `오늘 식단 일기에 ${ids.length}끼 모두 기록했습니다!`, `${ids.length}食すべてを本日の食事記録に追加しました！`),
        "success"
      );
    }
  };

  window.nbM2GenerateDayPlan = function (goalKey) {
    const goal = goalKey || "keep";
    const health = M2.getHealthMetrics();
    const targetKcal = health.target || (goal === "lose" ? 1500 : goal === "gain" ? 2300 : 1850);
    const allergens = health.allergens || [];
    const avail = ((window.State && State.products) || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (Number(p.calories_kcal) || 0) > 0 &&
      !(Array.isArray(p.allergens_declared) && p.allergens_declared.some(a => allergens.includes(a)))
    );
    if (!avail.length) return;

    const byCat = {
      light: avail.filter(p => p.category !== "meals").sort((a, b) => M2.getProductMacros(a).kcal - M2.getProductMacros(b).kcal),
      meals: avail.filter(p => p.category === "meals")
    };
    const scoreMeal = (p) => {
      const m = M2.getProductMacros(p);
      if (goal === "lose") return m.protein * 1.5 + m.fiber * 2 - m.kcal * 0.08;
      if (goal === "gain") return m.protein * 3 + m.kcal * 0.05;
      return m.protein * 2 + m.fiber * 1.5;
    };
    const sortedMeals = [...(byCat.meals.length ? byCat.meals : avail)].sort((a, b) => scoreMeal(b) - scoreMeal(a));
    const breakfast = byCat.light[0] || sortedMeals[2] || sortedMeals[0];
    const lunch = sortedMeals[0] || avail[0];
    const dinner = sortedMeals.find(p => p.id !== lunch.id && p.id !== breakfast.id) || avail.find(p => p.id !== lunch.id) || lunch;
    const plan = [
      { slot: { vi: "Bữa sáng", en: "Breakfast", zh: "早餐", ko: "아침", ja: "朝食" }, p: breakfast },
      { slot: { vi: "Bữa trưa", en: "Lunch", zh: "午餐", ko: "점심", ja: "昼食" }, p: lunch },
      { slot: { vi: "Bữa tối", en: "Dinner", zh: "晚餐", ko: "저녁", ja: "夕食" }, p: dinner }
    ];
    const ids = plan.map(x => x.p.id);
    const totKcal = plan.reduce((s, x) => s + M2.getProductMacros(x.p).kcal, 0);
    const totPro = plan.reduce((s, x) => s + M2.getProductMacros(x.p).protein, 0);
    const totCarb = plan.reduce((s, x) => s + M2.getProductMacros(x.p).carbs, 0);
    const totFat = plan.reduce((s, x) => s + M2.getProductMacros(x.p).fat, 0);

    const gTitle = {
      lose: { vi: "Thực đơn 3 bữa Giảm cân chuẩn TDEE", en: "3-Meal TDEE Fat-Loss Day Plan", zh: "TDEE 三餐减脂计划", ko: "TDEE 3끼 감량 식단 플랜", ja: "TDEE 3食減量プラン" },
      gain: { vi: "Thực đơn 3 bữa Tăng cơ giàu Đạm", en: "3-Meal High-Protein Muscle Day Plan", zh: "高蛋白三餐增肌计划", ko: "고단백 3끼 증량 식단 플랜", ja: "高タンパク3食増量プラン" },
      keep: { vi: "Thực đơn 3 bữa Cân bằng Hữu cơ", en: "3-Meal Balanced Organic Day Plan", zh: "均衡有机三餐计划", ko: "균형 잡힌 유기농 3끼 플랜", ja: "バランス有機3食プラン" }
    }[goal];

    const renderLangPlan = (lc) => {
      const nm = p => ({ vi: p.name_vi, en: p.name_en, zh: p.name_zh, ko: p.name_ko, ja: p.name_ja }[lc] || p.name_vi);
      const lblCart = { vi: "+ Thêm cả 3 bữa vào giỏ", en: "+ Add all 3 meals to bag", zh: "+ 一键加购三餐", ko: "+ 3끼 모두 장바구니 담기", ja: "+ 3食まとめてカートへ" }[lc];
      const lblDiary = { vi: "+ Ghi cả 3 bữa vào Nhật ký", en: "+ Log all 3 meals to Diary", zh: "+ 一键记入饮食日记", ko: "+ 3끼 모두 일기에 기록", ja: "+ 3食まとめて記録" }[lc];
      return `
        <div class="space-y-2">
          <p class="font-bold text-[#234d38]">🗓️ ${gTitle[lc]} (${targetKcal} kcal)</p>
          <p class="text-xs text-[#526348] tabular-nums">${totKcal} kcal · ${Math.round(totPro)}g P · ${Math.round(totCarb)}g C · ${Math.round(totFat)}g F</p>
          <div class="space-y-1.5">
            ${plan.map(({ slot, p }) => {
              const m = M2.getProductMacros(p);
              return `<div class="flex items-center justify-between gap-2 rounded-xl border border-[#dce2d4] bg-white px-3 py-2 text-xs">
                <span class="truncate"><b class="text-[#234d38]">${slot[lc]}:</b> ${M2.escHtml(nm(p))}</span>
                <span class="shrink-0 text-[11px] text-[#526348] tabular-nums">${m.kcal} kcal · ${m.protein}g P</span>
              </div>`;
            }).join("")}
          </div>
          <div class="flex flex-wrap gap-2 pt-1">
            <button type="button" onclick="nbAddPlan([${ids.join(",")}]);nbTriggerCartBump();" class="flex-1 rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">${lblCart}</button>
            <button type="button" onclick="nbM2QuickLogPlan([${ids.join(",")}])" class="flex-1 rounded-xl bg-[#e8f5e9] border border-[#234d38]/30 px-3 py-2 text-xs font-bold text-[#234d38] hover:bg-[#d1ebd5] cursor-pointer">${lblDiary}</button>
          </div>
        </div>`;
    };

    State.adviceMessages.push({
      role: "user",
      vi: gTitle.vi, en: gTitle.en, zh: gTitle.zh, ko: gTitle.ko, ja: gTitle.ja
    });
    State.adviceMessages.push({
      role: "assistant",
      vi: renderLangPlan("vi"),
      en: renderLangPlan("en"),
      zh: renderLangPlan("zh"),
      ko: renderLangPlan("ko"),
      ja: renderLangPlan("ja")
    });
    M2.emit3DEvent("nb:ai:day-plan", { goal, targetKcal, totalKcal: totKcal, itemIds: ids });
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbM2GenerateBudgetPlan = function (budgetVnd) {
    const budget = Number(budgetVnd) || 250000;
    const health = M2.getHealthMetrics();
    const allergens = health.allergens || [];
    const avail = ((window.State && State.products) || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (Number(p.calories_kcal) || 0) > 0 &&
      !(Array.isArray(p.allergens_declared) && p.allergens_declared.some(a => allergens.includes(a)))
    );
    if (!avail.length) return;

    // Sort by best protein-per-VND / value under budget
    const sorted = [...avail].sort((a, b) => M2.effectivePrice(a) - M2.effectivePrice(b));
    const picked = [];
    let runningCost = 0;
    for (let i = 0; i < sorted.length && picked.length < 3; i++) {
      const price = M2.effectivePrice(sorted[i]);
      if (runningCost + price <= budget || picked.length === 0) {
        picked.push(sorted[i]);
        runningCost += price;
      }
    }
    while (picked.length < Math.min(3, sorted.length)) {
      const next = sorted.find(p => !picked.some(x => x.id === p.id));
      if (!next) break;
      picked.push(next);
      runningCost += M2.effectivePrice(next);
    }

    const ids = picked.map(p => p.id);
    const totKcal = picked.reduce((s, p) => s + M2.getProductMacros(p).kcal, 0);
    const totPro = picked.reduce((s, p) => s + M2.getProductMacros(p).protein, 0);
    const remaining = Math.max(0, budget - runningCost);

    const renderLangBudget = (lc) => {
      const nm = p => ({ vi: p.name_vi, en: p.name_en, zh: p.name_zh, ko: p.name_ko, ja: p.name_ja }[lc] || p.name_vi);
      const title = {
        vi: `💰 Thực đơn tiết kiệm trong ngân sách ${M2.fmtMoney(budget)}`,
        en: `💰 Budget Meal Plan under ${M2.fmtMoney(budget)}`,
        zh: `💰 ${M2.fmtMoney(budget)} 预算内高性价比餐单`,
        ko: `💰 ${M2.fmtMoney(budget)} 예산 가성비 식단`,
        ja: `💰 ${M2.fmtMoney(budget)}以内のコスパ食事プラン`
      }[lc];
      const sub = {
        vi: `Tổng chi phí: <b>${M2.fmtMoney(runningCost)}</b> (dư ${M2.fmtMoney(remaining)}) · ${totKcal} kcal · ${Math.round(totPro)}g Đạm`,
        en: `Total cost: <b>${M2.fmtMoney(runningCost)}</b> (${M2.fmtMoney(remaining)} saved) · ${totKcal} kcal · ${Math.round(totPro)}g P`,
        zh: `总花费：<b>${M2.fmtMoney(runningCost)}</b>（余 ${M2.fmtMoney(remaining)}）· ${totKcal} 千卡 · ${Math.round(totPro)}g 蛋白`,
        ko: `총 비용: <b>${M2.fmtMoney(runningCost)}</b> (${M2.fmtMoney(remaining)} 절약) · ${totKcal} kcal · 단백질 ${Math.round(totPro)}g`,
        ja: `合計金額：<b>${M2.fmtMoney(runningCost)}</b>（残高 ${M2.fmtMoney(remaining)}）・${totKcal} kcal・P ${Math.round(totPro)}g`
      }[lc];
      const lblCart = { vi: "+ Thêm cả bộ vào giỏ", en: "+ Add plan to bag", zh: "+ 一键加购", ko: "+ 전체 장바구니 담기", ja: "+ まとめてカートへ" }[lc];
      const lblDiary = { vi: "+ Ghi vào Nhật ký", en: "+ Log to Diary", zh: "+ 记入日记", ko: "+ 일기에 기록", ja: "+ 記録に追加" }[lc];
      return `
        <div class="space-y-2">
          <p class="font-bold text-[#234d38]">${title}</p>
          <p class="text-xs text-[#526348] tabular-nums">${sub}</p>
          <div class="space-y-1.5">
            ${picked.map(p => `<div class="flex items-center justify-between gap-2 rounded-xl border border-[#dce2d4] bg-white px-3 py-2 text-xs"><span class="truncate font-semibold text-[#173727]">${M2.escHtml(nm(p))}</span><span class="shrink-0 text-[11px] font-bold text-[#ea580c] tabular-nums">${M2.fmtMoney(M2.effectivePrice(p))}</span></div>`).join("")}
          </div>
          <div class="flex flex-wrap gap-2 pt-1">
            <button type="button" onclick="nbAddPlan([${ids.join(",")}]);nbTriggerCartBump();" class="flex-1 rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">${lblCart}</button>
            <button type="button" onclick="nbM2QuickLogPlan([${ids.join(",")}])" class="flex-1 rounded-xl bg-[#e8f5e9] border border-[#234d38]/30 px-3 py-2 text-xs font-bold text-[#234d38] hover:bg-[#d1ebd5] cursor-pointer">${lblDiary}</button>
          </div>
        </div>`;
    };

    State.adviceMessages.push({
      role: "user",
      vi: `Gợi ý thực đơn dưới ${M2.fmtMoney(budget)}`,
      en: `Suggest a meal plan under ${M2.fmtMoney(budget)}`,
      zh: `推荐 ${M2.fmtMoney(budget)} 以内的餐单`,
      ko: `${M2.fmtMoney(budget)} 이하 식단 추천`,
      ja: `${M2.fmtMoney(budget)}以内のプランを提案`
    });
    State.adviceMessages.push({
      role: "assistant",
      vi: renderLangBudget("vi"),
      en: renderLangBudget("en"),
      zh: renderLangBudget("zh"),
      ko: renderLangBudget("ko"),
      ja: renderLangBudget("ja")
    });
    M2.emit3DEvent("nb:ai:budget-plan", { budgetVnd: budget, totalCost: runningCost, totalKcal: totKcal, itemIds: ids });
    if (typeof window.renderAll === "function") window.renderAll();
  };

  // ---- Quick Allergy & Health Goal Card for Account Page (renderAccount) ----
  const M2_ALLERGEN_LIST = [
    { id: "seafood", vi: "Hải sản", en: "Seafood", zh: "海鲜", ko: "해산물", ja: "魚介類" },
    { id: "nuts", vi: "Các loại hạt", en: "Nuts", zh: "坚果", ko: "견과류", ja: "ナッツ類" },
    { id: "dairy", vi: "Sữa / Bơ sữa", en: "Dairy", zh: "乳制品", ko: "유제품", ja: "乳製品" },
    { id: "gluten", vi: "Gluten", en: "Gluten", zh: "麸质", ko: "글루텐", ja: "グルテン" },
    { id: "soy", vi: "Đậu nành", en: "Soy", zh: "大豆", ko: "대두", ja: "大豆" },
    { id: "egg", vi: "Trứng", en: "Eggs", zh: "蛋类", ko: "달걀", ja: "卵" }
  ];

  window.nbM2ToggleAccountAllergen = function (key) {
    const h = M2.getHealthMetrics();
    const cur = Array.isArray(h.allergens) ? [...h.allergens] : [];
    const idx = cur.indexOf(key);
    if (idx >= 0) cur.splice(idx, 1);
    else cur.push(key);
    M2.saveQuickHealth({
      height: h.height || 168,
      weight: h.weight || 60,
      bmi: h.bmi || 21.3,
      tdee: h.tdee || 1950,
      target: h.target || 1800,
      goal: h.goal || "keep",
      allergens: cur,
      updatedAt: Date.now()
    });
    M2.emit3DEvent("nb:health:allergens-updated", { allergens: cur });
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(`Đã cập nhật hồ sơ dị ứng (${cur.length} mục) — tự động bảo vệ Giỏ hàng & AI!`, `Updated allergy profile (${cur.length} item(s)) — Cart & AI protected!`, `已更新过敏原档案（${cur.length}项）— 自动守护购物车与AI推荐！`, `알레르기 프로필 업데이트 완료 (${cur.length}개) — 장바구니 및 AI 연동됨!`, `アレルギー設定を更新（${cur.length}件）— カート＆AIに即時反映！`),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function buildAccountHealthCard() {
    const h = M2.getHealthMetrics();
    const active = Array.isArray(h.allergens) ? h.allergens : [];
    const st = computeDiaryStats(getActiveDiaryRows());
    const date = (window.State && State.diaryDate) || todayStr();
    const ml = getWaterMl(date);
    const targetMl = getWaterTargetMl();
    const wPct = Math.min(100, Math.round((ml / targetMl) * 100));
    const kcalScore = st.tot.kcal <= 0 ? 0 : (st.pct >= 80 && st.pct <= 110 ? 45 : Math.max(10, 45 - Math.round(Math.abs(st.pct - 95) * 0.5)));
    const proScore = st.targetPro > 0 ? Math.min(35, Math.round((st.tot.pro / st.targetPro) * 35)) : 0;
    const cleanScore = Math.min(100, kcalScore + proScore + Math.round((wPct / 100) * 20));

    return `
      <div id="nbM2AccountHealthCard" class="nb-m2-panel mt-6 p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
          <div>
            <h2 class="text-sm font-bold text-[#173727]">🛡️ ${M2.tr5("Hồ Sơ Dị Ứng & Mục Tiêu Dinh Dưỡng Nhanh", "Quick Allergy Shield & Nutrition Profile", "过敏原防护与快捷营养档案", "빠른 알레르기 방패 & 영양 프로필", "クイック・アレルゲン保護＆栄養プロフィール")}</h2>
            <p class="text-[11px] text-[#526348]">${M2.tr5(`BMI ${h.bmi || "—"} · Mục tiêu ${h.target || 1800} kcal/ngày · Điểm Ăn Lành hôm nay: ${cleanScore}/100`, `BMI ${h.bmi || "—"} · Target ${h.target || 1800} kcal/day · Today's Score: ${cleanScore}/100`, `BMI ${h.bmi || "—"} · 每日目标 ${h.target || 1800} 千卡 · 今日健康分：${cleanScore}/100`, `BMI ${h.bmi || "—"} · 일일 목표 ${h.target || 1800} kcal · 오늘 점수: ${cleanScore}/100`, `BMI ${h.bmi || "—"}・目標 ${h.target || 1800} kcal/日・本日スコア: ${cleanScore}/100`)}</p>
          </div>
          <span class="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-bold text-[#234d38]">${M2.tr5(`Đang tránh: ${active.length}`, `Avoiding: ${active.length}`, `已排除: ${active.length}`, `제외 중: ${active.length}`, `除外中: ${active.length}`)}</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${M2_ALLERGEN_LIST.map(a => {
            const on = active.includes(a.id);
            const lbl = M2.tr5(a.vi, a.en, a.zh, a.ko, a.ja);
            return `<button type="button" onclick="nbM2ToggleAccountAllergen('${a.id}')" data-active="${on}" class="nb-m2-chip nb-m2-chip-accent text-[11px]">${on ? "🛡️ " : "+ "}${M2.escHtml(lbl)}</button>`;
          }).join("")}
        </div>
      </div>`;
  }

  function installDiaryAiHooks() {
    // 1. Upgrade renderDiary to inject Macro Analytics & TDEE Coaching right after header summary
    if (typeof window.renderDiary === "function" && !window.renderDiary.__m2Patched) {
      const origRenderDiary = window.renderDiary;
      const wrappedRenderDiary = function () {
        const html = origRenderDiary.apply(this, arguments) || "";
        const widget = buildDiaryAnalyticsWidget();
        // Insert right after the top summary ring grid (or after first <p> subtitle)
        const anchor = "<!-- Thẻ tóm tắt tổng kết hôm nay";
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          return html.slice(0, idx) + widget + "\n" + html.slice(idx);
        }
        return widget + html;
      };
      wrappedRenderDiary.__m2Patched = true;
      window.renderDiary = wrappedRenderDiary;
    }

    // 2. Upgrade exportDiaryCsv() with 5-language headers, macro %, and TDEE summary footer
    if (typeof window.exportDiaryCsv === "function" && !window.exportDiaryCsv.__m2Patched) {
      const wrappedExportCsv = function () {
        const rows = getActiveDiaryRows();
        if (!rows || !rows.length) {
          if (typeof window.showNotice === "function") {
            window.showNotice(
              M2.tr5("Ngày này chưa có món ăn nào trong nhật ký để xuất CSV.", "No entries logged for this date to export.", "该日期暂无记录可导出 CSV。", "이 날짜에 내보낼 식단 기록이 없습니다.", "この日の食事記録はありません。"),
              "No entries logged for this date to export.",
              true
            );
          }
          return;
        }
        const st = computeDiaryStats(rows);
        const date = State.diaryDate || todayStr();
        const csvCell = v => {
          let s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
          if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
          return `"${s.replace(/"/g, '""')}"`;
        };
        const headers = [
          M2.tr5("Ngày", "Date", "日期", "날짜", "日付"),
          M2.tr5("Bữa ăn", "Meal", "餐次", "식사", "食事"),
          M2.tr5("Tên món", "Food Item", "菜品名称", "메뉴명", "食品名"),
          M2.tr5("Số lượng", "Qty", "数量", "수량", "数量"),
          M2.tr5("Tổng Kcal", "Total Kcal", "总热量(kcal)", "총 칼로리", "総カロリー"),
          M2.tr5("Đạm (g)", "Protein (g)", "蛋白质(g)", "단백질(g)", "タンパク質(g)"),
          M2.tr5("Carb (g)", "Carbs (g)", "碳水(g)", "탄수화물(g)", "炭水化物(g)"),
          M2.tr5("Béo (g)", "Fat (g)", "脂肪(g)", "지방(g)", "脂質(g)"),
          M2.tr5("Tỉ lệ P/C/F", "P/C/F Ratio", "三大营养比例", "탄단지 비율", "PFC比率")
        ];
        const mealMap = {
          breakfast: M2.tr5("Bữa sáng", "Breakfast", "早餐", "아침", "朝食"),
          lunch: M2.tr5("Bữa trưa", "Lunch", "午餐", "점심", "昼食"),
          dinner: M2.tr5("Bữa tối", "Dinner", "晚餐", "저녁", "夕食"),
          snack: M2.tr5("Bữa phụ", "Snack", "加餐", "간식", "間食")
        };

        const lines = [headers.map(csvCell).join(",")];
        rows.forEach(r => {
          const q = Number(r.quantity) || 1;
          const k = Math.round((Number(r.kcal) || 0) * q);
          const p = +(Number(r.protein_g || 0) * q).toFixed(1);
          const c = +(Number(r.carb_g || 0) * q).toFixed(1);
          const f = +(Number(r.fat_g || 0) * q).toFixed(1);
          const mk = p * 4 + c * 4 + f * 9;
          const ratio = mk > 0 ? `${Math.round((p * 4 / mk) * 100)}%/${Math.round((c * 4 / mk) * 100)}%/${Math.max(0, 100 - Math.round((p * 4 / mk) * 100) - Math.round((c * 4 / mk) * 100))}%` : "0%/0%/0%";
          lines.push([
            r.log_date || date,
            mealMap[r.meal_type] || r.meal_type || "",
            r.name || "",
            q,
            k, p, c, f, ratio
          ].map(csvCell).join(","));
        });

        // Summary & TDEE Variance Footer
        lines.push("");
        lines.push([
          date,
          M2.tr5("TỔNG NGÀY", "DAILY TOTAL", "当日总计", "일일 합계", "1日合計"),
          `${rows.length} ${M2.tr5("món", "items", "项", "개", "品")}`,
          "",
          Math.round(st.tot.kcal),
          +st.tot.pro.toFixed(1),
          +st.tot.carb.toFixed(1),
          +st.tot.fat.toFixed(1),
          `${st.pPct}%/${st.cPct}%/${st.fPct}%`
        ].map(csvCell).join(","));
        lines.push([
          date,
          M2.tr5("MỤC TIÊU TDEE", "TDEE TARGET", "TDEE 目标", "TDEE 목표", "TDEE目標"),
          `${st.pct}% (${st.delta >= 0 ? "+" : ""}${st.delta} kcal)`,
          "",
          st.target,
          st.targetPro,
          st.targetCarb,
          st.targetFat,
          `${st.idealSplit.p}%/${st.idealSplit.c}%/${st.idealSplit.f}%`
        ].map(csvCell).join(","));

        const csvContent = "\uFEFF" + lines.join("\r\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `nourishbitfe_diary_macro_${date}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        M2.emit3DEvent("nb:diary:exported", { date, rowCount: rows.length, totalKcal: Math.round(st.tot.kcal), language: M2.lang() });
        if (typeof window.showToast === "function") {
          window.showToast(
            M2.tr5("Đã xuất báo cáo CSV đầy đủ Macro & TDEE!", "Exported Macro & TDEE CSV report!", "已导出含营养素与 TDEE 汇总的 CSV 报表！", "매크로 및 TDEE 요약 CSV 리포트 내보내기 완료!", "PFC・TDEE集計付きCSVを出力しました！"),
            "success"
          );
        }
      };
      wrappedExportCsv.__m2Patched = true;
      window.exportDiaryCsv = wrappedExportCsv;
    }

    // 3. Upgrade submitAdviceChat with smart intent-aware 5-lang catalog + TDEE assistant
    if (typeof window.submitAdviceChat === "function" && !window.submitAdviceChat.__m2Patched) {
      const wrappedSubmitAdvice = function (e) {
        if (e && e.preventDefault) e.preventDefault();
        const inp = document.getElementById("adviceInput");
        if (!inp) return;
        const q = (inp.value || "").trim().slice(0, 300);
        if (!q) return;
        inp.value = "";
        State.adviceMessages.push({
          role: "user",
          vi: M2.escHtml(q),
          en: M2.escHtml(q),
          zh: M2.escHtml(q),
          ko: M2.escHtml(q),
          ja: M2.escHtml(q)
        });
        const reply = buildSmartAiReply(q);
        State.adviceMessages.push({
          role: "assistant",
          vi: reply.vi,
          en: reply.en,
          zh: reply.zh,
          ko: reply.ko,
          ja: reply.ja
        });
        if (typeof window.renderAll === "function") window.renderAll();
      };
      wrappedSubmitAdvice.__m2Patched = true;
      window.submitAdviceChat = wrappedSubmitAdvice;
    }

    // 4. Enhance renderAdvice with 1-Tap 3-Meal TDEE Day Planner strip
    if (typeof window.renderAdvice === "function" && !window.renderAdvice.__m2Patched) {
      const origRenderAdvice = window.renderAdvice;
      const wrappedRenderAdvice = function () {
        const html = origRenderAdvice.apply(this, arguments) || "";
        const plannerStrip = `
          <div id="nbM2AiQuickPlanner" class="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[#dce2d4] bg-[#fafcf7] p-3">
            <span class="text-[11px] font-bold text-[#173727]">🗓️ ${M2.tr5("Lập thực đơn 3 bữa 1 chạm:", "1-Tap 3-Meal Day Plan:", "一键生成三餐计划:", "원터치 3끼 식단:", "ワンタップ3食プラン:")}</span>
            <button type="button" onclick="nbM2GenerateDayPlan('lose')" class="nb-m2-chip text-[11px]">🥗 ${M2.tr5("3 bữa Giảm cân", "Fat-Loss 3 Meals", "减脂三餐", "감량 3끼", "減量3食")}</button>
            <button type="button" onclick="nbM2GenerateDayPlan('gain')" class="nb-m2-chip text-[11px]">💪 ${M2.tr5("3 bữa Tăng cơ", "Muscle 3 Meals", "增肌三餐", "증량 3끼", "増量3食")}</button>
            <button type="button" onclick="nbM2GenerateDayPlan('keep')" class="nb-m2-chip text-[11px]">🌿 ${M2.tr5("3 bữa Cân bằng", "Balanced 3 Meals", "均衡三餐", "균형 3끼", "バランス3食")}</button>
            <button id="nbM2BudgetPlanBtn" type="button" onclick="nbM2GenerateBudgetPlan(250000)" class="nb-m2-chip nb-m2-chip-accent text-[11px]">💰 ${M2.tr5("Tiết kiệm ≤250k", "Budget ≤250k", "省钱 ≤250k", "가성비 ≤250k", "節約 ≤250k")}</button>
          </div>`;
        const formAnchor = '<form onsubmit="submitAdviceChat(event)"';
        const idx = html.indexOf(formAnchor);
        if (idx !== -1) {
          return html.slice(0, idx) + plannerStrip + "\n" + html.slice(idx);
        }
        return html + plannerStrip;
      };
      wrappedRenderAdvice.__m2Patched = true;
      window.renderAdvice = wrappedRenderAdvice;
    }

    // 5. Enhance renderAccount with Quick Allergy Shield & Nutrition Summary Card
    if (typeof window.renderAccount === "function" && !window.renderAccount.__m2Patched) {
      const origAccount = window.renderAccount;
      const wrappedAccount = function () {
        const html = origAccount.apply(this, arguments) || "";
        const card = buildAccountHealthCard();
        const h1End = html.indexOf("</h1>");
        if (h1End !== -1) {
          const headerDivEnd = html.indexOf("</div>", h1End);
          if (headerDivEnd !== -1) {
            return html.slice(0, headerDivEnd + 6) + "\n" + card + html.slice(headerDivEnd + 6);
          }
        }
        return card + html;
      };
      wrappedAccount.__m2Patched = true;
      window.renderAccount = wrappedAccount;
    }
  }

  M2.buildSmartAiReply = buildSmartAiReply;
  M2.generateDayPlan = window.nbM2GenerateDayPlan;
  M2.generateBudgetPlan = window.nbM2GenerateBudgetPlan;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installDiaryAiHooks);
  } else {
    installDiaryAiHooks();
  }
})();
