/* ============================================================================
 * NourishBitfe Organics — Lazy-Loaded USP: Cheat-Meal Rescue & 3-Day Balance
 * 0 KB on initial page load; dynamically loaded via nbOpenCheatRescue().
 * Zero monkey-patches on renderAll / renderShop; 5 languages (vi/en/zh/ko/ja).
 * ============================================================================ */
(function () {
  "use strict";
  if (window.__nbCheatRescueLoaded) return;
  window.__nbCheatRescueLoaded = true;

  const M2 = window.NBM2 || {};
  const t5 = (vi, en, zh, ko, ja) =>
    typeof M2.tr5 === "function" ? M2.tr5(vi, en, zh, ko, ja) : (vi || en || "");
  const esc = (s) =>
    typeof M2.escHtml === "function"
      ? M2.escHtml(s)
      : String(s == null ? "" : s)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
  const fmtMoney = (v) =>
    typeof M2.fmtMoney === "function"
      ? M2.fmtMoney(v)
      : `${Number(v || 0).toLocaleString("vi-VN")}đ`;
  const effPrice = (p) =>
    typeof M2.effectivePrice === "function"
      ? M2.effectivePrice(p)
      : Number(p && (p.sale_price_vnd || p.price_vnd) || 0);
  const prodName = (p) =>
    typeof M2.prodName === "function"
      ? M2.prodName(p)
      : (p && (p.name_vi || p.name_en)) || "";
  const getState = () =>
    typeof M2.getState === "function" ? M2.getState() : window.State || {};
  const getMacros = (p) =>
    typeof M2.getProductMacros === "function"
      ? M2.getProductMacros(p)
      : {
          kcal: Number(p && p.calories_kcal) || 0,
          protein: Number(p && p.protein_g) || 0,
          carbs: Number(p && p.carbs_g) || 0,
          fat: Number(p && p.fat_g) || 0,
          fiber: Number(p && p.fiber_g) || 0
        };

  const CHEAT_PRESETS = [
    {
      id: "bubble_tea",
      icon: "🧋",
      kcal: 480,
      sugar: 52,
      fat: 14,
      vi: "Trà sữa trân châu đường đen",
      en: "Brown Sugar Boba Milk Tea",
      zh: "黑糖珍珠奶茶",
      ko: "흑당 버블티",
      ja: "黒糖タピオカミルクティー"
    },
    {
      id: "com_tam",
      icon: "🍛",
      kcal: 760,
      sugar: 8,
      fat: 28,
      vi: "Cơm tấm sườn bì chả",
      en: "Broken Rice w/ Grilled Pork",
      zh: "越式烤排骨碎米饭",
      ko: "껌땀 돼지갈비 덮밥",
      ja: "コムタム（焼き豚のせご飯）"
    },
    {
      id: "bun_bo_hue",
      icon: "🍜",
      kcal: 620,
      sugar: 6,
      fat: 20,
      vi: "Bún bò Huế",
      en: "Hue Spicy Beef Noodle Soup",
      zh: "顺化牛肉米粉",
      ko: "분보후에 소고기 쌀국수",
      ja: "ブンボーフエ"
    },
    {
      id: "banh_trang_tron",
      icon: "🌶️",
      kcal: 420,
      sugar: 12,
      fat: 16,
      vi: "Bánh tráng trộn",
      en: "Vietnamese Rice Paper Salad",
      zh: "越式拌米纸",
      ko: "반짱쫀 라이스페이퍼 샐러드",
      ja: "バインチャンチョン"
    },
    {
      id: "fried_chicken",
      icon: "🍗",
      kcal: 780,
      sugar: 4,
      fat: 38,
      vi: "Gà rán 2 miếng + khoai",
      en: "2pc Fried Chicken & Fries",
      zh: "炸鸡2块+薯条",
      ko: "후라이드 치킨 2조각+감자튀김",
      ja: "フライドチキン2P＋ポテト"
    },
    {
      id: "pho_bo",
      icon: "🍲",
      kcal: 510,
      sugar: 5,
      fat: 14,
      vi: "Phở bò tái nạm",
      en: "Rare & Brisket Beef Pho",
      zh: "生熟牛肉河粉",
      ko: "소고기 쌀국수(포보)",
      ja: "牛肉フォー"
    },
    {
      id: "pizza",
      icon: "🍕",
      kcal: 560,
      sugar: 7,
      fat: 22,
      vi: "Pizza 2 lát",
      en: "2 Slices of Pizza",
      zh: "披萨 2 片",
      ko: "피자 2조각",
      ja: "ピザ 2ピース"
    },
    {
      id: "instant_noodles",
      icon: "🥡",
      kcal: 520,
      sugar: 4,
      fat: 24,
      vi: "Mì gói trứng xúc xích",
      en: "Instant Noodles w/ Egg & Sausage",
      zh: "泡面加蛋加香肠",
      ko: "라면 + 계란 + 소시지",
      ja: "インスタント麺＋卵・ソーセージ"
    },
    {
      id: "banh_mi",
      icon: "🥖",
      kcal: 490,
      sugar: 8,
      fat: 18,
      vi: "Bánh mì thịt đầy đủ",
      en: "Full Cold-Cut Banh Mi",
      zh: "越式招牌烤肉法棍",
      ko: "반미 풀토핑 샌드위치",
      ja: "バインミー（具だくさん）"
    },
    {
      id: "peach_tea",
      icon: "🍑",
      kcal: 220,
      sugar: 36,
      fat: 0,
      vi: "Trà đào cam sả",
      en: "Peach Orange Lemongrass Tea",
      zh: "蜜桃香茅橙茶",
      ko: "복숭아 오렌지 레몬그라스 티",
      ja: "ピーチオレンジレモングラスティー"
    },
    {
      id: "hotpot_buffet",
      icon: "🫕",
      kcal: 1100,
      sugar: 20,
      fat: 42,
      vi: "Lẩu / Buffet tối",
      en: "Evening Hotpot / Buffet",
      zh: "火锅 / 晚间自助餐",
      ko: "저녁 샤브샤브 / 뷔페",
      ja: "夜の鍋・ビュッフェ"
    },
    {
      id: "beer_snacks",
      icon: "🍺",
      kcal: 540,
      sugar: 6,
      fat: 16,
      vi: "2 lon bia + đồ nhắm",
      en: "2 Cans of Beer & Bar Snacks",
      zh: "2罐啤酒 + 下酒小菜",
      ko: "맥주 2캔 + 안주",
      ja: "ビール2缶＋おつまみ"
    }
  ];

  const state = {
    selectedId: "bubble_tea",
    customName: "",
    customKcal: "",
    customSugar: "",
    customFat: "",
    usingCustom: false,
    mode: "next_meal", // "next_meal" | "three_day"
    escHandler: null
  };

  function getUserAllergensSafe() {
    let raw = [];
    if (typeof window.nbUserAllergens === "function") {
      try {
        const a = window.nbUserAllergens();
        if (Array.isArray(a)) raw = raw.concat(a);
      } catch (_) {}
    }
    if (typeof M2.getMergedAllergens === "function") {
      try {
        const b = M2.getMergedAllergens();
        if (Array.isArray(b)) raw = raw.concat(b);
      } catch (_) {}
    }
    if (typeof M2.normalizeAllergenList === "function") {
      return M2.normalizeAllergenList(raw);
    }
    return Array.from(new Set(raw.map((x) => String(x || "").toLowerCase()).filter(Boolean)));
  }

  function productHasUserAllergen(p, userAllergens) {
    if (!userAllergens || !userAllergens.length) return false;
    if (typeof M2.productHasUserAllergen === "function") {
      return M2.productHasUserAllergen(p, userAllergens);
    }
    let pAllergens = [];
    if (typeof window.nbAllergens === "function") {
      try {
        const list = window.nbAllergens(p);
        if (Array.isArray(list)) pAllergens = list.map((x) => String(x || "").toLowerCase());
      } catch (_) {}
    }
    if (typeof M2.normalizeAllergenList === "function") {
      pAllergens = M2.normalizeAllergenList(pAllergens);
    }
    for (let i = 0; i < userAllergens.length; i++) {
      if (pAllergens.includes(userAllergens[i])) return true;
    }
    // Extra keyword guard on title/ingredients in case metadata lacks explicit tag
    const hay = `${p.name_vi || ""} ${p.name_en || ""} ${p.ingredients_vi || ""} ${p.ingredients_en || ""}`.toLowerCase();
    const kwMap = {
      fish: ["cá hồi", "ca hoi", "salmon", "cá ngừ", "tuna", "fish", "cá "],
      shellfish: ["tôm", "tom ", "shrimp", "prawn", "cua", "crab", "shellfish", "hải sản"],
      nuts: ["hạnh nhân", "almond", "óc chó", "walnut", "đậu phộng", "peanut", "hạt điều", "cashew"],
      dairy: ["sữa chua", "yogurt", "phô mai", "cheese", "milk", "dairy", "whey"],
      gluten: ["bánh mì", "bread", "pasta", "mì ", "gluten", "wheat"],
      soy: ["đậu nành", "đậu hũ", "tofu", "edamame", "soy"],
      egg: ["trứng", "egg"]
    };
    for (let i = 0; i < userAllergens.length; i++) {
      const kws = kwMap[userAllergens[i]] || [];
      if (kws.some((kw) => hay.includes(kw))) return true;
    }
    return false;
  }

  function getActiveMeal() {
    if (state.usingCustom) {
      const kcal = Math.max(50, Math.min(4000, Number(state.customKcal) || 450));
      const sugar = Math.max(0, Math.min(300, Number(state.customSugar) || 0));
      const fat = Math.max(0, Math.min(200, Number(state.customFat) || Math.round((kcal * 0.25) / 9)));
      const name = (state.customName || "").trim() || t5("Bữa ăn tự nhập", "Custom Cheat Meal", "自定义餐食", "직접 입력 식사", "カスタム食事");
      return { id: "custom", icon: "🍽️", name, kcal, sugar, fat };
    }
    const preset = CHEAT_PRESETS.find((x) => x.id === state.selectedId) || CHEAT_PRESETS[0];
    return {
      id: preset.id,
      icon: preset.icon,
      name: t5(preset.vi, preset.en, preset.zh, preset.ko, preset.ja),
      kcal: preset.kcal,
      sugar: preset.sugar,
      fat: preset.fat
    };
  }

  function computeMetrics(meal) {
    const hm = typeof M2.getHealthMetrics === "function" ? M2.getHealthMetrics() : {};
    const target = Number(hm.target || hm.tdee) || 1800;
    const weight = Number(hm.weight) || 60;
    const pctTdee = Math.round((meal.kcal / target) * 100);

    // MET formula: kcal/min = MET * 3.5 * weight(kg) / 200
    const minsForMet = (met) => Math.max(5, Math.round(meal.kcal / ((met * 3.5 * weight) / 200)));
    const runMin = minsForMet(8.0);
    const bikeMin = minsForMet(6.0);
    const walkMin = minsForMet(3.8);

    // Next-meal gentle rebalance (never starve)
    const normalMealKcal = Math.round(target / 3);
    const baseExcess = Math.max(0, meal.kcal - Math.round(target * 0.18));
    const excessKcal = meal.kcal <= 150 ? Math.round(meal.kcal * 0.5) : Math.max(60, Math.min(meal.kcal, baseExcess));
    const nextMealTarget = Math.max(300, Math.min(normalMealKcal, normalMealKcal - Math.round(excessKcal * 0.45)));

    // 3-Day gentle split (never drop below 1200 kcal/day)
    const dailyCutRaw = Math.round(excessKcal / 3);
    const dayTarget = Math.max(1200, target - dailyCutRaw);
    const actualDailyCut = Math.max(0, target - dayTarget);

    const warnings = [];
    if (meal.sugar >= 25) {
      warnings.push(
        t5(
          `Đường cao (${meal.sugar}g > 25g/ngày WHO) — nên uống thêm nước lọc & tránh tinh bột nhanh bữa sau.`,
          `High Sugar (${meal.sugar}g > 25g WHO limit) — hydrate well & pick slow-digesting fiber next meal.`,
          `糖分偏高（${meal.sugar}g > 世卫25g上限）— 建议多喝水，下餐优选高纤维食物。`,
          `당류 높음(${meal.sugar}g > WHO 25g 권장량) — 수분 보충 및 다음 끼니 식이섬유 추천.`,
          `糖質高め（${meal.sugar}g > WHO基準25g）— 水分補給と次食の食物繊維を意識しましょう。`
        )
      );
    }
    if (meal.fat >= 22) {
      warnings.push(
        t5(
          `Chất béo bão hòa cao (${meal.fat}g) — ưu tiên rau xanh đậm & đạm nạc hấp/áp chảo nhẹ.`,
          `High Fat (${meal.fat}g) — prioritize dark leafy greens & lean steamed/grilled protein.`,
          `脂肪偏高（${meal.fat}g）— 建议搭配深色绿叶菜与低脂高蛋白。`,
          `지방 높음(${meal.fat}g) — 녹색 채소와 저지방 단백질 위주로 균형을 맞추세요.`,
          `脂質高め（${meal.fat}g）— 緑黄色野菜と低脂質タンパクでバランスを整えましょう。`
        )
      );
    }

    return {
      target,
      weight,
      pctTdee,
      runMin,
      bikeMin,
      walkMin,
      excessKcal,
      nextMealTarget,
      dayTarget,
      actualDailyCut,
      warnings
    };
  }

  function pickRescueProducts() {
    const st = getState();
    const products = Array.isArray(st.products) ? st.products : [];
    const userAllergens = getUserAllergensSafe();

    const safe = products.filter((p) => {
      if (!p || !p.is_active) return false;
      if (Number(p.stock_quantity || 0) <= 0) return false;
      if (typeof window.isSample === "function" && window.isSample(p)) return false;
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") return false;
      if (productHasUserAllergen(p, userAllergens)) return false;
      return true;
    });

    const light = safe.filter((p) => {
      const m = getMacros(p);
      return m.kcal > 0 && m.kcal <= 380;
    });

    const pool = light.length >= 2 ? light : safe;
    const score = (p) => {
      const m = getMacros(p);
      const kcalPenalty = m.kcal > 380 ? (m.kcal - 380) * 0.4 : 0;
      return m.protein * 2.4 + (m.fiber || 0) * 3.2 - m.kcal * 0.06 - kcalPenalty;
    };
    return pool.slice().sort((a, b) => score(b) - score(a)).slice(0, 2);
  }

  function build3DaySvgChart(metrics) {
    const tdee = metrics.target;
    const dayVal = metrics.dayTarget;
    const maxVal = Math.max(tdee * 1.15, 2000);
    const W = 340;
    const H = 156;
    const padB = 28;
    const padT = 26;
    const chartH = H - padB - padT;
    const yFor = (v) => padT + chartH - Math.round((Math.min(v, maxVal) / maxVal) * chartH);
    const tdeeY = yFor(tdee);

    const days = [
      { label: t5("Ngày 1", "Day 1", "第1天", "1일차", "1日目"), val: dayVal },
      { label: t5("Ngày 2", "Day 2", "第2天", "2일차", "2日目"), val: dayVal },
      { label: t5("Ngày 3", "Day 3", "第3天", "3일차", "3日目"), val: dayVal }
    ];

    const bars = days
      .map((d, idx) => {
        const x = 44 + idx * 96;
        const y = yFor(d.val);
        const h = Math.max(12, padT + chartH - y);
        return `
          <g>
            <rect x="${x}" y="${y}" width="54" height="${h}" rx="8" fill="#234d38" opacity="0.9"></rect>
            <text x="${x + 27}" y="${Math.max(14, y - 6)}" text-anchor="middle" font-size="11" font-weight="700" fill="#173727">${d.val}</text>
            <text x="${x + 27}" y="${H - 9}" text-anchor="middle" font-size="11" font-weight="600" fill="#526348">${esc(d.label)}</text>
          </g>`;
      })
      .join("");

    return `
      <div class="w-full max-w-[360px] mx-auto">
        <div class="flex items-center justify-end gap-2 mb-1.5 px-1">
          <span class="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#ea580c] tabular-nums">
            <span class="inline-block w-3.5 border-t-2 border-dashed border-[#ea580c]"></span>
            TDEE ${tdee} kcal
          </span>
        </div>
        <svg id="nbCr3DayChart" viewBox="0 0 ${W} ${H}" class="w-full h-auto block" role="img" aria-label="${esc(t5("Biểu đồ cân bằng 3 ngày", "3-Day Calorie Balance Chart", "3天热量平衡柱状图", "3일 칼로리 균형 차트", "3日間カロリー調整チャート"))}">
          <line x1="18" y1="${padT + chartH}" x2="${W - 14}" y2="${padT + chartH}" stroke="#dce2d4" stroke-width="1.5"></line>
          <line x1="18" y1="${tdeeY}" x2="${W - 14}" y2="${tdeeY}" stroke="#ea580c" stroke-width="1.6" stroke-dasharray="5 4"></line>
          ${bars}
        </svg>
      </div>`;
  }

  function buildAnalysisSectionHtml() {
    const meal = getActiveMeal();
    const metrics = computeMetrics(meal);
    const rescueItems = pickRescueProducts();
    const imgOf = typeof window.imgSrc === "function" ? window.imgSrc : (p) => (p && p.image_url) || "";
    const bundleTotal = rescueItems.reduce((s, p) => s + effPrice(p), 0);

    return `
      <!-- 2. Impact Analysis & Exercise Burn -->
      <div class="mt-4 rounded-2xl border border-[#e6dccb] bg-[#fffaf2] p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-xl">${meal.icon}</span>
            <div class="min-w-0">
              <h3 class="text-sm font-bold text-[#173727] truncate">${esc(meal.name)}</h3>
              <p class="text-xs text-[#526348] tabular-nums">
                <b class="text-[#ea580c]">${meal.kcal} kcal</b> (${metrics.pctTdee}% TDEE) · ${meal.sugar}g ${t5("đường", "sugar", "糖", "당류", "糖質")} · ${meal.fat}g ${t5("béo", "fat", "脂肪", "지방", "脂質")}
              </p>
            </div>
          </div>
          <span class="rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums ${
            metrics.pctTdee >= 40 ? "bg-red-100 text-red-800" : "bg-orange-100 text-orange-800"
          }">
            ${metrics.pctTdee}% TDEE
          </span>
        </div>

        ${
          metrics.warnings.length
            ? `<div class="space-y-1">
                ${metrics.warnings
                  .map(
                    (w) =>
                      `<p class="rounded-xl bg-amber-100/70 px-3 py-1.5 text-[11px] font-medium text-amber-950">⚠️ ${esc(w)}</p>`
                  )
                  .join("")}
              </div>`
            : ""
        }

        <div class="grid grid-cols-3 gap-2 text-center tabular-nums">
          <div class="rounded-xl border border-[#eadfce] bg-white p-2.5">
            <p class="text-[11px] text-[#526348]">🏃 ${t5("Chạy bộ", "Running", "慢跑", "달리기", "ランニング")}</p>
            <p class="mt-0.5 text-sm font-extrabold text-[#173727]">${metrics.runMin} ${t5("phút", "min", "分钟", "분", "分")}</p>
          </div>
          <div class="rounded-xl border border-[#eadfce] bg-white p-2.5">
            <p class="text-[11px] text-[#526348]">🚴 ${t5("Đạp xe", "Cycling", "骑行", "사이클", "サイクリング")}</p>
            <p class="mt-0.5 text-sm font-extrabold text-[#173727]">${metrics.bikeMin} ${t5("phút", "min", "分钟", "분", "分")}</p>
          </div>
          <div class="rounded-xl border border-[#eadfce] bg-white p-2.5">
            <p class="text-[11px] text-[#526348]">🚶 ${t5("Đi bộ nhanh", "Brisk Walk", "快走", "빠르게 걷기", "早歩き")}</p>
            <p class="mt-0.5 text-sm font-extrabold text-[#173727]">${metrics.walkMin} ${t5("phút", "min", "分钟", "분", "分")}</p>
          </div>
        </div>
      </div>

      <!-- 3. 2 No-Starvation Balance Modes -->
      <div class="mt-4 rounded-2xl border border-[#dce2d4] bg-white p-4 space-y-3">
        <div class="flex flex-wrap items-center gap-1.5" role="tablist">
          <button type="button" role="tab" data-nb-cr-mode="next_meal" aria-selected="${state.mode === "next_meal"}"
            class="rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              state.mode === "next_meal"
                ? "border-[#234d38] bg-[#234d38] text-white"
                : "border-[#dce2d4] bg-[#fafaf5] text-[#234d38] hover:bg-[#eef5ec]"
            }">
            🥗 ${t5("Gỡ ngay bữa kế tiếp", "Next-Meal Rebalance", "下餐即时平衡", "다음 끼니 조절", "次の食事で調整")}
          </button>
          <button type="button" role="tab" data-nb-cr-mode="three_day" aria-selected="${state.mode === "three_day"}"
            class="rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              state.mode === "three_day"
                ? "border-[#234d38] bg-[#234d38] text-white"
                : "border-[#dce2d4] bg-[#fafaf5] text-[#234d38] hover:bg-[#eef5ec]"
            }">
            📊 ${t5("San đều nhẹ trong 3 ngày", "Gentle 3-Day Split", "3天温和分摊", "3일간 부드럽게 분산", "3日間でゆるやか調整")}
          </button>
        </div>

        ${
          state.mode === "next_meal"
            ? `
              <div class="rounded-xl bg-[#f4f8f1] p-3.5 text-xs text-[#173727] space-y-1.5">
                <p class="font-bold text-sm text-[#234d38]">
                  ${t5(
                    `Bữa tiếp theo nên nạp khoảng ${metrics.nextMealTarget} kcal (không nhịn đói!)`,
                    `Aim for ~${metrics.nextMealTarget} kcal next meal (no starvation!)`,
                    `下一餐建议摄入约 ${metrics.nextMealTarget} 千卡（切勿节食！）`,
                    `다음 끼니는 약 ${metrics.nextMealTarget} kcal를 권장합니다 (굶지 마세요!)`,
                    `次の食事は約 ${metrics.nextMealTarget} kcalが目安（断食NG！）`
                  )}
                </p>
                <p class="text-[#526348]">
                  💧 ${t5("Uống thêm +400ml nước lọc hoặc trà thảo mộc không đường để giảm tích nước & ổn định đường huyết.", "Drink +400ml water or unsweetened herbal tea to flush sodium & stabilize blood sugar.", "额外补充 +400ml 白水或无糖草本茶，帮助代谢并稳定血糖。", "물 또는 무가당 허브티 +400ml를 마셔 혈당과 나트륨을 안정화하세요.", "水または無糖ハーブティーを+400ml飲んで血糖値とむくみをケア。")}
                </p>
                <p class="text-[#526348]">
                  🥦 ${t5("Ưu tiên đạm nạc + rau xanh giàu chất xơ giúp no lâu mà vẫn nhẹ bụng.", "Prioritize lean protein + high-fiber greens to stay full without heaviness.", "优先选择优质低脂蛋白与高纤维绿叶蔬菜，饱腹无负担。", "저지방 단백질과 식이섬유가 풍부한 채소 위주로 포만감을 유지하세요.", "低脂質タンパク＋食物繊維たっぷりの野菜で満足感をキープ。")}
                </p>
              </div>`
            : `
              <div class="space-y-2">
                <p class="text-xs text-[#526348]">
                  ${t5(
                    `Chia nhẹ phần dư (~${metrics.excessKcal} kcal) cho 3 ngày tới: mỗi ngày giảm chỉ <b>${metrics.actualDailyCut} kcal</b> → mục tiêu <b>${metrics.dayTarget} kcal/ngày</b> (luôn ≥ 1200 kcal an toàn).`,
                    `Spread ~${metrics.excessKcal} kcal excess across 3 days: trim just <b>${metrics.actualDailyCut} kcal/day</b> → <b>${metrics.dayTarget} kcal/day</b> (always ≥ 1200 kcal floor).`,
                    `将多余的约 ${metrics.excessKcal} 千卡分摊至未来3天：每天仅微调 <b>${metrics.actualDailyCut} 千卡</b> → 目标 <b>${metrics.dayTarget} 千卡/天</b>（不低于1200千卡安全线）。`,
                    `초과 약 ${metrics.excessKcal} kcal를 3일로 분산: 하루 <b>${metrics.actualDailyCut} kcal</b>만 줄여 <b>${metrics.dayTarget} kcal/일</b> 유지 (최소 1200 kcal 안전선).`,
                    `余剰約 ${metrics.excessKcal} kcalを3日に分散：1日<b>${metrics.actualDailyCut} kcal</b>控えて<b>${metrics.dayTarget} kcal/日</b>（安全下限1200 kcal以上）。`
                  )}
                </p>
                ${build3DaySvgChart(metrics)}
              </div>`
        }
      </div>

      <!-- 4. 1-Tap Rescue Combo from Shop -->
      <div class="mt-4 rounded-2xl border border-[#cde0c9] bg-[#f6faf4] p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-[#173727]">
              🌿 ${t5("Combo Giải Cứu thanh đạm từ NourishBitfe", "Clean Rescue Combo from NourishBitfe", "NourishBitfe 清爽急救套餐", "NourishBitfe 클린 구조 콤보", "NourishBitfe リカバリーセット")}
            </h3>
            <p class="text-[11px] text-[#526348]">
              ${t5("Đã lọc món còn hàng, ít calo (≤ 380 kcal) và loại trừ 100% chất dị ứng của bạn.", "In-stock, light-calorie (≤ 380 kcal) & 100% allergen-safe for your profile.", "已自动筛选有货、低卡（≤380千卡）且100%避开您的过敏原。", "재고 있음·저칼로리(≤380 kcal)·알레르기 100% 제외 필터 적용.", "在庫あり・低カロリー(≤380 kcal)・アレルゲン100%除外済み。")}
            </p>
          </div>
          ${bundleTotal > 0 ? `<span class="text-sm font-extrabold text-[#ea580c] tabular-nums">${fmtMoney(bundleTotal)}</span>` : ""}
        </div>

        ${
          rescueItems.length
            ? `
              <div id="nbCrRescueProducts" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${rescueItems
                  .map((p) => {
                    const pm = getMacros(p);
                    return `
                      <div data-nb-cr-pid="${p.id}" class="flex items-center gap-2.5 rounded-xl border border-[#dce2d4] bg-white p-2.5">
                        <img src="${esc(imgOf(p, "thumb"))}" alt="${esc(prodName(p))}" loading="lazy" decoding="async" class="size-12 rounded-lg object-cover shrink-0">
                        <div class="min-w-0 flex-1">
                          <p class="text-xs font-bold text-[#173727] truncate">${esc(prodName(p))}</p>
                          <p class="text-[11px] text-[#526348] tabular-nums">${pm.kcal} kcal · ${pm.protein}g P</p>
                          <p class="text-xs font-extrabold text-[#ea580c] tabular-nums">${fmtMoney(effPrice(p))}</p>
                        </div>
                      </div>`;
                  })
                  .join("")}
              </div>
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <button id="nbCrAddBundleBtn" type="button"
                  class="flex-1 min-w-[180px] min-h-[40px] rounded-xl bg-[#234d38] px-4 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
                  🛒 + ${t5("Thêm gói Giải Cứu vào giỏ", "Add Rescue Bundle to Cart", "一键加购急救套餐", "구조 콤보 장바구니 담기", "リカバリーセットをカートへ")}
                </button>
                <button id="nbCrLogDiaryBtn" type="button"
                  class="min-h-[40px] rounded-xl border border-[#234d38] bg-white px-3.5 py-2 text-xs font-bold text-[#234d38] hover:bg-[#eef5ec] cursor-pointer">
                  📒 + ${t5("Ghi bữa lỡ ăn vào Nhật ký", "Log Cheat Meal to Diary", "记录到饮食日记", "식단 일기에 기록", "食事日記に記録")}
                </button>
              </div>`
            : `
              <p class="text-xs text-[#526348]">${t5("Chưa tìm thấy món phù hợp với bộ lọc dị ứng hiện tại.", "No matching items found for your current allergen filter.", "当前过敏原筛选下暂无匹配餐品。", "현재 알레르기 필터에 맞는 상품이 없습니다.", "現在のアレルゲン設定に合う商品がありません。")}</p>
              <button id="nbCrLogDiaryBtn" type="button"
                class="min-h-[40px] rounded-xl border border-[#234d38] bg-white px-3.5 py-2 text-xs font-bold text-[#234d38] hover:bg-[#eef5ec] cursor-pointer">
                📒 + ${t5("Ghi bữa lỡ ăn vào Nhật ký", "Log Cheat Meal to Diary", "记录到饮食日记", "식단 일기에 기록", "食事日記に記録")}
              </button>`
        }
      </div>
    `;
  }

  function bindAnalysisEvents(sec) {
    if (!sec) return;
    sec.querySelectorAll("[data-nb-cr-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.getAttribute("data-nb-cr-mode") || "next_meal";
        updateAnalysisOnly();
      });
    });

    const addBtn = document.getElementById("nbCrAddBundleBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const items = pickRescueProducts();
        if (!items.length) return;
        const ids = items.map((p) => Number(p.id));
        let addedCount = 0;
        if (typeof window.nbAddPlan === "function") {
          addedCount = Number(window.nbAddPlan(ids, { silentToast: true }) || 0);
        } else if (typeof window.addToCart === "function") {
          ids.forEach((id) => { if (window.addToCart(id, 1, { silentToast: true })) addedCount++; });
        }
        if (addedCount <= 0) return;
        addBtn.textContent = "✓ " + t5("Đã thêm gói Giải Cứu!", "Rescue Bundle Added!", "已加入购物车！", "장바구니에 담았습니다!", "カートに追加しました！");
        if (typeof window.showToast === "function") {
          window.showToast(
            t5(
              `Đã thêm ${addedCount} món Giải Cứu vào giỏ hàng!`,
              `Added ${addedCount} Rescue items to your cart!`,
              `已添加 ${addedCount} 件急救餐品到购物车！`,
              `구조 메뉴 ${addedCount}개를 장바구니에 담았습니다!`,
              `リカバリー商品${addedCount}点をカートに追加しました！`
            ),
            "success"
          );
        }
        if (typeof M2.emit3DEvent === "function") {
          M2.emit3DEvent("nb:cheat-rescue:bundle-added", { ids: items.map((x) => x.id) });
        }
      });
    }

    const logBtn = document.getElementById("nbCrLogDiaryBtn");
    if (logBtn) {
      logBtn.addEventListener("click", async () => {
        const curMeal = getActiveMeal();
        const st = getState();
        const entry = {
          meal_type: typeof window.nbDefaultMealByHour === "function" ? window.nbDefaultMealByHour() : "snack",
          name: `${curMeal.icon} ${curMeal.name}`,
          product_id: null,
          quantity: 1,
          kcal: Math.round(curMeal.kcal),
          protein_g: 8,
          carb_g: Math.max(curMeal.sugar, Math.round((curMeal.kcal * 0.45) / 4)),
          fat_g: Math.round(curMeal.fat)
        };
        try {
          if (st && st.signedIn && typeof window.nbAddDiary === "function") {
            const ok = await window.nbAddDiary(entry, { silentNotice: true });
            if (ok === false) return;
          } else {
            const key = "nb_m2_guest_diary_v1";
            const date = (st && st.diaryDate) || (typeof window.nbTodayVN === "function"
              ? window.nbTodayVN()
              : new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
            let rows = [];
            try {
              rows = JSON.parse(localStorage.getItem(key) || "[]");
              if (!Array.isArray(rows)) rows = [];
            } catch (_) {
              rows = [];
            }
            rows.push(Object.assign({ id: "cr_" + Date.now(), log_date: date, _local: true }, entry));
            try {
              localStorage.setItem(key, JSON.stringify(rows.slice(-200)));
            } catch (_) {}
            if (st) {
              st.diary7Days = rows;
              st.diary = rows.filter((r) => r.log_date === date);
            }
            if (st && st.route === "diary" && typeof window.renderAll === "function") {
              window.renderAll();
            }
          }
          logBtn.textContent = "✓ " + t5("Đã ghi Nhật ký!", "Logged!", "已记录！", "기록 완료!", "記録しました！");
          if (typeof window.showToast === "function") {
            window.showToast(
              t5(
                `Đã ghi "${curMeal.name}" (${curMeal.kcal} kcal) vào Nhật ký hôm nay!`,
                `Logged "${curMeal.name}" (${curMeal.kcal} kcal) to today's Food Diary!`,
                `已将「${curMeal.name}」（${curMeal.kcal} 千卡）记入今日饮食日记！`,
                `"${curMeal.name}" (${curMeal.kcal} kcal)이 오늘 식단 일기에 기록되었습니다!`,
                `「${curMeal.name}」（${curMeal.kcal} kcal）を今日の食事日記に記録しました！`
              ),
              "success"
            );
          }
        } catch (err) {
          console.error("[NBCheatRescue logDiary]", err);
        }
      });
    }
  }

  function updateAnalysisOnly() {
    const sec = document.getElementById("nbCrAnalysisSection");
    if (!sec) { renderModalContent(); return; }
    sec.innerHTML = buildAnalysisSectionHtml();
    bindAnalysisEvents(sec);
  }

  function renderModalContent() {
    const host = document.getElementById("nbCrBody");
    if (!host) return;

    const meal = getActiveMeal();
    const metrics = computeMetrics(meal);
    const userAllergens = getUserAllergensSafe();

    host.innerHTML = `
      <!-- 1. Preset 12 món + Tự nhập -->
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-xs font-bold uppercase tracking-wider text-[#526348]">
            1. ${t5("Chọn nhanh món bạn vừa lỡ ăn:", "Pick what you just ate:", "快速选择刚吃的放纵餐：", "방금 먹은 치팅 메뉴 선택:", "つい食べたメニューを選択:")}
          </p>
          <span class="inline-flex items-center gap-1 rounded-full bg-[#eef5ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#173727]">
            🎯 ${t5("Mục tiêu:", "Goal:", "目标:", "목표:", "目標:")} ${metrics.target} kcal · ${metrics.weight}kg
            ${userAllergens.length ? ` · 🛡️ ${userAllergens.length}` : ""}
          </span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5" role="group" aria-label="Cheat meal presets">
          ${CHEAT_PRESETS.map((p) => {
            const active = !state.usingCustom && state.selectedId === p.id;
            return `
              <button type="button" data-nb-cr-preset="${p.id}"
                class="flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? "border-[#234d38] bg-[#234d38] text-white font-bold shadow-2xs"
                    : "border-[#dce2d4] bg-white text-[#173727] hover:border-[#648358] hover:bg-[#f4f8f1]"
                }">
                <span class="shrink-0 text-sm">${p.icon}</span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate leading-tight">${esc(t5(p.vi, p.en, p.zh, p.ko, p.ja))}</span>
                  <span class="block text-[10px] tabular-nums ${active ? "text-emerald-100" : "text-[#526348]"}">${p.kcal} kcal · ${p.sugar}g ${t5("đường", "sugar", "糖", "당", "糖")}</span>
                </span>
              </button>`;
          }).join("")}
        </div>

        <!-- Custom Input Row -->
        <div class="rounded-2xl border border-dashed border-[#c9d6be] bg-[#fafcf7] p-3">
          <p class="text-[11px] font-bold text-[#526348] mb-2">
            ✏️ ${t5("Hoặc nhập món bất kỳ:", "Or enter a custom meal:", "或手动输入任意餐食：", "또는 직접 입력:", "または自由入力:")}
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input id="nbCrCustomName" type="text" value="${esc(state.customName)}"
              placeholder="${esc(t5("VD: Bánh kem 1 lát", "e.g. 1 slice of cake", "例如：蛋糕1块", "예: 케이크 1조각", "例: ケーキ1切れ"))}"
              class="sm:col-span-5 rounded-xl border border-[#dce2d4] bg-white px-3 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
            <input id="nbCrCustomKcal" type="number" min="50" max="4000" step="1" inputmode="numeric" data-nb-pos-num="1" value="${esc(state.customKcal)}"
              placeholder="${esc(t5("Kcal (VD: 450)", "Kcal (e.g. 450)", "热量 (如 450)", "Kcal (예: 450)", "Kcal (例: 450)"))}"
              class="sm:col-span-3 w-full min-w-0 rounded-xl border border-[#dce2d4] bg-white px-3 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
            <input id="nbCrCustomSugar" type="number" min="0" max="300" step="1" inputmode="numeric" data-nb-pos-num="1" value="${esc(state.customSugar)}"
              placeholder="${esc(t5("Đường (g)", "Sugar (g)", "糖 (g)", "당 (g)", "糖 (g)"))}"
              class="sm:col-span-2 w-full min-w-0 rounded-xl border border-[#dce2d4] bg-white px-2.5 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
            <button id="nbCrApplyCustomBtn" type="button"
              class="sm:col-span-2 shrink-0 rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
              ${t5("Tính", "Calc", "计算", "계산", "計算")}
            </button>
          </div>
        </div>
      </div>

      <div id="nbCrAnalysisSection">${buildAnalysisSectionHtml()}</div>
    `;

    const syncPresetClasses = () => {
      host.querySelectorAll("[data-nb-cr-preset]").forEach((btn) => {
        const pid = btn.getAttribute("data-nb-cr-preset");
        const active = !state.usingCustom && state.selectedId === pid;
        btn.className = `flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
          active
            ? "border-[#234d38] bg-[#234d38] text-white font-bold shadow-2xs"
            : "border-[#dce2d4] bg-white text-[#173727] hover:border-[#648358] hover:bg-[#f4f8f1]"
        }`;
        const sub = btn.querySelector(".tabular-nums");
        if (sub) {
          sub.classList.toggle("text-emerald-100", active);
          sub.classList.toggle("text-[#526348]", !active);
        }
      });
    };

    host.querySelectorAll("[data-nb-cr-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedId = btn.getAttribute("data-nb-cr-preset") || "bubble_tea";
        state.usingCustom = false;
        syncPresetClasses();
        updateAnalysisOnly();
      });
    });

    const applyCustomBtn = document.getElementById("nbCrApplyCustomBtn");
    if (applyCustomBtn) {
      applyCustomBtn.addEventListener("click", () => {
        const nameEl = document.getElementById("nbCrCustomName");
        const kcalEl = document.getElementById("nbCrCustomKcal");
        const sugarEl = document.getElementById("nbCrCustomSugar");
        state.customName = nameEl ? nameEl.value : "";
        state.customKcal = kcalEl ? kcalEl.value : "";
        state.customSugar = sugarEl ? sugarEl.value : "";
        state.usingCustom = true;
        syncPresetClasses();
        updateAnalysisOnly();
      });
    }

    bindAnalysisEvents(document.getElementById("nbCrAnalysisSection"));
  }

  function closeModal() {
    const modal = document.getElementById("nbCheatRescueModal");
    if (modal) modal.remove();
    if (state.escHandler) {
      document.removeEventListener("keydown", state.escHandler);
      state.escHandler = null;
    }
    if (M2 && typeof M2.syncBodyScrollLock === "function") M2.syncBodyScrollLock();
  }

  function openModal() {
    closeModal();
    const wrap = document.createElement("div");
    wrap.id = "nbCheatRescueModal";
    wrap.className = "fixed inset-0 z-[110] flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-5";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "nbCrTitle");

    wrap.innerHTML = `
      <div class="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#dce2d4] bg-[#fafaf5] shadow-2xl">
        <div class="flex items-center justify-between gap-3 border-b border-[#dce2d4] bg-white px-4 sm:px-6 py-3.5">
          <div class="min-w-0">
            <h2 id="nbCrTitle" class="text-base sm:text-lg font-extrabold text-[#173727] font-heading truncate">
              🚑 ${t5("Cứu cánh Bữa Lỡ Ăn · Cân bằng 3 Ngày", "Cheat-Meal Rescue · Smart 3-Day Balance", "大餐急救 · 3天温和平衡", "치팅데이 구조 · 3일 밸런스", "チート食リカバリー・3日間調整")}
            </h2>
            <p class="text-[11px] text-[#526348] truncate">
              ${t5("Không cần nhịn đói hay tự trách — tính ngay cách gỡ nhẹ nhàng theo TDEE", "No starvation or guilt — instant gentle rebalance calibrated to your TDEE", "无需节食自责 — 依据您的 TDEE 科学温和调整", "굶거나 자책하지 마세요 — TDEE 맞춤 부드러운 밸런스", "断食も罪悪感も不要 — TDEEに合わせた優しいリカバリー")}
            </p>
          </div>
          <button id="nbCrCloseBtn" type="button" aria-label="Close"
            class="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[#dce2d4] bg-[#fafaf5] text-sm font-bold text-[#173727] hover:bg-[#eef2e8] cursor-pointer">
            ✕
          </button>
        </div>
        <div id="nbCrBody" class="overflow-y-auto px-4 sm:px-6 py-4"></div>
      </div>`;

    document.body.appendChild(wrap);
    const closeBtn = document.getElementById("nbCrCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) closeModal();
    });
    state.escHandler = (e) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", state.escHandler);

    renderModalContent();
    if (M2 && typeof M2.syncBodyScrollLock === "function") M2.syncBodyScrollLock();
    if (typeof M2.emit3DEvent === "function") {
      M2.emit3DEvent("nb:cheat-rescue:open", { preset: state.selectedId });
    }
  }

  window.NBM2 = window.NBM2 || {};
  window.NBM2.openCheatRescue = openModal;
  window.NBM2.closeCheatRescue = closeModal;
  window.NBCheatRescue = {
    open: openModal,
    close: closeModal,
    presets: CHEAT_PRESETS
  };
})();
