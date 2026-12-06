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
  const TIMEOUT_MS = 20000;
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
    if (typeof window.pname === "function") {
      try { return window.pname(p); } catch (_) {}
    }
    const l = curLang();
    return (p && (p["name_" + l] || p.name_en || p.name_vi)) || "";
  }

  function safeImgSrc(p) {
    if (typeof window.imgSrc === "function") {
      try { return window.imgSrc(p, "card"); } catch (_) {}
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
    return list
      .filter((p) => {
        if (!p || !p.is_active) return false;
        if (typeof window.nbExpiryInfo === "function") {
          try { if (window.nbExpiryInfo(p).status === "expired") return false; } catch (_) {}
        }
        return true;
      })
      .map((p) => ({
        id: Number(p.id),
        name_vi: p.name_vi || "",
        name_en: p.name_en || "",
        category: p.category || "",
        price_vnd: Number(p.price_vnd) || 0,
        calories_kcal: p.calories_kcal ?? null,
        protein_g: p.protein_g ?? null,
        carbohydrate_g: p.carbohydrate_g ?? null,
        fat_g: p.fat_g ?? null,
        fiber_g: p.fiber_g ?? null,
        ingredients_vi: String(p.ingredients_vi || "").slice(0, 140),
        stock_quantity: Number(p.stock_quantity) || 0,
        is_bestseller: !!(p.is_bestseller || p.bestseller || p.featured),
        sales_count: Number(p.sales_count || p.sold_count || 0),
        is_sample: typeof window.isSample === "function" ? !!window.isSample(p) : false
      }));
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
        ev.target.value = "";
        if (f) handleVisualSearchFile(f);
      });
      input.parentElement.appendChild(fileInp);
    }

    if (!btn) {
      btn = document.createElement("button");
      btn.id = "nbVisualSearchBtn";
      btn.type = "button";
      btn.className = "nb-vision-cam-btn";
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (_visualSearchBusy) return;
        const fi = document.getElementById("nbVisualSearchFile");
        if (fi) fi.click();
      });
      input.parentElement.appendChild(btn);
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

      let parsed = data;
      if (typeof parsed === "string") {
        try { parsed = JSON.parse(parsed); } catch (_) {}
      }

      if (!error && parsed && typeof parsed === "object" && !parsed.error) {
        const rawIds = parsed.matchedIds || parsed.matched_ids || parsed.recommended_ids || [];
        matchedIds = (Array.isArray(rawIds) ? rawIds : [])
          .map((x) => Number(x))
          .filter((id, idx, arr) => Number.isFinite(id) && validIds.has(id) && arr.indexOf(id) === idx);
        detectedFood = String(parsed.detectedFood || parsed.detected_food || parsed.food || "").trim();
        summary = String(parsed.summary || parsed.description || parsed.reason || "").trim();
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
        detectedFood: detectedFood || tr5("Món ăn từ ảnh", "Photo dish", "图片餐品", "사진 속 메뉴", "写真の料理"),
        summary,
        matchedIds,
        isFallback
      };

      // Close dropdown & reset blocking search text so visual results are clearly shown
      const dd = document.getElementById("nbSearchDropdown");
      if (dd) dd.classList.add("hidden");
      st.search = "";
      const hs = document.getElementById("headerSearch");
      if (hs) hs.value = "";
      st.category = "all";

      if (st.route !== "shop" && typeof window.navigate === "function") {
        window.navigate("shop");
      } else if (typeof window.renderAll === "function") {
        window.renderAll();
      }

      setTimeout(() => {
        const el = document.getElementById("nbVisualSearchBanner") || document.getElementById("nbMenuGridHeading");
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
      updateVisualSearchBtnUI();
    }
  }

  window.nbClearVisualSearch = function () {
    const st = getState();
    if (st) st.visualSearch = null;
    if (typeof window.renderAll === "function") window.renderAll();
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
    const matchCountLabel = count > 0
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
        );

    const fallbackBadge = vs.isFallback
      ? `<span class="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">⚡ ${tr5("Gợi ý nổi bật · AI ảnh tạm gián đoạn", "Featured picks · Visual AI paused", "人气推荐 · 识图暂歇", "인기 추천 · 이미지 AI 지연", "人気提案・画像AI一時停止")}</span>`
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
                <img src="${escHtml(safeImgSrc(p))}" alt="${escHtml(safeProductName(p))}" loading="lazy" class="size-12 shrink-0 rounded-lg object-cover bg-[#f4f6f0]">
                <div class="min-w-0 flex-1">
                  <a href="#/products/${p.id}" onclick="navigate('detail', ${p.id})" class="block text-xs font-bold text-[#173727] hover:text-[#ea580c] truncate">${escHtml(safeProductName(p))}</a>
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
    return messages
      .filter((m) => m && !m.__loading)
      .slice(-6)
      .map((m) => {
        tmp.innerHTML = String(m[curLang()] || m.vi || m.en || "");
        return {
          role: m.role === "user" ? "user" : "assistant",
          content: (tmp.textContent || "").trim().slice(0, 320)
        };
      })
      .filter((x) => x.content);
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

    const badgeText = usedSmartM2
      ? tr5(
          hasImage
            ? "Chế độ Trợ lý TDEE nội bộ · AI ảnh trực tuyến tạm gián đoạn"
            : "Chế độ Trợ lý TDEE nội bộ · AI trực tuyến tạm gián đoạn",
          hasImage
            ? "Built-in TDEE Engine · Online Vision AI paused"
            : "Built-in TDEE Engine · Online AI paused",
          "内置 TDEE 营养引擎 · 在线 AI 暂时中断",
          "내장 TDEE 엔진 · 온라인 AI 일시 지연",
          "内蔵TDEEエンジン・オンラインAI一時停止"
        )
      : tr5(
          "Trợ lý nội bộ · AI trực tuyến tạm gián đoạn",
          "Built-in assistant · Online AI temporarily unavailable",
          "本地营养顾问 · 在线 AI 暂时无响应",
          "내장 어시스턴트 · 온라인 AI 일시 지연",
          "内蔵アシスタント・オンラインAI一時停止"
        );

    const note = `<div class="mt-2.5 flex items-center"><span class="nb-ai-fallback-badge inline-flex items-center gap-1 rounded-full bg-amber-50/90 border border-amber-200/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800">⚡ ${escHtml(badgeText)}</span></div>`;

    if (baseReply && typeof baseReply === "object") {
      return {
        role: "assistant",
        __fallback: true,
        __usedSmartM2: usedSmartM2,
        vi: (baseReply.vi || "") + note,
        en: (baseReply.en || baseReply.vi || "") + note,
        zh: (baseReply.zh || baseReply.en || baseReply.vi || "") + note,
        ko: (baseReply.ko || baseReply.en || baseReply.vi || "") + note,
        ja: (baseReply.ja || baseReply.en || baseReply.vi || "") + note
      };
    }

    const fallbackTxt = tr5(
      "Xin lỗi, AI đang bận. Bạn có thể tham khảo các món giàu đạm và chất xơ nổi bật ngay tại cửa hàng!",
      "Sorry, AI is temporarily busy. Feel free to explore our high-protein and fiber-rich dishes in the shop!",
      "抱歉，AI 暂时繁忙，您可直接浏览店内高蛋白与高纤维轻食！",
      "죄송합니다. AI가 잠시 바쁩니다. 매장의 고단백·고식이섬유 메뉴를 둘러보세요!",
      "申し訳ありません。AIが一時混み合っています。高タンパク・高食物繊維メニューをご覧ください。"
    );
    return { role: "assistant", __fallback: true, ...buildMultimodalBubbleObj(fallbackTxt + note) };
  }

  // ============================================================================
  // 4. SAFE HOOK INSTALLATION (Zero Core Edits, Preserves M1 3D + M2 Features)
  // ============================================================================
  function installHooks() {
    mountHeaderVisualSearch();

    // Hook A: getFilteredProducts — prioritize AI visualSearch.matchedIds in exact AI order
    if (typeof window.getFilteredProducts === "function" && !window.getFilteredProducts.__nbAiVisionPatched) {
      const prevGetFiltered = window.getFilteredProducts;
      const wrappedGetFiltered = function () {
        const list = prevGetFiltered.apply(this, arguments) || [];
        const st = getState();
        const vs = st && st.visualSearch;
        if (vs && Array.isArray(vs.matchedIds) && vs.matchedIds.length) {
          const orderMap = new Map();
          vs.matchedIds.forEach((id, idx) => orderMap.set(Number(id), idx));
          const matched = list.filter((p) => orderMap.has(Number(p.id)));
          if (matched.length) {
            matched.sort((a, b) => orderMap.get(Number(a.id)) - orderMap.get(Number(b.id)));
            return matched;
          }
          // If category/other filters excluded all matchedIds, pull directly from active catalog in AI order
          const allProds = Array.isArray(st.products) ? st.products : [];
          const direct = vs.matchedIds
            .map((id) => allProds.find((p) => Number(p.id) === Number(id) && p.is_active))
            .filter(Boolean);
          if (direct.length) return direct;
        }
        return list;
      };
      wrappedGetFiltered.__nbAiVisionPatched = true;
      window.getFilteredProducts = wrappedGetFiltered;
    }

    // Hook B: resetAllShopFilters — also clear visualSearch cleanly
    if (typeof window.resetAllShopFilters === "function" && !window.resetAllShopFilters.__nbAiVisionPatched) {
      const prevReset = window.resetAllShopFilters;
      const wrappedReset = function () {
        const st = getState();
        if (st) st.visualSearch = null;
        return prevReset.apply(this, arguments);
      };
      wrappedReset.__nbAiVisionPatched = true;
      window.resetAllShopFilters = wrappedReset;
    }

    // Hook C: renderShop — inject #nbVisualSearchBanner right above #nbMenuGridHeading
    if (typeof window.renderShop === "function" && !window.renderShop.__nbAiVisionPatched) {
      const prevRenderShop = window.renderShop;
      const wrappedRenderShop = function () {
        const html = prevRenderShop.apply(this, arguments) || "";
        const banner = buildVisualSearchBannerHtml();
        if (!banner) return html;
        const anchor = '<div id="nbMenuGridHeading"';
        const idx = html.indexOf(anchor);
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
          const { data, error } = await invokeEdgeWithTimeout({
            mode: "chat",
            message,
            imageBase64: attached ? attached.imageBase64 : undefined,
            mimeType: attached ? attached.mimeType : undefined,
            language: curLang(),
            health: st.health || null,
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
              st.adviceMessages[loadingIdx] = buildLocalFallbackMessage(message, !!attached);
            }
          } else {
            st.adviceMessages[loadingIdx] = buildLocalFallbackMessage(message, !!attached);
          }
        } catch (_) {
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

    // Keep Camera button mounted & 5-language tooltip synced after every SPA render
    window.addEventListener("nb:products-rendered", () => {
      mountHeaderVisualSearch();
    });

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
