// NourishBitfe Organics — Supabase Edge Function: nb-ai-nutrition
// Supports modes: "chat" | "visual_search" | "fridge_chef"
// Deploy: supabase functions deploy nb-ai-nutrition

const ALLOWED_EXACT_ORIGINS = new Set([
  "https://bitfecntt42026.github.io",
]);

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (ALLOWED_EXACT_ORIGINS.has(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
}

function getCorsHeaders(req: Request): Record<string, string> {
  const origin = (req.headers.get("origin") || "").trim();
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function jsonResponse(payload: unknown, status = 200, corsHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}

function stripCodeFences(raw: string): string {
  const trimmed = (raw || "").trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

function safeParseJson<T>(raw: string): T | null {
  const cleaned = stripCodeFences(raw);
  try {
    return JSON.parse(cleaned) as T;
  } catch (_) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch (_) {
        return null;
      }
    }
    return null;
  }
}

function langLabel(code: string): string {
  const map: Record<string, string> = {
    vi: "Vietnamese",
    en: "English",
    zh: "Simplified Chinese",
    ko: "Korean",
    ja: "Japanese",
  };
  return map[code] || "Vietnamese";
}

function summarizeCatalog(catalog: unknown, language = "vi"): string {
  if (!Array.isArray(catalog) || catalog.length === 0) return "[]";
  const preferEn = language !== "vi";
  const compact = catalog.slice(0, 40).map((item: Record<string, unknown>) => ({
    id: item.id,
    name: preferEn
      ? (item.name_en || item.name || item.name_vi || "")
      : (item.name_vi || item.name || item.name_en || ""),
    name_en: item.name_en || "",
    category: item.category || "",
    kcal: item.calories_kcal ?? item.kcal ?? null,
    protein_g: item.protein_g ?? null,
    carb_g: item.carbohydrate_g ?? item.carb_g ?? null,
    fat_g: item.fat_g ?? null,
    fiber_g: item.fiber_g ?? null,
    sugar_g: item.sugar_g ?? null,
    sodium_mg: item.sodium_mg ?? null,
    serving_size_g: item.serving_size_g ?? null,
    vitamins: item.vitamins_vi || item.vitamins_en || item.vitamins || "",
    nutrition_notes: item.nutrition_notes_vi || item.nutrition_notes_en || item.nutrition_notes || "",
    is_organic: Boolean(item.is_organic || /huu co|organic/i.test(String(item.name_vi || "") + " " + String(item.description_vi || ""))),
    price_vnd: item.price_vnd ?? null,
    original_price_vnd: item.original_price_vnd ?? null,
    rescue_discount_pct: item.rescue_discount_pct ?? 0,
    tag_badge: item.tag_badge || "",
    is_bestseller: item.tag_badge === "bestseller" || Boolean(item.is_bestseller),
    avg_rating: item.avg_rating ?? null,
    review_count: item.review_count ?? null,
    stock_quantity: item.stock_quantity ?? null,
    allergens: item.allergens_declared || item.allergens || [],
  }));
  return JSON.stringify(compact);
}

let lastWorkingModel: string | null = null;

async function callGeminiWithFallback(
  apiKey: string,
  contents: Array<{ role: "user" | "model"; parts: Array<Record<string, unknown>> }>,
  systemInstruction: string,
): Promise<{ text: string; model: string }> {
  const envModel = Deno.env.get("GEMINI_MODEL")?.trim();
  const baseCandidates = Array.from(
    new Set([
      ...(lastWorkingModel ? [lastWorkingModel] : []),
      ...(envModel ? [envModel] : []),
      "gemini-3.5-flash-lite",
      "gemini-3-flash-preview",
      "gemini-3.8-flash",
    ]),
  );
  // Retry gemini-3.5-flash-lite once after transient 503/abort before failing
  const candidates = [...baseCandidates, "gemini-3.5-flash-lite"];

  let lastError = "No Gemini model succeeded.";
  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    if (i === candidates.length - 1 && i > 0) {
      await new Promise((r) => setTimeout(r, 850));
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const ac = new AbortController();
    const timeoutMs = i === 0 ? 10000 : 12000;
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    const generationConfig: Record<string, unknown> = {
      temperature: 0.4,
      responseMimeType: "application/json",
    };
    if (model === "gemini-3.5-flash-lite") {
      generationConfig.thinkingConfig = { thinkingLevel: "minimal" };
    } else if (model.startsWith("gemini-3")) {
      generationConfig.thinkingConfig = { thinkingLevel: "low" };
    }
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ac.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        lastError = `Model ${model} HTTP ${res.status}: ${errBody.slice(0, 240)}`;
        console.error(`[nb-ai-nutrition] ${lastError}`);
        if (res.status === 404 || res.status === 400 || res.status === 503 || res.status === 429) {
          continue;
        }
        throw new Error(lastError);
      }

      const data = await res.json();
      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p: Record<string, unknown>) => (typeof p.text === "string" ? p.text : ""))
          .join("\n")
          .trim() || "";

      if (!text) {
        lastError = `Model ${model} returned empty content.`;
        console.error(`[nb-ai-nutrition] ${lastError}`);
        continue;
      }
      lastWorkingModel = model;
      return { text, model };
    } catch (err) {
      lastError = `${model}: ${err instanceof Error ? err.message : String(err)}`;
      console.error(`[nb-ai-nutrition] ${lastError}`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastError);
}

