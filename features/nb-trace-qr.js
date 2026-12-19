// NourishBitfe Organics — Lazy-loaded Traceability Passport & Offline SVG QR Code Generator
// Pure JS ISO/IEC 18004 QR Code (Byte mode, ECC Level L, Versions 1–6, up to 134 bytes).
// Zero external API calls. Loaded on demand via window.nbOpenTracePassport(productId).
(function () {
  "use strict";

  // --- Minimal GF(256) + Reed-Solomon ECC Generator (Poly 0x11D) ---
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version tables for ECC Level L (single block for v1..v5, 2 blocks for v6)
  // [version, size, totalDataBytes, ecBytesPerBlock, numBlocks, alignCenters]
  const QR_VERSIONS_L = [
    [1, 21, 19, 7, 1, []],
    [2, 25, 34, 10, 1, [6, 18]],
    [3, 29, 55, 15, 1, [6, 22]],
    [4, 33, 80, 20, 1, [6, 26]],
    [5, 37, 108, 26, 1, [6, 30]],
    [6, 41, 136, 18, 2, [6, 34]],
  ];

  // Format info BCH(15,5) masked with 0x5412 for ECC L (01) and mask 0..7
  const FORMAT_BITS_L = [
    0x77c4, 0x72f3, 0x7daa, 0x789d,
    0x662f, 0x6318, 0x6c41, 0x6976,
  ];

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") return Array.from(new TextEncoder().encode(str));
    const s = unescape(encodeURIComponent(str));
    const out = [];
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }

  function makeDataCodewords(text, spec) {
    const [, , totalDataBytes] = spec;
    const bytes = utf8Bytes(text);
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8); // char count (8 bits for v1..v9)
    for (const b of bytes) pushBits(b, 8);
    // Terminator (up to 4 zero bits)
    const maxBits = totalDataBytes * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    const pads = [0xec, 0x11];
    let pIdx = 0;
    while (data.length < totalDataBytes) {
      data.push(pads[pIdx % 2]);
      pIdx++;
    }
    return new Uint8Array(data);
  }

  function buildCodewords(text, spec) {
    const [, , totalDataBytes, ecBytesPerBlock, numBlocks] = spec;
    const data = makeDataCodewords(text, spec);
    if (numBlocks === 1) {
      const ec = rsEncode(data, ecBytesPerBlock);
      const out = new Uint8Array(data.length + ec.length);
      out.set(data, 0);
      out.set(ec, data.length);
      return out;
    }
    // Equal blocks (v6-L has 2 blocks of 68 bytes)
    const blkSize = totalDataBytes / numBlocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < numBlocks; b++) {
      const slice = data.slice(b * blkSize, (b + 1) * blkSize);
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecBytesPerBlock));
    }
    const out = [];
    for (let i = 0; i < blkSize; i++) {
      for (let b = 0; b < numBlocks; b++) out.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < ecBytesPerBlock; i++) {
      for (let b = 0; b < numBlocks; b++) out.push(ecBlocks[b][i]);
    }
    return new Uint8Array(out);
  }

  function createMatrix(size) {
    const m = [];
    const reserved = [];
    for (let r = 0; r < size; r++) {
      m.push(new Int8Array(size)); // 0 empty, 1 dark, -1 light
      reserved.push(new Uint8Array(size));
    }
    return { m, reserved, size };
  }

  function setMod(ctx, r, c, dark, reserve = true) {
    if (r < 0 || c < 0 || r >= ctx.size || c >= ctx.size) return;
    ctx.m[r][c] = dark ? 1 : -1;
    if (reserve) ctx.reserved[r][c] = 1;
  }

  function drawFinder(ctx, tr, tc) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || c < 0 || r >= ctx.size || c >= ctx.size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setMod(ctx, r, c, inOuter && (onBorder || inCore), true);
      }
    }
  }

  function drawAlignment(ctx, cr, cc) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        setMod(ctx, cr + dr, cc + dc, dark, true);
      }
    }
  }

  function drawFormatInfo(ctx, maskIdx) {
    const bits = FORMAT_BITS_L[maskIdx];
    const s = ctx.size;
    // Top-left around finder
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    for (let i = 0; i < 15; i++) {
      const dark = ((bits >> (14 - i)) & 1) === 1;
      setMod(ctx, coords1[i][0], coords1[i][1], dark, true);
    }
    // Bottom-left & top-right
    for (let i = 0; i < 7; i++) {
      const dark = ((bits >> (14 - i)) & 1) === 1;
      setMod(ctx, s - 1 - i, 8, dark, true);
    }
    for (let i = 0; i < 8; i++) {
      const dark = ((bits >> (7 - i)) & 1) === 1;
      setMod(ctx, 8, s - 8 + i, dark, true);
    }
    setMod(ctx, s - 8, 8, true, true); // dark module
  }

  function maskBit(maskIdx, r, c) {
    switch (maskIdx) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function generateQrMatrix(text) {
    const byteLen = utf8Bytes(text).length;
    const spec = QR_VERSIONS_L.find(v => v[2] >= byteLen + 2) || QR_VERSIONS_L[QR_VERSIONS_L.length - 1];
    const [, size, , , , aligns] = spec;
    const codewords = buildCodewords(text, spec);

    const ctx = createMatrix(size);
    drawFinder(ctx, 0, 0);
    drawFinder(ctx, 0, size - 7);
    drawFinder(ctx, size - 7, 0);

    // Alignment patterns (skip corners occupied by finders)
    for (const r of aligns) {
      for (const c of aligns) {
        if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
        drawAlignment(ctx, r, c);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!ctx.reserved[6][i]) setMod(ctx, 6, i, i % 2 === 0, true);
      if (!ctx.reserved[i][6]) setMod(ctx, i, 6, i % 2 === 0, true);
    }

    // Reserve format info cells
    drawFormatInfo(ctx, 0);

    // Place data bits in zig-zag order
    const totalBits = codewords.length * 8;
    let bitIdx = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < size; i++) {
        const r = up ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!ctx.reserved[r][c]) {
            let dark = false;
            if (bitIdx < totalBits) {
              dark = ((codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            ctx.m[r][c] = dark ? 1 : -1;
          }
        }
      }
      up = !up;
    }

    // Apply mask 0 (clean checkerboard) — fast & reliable for scanners
    const bestMask = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!ctx.reserved[r][c] && maskBit(bestMask, r, c)) {
          ctx.m[r][c] = ctx.m[r][c] === 1 ? -1 : 1;
        }
      }
    }
    drawFormatInfo(ctx, bestMask);
    return ctx;
  }

  function renderQrSvg(text, pxSize = 200) {
    const ctx = generateQrMatrix(text);
    const quiet = 4;
    const dim = ctx.size + quiet * 2;
    let paths = "";
    for (let r = 0; r < ctx.size; r++) {
      for (let c = 0; c < ctx.size; c++) {
        if (ctx.m[r][c] === 1) {
          paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${pxSize}" height="${pxSize}" shape-rendering="crispEdges" role="img" aria-label="QR Code" class="block rounded-xl bg-white border border-[#dce2d4]"><rect width="${dim}" height="${dim}" fill="#ffffff"/><path d="${paths}" fill="#173727"/></svg>`;
  }

  function tr5(vi, en, zh, ko, ja) {
    if (typeof window.tr === "function") return window.tr(vi, en, zh, ko, ja);
    return vi;
  }

  function escHtml(s) {
    if (typeof window.esc === "function") return window.esc(String(s ?? ""));
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getLotCode(p) {
    const rawDate = p && p.manufactured_at
      ? String(p.manufactured_at).slice(0, 10)
      : (typeof window.nbTodayVN === "function" ? window.nbTodayVN() : new Date().toISOString().slice(0, 10));
    const ymd = rawDate.replace(/[^0-9]/g, "").slice(0, 8) || "20261215";
    return `BF-${p ? p.id : "0"}-${ymd}`;
  }

  function getTraceUrl(productId) {
    return `https://bitfecntt42026.github.io/bitfe/#/detail/${encodeURIComponent(String(productId))}?passport=1`;
  }

  window.nbCloseTracePassport = function () {
    const el = document.getElementById("nbTracePassportModal");
    if (el) el.remove();
  };

  window.nbOpenTracePassport = function (productId) {
    const products = (window.State && Array.isArray(window.State.products)) ? window.State.products : [];
    const p = products.find(x => Number(x.id) === Number(productId));
    if (!p) return;

    window.nbCloseTracePassport();

    const traceUrl = getTraceUrl(p.id);
    const lotCode = getLotCode(p);
    const qrSvg = renderQrSvg(traceUrl, 208);

    const exp = typeof window.nbExpiryInfo === "function"
      ? window.nbExpiryInfo(p)
      : { status: "none", daysLeft: null, discountPct: 0 };

    let expText = tr5("Xem hạn dùng trên bao bì", "Check package expiry date", "请查看包装保质期", "포장지 유통기한 확인", "パッケージの賞味期限をご確認ください");
    let expCls = "bg-[#f4f7ef] text-[#234d38] border-[#dce2d4]";
    if (exp.status === "expired") {
      expText = tr5("Đã hết hạn — ngừng bán", "Expired — not for sale", "已过期 — 停止销售", "유통기한 만료 — 판매 중단", "賞味期限切れ — 販売停止");
      expCls = "bg-red-50 text-red-700 border-red-200";
    } else if (exp.status === "near") {
      const hsdLbl = tr5("HSD", "Exp", "保质期", "유통기한", "賞味期限");
      const expDate = p.expires_at && typeof window.nbFormatDateDMY === "function" ? ` · ${hsdLbl} ${window.nbFormatDateDMY(p.expires_at)}` : "";
      expText = tr5(
        `Cận hạn (Giải cứu -${exp.discountPct || 30}%)${expDate}`,
        `Near expiry (Rescue -${exp.discountPct || 30}%)${expDate}`,
        `临期抢救 (-${exp.discountPct || 30}%)${expDate}`,
        `임박 특가 (-${exp.discountPct || 30}%)${expDate}`,
        `賞味期限間近 (-${exp.discountPct || 30}%)${expDate}`
      );
      expCls = "bg-amber-50 text-amber-800 border-amber-300";
    } else if (p.expires_at && typeof window.nbFormatDateDMY === "function") {
      expText = `${tr5("Còn hạn · HSD:", "Fresh · Exp:", "新鲜 · 保质期：", "신선 · 유통기한:", "新鮮 · 賞味期限：")} ${window.nbFormatDateDMY(p.expires_at)}`;
    }

    const nameTxt = typeof window.pname === "function" ? window.pname(p) : (p.name_vi || p.name_en || "");
    const ingTxt = typeof window.pingredients === "function" ? window.pingredients(p) : (p.ingredients_vi || p.ingredients_en || "");
    const storTxt = typeof window.pstorage === "function" ? window.pstorage(p) : (p.storage_vi || p.storage_en || "");
    const originTxt = typeof window.porigin === "function" ? window.porigin(p) : (p.origin_vi || p.origin_en || "");
    const alKeys = typeof window.nbAllergens === "function" ? window.nbAllergens(p) : [];
    const alTxt = alKeys.length && typeof window.nbAllergenNames === "function"
      ? window.nbAllergenNames(alKeys)
      : tr5("Không ghi nhận chất dị ứng phổ biến", "No common allergens listed", "未标注常见过敏原", "일반 알레르기 유발 성분 미표기", "一般的なアレルゲン記載なし");
    const displayStor = storTxt || tr5(
      "Bảo quản lạnh 0–4°C và dùng ngon nhất trong ngày theo hạn sử dụng trên bao bì.",
      "Keep chilled at 0–4°C and enjoy before the expiry date on the package.",
      "请于 0–4°C 冷藏保存，并在包装标注的保质期内尽快食用。",
      "0~4°C 냉장 보관하시고 포장지 유통기한 내에 드시기 바랍니다.",
      "0〜4℃で冷蔵保存し、パッケージの賞味期限内にお召し上がりください。"
    );

    const modal = document.createElement("div");
    modal.id = "nbTracePassportModal";
    modal.className = "fixed inset-0 flex items-center justify-center p-4";
    modal.style.backgroundColor = "rgba(12, 33, 23, 0.62)";
    modal.style.zIndex = "9999";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="nb-qr-cert-card relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl overflow-x-hidden">
        <div class="nb-qr-cert-header relative px-5 pt-4 pb-3 sm:px-6">
          <button type="button" onclick="nbCloseTracePassport()" aria-label="${tr5("Đóng", "Close", "关闭", "닫기", "閉じる")}"
            class="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 cursor-pointer">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
          <div class="pr-10">
            <span class="inline-flex items-center gap-1.5 rounded-full border border-[#d9f99d]/35 bg-white/10 px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#d9f99d]">
              <svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
              <span>${tr5("Hộ chiếu thực phẩm sạch Bitfe", "Bitfe Clean Food Passport", "Bitfe 洁净食品溯源护照", "Bitfe 클린 푸드 패스포트", "Bitfe クリーンフードパスポート")}</span>
            </span>
            <h2 class="nb-editorial-serif mt-2.5 text-xl sm:text-2xl font-bold text-white leading-snug">${nameTxt}</h2>
            <p class="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#0a1d13]/60 border border-white/15 px-2.5 py-0.5 text-[11px] font-mono text-[#e6efe8]">
              <span>${tr5("Mã lô:", "Batch ID:", "批次号：", "로트 번호:", "ロット番号：")}</span>
              <b class="text-[#d9f99d]">${escHtml(lotCode)}</b>
            </p>
          </div>
        </div>

        <div class="p-4 sm:p-5">
          <div class="flex flex-col items-center">
            <div class="nb-qr-frame">${qrSvg}</div>
            <p class="mt-2.5 text-center text-[11px] text-[#3c4d35] max-w-xs leading-snug">
              ${tr5(
                "Quét bằng camera điện thoại để mở trực tiếp hồ sơ nguồn gốc món ăn",
                "Scan with your phone camera to open this product's traceability passport",
                "使用手机相机扫码即可直达该餐品的溯源护照页面",
                "휴대폰 카메라로 스캔하여 원산지·유통기한 패스포트를 확인하세요",
                "スマホのカメラで読み取るとこの商品のトレーサビリティ情報が開きます"
              )}
            </p>
            <code class="mt-1.5 block max-w-full truncate rounded-full border border-[#dce2d4] bg-white px-3 py-1 text-[10px] text-[#143324]">${escHtml(traceUrl)}</code>
          </div>

          <div class="mt-4 space-y-2 text-xs leading-relaxed text-[#232d20]">
            <div class="flex items-start gap-2 rounded-xl border px-3 py-2 font-semibold ${expCls}">
              <svg class="size-4 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>${tr5("Tình trạng hạn dùng:", "Expiry status:", "保质期状态：", "유통기한 상태:", "賞味期限ステータス：")} ${expText}</span>
            </div>
            ${originTxt ? `<div class="rounded-xl border border-[#e3e0d3] bg-white px-3 py-2"><b class="text-[#143324]">${tr5("Xuất xứ:", "Origin:", "产地：", "원산지:", "原産地：")}</b> ${originTxt}</div>` : ""}
            ${ingTxt ? `<div class="rounded-xl border border-[#e3e0d3] bg-white px-3 py-2"><b class="text-[#143324]">${tr5("Thành phần chính:", "Main ingredients:", "主要配料：", "주요 원재료:", "主な原材料：")}</b> ${ingTxt}</div>` : ""}
            <div class="rounded-xl border border-[#ecd9b0] bg-[#fbf5e4] px-3 py-2 text-[#6b5320]">
              <b>${tr5("Cảnh báo dị ứng:", "Allergen notice:", "过敏原提示：", "알레르기 주의:", "アレルギー注意：")}</b> ${alTxt}
            </div>
            <div class="rounded-xl border border-[#e3e0d3] bg-white px-3 py-2"><b class="text-[#143324]">${tr5("Hướng dẫn bảo quản:", "Storage instructions:", "保存方式：", "보관 방법:", "保存方法：")}</b> ${displayStor}</div>
          </div>

          <p class="mt-3 text-[10.5px] leading-relaxed text-[#526348] text-center">
            ${tr5(
              "Thông tin hiển thị từ dữ liệu sản phẩm hiện có trên hệ thống để tham khảo, không phải chứng nhận y tế.",
              "Information is pulled directly from real catalog records for reference only, not a medical claim.",
              "以上信息直接读取自商品档案供参考，不构成医疗宣称。",
              "위 정보는 실제 상품 데이터를 기반으로 제공되며 의학적 효능을 의미하지 않습니다.",
              "上記情報は登録済みの商品データに基づく参考情報であり、医療的な効能を示すものではありません。"
            )}
          </p>

          <div class="mt-4 flex items-center gap-2.5">
            <button type="button" id="nbCopyTraceUrlBtn"
              class="flex-1 inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#143324]/25 bg-white px-4 py-2 text-xs font-bold text-[#143324] hover:bg-[#edf2e7] cursor-pointer">
              ${tr5("Sao chép link truy xuất", "Copy passport link", "复制溯源链接", "링크 복사", "リンクをコピー")}
            </button>
            <button type="button" onclick="nbCloseTracePassport()"
              class="nb-card-add-btn inline-flex min-h-[42px] items-center justify-center rounded-full px-6 py-2 text-xs font-bold cursor-pointer">
              ${tr5("Đóng", "Close", "关闭", "닫기", "閉じる")}
            </button>
          </div>
        </div>
      </div>`;

    modal.addEventListener("click", (e) => {
      if (e.target === modal) window.nbCloseTracePassport();
    });
    document.body.appendChild(modal);

    const copyBtn = document.getElementById("nbCopyTraceUrlBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(traceUrl).then(() => {
            if (typeof window.showToast === "function") {
              window.showToast(tr5("Đã sao chép link Hộ chiếu QR!", "Copied passport link!", "已复制溯源护照链接！", "패스포트 링크가 복사되었습니다!", "パスポートリンクをコピーしました！"), "success");
            }
          }).catch(() => {});
        }
      });
    }
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") window.nbCloseTracePassport();
  });

  window.__nbTraceQrLoaded = true;
})();
