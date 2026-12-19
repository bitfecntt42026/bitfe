// === features/nb-food-diary-ai.js ===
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
    if (typeof window.nbComputeDailyTargets === "function") {
      return window.nbComputeDailyTargets(h).waterMl;
    }
    const w = Number(h.weight) || 60;
    return Math.max(1500, Math.min(3500, Math.round((w * 33) / 50) * 50));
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

    const stObj = (typeof State !== "undefined" && State) ? State : (window.State || {});
    const rawHealth = (stObj.health && (stObj.health.target || stObj.health.tdee || stObj.health.weight || stObj.health.weight_kg))
      ? stObj.health
      : ((stObj.healthResult && (stObj.healthResult.target || stObj.healthResult.tdee || stObj.healthResult.weight || stObj.healthResult.weight_kg)) ? stObj.healthResult : null);
    const health = M2.getHealthMetrics();
    const mergedWeight = Number((rawHealth && (rawHealth.weight || rawHealth.weight_kg)) || (health && (health.weight || health.weight_kg)) || (stObj.profile && stObj.profile.weight_kg) || 0) || 0;
    const target = Number((rawHealth && rawHealth.target) || health.target) || 1800;
    const goal = (rawHealth && rawHealth.goal) || health.goal || "keep";
    const idealSplit = goal === "lose"
      ? { p: 35, c: 35, f: 30 }
      : goal === "gain"
        ? { p: 30, c: 45, f: 25 }
        : { p: 25, c: 45, f: 30 };

    const sharedTargets = typeof window.nbComputeDailyTargets === "function"
      ? window.nbComputeDailyTargets({ target, goal, weight: mergedWeight })
      : null;
    const targetPro = sharedTargets ? sharedTargets.proTarget : Math.round((target * (idealSplit.p / 100)) / 4);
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
    try {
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
      State.diary7Days = all;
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
    } catch (err) {
      console.warn("nbM2QuickLogProduct error:", err);
      if (typeof window.showToast === "function") {
        window.showToast(
          M2.tr5(
            "Không thể ghi món vào nhật ký lúc này.",
            "Could not log this item right now.",
            "暂时无法记录该餐品。",
            "현재 식단을 기록할 수 없습니다.",
            "現在この品目を記録できません。"
          ),
          "error"
        );
      }
    }
  };

  window.nbM2DeleteLocalDiary = function (id) {
    const date = State.diaryDate || todayStr();
    const next = loadGuestDiary().filter(r => String(r.id) !== String(id));
    saveGuestDiary(next);
    State.diary7Days = next;
    State.diary = next.filter(r => r.log_date === date);
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function pickGapFillProducts(remainingKcal, remainingPro) {
    const avail = (State.products || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (Number(p.calories_kcal) || 0) > 0 &&
      !M2.productHasUserAllergen(p)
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

  // Enhanced AI Nutrition Reply Engine (5 languages + multi-intent + negation + follow-up context)
  let _lastAiCtx = { ids: [], intents: [], maxPrice: null, maxKcal: null, negations: [] };

  function buildSmartAiReply(rawQuestion) {
    const qNorm = M2.stripVN(rawQuestion).trim();
    const qRaw = String(rawQuestion || "").trim().toLowerCase();
    const qBoth = qNorm + " " + qRaw;

    // 1. Greeting-only check (must NOT swallow real requests like "Chào shop gợi ý món dưới 300 kcal")
    const hasRequestKeywords = /(goi y|mon|an gi|tu van|kcal|calo|dam|protein|re|gia|duoi|tren|khong|chay|vegan|keto|giam|tang|mua|combo|thuc don|ban chay|khuyen mai|doi mon|it hon|nhieu hon|re hon|recommend|suggest|meal|under|over|without|no |budget|cheap|cheaper|swap|another|protein|carb|sugar|fat)/i.test(qBoth);
    const isGreetingOnly = !hasRequestKeywords && (
      /^(?:(?:xin )?chao(?: ban| shop| ad| nhe| a| em| anh| chi)?|alo+|hi+|hello+|hey+|good (?:morning|afternoon|evening)|cam on(?: ban| shop| nhieu)?|thanks?(?: you)?|ok(?:e|i|la)?|tam biet|bye+|你好|您好|谢谢|안녕(?:하세요)?|감사(?:합니다)?|こんにちは|おはよう|こんばんは|ありがとう)$/.test(qNorm) ||
      /^(?:chao|hi|hello|hey)\b[^a-z0-9]*(?:ban|shop|ad|moi nguoi)?[!?. ]*$/.test(qNorm)
    );
    if (isGreetingOnly) {
      const targetKcal = (M2.getHealthMetrics().target || 1800);
      const replyGreeting = {
        vi: `<p class="font-bold text-[#234d38]">🌿 Xin chào bạn! Mình là Trợ lý Dinh dưỡng NourishBitfe Organics.</p><p class="mt-1 text-xs text-[#526348]">Mình có thể gợi ý thực đơn theo mục tiêu của bạn (hiện tại ~<b>${targetKcal} kcal/ngày</b>): thử hỏi <i>"Gợi ý món giảm cân dưới 300 kcal"</i>, <i>"Món thuần chay không đường dưới 70k"</i>, hoặc <i>"Món giàu đạm không cá"</i> nhé!</p>`,
        en: `<p class="font-bold text-[#234d38]">🌿 Hello! I'm the NourishBitfe Organics Nutrition Assistant.</p><p class="mt-1 text-xs text-[#526348]">I can recommend meals tailored to your goal (~<b>${targetKcal} kcal/day</b>): try asking <i>"Fat-loss meals under 300 kcal"</i>, <i>"Vegan low-sugar under 70k"</i>, or <i>"High-protein no fish"</i>!</p>`,
        zh: `<p class="font-bold text-[#234d38]">🌿 您好！我是 NourishBitfe Organics 营养助手。</p><p class="mt-1 text-xs text-[#526348]">可根据您的目标（约 <b>${targetKcal} 千卡/天</b>）进行多条件推荐，例如：<i>"低卡无糖低于70k"</i> 或 <i>"纯素高蛋白不含鱼"</i>！</p>`,
        ko: `<p class="font-bold text-[#234d38]">🌿 안녕하세요! NourishBitfe Organics 영양 어시스턴트입니다.</p><p class="mt-1 text-xs text-[#526348]">목표(약 <b>${targetKcal} kcal/일</b>)에 맞춰 다중 조건 추천이 가능합니다. 예: <i>"300kcal 미만 저당 메뉴"</i>, <i>"생선 없는 고단백"</i>!</p>`,
        ja: `<p class="font-bold text-[#234d38]">🌿 こんにちは！NourishBitfe Organics 栄養アシスタントです。</p><p class="mt-1 text-xs text-[#526348]">目標（約 <b>${targetKcal} kcal/日</b>）に合わせて、<i>「300kcal以下・低糖質」</i>や<i>「魚なしのヴィーガン高タンパク」</i>などをご提案できます！</p>`
      };
      M2.emit3DEvent("nb:ai:replied", { intent: "greeting", recommendedIds: [], totalKcal: 0, language: M2.lang() });
      return replyGreeting;
    }

    const health = M2.getHealthMetrics();
    const diaryStats = computeDiaryStats(getActiveDiaryRows());

    const avail = (State.products || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      !M2.productHasUserAllergen(p)
    );

    // 2. Parse numeric constraints (e.g. "dưới 70k", "dưới 300 kcal", "under 80000")
    let maxPrice = null;
    const priceMatch = qNorm.match(/(?:duoi|<=?|under|below|toi da|max)\s*(\d+(?:[.,]\d+)?)\s*(k|nghin|ngan|vnd|d)?\b/);
    if (priceMatch) {
      const rawNum = Number(priceMatch[1].replace(",", "."));
      const unit = priceMatch[2] || "";
      if (unit === "k" || unit === "nghin" || unit === "ngan") maxPrice = Math.round(rawNum * 1000);
      else if (rawNum >= 15000) maxPrice = Math.round(rawNum);
    }
    let maxKcal = null;
    const kcalMatch = qNorm.match(/(?:duoi|<=?|under|below|it hon|toi da|max)\s*(\d{2,4})\s*(?:kcal|calo|cal)\b/);
    if (kcalMatch) {
      maxKcal = Number(kcalMatch[1]);
    }

    // 3. Parse negation clauses (avoid matching "không đường" as wanting "đường")
    const negationMap = [
      { key: "sugar", rx: /(?:khong|ko|k|no|free|without|tranh|it)\s*(?:co\s*)?(?:duong|sugar)/i, test: (p) => (Number(p.sugar_g) || 0) <= 5 },
      { key: "fish", rx: /(?:khong|ko|k|no|without|tranh)\s*(?:co\s*)?(?:ca hoi|ca\b|fish|salmon|tuna)/i, test: (p) => !/(ca hoi|ca ngu|\bca\b|salmon|tuna|fish)/i.test(M2.stripVN(`${p.name_vi} ${p.name_en} ${p.ingredients_vi}`)) },
      { key: "shellfish", rx: /(?:khong|ko|k|no|without|tranh)\s*(?:co\s*)?(?:tom|cua|hai san|shrimp|shellfish|seafood)/i, test: (p) => !/(tom|cua|muc|hai san|shrimp|crab|prawn|shellfish)/i.test(M2.stripVN(`${p.name_vi} ${p.name_en} ${p.ingredients_vi}`)) },
      { key: "dairy", rx: /(?:khong|ko|k|no|without|tranh)\s*(?:co\s*)?(?:sua|pho mai|bo sua|dairy|milk|cheese)/i, test: (p) => !/(sua|pho mai|milk|cheese|whey|dairy)/i.test(M2.stripVN(`${p.name_vi} ${p.name_en} ${p.ingredients_vi}`)) },
      { key: "nuts", rx: /(?:khong|ko|k|no|without|tranh)\s*(?:co\s*)?(?:hat|hanh nhan|oc cho|nut|almond|walnut|cashew)/i, test: (p) => !/(hanh nhan|oc cho|hat dieu|dau phong|almond|walnut|cashew|peanut)/i.test(M2.stripVN(`${p.name_vi} ${p.name_en} ${p.ingredients_vi}`)) },
      { key: "egg", rx: /(?:khong|ko|k|no|without|tranh)\s*(?:co\s*)?(?:trung|egg)/i, test: (p) => !/(trung|egg)/i.test(M2.stripVN(`${p.name_vi} ${p.name_en} ${p.ingredients_vi}`)) },
      { key: "gluten", rx: /(?:khong|ko|k|no|without|tranh)\s*(?:co\s*)?(?:gluten|lua mi|banh mi|wheat)/i, test: (p) => !/(gluten|lua mi|banh mi|wheat|barley)/i.test(M2.stripVN(`${p.name_vi} ${p.name_en} ${p.ingredients_vi}`)) },
      { key: "soy", rx: /(?:khong|ko|k|no|without|tranh)\s*(?:co\s*)?(?:dau nanh|dau hu|soy|tofu)/i, test: (p) => !/(dau nanh|dau hu|tofu|soy|edamame)/i.test(M2.stripVN(`${p.name_vi} ${p.name_en} ${p.ingredients_vi}`)) }
    ];
    const activeNegations = negationMap.filter(n => n.rx.test(qBoth));

    // Strip negated phrases before extracting positive intents/keywords
    let qPos = qNorm;
    activeNegations.forEach(n => { qPos = qPos.replace(n.rx, " "); });

    // 4. Multi-intent extraction (supports combinations like "thuần chay + giảm cân + tiết kiệm")
    const intents = [];
    if (/(ban chay|bestseller|best seller|hot|pho bien|noi bat|thinh hanh|热销|爆款|人气|인기|베스트|人気|売れ筋)/.test(qBoth)) intents.push("bestseller");
    if (/(giam gia|khuyen mai|uu dai|sale|deal|discount|sap het han|特惠|折扣|할인|특가|セール|割引)/.test(qBoth)) intents.push("deals");
    if (/(mon moi|moi nhat|fresh arrival|new arrival|新品|신메뉴|新着)/.test(qBoth)) intents.push("new_arrivals");
    if (/(giam can|giam mo|it calo|an kieng|diet|lose|fat loss|low cal|减脂|减肥|低卡|다이어트|감량|저칼로리|減量|ダイエット|低カロリー)/.test(qBoth)) intents.push("lose");
    if (/(tang co|tap gym|tap ta|giau dam|protein|muscle|bulk|workout|nhieu dam|增肌|高蛋白|健身|근육|단백질|헬스|筋肉|高タンパク|筋トレ)/.test(qBoth)) intents.push("muscle");
    if (/(keto|low carb|it tinh bot|tieu duong|sugar free|diabetic|生酮|低碳|无糖|키토|저탄수|무설탕|ケト|低糖質|無糖)/.test(qBoth) || activeNegations.some(n => n.key === "sugar")) intents.push("keto");
    if (/(chay|vegan|plant|detox|chat xo|thanh dam|rau cu|素食|纯素|排毒|비건|채식|디톡스|ヴィーガン|植物性|デトックス)/.test(qBoth)) intents.push("vegan");
    if (/(re|tiet kiem|budget|cheap|cheaper|gia tot|便宜|划算|가성비|저렴|コスパ|安い)/.test(qBoth)) intents.push("budget");
    if (/(hom nay|tdee|nhat ky|con bao nhieu|bu calo|today|diary|remaining|plan|thuc don|今日|今天|计划|오늘|식단|プラン)/.test(qBoth)) intents.push("tdee_plan");

    // 5. Follow-up detection ("rẻ hơn", "ít calo hơn", "nhiều đạm hơn", "đổi món khác")
    const isSwap = /(doi mon|mon khac|khac di|another|swap|other dish|换一个|其他|다른 메뉴|別メニュー)/.test(qBoth);
    const isCheaper = /(re hon|cheaper|lower price|更便宜|더 저렴|もっと安い)/.test(qBoth);
    const isLowerCal = /(it calo hon|nhe hon|lower cal|fewer cal|更低卡|칼로리 낮은|低カロリー)/.test(qBoth);
    const isHigherPro = /(nhieu dam hon|giau dam hon|more protein|higher protein|更高蛋白|단백질 높은|高タンパク)/.test(qBoth);

    let pool = avail.slice();
    // Apply hard negation filters
    activeNegations.forEach(neg => {
      const next = pool.filter(neg.test);
      if (next.length) pool = next;
    });
    if (intents.includes("vegan")) {
      const veg = pool.filter(p => !/(ca hoi|salmon|uc ga|chicken|tom|shrimp|thit|beef|pork|trung|egg)/i.test(M2.stripVN(`${p.name_vi} ${p.ingredients_vi}`)));
      if (veg.length) pool = veg;
    }
    if (maxPrice !== null) {
      const within = pool.filter(p => M2.effectivePrice(p) <= maxPrice);
      if (within.length) pool = within;
    }
    if (maxKcal !== null) {
      const within = pool.filter(p => {
        const k = M2.getProductMacros(p).kcal;
        return k > 0 && k <= maxKcal;
      });
      if (within.length) pool = within;
    }
    if (isSwap && _lastAiCtx.ids.length) {
      const fresh = pool.filter(p => !_lastAiCtx.ids.includes(p.id));
      if (fresh.length) pool = fresh;
    }

    const activeIntents = intents.length ? intents : (_lastAiCtx.intents.length && (isSwap || isCheaper || isLowerCal || isHigherPro) ? _lastAiCtx.intents : ["balanced"]);
    const intent = activeIntents[0];

    // Multi-constraint scoring
    const stopWords = new Set(["cho", "toi", "minh", "shop", "chao", "xin", "goi", "mon", "an", "nao", "co", "khong", "voi", "cua", "va", "la", "duoi", "tren", "mot", "cac", "nhe", "ban", "gi", "the", "for", "with", "and", "under", "no", "not", "please"]);
    const posTokens = qPos.split(/\s+/).filter(w => w.length >= 3 && !stopWords.has(w) && !/^\d+$/.test(w));

    let picks = [];
    if (intent === "tdee_plan" && activeIntents.length === 1 && !isSwap && !isCheaper && !isLowerCal && !isHigherPro) {
      picks = pickGapFillProducts(diaryStats.remaining || 600, Math.max(20, diaryStats.targetPro - diaryStats.tot.pro));
      if (picks.length < 2) picks = pool.slice(0, 3);
    } else {
      const scored = pool.map(p => {
        const m = M2.getProductMacros(p);
        const price = M2.effectivePrice(p);
        let score = 0;
        if (activeIntents.includes("bestseller")) {
          if (p.tag_badge === "bestseller") score += 40;
          score += (Number(p.review_count) || 0) * 2 + (Number(p.avg_rating) || 0) * 3;
        }
        if (activeIntents.includes("deals")) {
          if ((p.original_price_vnd && p.original_price_vnd > price) || price < (Number(p.price_vnd) || 0)) score += 45;
        }
        if (activeIntents.includes("new_arrivals")) {
          if (p.tag_badge === "new") score += 45;
          score += Number(p.id) * 0.2;
        }
        if (activeIntents.includes("lose") || isLowerCal) {
          score += Math.max(0, 600 - (m.kcal || 500)) * 0.12 + (Number(p.fiber_g) || 0) * 2.5;
        }
        if (activeIntents.includes("muscle") || isHigherPro) {
          score += (m.protein || 0) * 2.2;
        }
        if (activeIntents.includes("keto")) {
          score += Math.max(0, 60 - (m.carbs || 30)) * 1.1 + Math.max(0, 15 - (Number(p.sugar_g) || 0)) * 1.5;
        }
        if (activeIntents.includes("budget") || isCheaper) {
          score += Math.max(0, 200000 - price) / 3000;
        }
        // Only boost exact whole-word positive matches from non-negated text
        const hay = M2.stripVN(`${p.name_vi} ${p.name_en}`);
        posTokens.forEach(tk => {
          if (hay.includes(tk)) score += 12;
        });
        return { p, score };
      });
      scored.sort((a, b) => b.score - a.score);
      picks = scored.slice(0, 3).map(x => x.p);
    }

    _lastAiCtx = {
      ids: picks.map(p => p.id),
      intents: activeIntents,
      maxPrice,
      maxKcal,
      negations: activeNegations.map(n => n.key)
    };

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
      bestseller: { vi: "Các món bán chạy nhất tuần này", en: "Top Best-Selling Dishes", zh: "本周热销人气餐品", ko: "이번 주 인기 베스트 메뉴", ja: "今週の人気ベストセラー" },
      deals: { vi: "Các món đang giảm giá hôm nay", en: "Today's Special Deals", zh: "今日特惠折扣餐品", ko: "오늘의 특가 할인 메뉴", ja: "本日のお得なセール品" },
      new_arrivals: { vi: "Các món mới cập nhật", en: "Fresh New Arrivals", zh: "最新上架新品", ko: "새로 출시된 신메뉴", ja: "新着メニュー" },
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
    const avail = ((window.State && State.products) || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (Number(p.calories_kcal) || 0) > 0 &&
      !M2.productHasUserAllergen(p)
    );
    if (!avail.length) return;

    const isHerbOrCondiment = (p) => {
      if (!p) return true;
      const cat = String(p.category || "").toLowerCase();
      if (cat === "herbs" || cat === "spices" || cat === "seasonings" || cat === "condiments") return true;
      const txt = `${p.name_vi || ""} ${p.name_en || ""}`;
      if (/rau thơm|gia vị|herb|spice|dầu olive|dầu ăn|đường ăn kiêng|erythritol|stevia/i.test(txt)) return true;
      return false;
    };
    const mealEligible = avail.filter(p => !isHerbOrCondiment(p) && M2.getProductMacros(p).kcal >= 100);
    const pool = mealEligible.length >= 3 ? mealEligible : avail;

    const byCat = {
      light: pool.filter(p => p.category !== "meals").sort((a, b) => M2.getProductMacros(b).kcal - M2.getProductMacros(a).kcal),
      meals: pool.filter(p => p.category === "meals")
    };
    const scoreMeal = (p) => {
      const m = M2.getProductMacros(p);
      if (goal === "lose") return m.protein * 1.5 + m.fiber * 2 - m.kcal * 0.05;
      if (goal === "gain") return m.protein * 3 + m.kcal * 0.08;
      return m.protein * 2 + m.fiber * 1.5;
    };
    const sortedMeals = [...(byCat.meals.length ? byCat.meals : pool)].sort((a, b) => scoreMeal(b) - scoreMeal(a));
    const breakfast = byCat.light[0] || sortedMeals[2] || sortedMeals[0];
    const lunch = sortedMeals.find(p => p.id !== breakfast.id) || sortedMeals[0] || pool[0];
    const dinner = sortedMeals.find(p => p.id !== lunch.id && p.id !== breakfast.id) || pool.find(p => p.id !== lunch.id && p.id !== breakfast.id) || lunch;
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
            <button type="button" onclick="nbAddPlan([${ids.join(",")}]);nbTriggerCartBump();" class="flex-1 whitespace-nowrap rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">${lblCart}</button>
            <button type="button" onclick="nbM2QuickLogPlan([${ids.join(",")}])" class="flex-1 whitespace-nowrap rounded-xl bg-[#e8f5e9] border border-[#234d38]/30 px-3 py-2 text-xs font-bold text-[#234d38] hover:bg-[#d1ebd5] cursor-pointer">${lblDiary}</button>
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
    const avail = ((window.State && State.products) || []).filter(p =>
      p && p.is_active &&
      !(typeof window.isSample === "function" && window.isSample(p)) &&
      p.stock_quantity > 0 &&
      (Number(p.calories_kcal) || 0) > 0 &&
      !M2.productHasUserAllergen(p)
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
            <button type="button" onclick="nbAddPlan([${ids.join(",")}]);nbTriggerCartBump();" class="flex-1 whitespace-nowrap rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">${lblCart}</button>
            <button type="button" onclick="nbM2QuickLogPlan([${ids.join(",")}])" class="flex-1 whitespace-nowrap rounded-xl bg-[#e8f5e9] border border-[#234d38]/30 px-3 py-2 text-xs font-bold text-[#234d38] hover:bg-[#d1ebd5] cursor-pointer">${lblDiary}</button>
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
    { id: "fish", vi: "Cá", en: "Fish", zh: "鱼类", ko: "생선", ja: "魚" },
    { id: "shellfish", vi: "Tôm / Giáp xác", en: "Shellfish", zh: "甲壳/海鲜", ko: "갑각류", ja: "甲殻類" },
    { id: "nuts", vi: "Các loại hạt", en: "Nuts", zh: "坚果", ko: "견과류", ja: "ナッツ類" },
    { id: "dairy", vi: "Sữa / Bơ sữa", en: "Dairy", zh: "乳制品", ko: "유제품", ja: "乳製品" },
    { id: "gluten", vi: "Gluten", en: "Gluten", zh: "麸质", ko: "글루텐", ja: "グルテン" },
    { id: "soy", vi: "Đậu nành", en: "Soy", zh: "大豆", ko: "대두", ja: "大豆" },
    { id: "egg", vi: "Trứng", en: "Eggs", zh: "蛋类", ko: "달걀", ja: "卵" }
  ];

  window.nbM2ToggleAccountAllergen = function (key) {
    const _role = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
    if (_role === "seller" || _role === "owner" || _role === "staff") {
      if (typeof window.showToast === "function") {
        window.showToast(
          M2.tr5(
            "Tài khoản Seller/Staff không sử dụng hồ sơ dị ứng cá nhân.",
            "Seller/Staff accounts do not use personal allergy profiles.",
            "商家/员工账号不使用个人过敏原档案。",
            "판매자/직원 계정은 개인 알레르기 프로필을 사용하지 않습니다.",
            "店舗/スタッフアカウントは個人アレルギー設定を使用しません。"
          ),
          "warn"
        );
      }
      return;
    }
    const h = M2.getHealthMetrics();
    const cur = typeof M2.getMergedAllergens === "function"
      ? [...M2.getMergedAllergens()]
      : (Array.isArray(h.allergens) ? [...h.allergens] : []);
    const idx = cur.indexOf(key);
    if (idx >= 0) cur.splice(idx, 1);
    else cur.push(key);
    const synced = typeof M2.saveQuickAllergens === "function" ? M2.saveQuickAllergens(cur) : cur;
    M2.saveQuickHealth({
      height: h.height || 168,
      weight: h.weight || 60,
      bmi: h.bmi || 21.3,
      tdee: h.tdee || 1950,
      target: h.target || 1800,
      goal: h.goal || "keep",
      allergens: synced,
      updatedAt: Date.now()
    });
    if (window.State) {
      if (State.health) State.health.allergens = synced;
      if (State.profile && Array.isArray(State.profile.allergens) && idx >= 0) {
        State.profile.allergens = State.profile.allergens.filter(
          (x) => x !== key && !(x === "seafood" && (key === "fish" || key === "shellfish"))
        );
      }
    }
    M2.emit3DEvent("nb:health:allergens-updated", { allergens: synced, source: "account" });
    if (typeof window.showToast === "function") {
      window.showToast(
        M2.tr5(`Đã cập nhật hồ sơ dị ứng (${synced.length} mục) — tự động bảo vệ Giỏ hàng & AI!`, `Updated allergy profile (${synced.length} item(s)) — Cart & AI protected!`, `已更新过敏原档案（${synced.length}项）— 自动守护购物车与AI推荐！`, `알레르기 프로필 업데이트 완료 (${synced.length}개) — 장바구니 및 AI 연동됨!`, `アレルギー設定を更新（${synced.length}件）— カート＆AIに即時反映！`),
        "success"
      );
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  function buildAccountHealthCard() {
    const h = M2.getHealthMetrics();
    const active = typeof M2.getMergedAllergens === "function"
      ? M2.getMergedAllergens()
      : (Array.isArray(h.allergens) ? h.allergens : []);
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
        const anchor = '<h2 class="mt-8 text-lg font-semibold text-[#234d38]">';
        let idx = html.indexOf(anchor);
        if (idx === -1) idx = html.indexOf("<!-- Thẻ tóm tắt tổng kết hôm nay");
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

    // 5. Enhance renderAccount with Quick Allergy Shield & Nutrition Summary Card (Buyer only)
    if (typeof window.renderAccount === "function" && !window.renderAccount.__m2Patched) {
      const origAccount = window.renderAccount;
      const wrappedAccount = function () {
        const html = origAccount.apply(this, arguments) || "";
        const role = window.NB_AUTH_ROLE || (window.State && window.State.currentRole) || "";
        if (role === "seller" || role === "owner" || role === "staff") return html;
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
  M2.getActiveDiaryRows = getActiveDiaryRows;
  M2.computeDiaryStats = computeDiaryStats;
  M2.generateDayPlan = window.nbM2GenerateDayPlan;
  M2.generateBudgetPlan = window.nbM2GenerateBudgetPlan;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installDiaryAiHooks);
  } else {
    installDiaryAiHooks();
  }
})();


// === features/nb-ai-vision.js ===
/* ============================================================================
 * NourishBitfe Organics — Real AI Vision & Multimodal Nutrition Module
 * File: ./features/nb-ai-vision.js
 * Plug-and-play module integrating Supabase Edge Function `nb-ai-nutrition`:
 *   1. Client-side Canvas image compression (<= 800px, image/jpeg 0.75)
 *   2. Header Visual Search (#headerSearch Camera button + result banner +
 *      AI-ordered getFilteredProducts() priority filtering)
 *   3. Multimodal AI Nutrition Chat (text + meal photo attach + thumbnail
 *      preview + recommended product cards with +Cart & 3D + estimated_meal
 *      "Log to Today's Diary" via nbAddDiary + safe offline fallback)
 *
 * Guardrails:
 *   - 0 extra WebGL contexts, 0 overflow-x: hidden, 100% 5-language i18n
 *   - Preserves M1 3D engine, M2 feature modules, Supabase nb2_* & Auth/RLS
 * ============================================================================ */
(function () {
  "use strict";

  if (window.NBAIVision && window.NBAIVision.__loaded) return;

  const EDGE_FN = "nb-ai-nutrition";
  const TIMEOUT_MS = 25000;
  const _estimatedMealRegistry = Object.create(null);
  let _mealCounter = 0;

  // ---- Safe global accessors (works with top-level const/let in index.html) ----
  function getState() {
    try {
      if (typeof State !== "undefined" && State) return State;
    } catch (_) {}
    return window.State || null;
  }

  function getSupabase() {
    try {
      if (typeof NB_SUPABASE !== "undefined" && NB_SUPABASE) return NB_SUPABASE;
    } catch (_) {}
    return window.NB_SUPABASE || null;
  }

  function getAuthUser() {
    try {
      if (typeof NB_AUTH_USER !== "undefined" && NB_AUTH_USER) return NB_AUTH_USER;
    } catch (_) {}
    const st = getState();
    return (st && st.signedIn) ? { id: "signed-in" } : null;
  }

  function curLang() {
    const st = getState();
    return (st && st.language) || localStorage.getItem("nourish_language") || "vi";
  }

  function tr5(vi, en, zh, ko, ja) {
    if (window.NBM2 && typeof window.NBM2.tr5 === "function") {
      return window.NBM2.tr5(vi, en, zh, ko, ja);
    }
    const l = curLang();
    if (l === "ja") return ja || en || vi;
    if (l === "ko") return ko || en || vi;
    if (l === "zh") return zh || en || vi;
    if (l === "en") return en || vi;
    return vi;
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatAiPlainText(text) {
    return escHtml(String(text || "").trim())
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  function safeShowNotice(vi, en, isErr) {
    if (typeof window.showNotice === "function") {
      try { window.showNotice(vi, en || vi, !!isErr); return; } catch (_) {}
    }
  }

  function safeProductName(p) {
    if (!p) return "";
    if (typeof window.trf === "function") {
      try { return window.trf(p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja); } catch (_) {}
    }
    const l = curLang();
    return p["name_" + l] || p.name_en || p.name_vi || "";
  }

  function safeImgSrc(p, size) {
    if (typeof window.safeImgUrl === "function") {
      try { return window.safeImgUrl(p && p.image_url, size || "card"); } catch (_) {}
    }
    return (p && p.image_url) || "";
  }

  function safePrice(p) {
    let price = Number(p && p.price_vnd) || 0;
    if (typeof window.nbExpiryInfo === "function") {
      try { price = Number(window.nbExpiryInfo(p).effectivePrice) || price; } catch (_) {}
    }
    if (typeof window.money === "function") {
      try { return window.money(price); } catch (_) {}
    }
    return price.toLocaleString("vi-VN") + " đ";
  }

  function safeFmtNum(v) {
    if (v === null || v === undefined || v === "") return "—";
    if (typeof window.fmtNum === "function") {
      try { return window.fmtNum(v); } catch (_) {}
    }
    return String(v);
  }

  function buildActiveCatalog() {
    const st = getState();
    const list = (st && Array.isArray(st.products)) ? st.products : [];
    const lang = curLang();
    return list
      .filter((p) => {
        if (!p || !p.is_active) return false;
        if (typeof window.nbExpiryInfo === "function") {
          try { if (window.nbExpiryInfo(p).status === "expired") return false; } catch (_) {}
        }
        return true;
      })
      .map((p) => {
        const exp = typeof window.nbExpiryInfo === "function" ? window.nbExpiryInfo(p) : null;
        const basePrice = Number(p.price_vnd) || 0;
        const effPrice = exp && Number(exp.effectivePrice) > 0 ? Number(exp.effectivePrice) : basePrice;
        const origPrice = (exp && Number(exp.discountPct) > 0 && basePrice > effPrice)
          ? basePrice
          : (p.original_price_vnd && Number(p.original_price_vnd) > effPrice ? Number(p.original_price_vnd) : null);
        const localizedName = lang !== "vi"
          ? (p.name_en || p.name_vi || "")
          : (p.name_vi || p.name_en || "");
        return {
          id: Number(p.id),
          name: localizedName,
          name_vi: p.name_vi || "",
          name_en: p.name_en || "",
          category: p.category || "",
          price_vnd: effPrice,
          original_price_vnd: origPrice,
          rescue_discount_pct: (exp && Number(exp.discountPct) > 0) ? Number(exp.discountPct) : 0,
          calories_kcal: p.calories_kcal ?? null,
          protein_g: p.protein_g ?? null,
          carbohydrate_g: p.carbohydrate_g ?? null,
          fat_g: p.fat_g ?? null,
          fiber_g: p.fiber_g ?? null,
          ingredients_vi: String(p.ingredients_vi || "").slice(0, 140),
          stock_quantity: Number(p.stock_quantity) || 0,
          tag_badge: p.tag_badge || "",
          is_bestseller: p.tag_badge === "bestseller" || !!(p.is_bestseller || p.bestseller || p.featured),
          avg_rating: Number(p.avg_rating || 0),
          review_count: Number(p.review_count || 0),
          sales_count: Number(p.sales_count || p.sold_count || 0),
          is_sample: typeof window.isSample === "function" ? !!window.isSample(p) : false,
          allergens: typeof window.nbAllergens === "function"
            ? window.nbAllergens(p)
            : (Array.isArray(p.allergens_declared) ? p.allergens_declared : [])
        };
      });
  }

  function stripAccents(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function pickSmartVisualFallback(activeCatalog, fileName) {
    const inStock = (activeCatalog || []).filter((p) => !p.is_sample && Number(p.stock_quantity) > 0);
    const pool = inStock.length ? inStock : (activeCatalog || []).filter((p) => !p.is_sample);
    if (!pool.length) return { matchedIds: [], matchedByKeyword: false };

    const rawBase = stripAccents(String(fileName || "").replace(/\.[^.]+$/, "")).replace(/[^a-z0-9]+/g, " ").trim();
    const stopWords = new Set(["img", "image", "photo", "pic", "picture", "screenshot", "capture", "meal", "food", "dish", "jpg", "jpeg", "png", "webp", "test", "upload", "camera", "dcim"]);
    const tokens = rawBase.split(/\s+/).filter((t) => t.length >= 2 && !stopWords.has(t) && !/^\d+$/.test(t));

    // Keyword alias map (VN <-> EN) to match common photo filenames
    const aliasMap = {
      salmon: ["ca hoi", "salmon"],
      chicken: ["uc ga", "ga", "chicken"],
      shrimp: ["tom", "shrimp", "prawn"],
      avocado: ["bo", "avocado"],
      smoothie: ["sinh to", "smoothie"],
      almond: ["hanh nhan", "almond", "hat"],
      granola: ["granola", "yen mach", "oat"],
      salad: ["salad", "kale", "rau"],
      quinoa: ["quinoa", "diem mach"],
      veggie: ["rau cu", "veggie", "vegan"],
      protein: ["dam", "protein"]
    };
    const expandedTokens = new Set(tokens);
    tokens.forEach((tk) => {
      Object.entries(aliasMap).forEach(([k, vals]) => {
        if (tk === k || vals.some((v) => v.includes(tk) || tk.includes(v))) {
          expandedTokens.add(k);
          vals.forEach((v) => expandedTokens.add(v));
        }
      });
    });

    const scored = pool.map((p) => {
      const hay = stripAccents(`${p.name_vi} ${p.name_en} ${p.ingredients_vi} ${p.category}`);
      let kwScore = 0;
      expandedTokens.forEach((tk) => {
        if (tk && hay.includes(tk)) kwScore += tk.length >= 4 ? 3 : 2;
      });
      const mealBonus = p.category === "meals" ? 20 : (p.category === "drinks" ? 6 : 2);
      const bestBonus = p.is_bestseller ? 12 : 0;
      const salesBonus = Math.min(10, Number(p.sales_count) || 0);
      const proteinBonus = Math.min(8, (Number(p.protein_g) || 0) / 5);
      return {
        id: p.id,
        kwScore,
        rank: kwScore * 30 + mealBonus + bestBonus + salesBonus + proteinBonus
      };
    });

    scored.sort((a, b) => b.rank - a.rank);
    const matchedByKeyword = scored.some((s) => s.kwScore > 0);
    return {
      matchedIds: scored.slice(0, 4).map((s) => s.id),
      matchedByKeyword
    };
  }

  function invokeEdgeWithTimeout(body) {
    const sb = getSupabase();
    if (!sb || !sb.functions || typeof sb.functions.invoke !== "function") {
      return Promise.resolve({ data: null, error: new Error("Supabase Functions unavailable") });
    }
    let timer = null;
    const timeoutPromise = new Promise((resolve) => {
      timer = setTimeout(() => resolve({ data: null, error: new Error("AI request timeout") }), TIMEOUT_MS);
    });
    const invokePromise = sb.functions
      .invoke(EDGE_FN, { body })
      .then((res) => res || { data: null, error: new Error("Empty response") })
      .catch((err) => ({ data: null, error: err || new Error("Network error") }));

    return Promise.race([invokePromise, timeoutPromise]).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }

  // ============================================================================
  // 1. CLIENT-SIDE IMAGE COMPRESSION (<= 800px longest side, image/jpeg 0.75)
  // ============================================================================
  function nbCompressImageToBase64(file, maxSide = 800, quality = 0.75) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error("No file selected"));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read image file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image format"));
        img.onload = () => {
          try {
            let w = img.naturalWidth || img.width || 1;
            let h = img.naturalHeight || img.height || 1;
            const longest = Math.max(w, h);
            if (longest > maxSide) {
              const ratio = maxSide / longest;
              w = Math.max(1, Math.round(w * ratio));
              h = Math.max(1, Math.round(h * ratio));
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL("image/jpeg", quality);
            const commaIdx = dataUrl.indexOf(",");
            const imageBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
            resolve({
              dataUrl,
              imageBase64,
              mimeType: "image/jpeg",
              width: w,
              height: h
            });
          } catch (err) {
            reject(err);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.nbCompressImageToBase64 = nbCompressImageToBase64;

  // ============================================================================
  // 2. HEADER VISUAL SEARCH (#headerSearch Camera button + Banner + Filtering)
  // ============================================================================
  let _visualSearchBusy = false;

  const CAMERA_SVG = `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;
  const SPINNER_SVG = `<svg class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"/><path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z"/></svg>`;
  const CUBE_SVG = `<svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`;

  function visualSearchBtnLabel() {
    return tr5(
      "Tìm món bằng hình ảnh",
      "Search by photo",
      "以图搜菜",
      "사진으로 메뉴 검색",
      "写真でメニューを検索"
    );
  }

  function updateVisualSearchBtnUI() {
    const btn = document.getElementById("nbVisualSearchBtn");
    if (!btn) return;
    const label = visualSearchBtnLabel();
    btn.title = label;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("aria-busy", _visualSearchBusy ? "true" : "false");
    btn.disabled = _visualSearchBusy;
    btn.innerHTML = _visualSearchBusy ? SPINNER_SVG : CAMERA_SVG;
  }

  function mountHeaderVisualSearch() {
    const input = document.getElementById("headerSearch");
    if (!input || !input.parentElement) return;
    input.classList.add("nb-has-vision-btn");

    let btn = document.getElementById("nbVisualSearchBtn");
    let fileInp = document.getElementById("nbVisualSearchFile");

    if (!fileInp) {
      fileInp = document.createElement("input");
      fileInp.id = "nbVisualSearchFile";
      fileInp.type = "file";
      fileInp.accept = "image/*";
      fileInp.className = "hidden";
      fileInp.addEventListener("change", (ev) => {
        const f = ev.target && ev.target.files && ev.target.files[0];
        if (f) handleVisualSearchFile(f);
      });
      input.parentElement.appendChild(fileInp);
    }

    if (!btn) {
      btn = document.createElement("button");
      btn.id = "nbVisualSearchBtn";
      btn.type = "button";
      btn.className = "nb-vision-cam-btn";
      input.parentElement.appendChild(btn);
    }
    if (!btn._nbRealVisionBound) {
      btn._nbRealVisionBound = true;
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (_visualSearchBusy) return;
        const fi = document.getElementById("nbVisualSearchFile");
        if (fi) fi.click();
      });
    }

    updateVisualSearchBtnUI();
  }

  async function handleVisualSearchFile(file) {
    if (_visualSearchBusy) return;
    const st = getState();
    if (!st) return;

    _visualSearchBusy = true;
    updateVisualSearchBtnUI();

    try {
      const compressed = await nbCompressImageToBase64(file, 800, 0.75);
      const activeCatalog = buildActiveCatalog();

      const { data, error } = await invokeEdgeWithTimeout({
        mode: "visual_search",
        imageBase64: compressed.imageBase64,
        mimeType: compressed.mimeType,
        language: curLang(),
        catalog: activeCatalog
      });

      const validIds = new Set(activeCatalog.map((c) => c.id));
      let matchedIds = [];
      let detectedFood = "";
      let summary = "";
      let isFallback = false;
      let isNotFood = false;

      let parsed = data;
      if (typeof parsed === "string") {
        try { parsed = JSON.parse(parsed); } catch (_) {}
      }

      if (!error && parsed && typeof parsed === "object" && !parsed.error) {
        if (parsed.is_food === false) {
          isNotFood = true;
          matchedIds = [];
          detectedFood = tr5(
            "Ảnh không phải thực phẩm",
            "Non-food image",
            "非食品图片",
            "음식이 아닌 이미지",
            "食品ではない画像"
          );
          summary = String(parsed.summary || parsed.description || parsed.reason || "").trim() || tr5(
            "Hình ảnh bạn tải lên không phải món ăn hay nguyên liệu thực phẩm. Vui lòng tải ảnh món ăn hoặc nguyên liệu thật để tìm kiếm chính xác.",
            "The uploaded image does not appear to be food or ingredients. Please upload a real meal or ingredient photo for accurate search.",
            "您上传的图片似乎不是食物或食材。请上传真实的餐品或食材照片进行识别。",
            "업로드한 이미지가 음식이나 식재료가 아닌 것으로 보입니다. 정확한 검색을 위해 실제 음식 사진을 올려주세요.",
            "アップロードされた画像は食品や食材ではないようです。正確な検索のために実際の料理や食材の写真をお選びください。"
          );
        } else {
          const rawIds = parsed.matchedIds || parsed.matched_ids || parsed.recommended_ids || [];
          matchedIds = (Array.isArray(rawIds) ? rawIds : [])
            .map((x) => Number(x))
            .filter((id, idx, arr) => Number.isFinite(id) && validIds.has(id) && arr.indexOf(id) === idx);
          detectedFood = String(parsed.detectedFood || parsed.detected_food || parsed.food || "").trim();
          summary = String(parsed.summary || parsed.description || parsed.reason || "").trim();
        }
      } else {
        // Smart graceful fallback: keyword-match filename if possible, else top in-stock bestseller meals
        isFallback = true;
        const fb = pickSmartVisualFallback(activeCatalog, file && file.name);
        matchedIds = fb.matchedIds;
        detectedFood = fb.matchedByKeyword
          ? tr5(
              "Gợi ý theo ảnh bữa ăn",
              "Matched from your photo",
              "根据图片匹配的推荐餐品",
              "사진 기반 추천 메뉴",
              "写真に基づくおすすめ"
            )
          : tr5(
              "Gợi ý món nổi bật trong bếp",
              "Top kitchen meal picks",
              "店内人气健康主食推荐",
              "매장 인기 건강 식사 추천",
              "当店人気のヘルシーメニュー"
            );
        summary = tr5(
          "AI nhận diện ảnh trực tuyến tạm gián đoạn — đang hiển thị các món chính bán chạy còn hàng phù hợp nhất để bạn tham khảo nhanh.",
          "Online visual AI is temporarily interrupted — showing our top in-stock bestseller meals so you can browse right away.",
          "在线 AI 识图暂时中断 — 当前为您展示在库热销主食推荐。",
          "온라인 이미지 AI가 일시 중단되어 인기 재고 식사 메뉴를 우선 추천해 드립니다.",
          "オンライン画像AIが一時中断しているため、人気の在庫メニューを優先表示しています。"
        );
        safeShowNotice(
          "AI ảnh tạm gián đoạn — đang hiển thị gợi ý món nổi bật.",
          "Visual AI temporarily unavailable — showing featured meal picks."
        );
      }

      st.visualSearch = {
        previewUrl: compressed.dataUrl,
        detectedFood: isNotFood ? detectedFood : (detectedFood || tr5("Món ăn từ ảnh", "Photo dish", "图片餐品", "사진 속 메뉴", "写真の料理")),
        summary,
        matchedIds,
        isFallback,
        isNotFood
      };

      // Close dropdown & reset blocking search text so visual results are clearly shown
      const dd = document.getElementById("nbSearchDropdown");
      if (dd) dd.classList.add("hidden");
      st.search = "";
      const hs = document.getElementById("headerSearch");
      if (hs) hs.value = "";
      st.category = "all";

      if (st.route === "shop" && document.getElementById("nbShopGridArea") && typeof window.nbRefreshShopGrid === "function") {
        const gridArea = document.getElementById("nbShopGridArea");
        const oldBanner = document.getElementById("nbVisualSearchBanner");
        if (oldBanner) oldBanner.remove();
        const bannerHtml = buildVisualSearchBannerHtml();
        if (bannerHtml && gridArea.parentElement) {
          const wrap = document.createElement("div");
          wrap.innerHTML = bannerHtml;
          if (wrap.firstElementChild) gridArea.parentElement.insertBefore(wrap.firstElementChild, gridArea);
        }
        window.nbRefreshShopGrid();
      } else if (st.route !== "shop" && typeof window.navigate === "function") {
        window.navigate("shop");
      } else if (typeof window.renderAll === "function") {
        window.renderAll();
      }

      setTimeout(() => {
        const el = document.getElementById("nbVisualSearchBanner") || document.getElementById("nbShopGridArea");
        if (el && typeof el.scrollIntoView === "function") {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 120);
    } catch (_) {
      safeShowNotice(
        "Không đọc được tệp ảnh vừa chọn. Vui lòng thử ảnh JPG/PNG khác.",
        "Could not process this image file. Please try another JPG/PNG.",
        true
      );
    } finally {
      _visualSearchBusy = false;
      const fi = document.getElementById("nbVisualSearchFile");
      if (fi) {
        try { fi.value = ""; } catch (_) {}
      }
      updateVisualSearchBtnUI();
    }
  }

  window.nbClearVisualSearch = function () {
    const st = getState();
    if (st) st.visualSearch = null;
    const oldBanner = document.getElementById("nbVisualSearchBanner");
    if (oldBanner) oldBanner.remove();
    if (st && st.route === "shop" && document.getElementById("nbShopGridArea") && typeof window.nbRefreshShopGrid === "function") {
      window.nbRefreshShopGrid();
    } else if (typeof window.renderAll === "function") {
      window.renderAll();
    }
  };

  function buildVisualSearchBannerHtml() {
    const st = getState();
    const vs = st && st.visualSearch;
    if (!vs) return "";
    const count = Array.isArray(vs.matchedIds) ? vs.matchedIds.length : 0;
    const titlePrefix = tr5(
      "AI nhận diện từ ảnh:",
      "AI detected from photo:",
      "AI 识图结果：",
      "AI 사진 인식 결과:",
      "AI画像認識結果："
    );
    const clearLabel = tr5(
      "Xóa tìm bằng ảnh",
      "Clear photo search",
      "清除以图搜菜",
      "사진 검색 지우기",
      "画像検索をクリア"
    );
    const matchCountLabel = vs.isNotFood
      ? tr5(
          "Không lọc thực đơn theo ảnh này — mời bạn tải ảnh món ăn thật",
          "Menu kept intact — please upload a real food photo",
          "未按此图筛选菜单 — 请上传真实餐品或食材照",
          "이 이미지로 메뉴를 필터링하지 않았습니다 — 실제 음식 사진을 올려주세요",
          "この画像ではメニューを絞り込みません — 実際の料理写真をお選びください"
        )
      : (count > 0
        ? tr5(
            `Ưu tiên ${count} món phù hợp nhất`,
            `Showing ${count} closest matches`,
            `优先展示 ${count} 款匹配餐品`,
            `가장 유사한 ${count}개 메뉴 우선 표시`,
            `最適な${count}件を優先表示`
          )
        : tr5(
            "Chưa tìm thấy món khớp trực tiếp — đang hiển thị toàn bộ thực đơn",
            "No exact visual match — showing full menu",
            "未找到完全匹配 — 展示全部菜单",
            "정확한 일치 항목이 없어 전체 메뉴를 표시합니다",
            "完全一致がないため全メニューを表示しています"
          ));

    const fallbackBadge = vs.isFallback
      ? `<span class="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">⚡ ${tr5("AI ảnh đang ngoại tuyến · chọn nhanh nhóm món", "Visual AI offline · pick a quick filter", "识图AI离线 · 快捷筛选", "이미지 AI 오프라인 · 빠른 선택", "画像AIオフライン・クイック選択")}</span>`
      : "";

    const quickChips = vs.isFallback
      ? `<div class="mt-2 flex flex-wrap gap-1.5">
          ${[
            ["meals", "Món nấu chín", "Meals", "主食", "식사", "主食"],
            ["snacks", "Ăn nhẹ", "Snacks", "轻食零食", "간식", "スナック"],
            ["supplements", "Bổ sung", "Supplements", "营养补剂", "보충제", "サプリ"],
            ["ingredients", "Nguyên liệu", "Ingredients", "有机原料", "식재료", "食材"]
          ].map(([cat, vi, en, zh, ko, ja]) =>
            `<button type="button" onclick="nbClearVisualSearch();State.category='${cat}';if(typeof nbRefreshShopGrid==='function')nbRefreshShopGrid();" class="nb-m2-chip !py-0.5 !px-2.5 !text-[10.5px]">${tr5(vi, en, zh, ko, ja)}</button>`
          ).join("")}
        </div>`
      : "";

    return `
      <div id="nbVisualSearchBanner" class="nb-glass-card nb-specular-edge nb-m2-panel relative z-10 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border border-[#234d38]/20 p-3.5 sm:p-4">
        <div class="flex items-center gap-3.5 min-w-0">
          <img src="${escHtml(vs.previewUrl || "")}" alt="${escHtml(vs.detectedFood || "")}" class="size-14 sm:size-16 shrink-0 rounded-xl object-cover border border-[#dce2d4] shadow-xs">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-bold text-[#234d38]">
                ${CAMERA_SVG.replace("size-4", "size-3")}
                <span>${titlePrefix}</span>
              </span>
              <strong class="text-sm sm:text-base font-bold text-[#173727] truncate">${escHtml(vs.detectedFood || "")}</strong>
              ${fallbackBadge}
            </div>
            ${vs.summary ? `<p class="mt-1 text-xs text-[#526348] leading-relaxed">${escHtml(vs.summary)}</p>` : ""}
            <p class="mt-0.5 text-[11px] font-semibold text-[#234d38]">${matchCountLabel}</p>
            ${quickChips}
          </div>
        </div>
        <button type="button" onclick="nbClearVisualSearch()" class="nb-tactile-btn-light shrink-0 inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[#dce2d4] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38] hover:border-[#ea580c] hover:text-[#ea580c] cursor-pointer">
          <span>✕</span>
          <span>${clearLabel}</span>
        </button>
      </div>`;
  }

  // ============================================================================
  // 3. MULTIMODAL AI NUTRITION ASSISTANT (renderAdvice & submitAdviceChat)
  // ============================================================================
  let _pendingAdviceImg = null; // { dataUrl, imageBase64, mimeType, fileName }
  let _adviceBusy = false;

  function adviceAttachLabel() {
    return tr5(
      "Đính kèm ảnh bữa ăn",
      "Attach meal photo",
      "添加餐品照片",
      "식사 사진 첨부",
      "食事の写真を添付"
    );
  }

  window.nbTriggerAdvicePhoto = function () {
    if (_adviceBusy) return;
    const inp = document.getElementById("nbAdvicePhotoInput");
    if (inp) inp.click();
  };

  window.nbClearAdvicePhoto = function () {
    _pendingAdviceImg = null;
    if (typeof window.renderAll === "function") window.renderAll();
  };

  window.nbHandleAdvicePhotoChange = async function (inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (inputEl) inputEl.value = "";
    if (!file) return;
    try {
      const comp = await nbCompressImageToBase64(file, 800, 0.75);
      _pendingAdviceImg = {
        dataUrl: comp.dataUrl,
        imageBase64: comp.imageBase64,
        mimeType: comp.mimeType,
        fileName: String(file.name || "meal.jpg").slice(0, 60)
      };
      if (typeof window.renderAll === "function") window.renderAll();
    } catch (_) {
      safeShowNotice(
        "Không đọc được ảnh bữa ăn. Vui lòng chọn ảnh JPG/PNG hợp lệ.",
        "Could not read meal photo. Please pick a valid JPG/PNG.",
        true
      );
    }
  };

  window.nbLogEstimatedMeal = async function (mealKey, btnEl) {
    const meal = _estimatedMealRegistry[mealKey];
    if (!meal) return;

    const user = getAuthUser();
    if (!user) {
      safeShowNotice(
        "Vui lòng đăng nhập bằng Google để ghi bữa ăn vào Nhật ký hôm nay.",
        "Please sign in with Google to log this meal to today's Food Diary.",
        true
      );
      return;
    }

    if (typeof window.nbAddDiary !== "function") {
      safeShowNotice("Chức năng Nhật ký chưa sẵn sàng.", "Diary module unavailable.", true);
      return;
    }

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = tr5("Đang ghi...", "Logging...", "记录中...", "기록 중...", "記録中...");
    }

    try {
      const mealType = typeof window.nbDefaultMealByHour === "function" ? window.nbDefaultMealByHour() : "lunch";
      await window.nbAddDiary({
        meal_type: mealType,
        name: String(meal.name || "AI Meal").slice(0, 200),
        product_id: null,
        quantity: 1,
        kcal: Math.max(0, Math.round(Number(meal.kcal) || 0)),
        protein_g: Math.max(0, Math.round((Number(meal.protein_g) || 0) * 10) / 10),
        carb_g: Math.max(0, Math.round((Number(meal.carb_g) || 0) * 10) / 10),
        fat_g: Math.max(0, Math.round((Number(meal.fat_g) || 0) * 10) / 10)
      });
      if (btnEl) {
        btnEl.textContent = "✓ " + tr5("Đã ghi vào Nhật ký", "Logged to Diary", "已记入日记", "일기에 기록됨", "日記に記録済み");
      }
    } catch (_) {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "+ " + tr5("Ghi vào Nhật ký hôm nay", "Log to Today's Diary", "记入今日饮食日记", "오늘 식단 일기에 기록", "今日の食事日記に記録");
      }
    }
  };

  function renderRecommendedProductsHtml(recIds) {
    if (!Array.isArray(recIds) || !recIds.length) return "";
    const st = getState();
    const prods = (st && Array.isArray(st.products)) ? st.products : [];
    const items = recIds
      .map((id) => prods.find((p) => Number(p.id) === Number(id)))
      .filter(Boolean)
      .slice(0, 4);
    if (!items.length) return "";

    const heading = tr5(
      "Món ăn gợi ý từ cửa hàng",
      "Recommended store dishes",
      "本店推荐餐品",
      "추천 매장 메뉴",
      "おすすめメニュー"
    );
    const addLabel = tr5("Thêm vào giỏ", "Add to bag", "加入购物袋", "장바구니 담기", "カートに追加");

    return `
      <div class="mt-3 pt-2.5 border-t border-[#dce2d4]/80">
        <div class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mb-2">${heading}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${items.map((p) => {
            const kcalStr = p.calories_kcal !== null && p.calories_kcal !== undefined
              ? `${safeFmtNum(p.calories_kcal)} kcal`
              : "";
            const isOut = (Number(p.stock_quantity) || 0) <= 0 || (typeof window.isSample === "function" && window.isSample(p));
            return `
              <div class="flex items-center gap-2.5 rounded-xl border border-[#dce2d4] bg-white/95 p-2 shadow-2xs">
                <img src="${escHtml(safeImgSrc(p, "thumb"))}" alt="${escHtml(safeProductName(p))}" loading="lazy" decoding="async" class="size-12 shrink-0 rounded-lg object-cover bg-[#f4f6f0]">
                <div class="min-w-0 flex-1">
                  <a href="#/products/${p.id}" onclick="event.preventDefault(); navigate('detail', ${p.id})" class="block text-xs font-bold text-[#173727] hover:text-[#ea580c] truncate">${escHtml(safeProductName(p))}</a>
                  <div class="text-[11px] text-[#526348] mt-0.5">
                    ${kcalStr ? `<span>${kcalStr}</span> · ` : ""}<span class="font-bold text-[#ea580c]">${escHtml(safePrice(p))}</span>
                  </div>
                  <div class="mt-1.5 flex items-center gap-1.5">
                    <button type="button" onclick="addToCart(${p.id}, 1)" ${isOut ? "disabled" : ""} class="inline-flex min-h-[26px] items-center rounded-full bg-[#234d38] px-2.5 py-0.5 text-[10.5px] font-bold text-white hover:bg-[#173727] disabled:opacity-40 cursor-pointer">+ ${addLabel}</button>
                    <button type="button" data-nb-open-3d="${p.id}" onclick="openQuickView(${p.id}, '3d')" class="inline-flex min-h-[26px] items-center gap-1 rounded-full border border-[#234d38]/20 bg-[#f4f7f0] px-2 py-0.5 text-[10.5px] font-bold text-[#173727] hover:bg-[#234d38] hover:text-white transition-colors cursor-pointer">${CUBE_SVG}<span>3D</span></button>
                  </div>
                </div>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  function renderEstimatedMealHtml(est) {
    if (!est || typeof est !== "object" || (!est.name && !est.kcal)) return "";
    const mealKey = "meal_" + (++_mealCounter);
    _estimatedMealRegistry[mealKey] = {
      name: String(est.name || tr5("Bữa ăn từ ảnh", "Photo Meal", "图片餐食", "사진 식사", "写真の食事")),
      kcal: Number(est.kcal) || 0,
      protein_g: Number(est.protein_g ?? est.protein) || 0,
      carb_g: Number(est.carb_g ?? est.carbs ?? est.carb) || 0,
      fat_g: Number(est.fat_g ?? est.fat) || 0
    };
    const m = _estimatedMealRegistry[mealKey];
    const loggedIn = !!getAuthUser();

    const cardTitle = tr5(
      "Ước lượng dinh dưỡng từ ảnh bữa ăn",
      "Estimated meal nutrition from photo",
      "图片餐食营养估算",
      "사진 속 식사 영양 추정",
      "写真からの栄養推定"
    );
    const logBtnLabel = loggedIn
      ? tr5("+ Ghi vào Nhật ký hôm nay", "+ Log to Today's Diary", "+ 记入今日饮食日记", "+ 오늘 식단 일기에 기록", "+ 今日の食事日記に記録")
      : tr5("Đăng nhập Google để ghi vào Nhật ký", "Sign in with Google to log diary", "登录 Google 记入饮食日记", "Google 로그인 후 일기 기록", "Googleログインで日記に記録");

    return `
      <div class="mt-3 rounded-xl border border-[#c6dcc0] bg-[#f4faf3] p-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-[10.5px] font-bold uppercase tracking-wider text-[#234d38]">🍽️ ${cardTitle}</div>
            <div class="text-xs sm:text-sm font-bold text-[#173727] mt-0.5">${escHtml(m.name)}</div>
          </div>
          <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">${Math.round(m.kcal)} kcal</span>
        </div>
        <div class="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-[#173727] tabular-nums">
          <span class="rounded-lg bg-white px-2 py-0.5 border border-[#dce2d4]">P: ${m.protein_g}g</span>
          <span class="rounded-lg bg-white px-2 py-0.5 border border-[#dce2d4]">C: ${m.carb_g}g</span>
          <span class="rounded-lg bg-white px-2 py-0.5 border border-[#dce2d4]">F: ${m.fat_g}g</span>
        </div>
        <div class="mt-2.5">
          <button type="button" onclick="${loggedIn ? `nbLogEstimatedMeal('${mealKey}', this)` : `if(typeof handleGoogleAuth==='function')handleGoogleAuth();else nbLogEstimatedMeal('${mealKey}', this)`}" class="nb-tactile-btn inline-flex min-h-[34px] items-center justify-center rounded-full bg-[#234d38] px-3.5 py-1.5 text-[11.5px] font-bold text-white hover:bg-[#173727] cursor-pointer">${logBtnLabel}</button>
        </div>
      </div>`;
  }

  function buildMultimodalBubbleObj(html) {
    return { vi: html, en: html, zh: html, ko: html, ja: html };
  }

  function scrollAdviceChatBottom() {
    setTimeout(() => {
      const box = document.querySelector("#nbAdviceChatScroll, .max-h-\\[420px\\].overflow-y-auto");
      if (box) box.scrollTop = box.scrollHeight;
    }, 60);
  }

  function extractPlainHistory(messages) {
    if (!Array.isArray(messages)) return [];
    const tmp = document.createElement("div");
    const mapped = messages
      .filter((m) => m && !m.__loading)
      .slice(-8)
      .map((m) => {
        tmp.innerHTML = String(m[curLang()] || m.vi || m.en || "");
        return {
          role: m.role === "user" ? "user" : "assistant",
          content: (tmp.textContent || "").trim().slice(0, 320)
        };
      })
      .filter((x) => x.content);
    // Drop leading assistant greeting(s) so history always starts with a user turn
    while (mapped.length > 0 && mapped[0].role !== "user") mapped.shift();
    return mapped.slice(-6);
  }

  function buildLocalFallbackMessage(q, hasImage) {
    const query = (q || "").trim() || "gợi ý thực đơn cân bằng giàu đạm";
    let baseReply = null;
    let usedSmartM2 = false;

    // Priority 1: Rich TDEE/Macro/Product-Card smart engine from nb-food-diary-ai.js
    if (window.NBM2 && typeof window.NBM2.buildSmartAiReply === "function") {
      try {
        baseReply = window.NBM2.buildSmartAiReply(query);
        usedSmartM2 = !!(baseReply && typeof baseReply === "object");
      } catch (_) {}
    }

    // Priority 2: Core fallback nbAdviceReply only if M2 smart engine is unavailable
    if (!baseReply && typeof window.nbAdviceReply === "function") {
      try {
        baseReply = window.nbAdviceReply(query);
      } catch (_) {}
    }

    const badgeByLang = usedSmartM2
      ? {
          vi: hasImage ? "Chế độ Trợ lý TDEE nội bộ · AI ảnh trực tuyến tạm gián đoạn" : "Chế độ Trợ lý TDEE nội bộ · AI trực tuyến tạm gián đoạn",
          en: hasImage ? "Built-in TDEE Engine · Online Vision AI paused" : "Built-in TDEE Engine · Online AI paused",
          zh: "内置 TDEE 营养引擎 · 在线 AI 暂时中断",
          ko: "내장 TDEE 엔진 · 온라인 AI 일시 지연",
          ja: "内蔵TDEEエンジン・オンラインAI一時停止"
        }
      : {
          vi: "Trợ lý nội bộ · AI trực tuyến tạm gián đoạn",
          en: "Built-in assistant · Online AI temporarily unavailable",
          zh: "本地营养顾问 · 在线 AI 暂时无响应",
          ko: "내장 어시스턴트 · 온라인 AI 일시 지연",
          ja: "内蔵アシスタント・オンラインAI一時停止"
        };

    const makeNote = (langKey) => `<div class="mt-2.5 flex items-center"><span class="nb-ai-fallback-badge inline-flex items-center gap-1 rounded-full bg-amber-50/90 border border-amber-200/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800">⚡ ${escHtml(badgeByLang[langKey] || badgeByLang.en)}</span></div>`;

    if (baseReply && typeof baseReply === "object") {
      return {
        role: "assistant",
        __fallback: true,
        __usedSmartM2: usedSmartM2,
        vi: (baseReply.vi || "") + makeNote("vi"),
        en: (baseReply.en || baseReply.vi || "") + makeNote("en"),
        zh: (baseReply.zh || baseReply.en || baseReply.vi || "") + makeNote("zh"),
        ko: (baseReply.ko || baseReply.en || baseReply.vi || "") + makeNote("ko"),
        ja: (baseReply.ja || baseReply.en || baseReply.vi || "") + makeNote("ja")
      };
    }

    const fallbackTxt = tr5(
      "Xin lỗi, AI đang bận. Bạn có thể tham khảo các món giàu đạm và chất xơ nổi bật ngay tại cửa hàng!",
      "Sorry, AI is temporarily busy. Feel free to explore our high-protein and fiber-rich dishes in the shop!",
      "抱歉，AI 暂时繁忙，您可直接浏览店内高蛋白与高纤维轻食！",
      "죄송합니다. AI가 잠시 바쁩니다. 매장의 고단백·고식이섬유 메뉴를 둘러보세요!",
      "申し訳ありません。AIが一時混み合っています。高タンパク・高食物繊維メニューをご覧ください。"
    );
    return {
      role: "assistant",
      __fallback: true,
      vi: fallbackTxt + makeNote("vi"),
      en: fallbackTxt + makeNote("en"),
      zh: fallbackTxt + makeNote("zh"),
      ko: fallbackTxt + makeNote("ko"),
      ja: fallbackTxt + makeNote("ja")
    };
  }

  // ============================================================================
  // 4. SAFE HOOK INSTALLATION (Zero Core Edits, Preserves M1 3D + M2 Features)
  // ============================================================================
  function installHooks() {
    mountHeaderVisualSearch();

    // Hook A: getFilteredProducts Visual Search priority is unified inside nb-shop-ux.js

    // Hook B: resetAllShopFilters — also clear visualSearch cleanly
    if (typeof window.resetAllShopFilters === "function" && !window.resetAllShopFilters.__nbAiVisionPatched) {
      const prevReset = window.resetAllShopFilters;
      const wrappedReset = function () {
        const st = getState();
        if (st) st.visualSearch = null;
        const oldBanner = document.getElementById("nbVisualSearchBanner");
        if (oldBanner) oldBanner.remove();
        return prevReset.apply(this, arguments);
      };
      wrappedReset.__nbAiVisionPatched = true;
      window.resetAllShopFilters = wrappedReset;
    }

    // Hook C: renderShop — inject #nbVisualSearchBanner right before #nbShopGridArea
    if (typeof window.renderShop === "function" && !window.renderShop.__nbAiVisionPatched) {
      const prevRenderShop = window.renderShop;
      const wrappedRenderShop = function () {
        const html = prevRenderShop.apply(this, arguments) || "";
        const banner = buildVisualSearchBannerHtml();
        if (!banner) return html;
        let idx = html.indexOf('<div id="nbShopGridArea"');
        if (idx === -1) idx = html.indexOf('<div id="nbMenuGridHeading"');
        if (idx !== -1) {
          return html.slice(0, idx) + banner + "\n" + html.slice(idx);
        }
        return banner + html;
      };
      wrappedRenderShop.__nbAiVisionPatched = true;
      window.renderShop = wrappedRenderShop;
    }

    // Hook D: renderAdvice — inject photo attach button, thumbnail preview bar & remove strict `required`
    if (typeof window.renderAdvice === "function" && !window.renderAdvice.__nbAiVisionPatched) {
      const prevRenderAdvice = window.renderAdvice;
      const wrappedRenderAdvice = function () {
        let html = prevRenderAdvice.apply(this, arguments) || "";

        const previewHtml = _pendingAdviceImg
          ? `<div id="nbAdvicePhotoPreview" class="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#c6dcc0] bg-[#f4faf3] px-3 py-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <img src="${escHtml(_pendingAdviceImg.dataUrl)}" alt="meal preview" class="size-11 shrink-0 rounded-xl object-cover border border-[#dce2d4]">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-[#173727] truncate">${tr5("Ảnh bữa ăn đã đính kèm", "Meal photo attached", "已添加餐品照片", "식사 사진 첨부됨", "食事の写真が添付されました")}</div>
                  <div class="text-[11px] text-[#526348] truncate">${escHtml(_pendingAdviceImg.fileName)}</div>
                </div>
              </div>
              <button type="button" onclick="nbClearAdvicePhoto()" aria-label="Remove photo" class="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white border border-[#dce2d4] text-xs font-bold text-[#526348] hover:text-red-600 hover:border-red-300 cursor-pointer">✕</button>
            </div>`
          : "";

        const attachBtnHtml = `
          <input id="nbAdvicePhotoInput" type="file" accept="image/*" class="hidden" onchange="nbHandleAdvicePhotoChange(this)">
          <button id="nbAdvicePhotoBtn" type="button" onclick="nbTriggerAdvicePhoto()" ${_adviceBusy ? "disabled" : ""} title="${escHtml(adviceAttachLabel())}" aria-label="${escHtml(adviceAttachLabel())}" class="nb-tactile-btn-light inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#dce2d4] bg-white px-3 text-[#234d38] hover:bg-[#e8f5e9] disabled:opacity-50 cursor-pointer">
            ${CAMERA_SVG}
          </button>`;

        // Insert preview bar right before <form onsubmit="submitAdviceChat(event)"
        const formAnchor = '<form onsubmit="submitAdviceChat(event)"';
        const fIdx = html.indexOf(formAnchor);
        if (fIdx !== -1 && previewHtml) {
          html = html.slice(0, fIdx) + previewHtml + "\n" + html.slice(fIdx);
        }
        // Ensure compact, aligned flex layout on mobile (<640px) without overflow
        html = html.replace(
          '<form onsubmit="submitAdviceChat(event)" class="mt-4 flex gap-3 border-t border-[#dce2d4] pt-4">',
          '<form onsubmit="submitAdviceChat(event)" class="mt-4 flex items-center gap-2 sm:gap-3 border-t border-[#dce2d4] pt-4">'
        );

        // Inject attach button right before <input id="adviceInput" and allow photo-only submission + min-w-0
        const inputAnchor = '<input id="adviceInput"';
        const iIdx = html.indexOf(inputAnchor);
        if (iIdx !== -1) {
          html = html.slice(0, iIdx) + attachBtnHtml + "\n" + html.slice(iIdx);
          html = html.replace('<input id="adviceInput" required ', '<input id="adviceInput" ');
          html = html.replace('class="min-h-[44px] flex-1 rounded-full', 'class="min-h-[44px] min-w-0 flex-1 rounded-full');
          html = html.replace('px-6 py-3 text-sm font-semibold text-white', 'shrink-0 px-4 sm:px-6 py-3 text-sm font-semibold text-white');
        }

        return html;
      };
      wrappedRenderAdvice.__nbAiVisionPatched = true;
      window.renderAdvice = wrappedRenderAdvice;
    }

    // Hook E: submitAdviceChat — real multimodal Edge Function + cards + diary log + safe fallback
    if (typeof window.submitAdviceChat === "function" && !window.submitAdviceChat.__nbAiVisionPatched) {
      const wrappedSubmitAdvice = async function (e) {
        if (e && e.preventDefault) e.preventDefault();
        if (_adviceBusy) return;
        const st = getState();
        if (!st || !Array.isArray(st.adviceMessages)) return;

        const inp = document.getElementById("adviceInput");
        const rawMsg = inp ? (inp.value || "").trim().slice(0, 500) : "";
        const attached = _pendingAdviceImg ? { ..._pendingAdviceImg } : null;

        if (!rawMsg && !attached) return;

        const message = rawMsg || tr5(
          "Phân tích dinh dưỡng và gợi ý món phù hợp cho bữa ăn trong ảnh này giúp mình.",
          "Please analyze the nutrition of this meal photo and suggest suitable dishes.",
          "请帮我分析这张餐品图片的营养成分并推荐合适餐品。",
          "이 식사 사진의 영양을 분석하고 어울리는 메뉴를 추천해 주세요.",
          "この食事写真の栄養を分析し、合うメニューを提案してください。"
        );

        const history = extractPlainHistory(st.adviceMessages);
        if (inp) inp.value = "";
        _pendingAdviceImg = null;

        // Short pure greeting fast-path (friendly live response without yellow fallback badge)
        const normGreet = message.toLowerCase().replace(/[!?.,~]+/g, "").trim();
        if (!attached && /^(hi|hello|hey|alo|chao|xin chao|chào|xin chào|chào bạn|hello shop|hi shop|你好|안녕|안녕하세요|こんにちは)$/.test(normGreet)) {
          st.adviceMessages.push({ role: "user", ...buildMultimodalBubbleObj(escHtml(message)) });
          st.adviceMessages.push({
            role: "assistant",
            ...buildMultimodalBubbleObj(tr5(
              "Chào bạn! 🌿 Mình là Trợ lý Dinh dưỡng AI của NourishBitfe Organics. Bạn muốn tìm món ăn theo mục tiêu (giảm cân, tăng cơ, dưới 100k), tính calo bữa ăn, hay gửi ảnh món ăn để mình phân tích ngay?",
              "Hi there! 🌿 I'm NourishBitfe Organics' AI Nutrition Assistant. Would you like meal picks for your goal, calorie estimates, or to analyze a meal photo?",
              "你好！🌿 我是 NourishBitfe 有机营养助手。想按目标挑选健康餐、估算热量，还是上传餐品照片分析营养？",
              "안녕하세요! 🌿 NourishBitfe AI 영양 어시스턴트입니다. 목표별 메뉴 추천, 칼로리 계산, 식사 사진 분석 중 무엇을 도와드릴까요?",
              "こんにちは！🌿 NourishBitfe AI栄養アシスタントです。目標別メニュー提案、カロリー計算、食事写真の分析など何でも聞いてください！"
            ))
          });
          if (typeof window.renderAll === "function") window.renderAll();
          scrollAdviceChatBottom();
          return;
        }

        _adviceBusy = true;

        // 1. Append user message bubble (with thumbnail if photo attached)
        const userHtml = attached
          ? `<div class="space-y-2">
              <img src="${escHtml(attached.dataUrl)}" alt="meal photo" class="max-h-40 rounded-xl border border-white/25 object-cover shadow-xs">
              <div>${escHtml(message)}</div>
            </div>`
          : escHtml(message);
        st.adviceMessages.push({ role: "user", ...buildMultimodalBubbleObj(userHtml) });

        // 2. Append live loading assistant bubble
        const loadingText = tr5(
          "AI đang phân tích...",
          "AI is analyzing...",
          "AI 正在分析...",
          "AI가 분석 중입니다...",
          "AIが分析しています..."
        );
        const loadingBubble = {
          role: "assistant",
          __loading: true,
          ...buildMultimodalBubbleObj(
            `<span class="inline-flex items-center gap-2 text-[#234d38] font-medium">${SPINNER_SVG}<span>${loadingText}</span></span>`
          )
        };
        st.adviceMessages.push(loadingBubble);
        const loadingIdx = st.adviceMessages.length - 1;

        if (typeof window.renderAll === "function") window.renderAll();
        scrollAdviceChatBottom();

        try {
          const activeCatalog = buildActiveCatalog();
          const M2 = window.NBM2;
          const hm = M2 && typeof M2.getHealthMetrics === "function" ? M2.getHealthMetrics() : {};
          const mergedAllergens = M2 && typeof M2.getMergedAllergens === "function"
            ? M2.getMergedAllergens()
            : (Array.isArray(st.health?.allergens) ? st.health.allergens : []);
          const healthPayload = {
            ...(st.health || {}),
            ...hm,
            allergens: mergedAllergens
          };
          const activeDiaryRows = (M2 && typeof M2.getActiveDiaryRows === "function") ? M2.getActiveDiaryRows() : [];
          const ds = (M2 && typeof M2.computeDiaryStats === "function")
            ? M2.computeDiaryStats(activeDiaryRows)
            : { tot: { kcal: 0, pro: 0 }, target: Number(hm.target) || 1800, remaining: Number(hm.target) || 1800, targetPro: 98 };
          const diaryToday = {
            date: (st && st.diaryDate) || new Date().toISOString().slice(0, 10),
            consumed_kcal: Math.round(ds.tot.kcal),
            consumed_protein_g: Math.round(ds.tot.pro * 10) / 10,
            target_kcal: ds.target,
            remaining_kcal: ds.remaining,
            remaining_protein_g: Math.max(0, Math.round((ds.targetPro - ds.tot.pro) * 10) / 10),
            items_logged: (activeDiaryRows || []).length
          };
          const { data, error } = await invokeEdgeWithTimeout({
            mode: "chat",
            message,
            imageBase64: attached ? attached.imageBase64 : undefined,
            mimeType: attached ? attached.mimeType : undefined,
            language: curLang(),
            health: healthPayload,
            diary_today: diaryToday,
            catalog: activeCatalog,
            history
          });

          let parsed = data;
          if (typeof parsed === "string") {
            const trimmed = parsed.trim();
            try {
              parsed = JSON.parse(trimmed);
            } catch (_) {
              parsed = trimmed ? { reply: trimmed } : null;
            }
          }

          if (!error && parsed && typeof parsed === "object" && !parsed.error) {
            const replyText = String(parsed.reply || parsed.answer || parsed.message || parsed.text || "").trim();
            const recIds = parsed.recommended_ids || parsed.recommendedIds || [];
            const estMeal = parsed.estimated_meal || parsed.estimatedMeal || null;

            if (replyText || (Array.isArray(recIds) && recIds.length) || estMeal) {
              const richHtml =
                (replyText ? `<div class="leading-6">${formatAiPlainText(replyText)}</div>` : "") +
                renderEstimatedMealHtml(estMeal) +
                renderRecommendedProductsHtml(recIds);
              st.adviceMessages[loadingIdx] = {
                role: "assistant",
                ...buildMultimodalBubbleObj(richHtml)
              };
            } else {
              console.warn("[nb-ai-nutrition fallback] empty parsed reply", parsed);
              st.adviceMessages[loadingIdx] = buildLocalFallbackMessage(message, !!attached);
            }
          } else {
            console.warn("[nb-ai-nutrition fallback]", error || parsed);
            st.adviceMessages[loadingIdx] = buildLocalFallbackMessage(message, !!attached);
          }
        } catch (err) {
          console.warn("[nb-ai-nutrition fallback] exception", err);
          st.adviceMessages[loadingIdx] = buildLocalFallbackMessage(message, !!attached);
        } finally {
          _adviceBusy = false;
          if (typeof window.renderAll === "function") window.renderAll();
          scrollAdviceChatBottom();
        }
      };
      wrappedSubmitAdvice.__nbAiVisionPatched = true;
      window.submitAdviceChat = wrappedSubmitAdvice;
    }

    // Keep Camera button mounted & 5-language tooltip synced after every SPA render via unified NBM2.onAfterRender
    if (window.NBM2 && typeof window.NBM2.onAfterRender === "function") {
      window.NBM2.onAfterRender(() => {
        mountHeaderVisualSearch();
      });
    } else {
      window.addEventListener("nb:products-rendered", () => {
        mountHeaderVisualSearch();
      });
    }

    // Register cleanly with M2 diagnostics if present
    if (window.NBM2 && window.NBM2.modules) {
      window.NBM2.modules.aiVision = true;
    }
  }

  window.NBAIVision = {
    __loaded: true,
    compressImageToBase64: nbCompressImageToBase64,
    clearVisualSearch: () => window.nbClearVisualSearch(),
    buildLocalFallbackMessage,
    pickSmartVisualFallback,
    isBusy: () => _visualSearchBusy || _adviceBusy
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();


// === features/nb-meal-planner.js ===
/* ============================================================================
 * NourishBitfe Organics — Smart Budget & TDEE Meal Planner + Group URL Share
 * File: ./features/nb-meal-planner.js (Sprint 1 — Plug-and-Play Module)
 * Features:
 *   1. Smart Daily Budget & Calorie Meal Planner: enter daily budget (e.g. 150k,
 *      180k, 250k) + Kcal target + Goal (Lose / Maintain / Muscle) -> builds
 *      optimal 2-3 dish combo from live `State.products` (in-stock, non-expired,
 *      allergen-safe) with Reroll, 3D preview, 1-tap Add All to Cart.
 *   2. Shareable Group Meal / Cart URL Hash (`#/?nb_plan=id:qty,...`): copy
 *      link to share with coworkers/friends; opening the link shows a Spatial
 *      Glass Shared Plan banner with 1-tap "Add all to bag".
 * Guardrails:
 *   - 0 extra WebGL contexts, 0 edits to 3D files, 100% 5-language & esc() safe
 * ============================================================================ */
(function () {
  "use strict";

  if (window.NBMealPlanner && window.NBMealPlanner.__loaded) return;

  const STORAGE_KEY = "nb_meal_planner_pref_v1";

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

  function userAllergens() {
    try {
      if (typeof window.nbUserAllergens === "function") {
        const list = window.nbUserAllergens();
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function loadPrefs() {
    const fallback = { open: false, budget: 200000, kcalTarget: 900, goal: "keep", variant: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          open: !!raw.open,
          budget: Math.max(50000, Math.min(2000000, Number(raw.budget) || 200000)),
          kcalTarget: Math.max(300, Math.min(4000, Number(raw.kcalTarget) || 900)),
          goal: ["lose", "keep", "gain"].includes(raw.goal) ? raw.goal : "keep",
          variant: Number(raw.variant) || 0
        };
      }
    } catch (_) {}
    return fallback;
  }

  let _prefs = loadPrefs();
  let _sharedPlan = null; // { items: [{ id, qty }], dismissed: false }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_prefs));
    } catch (_) {}
  }

  function getEligibleProducts() {
    const st = getState();
    const list = (st && Array.isArray(st.products)) ? st.products : [];
    const M2Ref = window.NBM2;
    return list.filter((p) => {
      if (!p || p.is_active === false) return false;
      if (typeof window.isSample === "function" && window.isSample(p)) return false;
      if (Number(p.stock_quantity) <= 0) return false;
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") return false;
      if (M2Ref && typeof M2Ref.productHasUserAllergen === "function" && M2Ref.productHasUserAllergen(p)) return false;
      return effectivePrice(p) > 0;
    });
  }

  // Combinatorial optimizer picking best 2-3 dish plan within budget & near Kcal target
  function computeMealPlan(budget, kcalTarget, goal, variantIdx) {
    const pool = getEligibleProducts();
    if (!pool.length) return { items: [], totalCost: 0, totalKcal: 0, totalPro: 0, totalFiber: 0 };

    const candidates = [];
    const n = Math.min(pool.length, 16);

    function scoreCombo(arr) {
      let cost = 0, kcal = 0, pro = 0, fiber = 0;
      const cats = new Set();
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i];
        cost += effectivePrice(p);
        kcal += Number(p.calories_kcal) || 0;
        pro += Number(p.protein_g) || 0;
        fiber += Number(p.fiber_g) || 0;
        if (p.category) cats.add(p.category);
      }
      if (cost > budget) return null;

      const kcalDiffRatio = Math.abs(kcal - kcalTarget) / Math.max(250, kcalTarget);
      let score = 100 - kcalDiffRatio * 48;
      // Reward using budget efficiently (65%..100%)
      const budgetUtil = cost / Math.max(1, budget);
      score += budgetUtil * 16;
      // Reward dish count (2 or 3 dishes) & category variety
      score += arr.length === 3 ? 14 : (arr.length === 2 ? 9 : -8);
      score += cats.size * 5;
      if (goal === "gain") score += pro * 0.9;
      else if (goal === "lose") score += fiber * 2.2 - Math.max(0, kcal - kcalTarget) * 0.08;
      else score += pro * 0.45 + fiber * 1.1;

      return { items: arr, totalCost: cost, totalKcal: Math.round(kcal), totalPro: Math.round(pro * 10) / 10, totalFiber: Math.round(fiber * 10) / 10, score };
    }

    // Evaluate 3-item combos, 2-item combos, and 1-item fallback
    for (let i = 0; i < n; i++) {
      const s1 = scoreCombo([pool[i]]);
      if (s1) candidates.push(s1);
      for (let j = i + 1; j < n; j++) {
        const s2 = scoreCombo([pool[i], pool[j]]);
        if (s2) candidates.push(s2);
        for (let k = j + 1; k < n; k++) {
          const s3 = scoreCombo([pool[i], pool[j], pool[k]]);
          if (s3) candidates.push(s3);
        }
      }
    }

    if (!candidates.length) {
      // Budget lower than cheapest single dish -> pick cheapest eligible item as friendly suggestion
      const sorted = pool.slice().sort((a, b) => effectivePrice(a) - effectivePrice(b));
      const p0 = sorted[0];
      return {
        items: [p0],
        totalCost: effectivePrice(p0),
        totalKcal: Math.round(Number(p0.calories_kcal) || 0),
        totalPro: Math.round((Number(p0.protein_g) || 0) * 10) / 10,
        totalFiber: Math.round((Number(p0.fiber_g) || 0) * 10) / 10,
        overBudget: true
      };
    }

    candidates.sort((a, b) => b.score - a.score);
    // Keep top 5 distinct combos for Reroll ("Đổi gợi ý")
    const topDistinct = [];
    const seenKeys = new Set();
    for (let i = 0; i < candidates.length && topDistinct.length < 5; i++) {
      const key = candidates[i].items.map((p) => p.id).sort((a, b) => a - b).join("-");
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        topDistinct.push(candidates[i]);
      }
    }
    const chosen = topDistinct[Math.abs(variantIdx) % topDistinct.length];
    return { ...chosen, variantCount: topDistinct.length, overBudget: false };
  }

  /* ==========================================================================
   * SHAREABLE URL HASH PARSER (`#/?nb_plan=1:1,3:1,6:1`)
   * ========================================================================== */
  function parseSharedPlanFromUrl() {
    try {
      const hash = window.location.hash || "";
      const qIdx = hash.indexOf("?");
      const searchStr = qIdx >= 0 ? hash.slice(qIdx + 1) : (window.location.search || "").replace(/^\?/, "");
      if (!searchStr) return;
      const params = new URLSearchParams(searchStr);
      const raw = params.get("nb_plan");
      if (!raw) return;
      const parsed = [];
      raw.split(",").slice(0, 12).forEach((pair) => {
        const [idStr, qtyStr] = pair.split(":");
        const id = Number(idStr);
        const qty = Math.max(1, Math.min(20, Number(qtyStr) || 1));
        if (Number.isFinite(id) && id > 0) parsed.push({ id, qty });
      });
      if (parsed.length) {
        _sharedPlan = { items: parsed, dismissed: false };
      }
    } catch (_) {}
  }

  function buildShareUrl(items) {
    const spec = items.map((x) => `${Number(x.id)}:${Number(x.qty || 1)}`).join(",");
    const base = window.location.origin + window.location.pathname;
    return `${base}#/?nb_plan=${encodeURIComponent(spec)}`;
  }

  async function copyShareLink(items) {
    if (!items || !items.length) return;
    const url = buildShareUrl(items);
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch (_) {}
    if (!copied) {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        ta.remove();
      } catch (_) {}
    }
    if (typeof window.showNotice === "function") {
      window.showNotice(
        copied ? "Đã sao chép link chia sẻ thực đơn nhóm!" : `Link thực đơn: ${url}`,
        copied ? "Group meal plan link copied!" : `Meal plan link: ${url}`
      );
    }
  }

  /* ==========================================================================
   * UI RENDERERS (Spatial Glass, 5-Language, Mobile 390px Safe)
   * ========================================================================== */
  function renderSharedPlanBannerHtml() {
    if (!_sharedPlan || _sharedPlan.dismissed) return "";
    const st = getState();
    const products = (st && Array.isArray(st.products)) ? st.products : [];
    const resolved = _sharedPlan.items
      .map((entry) => {
        const p = products.find((x) => Number(x.id) === entry.id && x.is_active !== false);
        return p ? { p, qty: entry.qty } : null;
      })
      .filter(Boolean);
    if (!resolved.length) return "";

    const totalCost = resolved.reduce((s, x) => s + effectivePrice(x.p) * x.qty, 0);
    const totalKcal = resolved.reduce((s, x) => s + (Number(x.p.calories_kcal) || 0) * x.qty, 0);

    return `
      <div id="nbSharedPlanBanner" class="nb-glass-card nb-specular-edge mb-4 rounded-2xl border border-[#234d38]/25 bg-[#eef7ec]/95 p-3.5 sm:p-4 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="rounded-full bg-[#234d38] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                🔗 ${tr5("Thực đơn nhóm được chia sẻ", "Shared Group Meal Plan", "共享团队餐单", "공유된 그룹 식단", "共有グループメニュー")}
              </span>
              <span class="text-xs font-bold text-[#ea580c] tabular-nums">${escHtml(fmtMoney(totalCost))}</span>
              <span class="text-xs text-[#526348] tabular-nums">· ${Math.round(totalKcal)} kcal</span>
            </div>
            <div class="mt-1.5 flex flex-wrap gap-1.5">
              ${resolved.map((x) => `<span class="inline-flex items-center gap-1 rounded-full bg-white/95 border border-[#dce2d4] px-2.5 py-0.5 text-[11px] font-medium text-[#173727]">${escHtml(prodName(x.p))} <b>×${x.qty}</b></span>`).join("")}
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="nbAddSharedPlanToCart()" class="nb-tactile-btn inline-flex min-h-[38px] items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#173a29] cursor-pointer">
              + ${tr5("Thêm trọn bộ vào giỏ", "Add all to bag", "一键全部加购", "전체 장바구니 담기", "まとめてカートへ")}
            </button>
            <button type="button" onclick="nbDismissSharedPlan()" aria-label="Close" class="inline-flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-[#526348] hover:text-red-700 cursor-pointer"><svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
          </div>
        </div>
      </div>`;
  }

  function renderPlannerWidgetHtml(forceOpen) {
    const isOpen = forceOpen ? true : _prefs.open;
    const plan = computeMealPlan(_prefs.budget, _prefs.kcalTarget, _prefs.goal, _prefs.variant);
    const goalLabels = {
      lose: tr5("Giảm cân", "Fat Loss", "减脂", "체중 감량", "減量"),
      keep: tr5("Giữ dáng", "Balanced", "均衡", "균형 유지", "バランス"),
      gain: tr5("Tăng cơ", "Muscle Gain", "增肌", "근육 증가", "筋力アップ")
    };
    const budgetPct = Math.min(100, Math.round((plan.totalCost / Math.max(1, _prefs.budget)) * 100));
    const remainBudget = Math.max(0, _prefs.budget - plan.totalCost);

    return `
      <section id="nbBudgetPlannerCard" class="nb-m2-panel nb-specular-edge mb-5 p-3.5 sm:p-4 w-full min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-base">🍱</span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <h3 class="text-sm sm:text-base font-bold text-[#173727] font-heading">
                  ${tr5("Lập thực đơn thông minh theo Ngân sách & Kcal", "Smart Budget & Kcal Meal Planner", "预算与热量智能配餐", "예산·칼로리 맞춤 식단 플래너", "予算＆カロリー最適メニュープランナー")}
                </h3>
                <span class="rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-bold text-[#234d38]">
                  ${tr5("1 chạm ghép bữa", "1-Tap Combo", "一键配餐", "원터치 구성", "ワンタップ作成")}
                </span>
              </div>
              <p class="text-[11px] sm:text-xs text-[#526348]">
                ${tr5(
                  "Chọn ngân sách ngày & mục tiêu calo — tự động ghép 2–3 món sạch ngon nhất, chia sẻ nhóm dễ dàng.",
                  "Pick your daily budget & calorie goal — auto-builds the best 2–3 clean dishes with 1-tap cart & group share.",
                  "设定每日预算与热量目标，自动组合2–3道优质轻食，支持一键加购与分享。",
                  "일일 예산과 칼로리 목표를 설정하면 최적의 2~3가지 클린 식단을 자동 구성합니다.",
                  "1日の予算とカロリー目標から最適な2〜3品を自動提案。まとめてカート追加・共有が可能。"
                )}
              </p>
            </div>
          </div>
          ${forceOpen ? "" : `
          <button id="nbBudgetPlannerToggle" type="button" onclick="nbToggleMealPlanner()" class="nb-tactile-btn-light inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-[#234d38]/20 bg-white px-4 py-1.5 text-xs font-bold text-[#234d38] hover:bg-[#234d38] hover:text-white transition-colors cursor-pointer">
            <span>${isOpen
              ? tr5("Thu gọn ▲", "Collapse ▲", "收起 ▲", "접기 ▲", "閉じる ▲")
              : tr5("Mở công cụ ghép bữa ▼", "Open Meal Planner ▼", "展开配餐器 ▼", "식단 플래너 열기 ▼", "プランナーを開く ▼")}</span>
          </button>`}
        </div>

        ${isOpen ? `
          <div id="nbBudgetPlannerBody" class="mt-4 space-y-3.5 border-t border-dashed border-[#dce2d4] pt-4">
            <!-- Controls row -->
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 min-w-0">
              <div class="min-w-0">
                <label for="nbPlanBudgetInput" class="block text-[11px] font-bold text-[#234d38] mb-1">
                  💰 ${tr5("Ngân sách / ngày (₫)", "Daily Budget (₫)", "每日预算 (₫)", "일일 예산 (₫)", "1日の予算 (₫)")}
                </label>
                <input id="nbPlanBudgetInput" type="number" min="50000" max="2000000" step="10000" inputmode="numeric" data-nb-pos-num="1" value="${_prefs.budget}" onchange="nbUpdateMealPlanner('budget', this.value)"
                  class="min-h-[40px] w-full min-w-0 rounded-xl border border-[#dce2d4] bg-white px-3 py-1.5 text-sm font-semibold text-[#173727] tabular-nums focus:border-[#234d38] focus:outline-none">
                <div class="mt-1.5 flex flex-wrap gap-1">
                  ${[150000, 200000, 280000].map((v) => `<button type="button" onclick="nbUpdateMealPlanner('budget', ${v})" class="nb-m2-chip !py-0.5 !px-2 !text-[10.5px]" data-active="${_prefs.budget === v}">${Math.round(v / 1000)}k</button>`).join("")}
                </div>
              </div>
              <div class="min-w-0">
                <label for="nbPlanKcalInput" class="block text-[11px] font-bold text-[#234d38] mb-1">
                  🔥 ${tr5("Mục tiêu Kcal combo", "Target Combo Kcal", "目标热量 (kcal)", "목표 칼로리 (kcal)", "目標カロリー (kcal)")}
                </label>
                <input id="nbPlanKcalInput" type="number" min="300" max="4000" step="50" inputmode="numeric" data-nb-pos-num="1" value="${_prefs.kcalTarget}" onchange="nbUpdateMealPlanner('kcalTarget', this.value)"
                  class="min-h-[40px] w-full min-w-0 rounded-xl border border-[#dce2d4] bg-white px-3 py-1.5 text-sm font-semibold text-[#173727] tabular-nums focus:border-[#234d38] focus:outline-none">
                <div class="mt-1.5 flex flex-wrap gap-1">
                  ${[650, 900, 1200].map((k) => `<button type="button" onclick="nbUpdateMealPlanner('kcalTarget', ${k})" class="nb-m2-chip !py-0.5 !px-2 !text-[10.5px]" data-active="${_prefs.kcalTarget === k}">${k} kcal</button>`).join("")}
                </div>
              </div>
              <div class="min-w-0">
                <span class="block text-[11px] font-bold text-[#234d38] mb-1">
                  🎯 ${tr5("Mục tiêu dinh dưỡng", "Nutrition Goal", "营养目标", "영양 목표", "栄養目標")}
                </span>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${["lose", "keep", "gain"].map((g) => `<button type="button" onclick="nbUpdateMealPlanner('goal', '${g}')" class="nb-m2-chip" data-active="${_prefs.goal === g}">${escHtml(goalLabels[g])}</button>`).join("")}
                </div>
              </div>
            </div>

            ${plan.items.length ? `
              <!-- Summary metrics + budget bar -->
              <div class="rounded-xl border border-[#dce2d4] bg-[#f7faf4] p-3">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div class="flex flex-wrap items-center gap-2 font-semibold text-[#173727] tabular-nums">
                    <span>${tr5("Tổng chi phí:", "Total cost:", "总价:", "총 금액:", "合計金額:")} <b class="text-[#ea580c]">${escHtml(fmtMoney(plan.totalCost))}</b></span>
                    <span>· 🔥 <b>${plan.totalKcal}</b> kcal</span>
                    <span>· 💪 <b>${plan.totalPro}g</b> ${tr5("Đạm", "Protein", "蛋白", "단백질", "P")}</span>
                    <span>· 🌿 <b>${plan.totalFiber}g</b> ${tr5("Xơ", "Fiber", "纤维", "식이섬유", "食物繊維")}</span>
                  </div>
                  <span class="text-[11px] font-semibold ${plan.overBudget ? "text-amber-700" : "text-[#234d38]"} tabular-nums">
                    ${plan.overBudget
                      ? tr5("Ngân sách hơi thấp — đang gợi ý món tối ưu nhất", "Budget tight — showing closest value pick", "预算偏低，已推荐最接近单品", "예산이 다소 낮아 최적 단품을 추천합니다", "予算が控えめのため最安おすすめを表示中")
                      : `${tr5("Còn dư ngân sách:", "Budget left:", "剩余预算:", "남은 예산:", "予算残高:")} ${escHtml(fmtMoney(remainBudget))}`}
                  </span>
                </div>
                <div class="nb-m2-progress-track mt-2">
                  <div class="nb-m2-progress-fill" style="width:${budgetPct}%"></div>
                </div>
              </div>

              <!-- Recommended dishes -->
              <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                ${plan.items.map((p, idx) => `
                  <div class="flex items-center justify-between gap-2.5 rounded-xl border border-[#dce2d4] bg-white p-2.5 shadow-2xs">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <img src="${escHtml(prodImg(p, "thumb"))}" alt="${escHtml(prodName(p))}" loading="lazy" decoding="async" class="size-12 shrink-0 rounded-lg object-cover bg-[#f4f6f0]">
                      <div class="min-w-0">
                        <div class="text-[10px] font-bold uppercase text-[#526348]">${tr5(`Món ${idx + 1}`, `Dish ${idx + 1}`, `第 ${idx + 1} 道`, `메뉴 ${idx + 1}`, `品目 ${idx + 1}`)}</div>
                        <div class="text-xs font-bold text-[#173727] truncate">${escHtml(prodName(p))}</div>
                        <div class="text-[11px] text-[#526348] tabular-nums">
                          ${p.calories_kcal != null ? `${Math.round(Number(p.calories_kcal))} kcal · ` : ""}<b class="text-[#ea580c]">${escHtml(fmtMoney(effectivePrice(p)))}</b>
                        </div>
                      </div>
                    </div>
                    <button type="button" data-nb-open-3d="${p.id}" onclick="openQuickView(${p.id}, '3d')" class="nb-quick-chip-3d !px-2 !py-1 text-[10.5px] font-bold shrink-0" title="${tr5("Xem 3D 360°", "View 3D 360°", "3D 360° 查看", "3D 360° 보기", "3D 360°表示")}">3D</button>
                  </div>`).join("")}
              </div>

              <!-- Action bar -->
              <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div class="flex flex-wrap items-center gap-2">
                  <button id="nbPlanAddAllBtn" type="button" onclick="nbAddPlannedComboToCart()" class="nb-tactile-btn nb-btn-shine inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173a29] cursor-pointer">
                    <span>+ ${tr5(`Thêm trọn bộ (${plan.items.length} món)`, `Add all (${plan.items.length} dishes)`, `一键加购 (${plan.items.length} 道)`, `전체 담기 (${plan.items.length}개)`, `まとめて追加 (${plan.items.length}品)`)}</span>
                  </button>
                  <button type="button" onclick="nbRerollMealPlanner()" class="nb-tactile-btn-light inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#dce2d4] bg-white px-3.5 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#eef4e8] cursor-pointer">
                    <span>↻ ${tr5("Đổi gợi ý khác", "Shuffle plan", "换一组推荐", "다른 추천 보기", "別の提案を見る")}</span>
                  </button>
                </div>
                <button id="nbPlanShareBtn" type="button" onclick="nbSharePlannedCombo()" class="nb-tactile-btn-light inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white px-3.5 py-2 text-xs font-semibold text-[#234d38] hover:border-[#234d38] cursor-pointer">
                  <span>🔗 ${tr5("Chia sẻ thực đơn nhóm", "Share group plan link", "分享团队餐单链接", "그룹 식단 링크 공유", "グループメニュー共有")}</span>
                </button>
              </div>
            ` : `
              <p class="text-xs text-[#526348]">${tr5("Chưa có sản phẩm phù hợp trong kho hiện tại.", "No eligible products in stock right now.", "当前暂无可组合的现货商品。", "현재 재고가 있는 추천 메뉴가 없습니다.", "現在在庫のあるおすすめ商品がありません。")}</p>
            `}
          </div>
        ` : ""}
      </section>`;
  }

  /* ==========================================================================
   * GLOBAL ACTIONS
   * ========================================================================== */
  function refreshDockOrRenderAll() {
    const st = getState();
    const dock = document.getElementById("nbPersonalizationDock");
    if (st && st.route === "shop" && dock && typeof window.nbBuildPersonalizationDockHtml === "function") {
      dock.outerHTML = window.nbBuildPersonalizationDockHtml();
      return;
    }
    if (typeof window.renderAll === "function") window.renderAll();
  }

  window.nbToggleMealPlanner = function () {
    _prefs.open = !_prefs.open;
    savePrefs();
    refreshDockOrRenderAll();
  };

  window.nbApplyMealPlannerPreset = function (opts) {
    const o = opts && typeof opts === "object" ? opts : {};
    if (o.budget !== undefined) {
      _prefs.budget = Math.max(50000, Math.min(2000000, Number(o.budget) || 200000));
    }
    if (o.kcalTarget !== undefined) {
      _prefs.kcalTarget = Math.max(300, Math.min(4000, Number(o.kcalTarget) || 900));
    }
    if (o.goal && ["lose", "keep", "gain"].includes(o.goal)) {
      _prefs.goal = o.goal;
    }
    if (o.open !== undefined) {
      _prefs.open = !!o.open;
    }
    _prefs.variant = 0;
    savePrefs();
  };

  window.nbUpdateMealPlanner = function (key, value) {
    if (key === "budget") {
      _prefs.budget = Math.max(50000, Math.min(2000000, Number(value) || 200000));
      _prefs.variant = 0;
    } else if (key === "kcalTarget") {
      _prefs.kcalTarget = Math.max(300, Math.min(4000, Number(value) || 900));
      _prefs.variant = 0;
    } else if (key === "goal" && ["lose", "keep", "gain"].includes(value)) {
      _prefs.goal = value;
      _prefs.variant = 0;
    }
    savePrefs();
    refreshDockOrRenderAll();
  };

  window.nbRerollMealPlanner = function () {
    _prefs.variant = (_prefs.variant + 1) % 5;
    savePrefs();
    refreshDockOrRenderAll();
  };

  window.nbAddPlannedComboToCart = function () {
    const plan = computeMealPlan(_prefs.budget, _prefs.kcalTarget, _prefs.goal, _prefs.variant);
    if (!plan.items.length) return;
    let addedCount = 0;
    if (typeof window.nbAddPlan === "function") {
      addedCount = Number(window.nbAddPlan(plan.items.map((p) => Number(p.id)), { silentToast: true }) || 0);
    } else if (typeof window.addToCart === "function") {
      plan.items.forEach((p) => { if (window.addToCart(p.id, 1, { silentToast: true })) addedCount++; });
    }
    if (addedCount <= 0) return;
    try {
      window.dispatchEvent(new CustomEvent("nb:cart:smart-reorder", {
        detail: { productIds: plan.items.map((p) => p.id), count: addedCount }
      }));
    } catch (_) {}
    const st = getState();
    const onShopOrDetail = st && (st.route === "shop" || st.route === "detail");
    const msg = tr5(
      `Đã thêm trọn bộ ${addedCount} món (${fmtMoney(plan.totalCost)}) vào giỏ!`,
      `Added all ${addedCount} dishes (${fmtMoney(plan.totalCost)}) to bag!`,
      `已将 ${addedCount} 道菜加入购物车！`,
      `${addedCount}개 메뉴를 장바구니에 담았습니다!`,
      `${addedCount}品をカートに追加しました！`
    );
    if (onShopOrDetail && typeof window.showToast === "function") {
      window.showToast(msg, "success");
    } else if (typeof window.showNotice === "function") {
      window.showNotice(msg, msg);
    }
  };

  window.nbSharePlannedCombo = function () {
    const plan = computeMealPlan(_prefs.budget, _prefs.kcalTarget, _prefs.goal, _prefs.variant);
    if (!plan.items.length) return;
    copyShareLink(plan.items.map((p) => ({ id: p.id, qty: 1 })));
  };

  window.nbAddSharedPlanToCart = function () {
    if (!_sharedPlan || !_sharedPlan.items.length) return;
    const st = getState();
    const products = (st && Array.isArray(st.products)) ? st.products : [];
    const counts = {};
    let added = 0;
    _sharedPlan.items.forEach(({ id, qty }) => {
      const p = products.find((x) => Number(x.id) === id && x.is_active !== false && Number(x.stock_quantity) > 0);
      if (p) {
        counts[p.id] = (counts[p.id] || 0) + (Number(qty) || 1);
        added++;
      }
    });
    let actuallyAdded = 0;
    if (added && typeof window.nbAddCounts === "function") {
      actuallyAdded = Number(window.nbAddCounts(counts, { silentToast: true }) || 0);
    } else if (added && typeof window.addToCart === "function") {
      Object.entries(counts).forEach(([pid, q]) => { if (window.addToCart(Number(pid), q, { silentToast: true })) actuallyAdded += q; });
    }
    if (actuallyAdded <= 0) return;
    _sharedPlan.dismissed = true;
    try {
      window.dispatchEvent(new CustomEvent("nb:cart:smart-reorder", {
        detail: { productIds: _sharedPlan.items.map((x) => x.id), count: actuallyAdded }
      }));
    } catch (_) {}
    const banner = document.getElementById("nbSharedPlanBanner");
    if (banner) banner.remove();
    const onShopOrDetail = st && (st.route === "shop" || st.route === "detail");
    const sharedMsg = tr5(
      `Đã thêm ${actuallyAdded} món từ thực đơn nhóm vào giỏ!`,
      `Added ${actuallyAdded} group dishes to bag!`,
      `已将团队菜单 ${actuallyAdded} 道菜加入购物车！`,
      `공유 식단 ${actuallyAdded}개 메뉴를 장바구니에 담았습니다!`,
      `共有メニュー${actuallyAdded}品をカートに追加しました！`
    );
    if (onShopOrDetail && typeof window.showToast === "function") {
      window.showToast(sharedMsg, "success");
    } else if (typeof window.showNotice === "function") {
      window.showNotice(sharedMsg, sharedMsg);
    }
  };

  window.nbDismissSharedPlan = function () {
    if (_sharedPlan) _sharedPlan.dismissed = true;
    const banner = document.getElementById("nbSharedPlanBanner");
    if (banner) {
      banner.remove();
      return;
    }
    if (typeof window.renderAll === "function") window.renderAll();
  };

  /* ==========================================================================
   * PLUG-AND-PLAY PATCH ON renderShop & renderCart (Zero Core Edits)
   * ========================================================================== */
  function installPatches() {
    parseSharedPlanFromUrl();

    if (window.NBM2) {
      window.NBM2._renderMealPlannerTab = renderPlannerWidgetHtml;
    }
    window.nbMountSharedPlanBannerIfNeeded = function () {
      parseSharedPlanFromUrl();
      if (document.getElementById("nbSharedPlanBanner")) return;
      const sharedHtml = renderSharedPlanBannerHtml();
      if (!sharedHtml) return;
      const dock = document.getElementById("nbPersonalizationDock") || document.getElementById("nbShopGridArea");
      if (dock && dock.parentElement) {
        const wrap = document.createElement("div");
        wrap.innerHTML = sharedHtml;
        if (wrap.firstElementChild) dock.parentElement.insertBefore(wrap.firstElementChild, dock);
      }
    };
    if (typeof window.renderShop === "function" && !window.renderShop.__nbPlannerPatched) {
      const prevRenderShop = window.renderShop;
      const wrappedRenderShop = function () {
        const html = prevRenderShop.apply(this, arguments) || "";
        const sharedHtml = renderSharedPlanBannerHtml();
        if (!sharedHtml) return html;
        const anchor = '<section id="nbPersonalizationDock"';
        let idx = html.indexOf(anchor);
        if (idx === -1) idx = html.indexOf('<div id="nbMenuGridHeading"');
        if (idx !== -1) return html.slice(0, idx) + sharedHtml + "\n" + html.slice(idx);
        return sharedHtml + html;
      };
      wrappedRenderShop.__nbPlannerPatched = true;
      window.renderShop = wrappedRenderShop;
    }

    // Also allow sharing current Cart as a group order link right from #/cart
    if (typeof window.renderCart === "function" && !window.renderCart.__nbPlannerPatched) {
      const prevRenderCart = window.renderCart;
      const wrappedRenderCart = function () {
        const html = prevRenderCart.apply(this, arguments) || "";
        const cartItems = typeof window.getCartItems === "function" ? window.getCartItems() : [];
        if (!cartItems.length) return html;
        const shareBtn = `
          <button type="button" onclick="nbShareCurrentCart()" class="nb-tactile-btn-light shrink-0 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#143324]/20 bg-white px-4 py-1.5 text-xs font-bold text-[#143324] hover:border-[#143324] hover:bg-[#f4f7f1] transition-colors cursor-pointer">
            <svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            <span>${tr5("Chia sẻ giỏ hàng đặt nhóm (URL)", "Share group cart link (URL)", "分享拼单购物车链接", "그룹 장바구니 링크 공유", "グループカートリンクを共有")}</span>
          </button>`;
        const slotToken = '<div id="nbCartShareSlot"></div>';
        if (html.includes(slotToken)) {
          return html.replace(slotToken, `<div id="nbCartShareSlot" class="shrink-0">${shareBtn}</div>`);
        }
        const h1End = html.indexOf("</h1>");
        if (h1End !== -1) {
          return html.slice(0, h1End + 5) + `<div class="mt-3 flex justify-end">${shareBtn}</div>` + html.slice(h1End + 5);
        }
        return html + shareBtn;
      };
      wrappedRenderCart.__nbPlannerPatched = true;
      window.renderCart = wrappedRenderCart;
    }
  }

  window.nbShareCurrentCart = function () {
    const cartItems = typeof window.getCartItems === "function" ? window.getCartItems() : [];
    const items = cartItems
      .map((c) => ({ id: c.productId || c.id, qty: c.quantity || 1 }))
      .filter((x) => x.id);
    if (!items.length) return;
    copyShareLink(items);
  };

  window.NBMealPlanner = {
    __loaded: true,
    version: "1.0.0",
    computeMealPlan,
    buildShareUrl
  };

  window.addEventListener("hashchange", () => {
    parseSharedPlanFromUrl();
    if (_sharedPlan && !_sharedPlan.dismissed && typeof window.renderAll === "function") {
      window.renderAll();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installPatches);
  } else {
    installPatches();
  }
})();


// === features/nb-hydration-policy-tools.js ===
/* ============================================================================
 * NourishBitfe Organics — Sprint 11: Interactive Delivery Fee & Slot Estimator
 * + Searchable Policy FAQ Accordion (on #/policy)
 * + Daily Hydration Tracker (weight × 35 ml, on #/diary & #/policy)
 * (nb-hydration-policy-tools.js)
 *
 * Plug-and-play module — wraps renderPolicy & renderDiary safely.
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__nbHydrationPolicyLoaded) return;
  window.__nbHydrationPolicyLoaded = true;

  const HYDRATION_PREFIX = "nb_hydration_";
  const TDEE_KEY = "nb_guest_tdee_v1";

  let estZone = "inner_hcm"; // inner_hcm | outer_hcm | nationwide
  let estSubtotal = 220000;
  let faqQuery = "";

  const getState = () => (window.NBM2 && window.NBM2.getState ? window.NBM2.getState() : window.State);

  const escHtml = (v) => window.NBM2.escHtml(v);

  const t5 = (vi, en, zh, ko, ja) => window.NBM2.tr5(vi, en, zh, ko, ja);

  const fmtMoney = (v) => window.NBM2.fmtMoney(v);

  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "info");
  }

  function vnDateStr() {
    const vn = new Date(Date.now() + 7 * 3600 * 1000);
    return vn.toISOString().slice(0, 10);
  }

  function vnHourNow() {
    const vn = new Date(Date.now() + 7 * 3600 * 1000);
    return vn.getUTCHours();
  }

  // ---- 1. Daily Hydration Tracker (100% synced with #/health nbComputeDailyTargets) ----
  function getHydrationGoalMl() {
    const st = getState() || {};
    const h = (st.health && (st.health.target || st.health.weight || st.health.weight_kg))
      ? st.health
      : (st.healthResult && (st.healthResult.target || st.healthResult.weight || st.healthResult.weight_kg) ? st.healthResult : null);
    let w = Number((h && (h.weight || h.weight_kg)) || (st.profile && st.profile.weight_kg) || 0) || 0;
    let goal = (h && h.goal) || "keep";
    let target = Number(h && h.target) || 1800;
    if (!w) {
      try {
        const raw = localStorage.getItem(TDEE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          const qw = Number(p && (p.weight || p.weight_kg));
          if (qw >= 30 && qw <= 220) {
            w = qw;
            if (!h && p.goal) goal = p.goal;
            if (!h && p.target) target = Number(p.target) || target;
          }
        }
      } catch (_) {}
    }
    if (typeof window.nbComputeDailyTargets === "function") {
      return window.nbComputeDailyTargets({ weight: w, goal, target }).waterMl;
    }
    const rawWater = (w >= 30 && w <= 220 ? w : 60) * 33;
    return Math.max(1500, Math.min(3500, Math.round(rawWater / 50) * 50));
  }

  function getTodayWaterMl() {
    const date = (window.State && window.State.diaryDate) || vnDateStr();
    try {
      const map = JSON.parse(localStorage.getItem("nb_m2_water_v1") || "{}") || {};
      const val = Number(map[date]);
      if (map[date] !== undefined && Number.isFinite(val) && val >= 0) return val;
      // Di trú đọc 1 lần từ khóa cũ nếu có
      const legacy = Number(localStorage.getItem(HYDRATION_PREFIX + date));
      if (Number.isFinite(legacy) && legacy > 0) {
        const migrated = Math.max(0, Math.min(5000, Math.round(legacy)));
        map[date] = migrated;
        localStorage.setItem("nb_m2_water_v1", JSON.stringify(map));
        return migrated;
      }
    } catch (_) {}
    return 0;
  }

  function writeTodayWaterFallback(ml) {
    const num = Number(ml);
    if (!Number.isFinite(num)) return getTodayWaterMl();
    const clamped = Math.max(0, Math.min(5000, Math.round(num)));
    try {
      const map = JSON.parse(localStorage.getItem("nb_m2_water_v1") || "{}") || {};
      const date = (window.State && window.State.diaryDate) || vnDateStr();
      map[date] = clamped;
      localStorage.setItem("nb_m2_water_v1", JSON.stringify(map));
    } catch (_) {}
    return clamped;
  }

  window.nbAdjustWater = function (delta) {
    if (typeof window.nbM2AdjustWater === "function") {
      window.nbM2AdjustWater(Number(delta) || 0);
      return;
    }
    writeTodayWaterFallback(getTodayWaterMl() + Number(delta || 0));
  };

  window.nbResetWater = function () {
    const cur = getTodayWaterMl();
    if (typeof window.nbM2AdjustWater === "function") {
      if (cur > 0) window.nbM2AdjustWater(-cur);
      return;
    }
    writeTodayWaterFallback(0);
  };

  // ---- 2. Interactive Delivery Fee & Slot Estimator (#/policy) --------------
  function computeDeliveryEstimate(zone, subtotal) {
    const st = getState();
    const baseFee = Number((st && st.settings && st.settings.shipping_fee) ?? 30000);
    const freeMin = Number((st && st.settings && st.settings.free_shipping_min) ?? 300000);
    const sub = Math.max(0, Number(subtotal) || 0);
    const isFree = sub >= freeMin;

    let fee = isFree ? 0 : baseFee;
    let eta = t5("45–90 phút (Giữ nhiệt nóng/lạnh)", "45–90 mins (Insulated fresh bag)", "45–90 分钟（恒温保鲜送达）", "45–90분 (보온/보냉 배송)", "45〜90分（保冷・保温配送）");
    if (zone === "outer_hcm") {
      fee = isFree ? 0 : baseFee + 10000;
      eta = t5("90–120 phút (Giao theo ca tươi)", "90–120 mins (Scheduled fresh shift)", "90–120 分钟（按时段新鲜配送）", "90–120분 (시간대별 배송)", "90〜120分（シフト配送）");
    } else if (zone === "nationwide") {
      fee = isFree ? 0 : baseFee + 15000;
      eta = t5("1–3 ngày (Áp dụng Granola, hạt, bột đạm, đồ khô)", "1–3 days (Granola, nuts, protein & dry goods)", "1–3 天（适用麦片、坚果、蛋白粉等干货）", "1–3일 (그래놀라·견과류·단백질 파우더)", "1〜3日（グラノーラ・ナッツ・プロテイン等）");
    }

    const h = vnHourNow();
    let nextSlot;
    if (zone === "nationwide") {
      nextSlot = t5("Đóng gói gửi chuyển phát nhanh trong ngày", "Packed & dispatched via express courier today", "当日打包发出快递", "당일 포장 및 택배 발송", "本日中に宅配便で発送");
    } else if (h < 10) {
      nextSlot = t5("☀️ Ca Trưa hôm nay (11:00–13:00)", "☀️ Today Lunch Slot (11:00–13:00)", "☀️ 今日午间 (11:00–13:00)", "☀️ 오늘 점심 슬롯 (11:00–13:00)", "☀️ 本日昼枠 (11:00–13:00)");
    } else if (h < 16) {
      nextSlot = t5("🌙 Ca Chiều tối hôm nay (17:00–19:00)", "🌙 Today Evening Slot (17:00–19:00)", "🌙 今日晚间 (17:00–19:00)", "🌙 오늘 저녁 슬롯 (17:00–19:00)", "🌙 本日夕方枠 (17:00–19:00)");
    } else {
      nextSlot = t5("🌅 Ca Sáng mai (08:00–10:00)", "🌅 Tomorrow Morning (08:00–10:00)", "🌅 明日早间 (08:00–10:00)", "🌅 내일 오전 슬롯 (08:00–10:00)", "🌅 翌朝枠 (08:00–10:00)");
    }

    const gap = Math.max(0, freeMin - sub);
    return { fee, isFree, freeMin, gap, eta, nextSlot };
  }

  function buildDeliveryEstimatorHtml() {
    const est = computeDeliveryEstimate(estZone, estSubtotal);
    const zones = [
      { id: "inner_hcm", vi: "Nội thành TP.HCM", en: "Central HCMC", zh: "胡志明市中心", ko: "호치민 도심", ja: "ホーチミン中心部" },
      { id: "outer_hcm", vi: "Ngoại thành / Thủ Đức", en: "Outer HCMC / Thu Duc", zh: "胡志明近郊/守德", ko: "호치민 외곽/투득", ja: "ホーチミン郊外" },
      { id: "nationwide", vi: "Tỉnh thành khác", en: "Nationwide (Dry goods)", zh: "越南全国（干货）", ko: "전국 배송 (건식품)", ja: "全国配送（乾物）" }
    ];

    return `
      <section id="nbDeliveryEstimatorCard" class="mb-8 rounded-3xl border border-[#cfe0cf] bg-gradient-to-br from-[#f6faf3] via-white to-[#fff8ee] p-5 sm:p-6 shadow-2xs space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-base sm:text-lg font-extrabold text-[#173727]">🚚 ${t5("Ước tính Phí giao & Ca nhận hàng sớm nhất", "Delivery Fee & Earliest Slot Estimator", "运费与最早配送时段估算", "배송비 및 최단 배송 시간 계산", "配送料・最短お届け枠シミュレーター")}</h2>
            <p class="text-xs text-[#526348]">${t5(`Tự động tính theo giờ Việt Nam (UTC+7) · Miễn phí ship từ ${fmtMoney(est.freeMin)}`, `Calculated in Vietnam Time (UTC+7) · Free delivery from ${fmtMoney(est.freeMin)}`, `按越南时间实时计算 · 满 ${fmtMoney(est.freeMin)} 包邮`, `베트남 현지 시간 기준 · ${fmtMoney(est.freeMin)} 이상 무료배송`, `ベトナム時間基準・${fmtMoney(est.freeMin)}以上で送料無料`)}</p>
          </div>
          <button type="button" onclick="nbEstimatorUseCartSubtotal()" class="inline-flex min-h-[40px] items-center rounded-full bg-[#d4f259] px-4 text-xs font-extrabold text-[#173727] hover:brightness-95 shadow-xs cursor-pointer">
            🛍️ ${t5("Lấy từ giỏ hàng", "Use My Cart Total", "使用购物车金额", "내 장바구니 금액 적용", "カート金額を反映")}
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-2">
            <p class="text-xs font-bold text-[#526348]">${t5("1. Khu vực nhận hàng", "1. Delivery Zone", "1. 配送区域", "1. 배송 지역", "1. 配送エリア")}</p>
            <div class="flex flex-wrap gap-1.5">
              ${zones.map(z => `
                <button type="button" data-nb-est-zone="${z.id}" onclick="nbSetEstZone('${z.id}')"
                  class="inline-flex min-h-[44px] items-center rounded-xl border px-3 text-xs font-bold transition-colors cursor-pointer ${estZone === z.id ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#234d38] hover:border-[#648358]"}">
                  ${t5(z.vi, z.en, z.zh, z.ko, z.ja)}
                </button>`).join("")}
            </div>
          </div>

          <div class="space-y-2">
            <p class="text-xs font-bold text-[#526348]">${t5("2. Giá trị đơn dự kiến (₫)", "2. Estimated Order Subtotal", "2. 预计订单金额", "2. 예상 주문 금액", "2. 予定注文金額")}</p>
            <div class="flex flex-wrap items-center gap-1.5">
              ${[150000, 220000, 320000].map(v => `
                <button type="button" data-nb-est-sub="${v}" onclick="nbSetEstSubtotal(${v})"
                  class="inline-flex min-h-[44px] items-center rounded-xl border px-3 text-xs font-bold tabular-nums cursor-pointer ${estSubtotal === v ? "border-[#ea580c] bg-[#ea580c] text-white" : "border-[#dce2d4] bg-white text-[#234d38] hover:bg-[#f4f7ef]"}">
                  ${fmtMoney(v)}
                </button>`).join("")}
            </div>
          </div>
        </div>

        <div id="nbEstResultBox" class="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-[#1b4d2e] p-4 text-xs text-white tabular-nums shadow-sm">
          <div>
            <p class="text-white/80 font-semibold">${t5("Phí giao hàng dự kiến", "Estimated Fee", "预计运费", "예상 배송비", "予想配送料")}</p>
            <p id="nbEstFeeVal" class="mt-1 text-base font-extrabold text-[#d4f259]">
              ${est.isFree ? t5("0 ₫ (Miễn phí)", "0 ₫ (Free!)", "0 ₫（包邮）", "0 ₫ (무료)", "0 ₫（無料）") : fmtMoney(est.fee)}
            </p>
            ${est.gap > 0 ? `<p class="text-[11px] text-white/80 mt-0.5">${t5(`Thêm ${fmtMoney(est.gap)} để Freeship`, `Add ${fmtMoney(est.gap)} for Free`, `再加 ${fmtMoney(est.gap)} 免运费`, `${fmtMoney(est.gap)} 추가 시 무료`, `あと${fmtMoney(est.gap)}で無料`)}</p>` : ""}
          </div>
          <div>
            <p class="text-white/80 font-semibold">${t5("Ca nhận sớm nhất", "Earliest Slot", "最早送达时段", "가장 빠른 배송", "最短お届け枠")}</p>
            <p id="nbEstSlotVal" class="mt-1 text-sm font-extrabold text-white">${escHtml(est.nextSlot)}</p>
          </div>
          <div>
            <p class="text-white/80 font-semibold">${t5("Thời gian vận chuyển", "Transit Time", "配送时效", "배송 소요", "配送目安")}</p>
            <p class="mt-1 text-xs font-bold text-[#d4f259]">${escHtml(est.eta)}</p>
          </div>
        </div>
      </section>`;
  }

  function refreshEstimatorInDom() {
    const el = document.getElementById("nbDeliveryEstimatorCard");
    if (el) el.outerHTML = buildDeliveryEstimatorHtml();
  }

  window.nbSetEstZone = function (z) {
    estZone = z || "inner_hcm";
    refreshEstimatorInDom();
  };

  window.nbSetEstSubtotal = function (v) {
    estSubtotal = Math.max(0, Number(v) || 0);
    refreshEstimatorInDom();
  };

  window.nbEstimatorUseCartSubtotal = function () {
    const items = typeof window.getCartItems === "function" ? window.getCartItems() : [];
    const sub = items.reduce((s, i) => s + (Number(i.price_vnd) || 0) * (Number(i.quantity) || 0), 0);
    if (sub <= 0) {
      toast(t5("Giỏ hàng đang trống — chọn mức tiền mẫu bên dưới nhé!", "Your cart is empty — pick a preset amount below!", "购物车为空，请选择下方预设金额！", "장바구니가 비어 있습니다.", "カートは空です。"), "info");
      return;
    }
    estSubtotal = Math.round(sub);
    refreshEstimatorInDom();
    toast(t5(`Đã áp tổng giỏ hàng (${fmtMoney(estSubtotal)}) vào công cụ ước tính!`, `Applied cart total (${fmtMoney(estSubtotal)}) to estimator!`, `已应用购物车金额！`, `장바구니 금액 적용 완료!`, `カート合計を反映しました！`), "success");
  };

  // ---- 3. Searchable Policy Quick FAQ Accordion (#/policy) ------------------
  const FAQ_ITEMS = [
    {
      qVi: "Giao hàng 2 giờ hoạt động như thế nào?",
      qEn: "How does 2-hour express delivery work?",
      qZh: "同城2小时极速配送是如何运作的？",
      qKo: "2시간 빠른 배송은 어떻게 진행되나요?",
      qJa: "2時間エクスプレス配送の仕組みは？",
      aVi: "Ngay khi bạn đặt đơn, bếp chế biến tươi nóng và đóng hộp trong 30 phút. Shipper chuyên biệt kèm túi giữ nhiệt lạnh/nóng giao tận tay trong tối đa 90 phút.",
      aEn: "Right after checkout, our kitchen prepares and seals your meals fresh in 30 minutes, and dedicated insulated couriers deliver within 90 minutes.",
      aZh: "下单确认后后厨30分钟内现做封装，配备专业冷热保温箱的专职骑手在90分钟内送达。",
      aKo: "주문 즉시 30분 내 신선 조리·포장 후 보온/보냉 전용 가방으로 90분 이내 배송합니다.",
      aJa: "ご注文後30分以内に出来立てを梱包し、保冷・保温バッグで90分以内にお届けします。"
    },
    {
      qVi: "Món Eat Clean nấu chín bảo quản được bao lâu?",
      qEn: "How long do freshly cooked Eat Clean meals stay fresh?",
      qZh: "现做轻食可以保存多久？",
      qKo: "조리된 잇클린 식단은 얼마나 보관할 수 있나요?",
      qJa: "調理済みミールの消費期限は？",
      aVi: "Món nấu chín được chế biến ngay trước ca giao, không chất bảo quản. Ngon nhất khi dùng trong 4 giờ hoặc bảo quản ngăn mát 2–4°C tối đa 24 giờ và hâm nóng 60–90 giây.",
      aEn: "Cooked fresh right before your shift with zero preservatives. Best enjoyed within 4 hours, or refrigerated at 2–4°C for up to 24 hours and reheated 60–90s.",
      aZh: "配送前现做，无防腐剂。建议4小时内食用，或 2–4°C 冷藏保存24小时内加热食用。",
      aKo: "방부제 없이 배송 직전 조리합니다. 4시간 이내 섭취 또는 2~4°C 냉장 최대 24시간 보관 후 데워 드세요.",
      aJa: "保存料不使用で配達直前に調理。4時間以内、または冷蔵2〜4°Cで24時間以内にお召し上がりください。"
    },
    {
      qVi: "Làm sao thanh toán bằng VietQR nhanh và chính xác?",
      qEn: "How does instant VietQR payment work?",
      qZh: "如何使用 VietQR 快捷转账付款？",
      qKo: "VietQR 즉시 결제는 어떻게 하나요?",
      qJa: "VietQR決済の手順は？",
      aVi: "Chọn 'Chuyển khoản ngân hàng' ở bước Thanh toán. Sau khi bấm Đặt hàng, mã VietQR chuẩn phẳng (không bị méo) kèm số tiền & nội dung chuyển khoản sẽ hiện ngay trong mục Đơn mua.",
      aEn: "Choose Bank Transfer at Checkout. After placing your order, a crisp undistorted VietQR code with exact amount and reference note appears immediately in Your Orders.",
      aZh: "结算时选择银行转账，下单后订单页即刻显示清晰 VietQR 码及准确金额与备注。",
      aKo: "결제 시 계좌이체를 선택하면 주문 내역에 정확한 금액과 메모가 담긴 VietQR 코드가 즉시 표시됩니다.",
      aJa: "銀行振込を選択すると、注文履歴に金額・メモ入りの鮮明なVietQRコードが表示されます。"
    },
    {
      qVi: "Tôi bị dị ứng hải sản, hạt hoặc sữa — làm sao tránh đặt nhầm?",
      qEn: "I have seafood, nut, or dairy allergies — how can I avoid them?",
      qZh: "我对海鲜、坚果或乳制品过敏怎么办？",
      qKo: "해산물·견과류·유제품 알레르기가 있는데 어떻게 피하나요?",
      qJa: "アレルギー食材を避ける方法は？",
      aVi: "Bật ngay 'Lá chắn Dị ứng chủ động' ở đầu trang Cửa hàng. Hệ thống sẽ gắn cảnh báo lên món chứa chất bạn tránh và bật hộp thoại xác nhận trước khi thêm vào giỏ.",
      aEn: "Enable the Proactive Allergen Shield at the top of the Shop page. Dishes containing your avoided allergens are flagged and guarded with a confirmation prompt before adding to bag.",
      aZh: "在商店顶部开启「过敏原防护」，含过敏成分的餐品会自动标示并在加购前弹出确认提示。",
      aKo: "스토어 상단의 알레르기 방패를 켜면 해당 메뉴에 경고가 표시되고 장바구니 추가 전 확인창이 뜹니다.",
      aJa: "ショップ上部のアレルゲンシールドをONにすると、該当メニューに警告と確認ダイアログが表示されます。"
    },
    {
      qVi: "Có thể đặt gói giao định kỳ Thứ 2-4-6 hoặc Thứ 2–Thứ 6 không?",
      qEn: "Can I schedule recurring Mon-Wed-Fri or weekday office meals?",
      qZh: "可以预订周一三五或工作日定期送餐吗？",
      qKo: "월·수·금 또는 평일 정기 배송을 신청할 수 있나요?",
      qJa: "週次定期デリバリーは可能ですか？",
      aVi: "Hoàn toàn được! Ở bước Thanh toán, chọn gói Lịch giao định kỳ (Thứ 2-4-6, Thứ 2–6 Văn phòng, hoặc Cả tuần) và thời hạn 1–4 tuần. Bạn có thể tạm dừng/đổi món linh hoạt qua Zalo.",
      aEn: "Yes! At Checkout, pick a Weekly Meal Subscription (Mon-Wed-Fri, Mon-Fri Office, or Daily) for 1–4 weeks. Pause or swap dishes anytime via Zalo.",
      aZh: "可以！在结算页选择每周定期配送计划（1–4周），可随时通过 Zalo 暂停或换菜。",
      aKo: "네! 결제 단계에서 주간 정기 식단(1~4주)을 선택할 수 있으며 Zalo로 언제든 변경 가능합니다.",
      aJa: "はい、レジ画面で1〜4週間の定期プランを選択でき、Zaloからいつでも変更可能です。"
    },
    {
      qVi: "Chính sách đổi trả trong 24 giờ áp dụng thế nào?",
      qEn: "How does the 24-hour freshness guarantee work?",
      qZh: "24小时新鲜保障与退换政策如何执行？",
      qKo: "24시간 신선도 보장 교환/환불은 어떻게 되나요?",
      qJa: "24時間鮮度保証の内容は？",
      aVi: "Nếu món ăn không đạt độ tươi, sai món hoặc đổ vỡ khi vận chuyển, chụp ảnh gửi Zalo {phone} trong vòng 24 giờ — NourishBitfe đổi mới miễn phí hoặc hoàn tiền 100%.",
      aEn: "If any item arrives damaged, incorrect, or below freshness standards, send a photo via Zalo within 24 hours for a free replacement or 100% refund.",
      aZh: "如遇餐品损坏、错发或不新鲜，24小时内拍照发至 Zalo 即可免费补发或全额退款。",
      aKo: "파손·오배송·신선도 문제 시 24시간 내 사진 전송으로 무료 재배송 또는 100% 환불해 드립니다.",
      aJa: "破損・誤配・品質不良の場合は24時間以内に写真をお送りいただければ無料交換または全額返金します。"
    }
  ];

  function buildPolicyFaqHtml() {
    const storePhone = (window.State && window.State.settings && window.State.settings.store_phone) || "0987.654.321";
    const stripFn = window.NBM2 && typeof window.NBM2.stripVN === "function" ? window.NBM2.stripVN : null;
    const qRaw = faqQuery.trim().toLowerCase();
    const qNorm = stripFn ? stripFn(qRaw) : qRaw;
    const list = FAQ_ITEMS.filter(it => {
      if (!qRaw) return true;
      const rawHay = `${it.qVi} ${it.qEn} ${it.qZh || ""} ${it.qKo || ""} ${it.qJa || ""} ${it.aVi} ${it.aEn} ${it.aZh || ""} ${it.aKo || ""} ${it.aJa || ""}`.replace(/\{phone\}/g, storePhone).toLowerCase();
      if (rawHay.includes(qRaw)) return true;
      const normHay = stripFn ? stripFn(rawHay) : rawHay;
      return qNorm ? normHay.includes(qNorm) : false;
    });

    return `
      <section id="nbPolicyQuickFaq" class="mb-10 rounded-3xl border border-[#e6ede0] bg-white/95 p-5 sm:p-6 shadow-sm space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#eef2ea]">
          <div>
            <h2 class="text-base sm:text-lg font-extrabold text-[#173727]">❓ ${t5("Hỏi đáp nhanh (FAQ)", "Quick FAQ Search", "常见问题速查", "자주 묻는 질문 (FAQ)", "よくある質問 (FAQ)")}</h2>
            <p class="text-xs text-[#526348]">${t5("Gõ từ khóa như 'VietQR', 'bảo quản', 'dị ứng', 'định kỳ' để lọc ngay", "Type keywords like 'VietQR', 'fresh', 'allergy', 'weekly' to filter", "输入关键词快速筛选解答", "키워드로 빠르게 검색하세요", "キーワードで素早く検索")}</p>
          </div>
          <input id="nbPolicyFaqSearchInput" type="search" value="${escHtml(faqQuery)}" oninput="nbFilterPolicyFaq(this.value)"
            placeholder="${escHtml(t5("Tìm câu hỏi nhanh...", "Search FAQ...", "搜索问题...", "질문 검색...", "質問を検索..."))}"
            class="min-h-[44px] w-full sm:w-64 rounded-full border border-[#d4decb] bg-[#fafaf5] px-4 text-xs sm:text-sm text-[#173727] focus:border-[#234d38] focus:outline-none">
        </div>

        <div id="nbPolicyFaqList" class="divide-y divide-[#ebf0e4] rounded-2xl border border-[#e3eadc] bg-[#fafaf5]/70">
          ${list.length ? list.map((it, idx) => `
            <details class="group p-4" ${idx === 0 && !qRaw ? "open" : ""}>
              <summary class="flex min-h-[32px] cursor-pointer list-none items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#173727]">
                <span>${escHtml(t5(it.qVi, it.qEn, it.qZh, it.qKo, it.qJa))}</span>
                <span class="shrink-0 text-[#234d38] transition-transform group-open:rotate-180">▾</span>
              </summary>
              <p class="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#526348]">${escHtml(t5(it.aVi, it.aEn, it.aZh, it.aKo, it.aJa).replace(/\{phone\}/g, storePhone))}</p>
            </details>`).join("") : `
            <p class="p-6 text-center text-xs text-[#526348]">${escHtml(t5(`Không tìm thấy câu hỏi khớp từ khóa — vui lòng nhắn Zalo ${storePhone} để được hỗ trợ ngay.`, "No matching FAQ found — message us on Zalo for instant help.", "未找到匹配问题，请直接联系客服。", "일치하는 질문이 없습니다.", "該当する質問が見つかりませんでした。"))}</p>`}
        </div>
      </section>`;
  }

  window.nbFilterPolicyFaq = function (val) {
    faqQuery = String(val || "");
    const listEl = document.getElementById("nbPolicyFaqList");
    if (!listEl) return;
    const tmp = document.createElement("div");
    tmp.innerHTML = buildPolicyFaqHtml();
    const freshList = tmp.querySelector("#nbPolicyFaqList");
    if (freshList) listEl.innerHTML = freshList.innerHTML;
  };

  // ---- 4. Plug-and-Play Hooks -----------------------------------------------
  function installHooks() {
    if (typeof window.renderPolicy === "function" && !window.renderPolicy.__nbPolicyToolsPatched) {
      const origPolicy = window.renderPolicy;
      const wrappedPolicy = function () {
        const html = origPolicy.apply(this, arguments) || "";
        const anchor = "<!-- Khối Thông tin liên hệ & Bản đồ Google Maps -->";
        const toolsHtml = buildDeliveryEstimatorHtml() + "\n" + buildPolicyFaqHtml();
        const idx = html.indexOf(anchor);
        if (idx !== -1) {
          return html.slice(0, idx) + toolsHtml + "\n" + html.slice(idx);
        }
        return html + toolsHtml;
      };
      wrappedPolicy.__nbPolicyToolsPatched = true;
      window.renderPolicy = wrappedPolicy;
    }

    // Unified single hydration widget (#nbM2HydrationWidget) lives in nb-food-diary-ai on #/diary; no duplicate #nbHydrationWidget hook needed.
  }

  window.NBHydrationPolicy = {
    getTodayWaterMl,
    getHydrationGoalMl,
    adjustWater: (d) => window.nbAdjustWater(d),
    computeDeliveryEstimate
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