const _rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQ = 24;

function checkRateLimit(req: Request): boolean {
  const fwd = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "anon";
  const key = fwd.split(",")[0].trim() || "anon";
  const now = Date.now();
  const list = (_rateBuckets.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_MAX_REQ) return false;
  list.push(now);
  _rateBuckets.set(key, list);
  if (_rateBuckets.size > 500) {
    for (const [k, ts] of _rateBuckets.entries()) {
      if (!ts.some((t) => now - t < RATE_WINDOW_MS)) _rateBuckets.delete(k);
    }
  }
  return true;
}

Deno.serve(async (req: Request) => {
  const origin = (req.headers.get("origin") || "").trim();
  const corsHeaders = getCorsHeaders(req);
  const respond = (payload: unknown, status = 200) => jsonResponse(payload, status, corsHeaders);

  if (req.method === "OPTIONS") {
    if (origin && !isAllowedOrigin(origin)) {
      return new Response("Forbidden origin", { status: 403, headers: { "Vary": "Origin" } });
    }
    return new Response("ok", { status: 200, headers: corsHeaders });
  }
  if (origin && !isAllowedOrigin(origin)) {
    return respond({ error: "Origin not allowed." }, 403);
  }
  if (req.method !== "POST") {
    return respond({ error: "Method not allowed" }, 405);
  }
  if (!checkRateLimit(req)) {
    return respond({ error: "Too many requests. Please wait a minute and try again." }, 429);
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY")?.trim();
  if (!apiKey) {
    console.error("[nb-ai-nutrition] Missing GEMINI_API_KEY secret on Supabase Edge Function.");
    return respond({ error: "AI service is temporarily unavailable." }, 500);
  }

  try {
    const rawLen = Number(req.headers.get("content-length") || 0);
    if (rawLen > 4_500_000) {
      return respond({ error: "Request body too large." }, 413);
    }
    const body = await req.json();
    const mode = String(body?.mode || "chat");
    if (!["chat", "visual_search", "fridge_chef"].includes(mode)) {
      return respond({ error: "Unsupported mode." }, 400);
    }
    const language = String(body?.language || "vi");
    const targetLang = langLabel(language);
    const langRule = `CRITICAL LANGUAGE RULE: Write 100% of your reply strictly in ${targetLang} (matching the user's selected UI language), unless the user explicitly writes their latest message in a different language—in which case reply strictly in the language of the user's latest message. NEVER mix Vietnamese words into English/Chinese/Korean/Japanese answers.`;
    const catalogJson = summarizeCatalog(body?.catalog, language);
    const healthJson = JSON.stringify(body?.health || {});
    const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64.replace(/^data:[^;]+;base64,/, "") : "";
    if (imageBase64.length > 3_500_000) {
      return respond({ error: "Image payload too large (max ~2.5MB)." }, 413);
    }
    const mimeType = typeof body?.mimeType === "string" && body.mimeType ? body.mimeType : "image/jpeg";

    if (mode === "visual_search") {
      if (!imageBase64) {
        return respond({ error: "imageBase64 is required for visual_search mode." }, 400);
      }
      const sys = [
        langRule,
        "You are a visual food recognition assistant for NourishBitfe Organics.",
        "CRITICAL FOOD VALIDATION RULE: First inspect the image carefully to verify whether it actually contains real edible food, dishes, beverages, or culinary ingredients.",
        `If the image is NOT food (for example: documents, exam papers, text screenshots, people, animals, furniture, receipts, landscapes, or non-edible objects), set "is_food": false, "matchedIds": [], "detectedFood": "", and write "summary" in ${targetLang} politely explaining that the uploaded image does not appear to contain food or ingredients and inviting the user to upload a real food photo.`,
        `Respond strictly in JSON and write "detectedFood" and "summary" in ${targetLang}.`,
        'Schema: {"is_food":boolean,"matchedIds":[number],"detectedFood":string,"summary":string}',
        "Match up to 6 relevant product IDs from the provided catalog only when is_food is true.",
      ].join(" ");
      const parts: Array<Record<string, unknown>> = [
        { inlineData: { mimeType, data: imageBase64 } },
        { text: `Catalog: ${catalogJson}\nVerify if this image shows real food/ingredients, and if so identify the dish/ingredients and match catalog product IDs.` },
      ];
      const { text } = await callGeminiWithFallback(apiKey, [{ role: "user", parts }], sys);
      const parsed = safeParseJson<{ is_food?: boolean; matchedIds?: number[]; detectedFood?: string; summary?: string }>(text);
      const isFood = parsed?.is_food !== false;
      return respond({
        is_food: isFood,
        matchedIds: isFood && Array.isArray(parsed?.matchedIds) ? parsed.matchedIds.map(Number).filter(Number.isFinite) : [],
        detectedFood: isFood ? (parsed?.detectedFood || "") : "",
        summary: parsed?.summary || stripCodeFences(text),
      });
    }

    if (mode === "fridge_chef") {
      const ingredientsText = String(body?.ingredientsText || "");
      const sys = [
        langRule,
        "You are an executive clean-eating chef for NourishBitfe Organics.",
        "CRITICAL FOOD VALIDATION RULE: When an image is attached, FIRST check whether the image actually contains real edible food or cooking ingredients. If the image is NOT edible food/ingredients (such as an exam paper, document, text screen, receipt, furniture, electronics, or non-edible object) and no valid culinary ingredients are provided, you MUST return \"is_food\": false, \"detected_ingredients\": [], \"recipes\": [], and a polite \"chef_note\" in " + targetLang + " explaining that the uploaded photo does not appear to show edible food/ingredients and inviting the user to upload a real food/ingredient photo or select ingredient chips.",
        "STRICT INGREDIENT FIDELITY RULE: Only list in detected_ingredients and have_ingredients the exact ingredients provided in ingredientsText or clearly visible in the attached photo. NEVER add or invent extra ingredients the user did not provide (e.g., if ingredientsText is only 'Hạt Quinoa', detected_ingredients MUST be ['Hạt Quinoa'] only — never add almonds/nuts or other unprovided items).",
        "NEVER invent or hallucinate food ingredients from non-food images.",
        "Strictly respect user health targets and exclude ALL user allergens listed in health.allergens.",
        `Write all text fields in ${targetLang}, except youtube_query which should be concise English/Vietnamese search keywords.`,
        "Return strict JSON matching schema:",
        '{"is_food":boolean,"detected_ingredients":[string],"chef_note":string,"recipes":[{"title":string,"cook_time_min":number,"difficulty":string,"calories_kcal":number,"protein_g":number,"carb_g":number,"fat_g":number,"have_ingredients":[string],"missing_ingredients":[string],"shop_product_ids":[number],"youtube_query":string,"video_topic":string,"steps":[{"step":number,"instruction":string,"timer_sec":number}]}]}',
        "When is_food is true and valid ingredients are available, provide 2 to 3 healthy recipes with practical step-by-step instructions and timer_sec (0 if no timer needed).",
      ].join(" ");

      const parts: Array<Record<string, unknown>> = [];
      if (imageBase64) {
        parts.push({ inlineData: { mimeType, data: imageBase64 } });
      }
      parts.push({
        text: `User ingredients text: ${ingredientsText || "(see photo)"}\nUser health & allergens: ${healthJson}\nStore catalog: ${catalogJson}`,
      });

      const { text } = await callGeminiWithFallback(apiKey, [{ role: "user", parts }], sys);
      const parsed = safeParseJson<Record<string, unknown>>(text);
      if (!parsed) {
        console.error("[nb-ai-nutrition] Invalid JSON returned from Gemini (fridge_chef):", text.slice(0, 500));
        return respond({ error: "Không thể xử lý phản hồi AI lúc này. Vui lòng thử lại." }, 502);
      }
      const isFood = parsed.is_food !== false;
      return respond({
        is_food: isFood,
        detected_ingredients: isFood && Array.isArray(parsed.detected_ingredients) ? parsed.detected_ingredients : [],
        chef_note: typeof parsed.chef_note === "string" ? parsed.chef_note : "",
        recipes: isFood && Array.isArray(parsed.recipes) ? parsed.recipes : [],
      });
    }

    // Default mode: "chat"
    const message = String(body?.message || body?.question || "");
    const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];
    const diaryTodayJson = JSON.stringify(body?.diary_today || {});
    const sys = [
      langRule,
      "You are the NourishBitfe Organics AI Nutrition Assistant.",
      "Directly answer the user's actual question and intent first — do NOT steer the conversation to weight maintenance or generic TDEE advice unless the user asks about weight/calories/goals/diary.",
      "Handle negations strictly: e.g., 'no sugar / không đường' means low/zero sugar (sugar_g <= 5); 'no fish / không cá' excludes fish; 'under 70k / dưới 70k' filters price_vnd <= 70000.",
      "Pricing accuracy: price_vnd is the ACTUAL current selling price (including near-expiry rescue discounts like -30%, e.g. 41300 instead of 59000). ALWAYS quote price_vnd as the current price (mention original_price_vnd only as the crossed-out original price when rescue_discount_pct > 0 or original_price_vnd > price_vnd).",
      "Handle multi-constraint requests simultaneously (e.g., vegan + fat loss + budget) and follow-up turns ('cheaper / rẻ hơn', 'higher protein / nhiều đạm hơn', 'swap dish / đổi món khác') using the multi-turn conversation history. When the user asks for something 'cheaper / rẻ hơn', ONLY suggest items whose price_vnd is STRICTLY LESS than the price of the dish previously recommended.",
      "Catalog intent rules: if the user asks for bestsellers / popular / top-selling items, prioritize tag_badge === 'bestseller' or is_bestseller === true; if discounts / deals, prioritize original_price_vnd > price_vnd; if new arrivals, prioritize tag_badge === 'new'.",
      "Use diary_today (kcal/protein consumed and remaining vs TDEE) when giving daily meal advice, and explain briefly with real nutrition reasoning (macro balance, fiber, sugar, sodium) instead of generic lists.",
      "Always respect health.allergens by strictly excluding any catalog item matching user allergens.",
      "If a meal photo is attached, analyze the visible dish and portions to estimate realistic calories and macros in estimated_meal.",
      `Reply in ${targetLang}.`,
      "Return strict JSON matching schema:",
      '{"reply":string,"recommended_ids":[number],"estimated_meal":{"name":string,"kcal":number,"protein_g":number,"carb_g":number,"fat_g":number}|null}',
    ].join(" ");

    const contents: Array<{ role: "user" | "model"; parts: Array<Record<string, unknown>> }> = [];
    for (const h of history) {
      if (!h || typeof h !== "object") continue;
      const roleRaw = String((h as Record<string, unknown>).role || "");
      const textRaw = String((h as Record<string, unknown>).text || (h as Record<string, unknown>).content || "").trim();
      if (!textRaw) continue;
      const role: "user" | "model" = (roleRaw === "assistant" || roleRaw === "model") ? "model" : "user";
      // Gemini API requires conversation history to start with a "user" turn
      if (contents.length === 0 && role === "model") continue;
      const sliced = textRaw.slice(0, 1200);
      // Merge consecutive turns sharing the same role to keep strict user/model alternation
      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        const prevParts = contents[contents.length - 1].parts;
        const prevText = typeof prevParts[0]?.text === "string" ? prevParts[0].text : "";
        prevParts[0] = { text: `${prevText}\n${sliced}`.slice(0, 2400) };
      } else {
        contents.push({ role, parts: [{ text: sliced }] });
      }
    }

    const userParts: Array<Record<string, unknown>> = [];
    if (imageBase64) {
      userParts.push({ inlineData: { mimeType, data: imageBase64 } });
    }
    userParts.push({
      text: [
        `User health & allergens: ${healthJson}`,
        `Today's food diary summary: ${diaryTodayJson}`,
        `Store catalog: ${catalogJson}`,
        `User message: ${message || (imageBase64 ? "Analyze this meal photo and estimate kcal/macros." : "")}`,
      ].join("\n"),
    });
    if (contents.length > 0 && contents[contents.length - 1].role === "user") {
      contents[contents.length - 1].parts.push(...userParts);
    } else {
      contents.push({ role: "user", parts: userParts });
    }

    const { text } = await callGeminiWithFallback(apiKey, contents, sys);
    const parsed = safeParseJson<{
      reply?: string;
      recommended_ids?: number[];
      estimated_meal?: { name: string; kcal: number; protein_g: number; carb_g: number; fat_g: number } | null;
    }>(text);

    return respond({
      reply: parsed?.reply || stripCodeFences(text),
      recommended_ids: Array.isArray(parsed?.recommended_ids)
        ? parsed.recommended_ids.map(Number).filter(Number.isFinite)
        : [],
      estimated_meal: parsed?.estimated_meal ?? null,
    });
  } catch (err) {
    console.error("[nb-ai-nutrition] Unhandled error:", err);
    return respond({ error: "Dịch vụ AI tạm thời gián đoạn. Vui lòng thử lại sau." }, 500);
  }
});
