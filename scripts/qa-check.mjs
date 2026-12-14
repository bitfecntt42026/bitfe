#!/usr/bin/env node
/**
 * NourishBitfe Organics — Quick Automated Regression Check (Zero Dependencies)
 * Usage: node scripts/qa-check.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
let passed = 0;
let failed = 0;

function report(ok, label, detail = "") {
  if (ok) {
    passed++;
    console.log(`PASS  ${label}${detail ? ` — ${detail}` : ""}`);
  } else {
    failed++;
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function listFeatureJs() {
  const dir = path.join(ROOT, "features");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => path.join("features", f));
}

// 1. JavaScript syntax checks (node --check)
const jsFiles = [
  "app-core.js",
  "app-seller-core.js",
  "3d-engine.js",
  "food-3d-viewer.js",
  ...listFeatureJs(),
];
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", path.join(ROOT, file)], { stdio: "pipe" });
    report(true, `JS syntax: ${file}`);
  } catch (err) {
    report(false, `JS syntax: ${file}`, String(err.stderr || err.message).trim());
  }
}

// 2. JSON syntax & i18n key parity checks
const jsonFiles = [
  "i18n/zh.json",
  "i18n/ko.json",
  "i18n/ja.json",
  "assets/media-manifest.json",
];
const i18nKeyCounts = {};
for (const file of jsonFiles) {
  try {
    const parsed = JSON.parse(readText(file));
    if (file.startsWith("i18n/")) {
      i18nKeyCounts[file] = Object.keys(parsed).length;
    }
    report(true, `JSON syntax: ${file}`);
  } catch (err) {
    report(false, `JSON syntax: ${file}`, err.message);
  }
}
const counts = Object.values(i18nKeyCounts);
const allEqual = counts.length > 0 && counts.every((c) => c === counts[0]);
report(
  allEqual,
  "i18n key parity (zh/ko/ja)",
  Object.entries(i18nKeyCounts)
    .map(([k, v]) => `${k}=${v}`)
    .join(", ")
);

// 3. Cache-busting ?v=... consistency across entry & lazy loaders
const versionFiles = [
  "index.html",
  "app-core.js",
  "features/nb-shop-ux.js",
  "food-3d-viewer.js",
];
const versionSet = new Set();
const perFileVersions = [];
for (const file of versionFiles) {
  const txt = readText(file);
  const matches = [...txt.matchAll(/\?v=([A-Za-z0-9._-]+)/g)].map((m) => m[1]);
  matches.forEach((v) => versionSet.add(v));
  perFileVersions.push(`${file}=[${[...new Set(matches)].join(",")}]`);
}
report(
  versionSet.size === 1,
  "Cache-busting ?v= consistency",
  perFileVersions.join(" ")
);

// 4. Architectural & CSS invariants
const indexHtml = readText("index.html");
const hasClip = /html,\s*body\s*\{[^}]*overflow-x:\s*clip/s.test(indexHtml);
const hasHiddenHtmlBody = /html,\s*body\s*\{[^}]*overflow-x:\s*hidden/s.test(indexHtml);
report(
  hasClip && !hasHiddenHtmlBody,
  "Sticky header invariant (html, body overflow-x: clip)",
  hasHiddenHtmlBody ? "found overflow-x: hidden" : hasClip ? "clip OK" : "clip missing"
);

const css3d = readText("3d-effects.css");
const tiltOuterBlocks = [...css3d.matchAll(/\.nb-tilt-card\s*\{([^}]*)\}/g)].map((m) => m[1]);
const tiltHasOverflowHidden = tiltOuterBlocks.some((b) => /overflow\s*:\s*hidden/i.test(b));
report(!tiltHasOverflowHidden, "3D tilt invariant (no overflow: hidden on .nb-tilt-card)");

const qrKfMatch = css3d.match(/@keyframes\s+nbVietQrReveal3d\s*\{([\s\S]*?\}\s*\})/);
const qrEndsNone = !!(
  qrKfMatch && /100%\s*\{[^}]*transform\s*:\s*none/s.test(qrKfMatch[1])
);
report(qrEndsNone, "VietQR invariant (ends at transform: none)");

const edgeFnPath = "supabase/functions/nb-ai-nutrition/index.ts";
const edgeFn = readText(edgeFnPath);
const hasMarkdownUrl = /\[https?:\/\/[^\]]+\]\([^)]*\)/i.test(edgeFn);
report(!hasMarkdownUrl, "Edge Function URL invariant (no Markdown-corrupted URL)");

// 5. Strict UTF-8 (no BOM) & mojibake scan
const encodingFiles = [
  "index.html",
  ...jsFiles,
  "3d-effects.css",
  "features/nb-features.css",
  edgeFnPath,
  ...jsonFiles,
];
const decoder = new TextDecoder("utf-8", { fatal: true });
const mojibakeRx = /(?:Ã[\x80-\xbf]|Â[\x80-\xbf]|â€[œž™˜“”–—]|\uFFFD)/;
const badEncoding = [];
for (const file of encodingFiles) {
  const buf = fs.readFileSync(path.join(ROOT, file));
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    badEncoding.push(`${file} (UTF-8 BOM)`);
    continue;
  }
  try {
    const str = decoder.decode(buf);
    if (mojibakeRx.test(str)) badEncoding.push(`${file} (mojibake)`);
  } catch {
    badEncoding.push(`${file} (invalid UTF-8)`);
  }
}
report(
  badEncoding.length === 0,
  `UTF-8 (no BOM / no mojibake) across ${encodingFiles.length} files`,
  badEncoding.join(", ")
);

// 6. Check for stray debug console.log
const consoleLogHits = [];
for (const file of [edgeFnPath, ...jsFiles]) {
  const lines = readText(file).split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/\bconsole\.log\s*\(/.test(line)) consoleLogHits.push(`${file}:${i + 1}`);
  });
}
report(
  consoleLogHits.length === 0,
  "No stray console.log statements",
  consoleLogHits.join(", ")
);

// 7. Verify assets/media-manifest.json entries exist on disk (.glb, .webp, .mp4)
try {
  const manifestRaw = readText("assets/media-manifest.json");
  const manifest = JSON.parse(manifestRaw);
  const refs = [];
  if (manifest.heroVideo) refs.push(manifest.heroVideo);
  if (manifest.heroPoster) refs.push(manifest.heroPoster);
  if (manifest.heroModel) refs.push(manifest.heroModel);
  if (manifest.models && typeof manifest.models === "object") {
    Object.values(manifest.models).forEach(v => { if (v) refs.push(v); });
  }
  if (manifest.backgrounds && typeof manifest.backgrounds === "object") {
    Object.values(manifest.backgrounds).forEach(v => { if (v) refs.push(v); });
  }
  const missingAssets = [];
  for (const r of refs) {
    if (typeof r === "string" && r.startsWith("./")) {
      const abs = path.join(ROOT, r.slice(2));
      if (!fs.existsSync(abs)) missingAssets.push(r);
    }
  }
  report(
    refs.length > 0 && missingAssets.length === 0,
    `Media manifest asset integrity (${refs.length} files verified)`,
    missingAssets.length ? `missing: ${missingAssets.join(", ")}` : (refs.length === 0 ? "manifest is empty" : "")
  );
} catch (err) {
  report(false, "Media manifest asset integrity", err.message);
}

// 8. Verify intro video #nbHeroBgVideo is play-once (no loop attribute)
const appCoreText = readText("app-core.js");
const heroVideoTagMatch = appCoreText.match(/<video[^>]*id="nbHeroBgVideo"[^>]*>/);
const heroVideoHasLoop = heroVideoTagMatch ? /\bloop\b/i.test(heroVideoTagMatch[0]) : true;
const viewerText = readText("food-3d-viewer.js");
const viewerSetsLoopTrue = /vid\.loop\s*=\s*true\b/.test(viewerText);
report(
  Boolean(heroVideoTagMatch) && !heroVideoHasLoop && !viewerSetsLoopTrue,
  "Intro video play-once invariant (no loop on #nbHeroBgVideo)",
  !heroVideoTagMatch
    ? "#nbHeroBgVideo tag not found"
    : (heroVideoHasLoop
        ? "found loop attr in app-core.js"
        : (viewerSetsLoopTrue ? "vid.loop=true in food-3d-viewer.js" : ""))
);

// 9. Verify critical Tailwind arbitrary color classes exist in compiled CSS
const cssBundle = readText("assets/tailwind.min.css") + "\n" + readText("3d-effects.css");
const requiredArbitrary = [
  ["from-[#16a34a]", "from-\\[\\#16a34a\\]"],
  ["to-[#ea580c]", "to-\\[\\#ea580c\\]"],
  ["text-[#3c4d35]", "text-\\[\\#3c4d35\\]"],
];
const missingCss = requiredArbitrary.filter(([, esc]) => !cssBundle.includes(esc)).map(([raw]) => raw);
report(
  missingCss.length === 0,
  "Tailwind arbitrary color classes compiled (rescue badge & text)",
  missingCss.length ? `missing: ${missingCss.join(", ")}` : ""
);

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
