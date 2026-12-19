/* ============================================================================
 * NourishBitfe Organics — Cinematic Studio 3D Food Engine (food-3d-viewer.js)
 * - Procedural PBR Textures: bumpMap + roughnessMap (Avocado, Citrus, Oak, Rattan, Kraft, Stoneware)
 * - Cinematic 3-Point + Warm Golden Rim Light + PCFSoftShadowMap + Contact Shadow Gradient Disc
 * - InstancedMesh GPU Optimization for particles, dew motes, fluttering leaves, condensation & seeds
 * - Hero 3D Oak-Board Diorama with smooth rAF-lerp 3D Scroll Storytelling
 * - Interactive 3D Smart Combo Woven Rattan/Oak Tray with staggered spring drop-bounce physics
 * - Quick View 360° Pro Inspect: OrbitControls, Camera Presets (Front/Close-up/Top),
 *   3D Floating Hotspots (vector.project(camera)), GLTFLoader, single reusable WebGLRenderer (0 leaks)
 * ============================================================================ */

(function () {
  "use strict";

  const t5 = (vi, en, zh, ko, ja) => {
    if (window.NBM2 && typeof window.NBM2.tr5 === "function") {
      return window.NBM2.tr5(vi, en, zh, ko, ja);
    }
    const lang = (window.State && window.State.language) || "vi";
    if (lang === "en") return en || vi;
    if (lang === "zh") return zh || en || vi;
    if (lang === "ko") return ko || en || vi;
    if (lang === "ja") return ja || en || vi;
    return vi;
  };

  const nbIsEcoMode = () =>
    (typeof document !== "undefined" && document.documentElement && document.documentElement.classList.contains("nb-eco-mode")) ||
    (typeof localStorage !== "undefined" && localStorage.getItem("nb_eco_mode_v1") === "1");

  const nbIsMobile3D = () =>
    typeof window !== "undefined" &&
    (window.innerWidth < 768 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches));

  const nbCapPixelRatio = () => {
    const low = typeof window !== "undefined" && (nbIsMobile3D() || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4));
    return low ? 1 : Math.min((typeof window !== "undefined" && window.devicePixelRatio) || 1, 1.25);
  };

  // FPS Watchdog: notifies user once if sustained FPS drops < 25 so they can switch to Eco Mode
  let _nbLowFpsAccumMs = 0;
  let _nbLowFpsFrames = 0;
  let _nbLowFpsWarned = false;
  function nbRecordFrameTime(dtMs) {
    if (_nbLowFpsWarned || nbIsEcoMode() || typeof document === "undefined" || document.hidden) return;
    if (!Number.isFinite(dtMs) || dtMs <= 0 || dtMs > 400) return;
    if (dtMs > 40) {
      _nbLowFpsAccumMs += dtMs;
      _nbLowFpsFrames++;
      if (_nbLowFpsAccumMs >= 3000 && _nbLowFpsFrames >= 12) {
        _nbLowFpsWarned = true;
        try {
          window.dispatchEvent(new CustomEvent("nb:3d-low-fps", { detail: { avgFps: Math.round((_nbLowFpsFrames * 1000) / _nbLowFpsAccumMs) } }));
        } catch (_) {}
        if (typeof window.showToast === "function") {
          const lang = (window.State && window.State.language) || "vi";
          const msgMap = {
            vi: "Thiết bị hơi nặng hiệu ứng 3D — bạn có thể bật Chế độ Nhẹ (Eco) ở cuối trang để cuộn mượt hơn.",
            en: "3D effects seem heavy on this device — toggle Eco Mode in the footer for smoother scrolling.",
            zh: "当前设备运行 3D 较吃力 — 可在页脚开启轻量模式（Eco Mode）提升流畅度。",
            ko: "기기에서 3D 효과가 다소 무겁습니다 — 하단에서 절전(Eco) 모드를 켜면 더 부드럽습니다.",
            ja: "3D表示が重く感じられる場合は、フッターのエコモードを有効にすると快適になります。"
          };
          window.showToast(msgMap[lang] || msgMap.vi, "info");
        }
      }
    } else {
      _nbLowFpsAccumMs = Math.max(0, _nbLowFpsAccumMs - dtMs * 0.5);
      _nbLowFpsFrames = Math.max(0, _nbLowFpsFrames - 1);
    }
  }

  const prefersReducedMotion = () =>
    nbIsEcoMode() ||
    (typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const isFinePointer = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const _sharedTexCache = Object.create(null);
  let _manualBgPaused = false;
  let _modalPauseObserverBound = false;
  const _observedModalEls = typeof WeakSet !== "undefined" ? new WeakSet() : null;

  function markSharedTex(tex) {
    if (!tex) return tex;
    // Cap procedural CanvasTexture resolution to <= 512px on Mobile (< 768px) to save GPU RAM & upload time
    if (nbIsMobile3D() && tex.image && typeof tex.image.getContext === "function") {
      const w = tex.image.width || 0;
      const h = tex.image.height || 0;
      const maxDim = Math.max(w, h);
      if (maxDim > 512) {
        const scale = 512 / maxDim;
        const small = document.createElement("canvas");
        small.width = Math.max(1, Math.round(w * scale));
        small.height = Math.max(1, Math.round(h * scale));
        const sctx = small.getContext("2d");
        if (sctx) {
          sctx.imageSmoothingEnabled = true;
          sctx.imageSmoothingQuality = "high";
          sctx.drawImage(tex.image, 0, 0, small.width, small.height);
          tex.image = small;
          tex.needsUpdate = true;
        }
      }
    }
    if (!tex.userData) tex.userData = {};
    tex.userData._shared = true;
    return tex;
  }

  function isAnyOverlayModalOpen() {
    if (_manualBgPaused) return true;
    if (_qvActive && !_qvActive.destroyed) return true;
    if (typeof document === "undefined") return false;
    const ids = ["nbQuickViewModal", "nbFridgeChefModal", "nbCheatRescueModal", "nbQuickTdeeModal", "nbQuickBagDrawer"];
    for (let i = 0; i < ids.length; i++) {
      const el = document.getElementById(ids[i]);
      if (el && !el.classList.contains("hidden")) return true;
    }
    return false;
  }

  function syncBackgroundLoopsForModal() {
    const paused = isAnyOverlayModalOpen();
    const sessions = [_causticsSession, _heroSession, _comboSession];
    for (let i = 0; i < sessions.length; i++) {
      const s = sessions[i];
      if (!s || s.destroyed) continue;
      if (paused) {
        if (typeof s.stopLoop === "function") s.stopLoop();
      } else if (s.inView && s.tabVisible && typeof s.startLoop === "function") {
        s.startLoop();
      }
    }
  }

  function attachModalClassObserver(el) {
    if (!el || typeof MutationObserver === "undefined") return;
    if (_observedModalEls && _observedModalEls.has(el)) return;
    if (_observedModalEls) _observedModalEls.add(el);
    const mo = new MutationObserver(() => syncBackgroundLoopsForModal());
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
  }

  function ensureModalPauseObserver() {
    if (_modalPauseObserverBound || typeof document === "undefined" || typeof MutationObserver === "undefined" || !document.body) return;
    _modalPauseObserverBound = true;
    const watchIds = new Set(["nbQuickViewModal", "nbFridgeChefModal", "nbCheatRescueModal", "nbQuickTdeeModal", "nbQuickBagDrawer"]);
    watchIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) attachModalClassObserver(el);
    });
    const bodyMo = new MutationObserver((muts) => {
      let relevant = false;
      for (let i = 0; i < muts.length; i++) {
        const m = muts[i];
        const list = [];
        m.addedNodes.forEach((n) => list.push(n));
        m.removedNodes.forEach((n) => list.push(n));
        for (let j = 0; j < list.length; j++) {
          const n = list[j];
          if (n && n.nodeType === 1 && watchIds.has(n.id)) {
            relevant = true;
            if (n.isConnected) attachModalClassObserver(n);
          }
        }
      }
      if (relevant) syncBackgroundLoopsForModal();
    });
    bodyMo.observe(document.body, { childList: true });
    window.addEventListener("nb:quickview-open", syncBackgroundLoopsForModal);
    window.addEventListener("nb:quickview-close", syncBackgroundLoopsForModal);
  }

  let _webglSupported = null;
  function hasWebGL() {
    if (_webglSupported !== null) return _webglSupported;
    try {
      const c = document.createElement("canvas");
      const gl =
        c.getContext("webgl2", { powerPreference: "low-power" }) ||
        c.getContext("webgl", { powerPreference: "low-power" });
      if (!gl) {
        _webglSupported = false;
        return false;
      }
      const loseExt = gl.getExtension("WEBGL_lose_context");
      if (loseExt) loseExt.loseContext();
      _webglSupported = true;
      return true;
    } catch (_) {
      _webglSupported = false;
      return false;
    }
  }

  /* ==========================================================================
   * 1. LAZY THREE.JS ESM IMPORTS (resolved via <script type="importmap">)
   * ========================================================================== */
  let _corePromise = null;
  let _orbitPromise = null;
  let _gltfPromise = null;

  function loadThreeCore() {
    if (!_corePromise) {
      _corePromise = Promise.all([
        import("three"),
        import("three/addons/environments/RoomEnvironment.js").catch(() => null)
      ])
        .then(([THREE, envMod]) => ({
          THREE,
          RoomEnvironment: envMod ? envMod.RoomEnvironment : null
        }))
        .catch((err) => {
          console.warn("[NBFood3D] Failed to load Three.js:", err && err.message ? err.message : err);
          return null;
        });
    }
    return _corePromise;
  }

  function loadOrbitControls() {
    if (!_orbitPromise) {
      _orbitPromise = import("three/addons/controls/OrbitControls.js")
        .then((m) => m.OrbitControls)
        .catch(() => null);
    }
    return _orbitPromise;
  }

  let _dracoPromise = null;
  let _sharedDracoLoader = null;
  let _manifestPromise = null;
  let _manifestCache = null;

  function loadDRACOLoader() {
    if (!_dracoPromise) {
      _dracoPromise = import("three/addons/loaders/DRACOLoader.js")
        .then((m) => m.DRACOLoader)
        .catch(() => null);
    }
    return _dracoPromise;
  }

  function loadGLTFLoader() {
    if (!_gltfPromise) {
      _gltfPromise = import("three/addons/loaders/GLTFLoader.js")
        .then((m) => m.GLTFLoader)
        .catch(() => null);
    }
    return _gltfPromise;
  }

  function loadMediaManifest() {
    if (_manifestCache) return Promise.resolve(_manifestCache);
    if (!_manifestPromise) {
      _manifestPromise = fetch("./assets/media-manifest.json?v=20261219f")
        .then((r) => (r && r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then((data) => {
          _manifestCache = (data && typeof data === "object") ? data : { heroVideo: "", heroPoster: "", heroModel: "", models: {}, videos: {} };
          return _manifestCache;
        });
    }
    return _manifestPromise;
  }

  function isValidMediaUrl(url, extRe) {
    if (typeof url !== "string") return false;
    const t = url.trim();
    if (!t) return false;
    if (!(/^(https?:\/\/|\.\/|\/)/i.test(t))) return false;
    return !extRe || extRe.test(t);
  }

  function getGlbUrlForProduct(product, manifest) {
    if (!product) return "";
    const direct = product.model_3d_url || product.model_url || product.glb_url || "";
    if (isValidMediaUrl(direct, /\.(glb|gltf)(\?.*)?$/i)) return direct.trim();
    const m = manifest && manifest.models && product.id != null ? manifest.models[String(product.id)] : "";
    if (isValidMediaUrl(m, /\.(glb|gltf)(\?.*)?$/i)) return m.trim();
    return "";
  }

  function getVideoUrlForProduct(product, manifest) {
    if (!product) return "";
    const m = manifest || _manifestCache;
    const direct = product.video_3d_url || product.video_url || "";
    if (isValidMediaUrl(direct, /\.(mp4|webm)(\?.*)?$/i)) return direct.trim();
    const mapped = m && m.videos && product.id != null ? m.videos[String(product.id)] : "";
    if (isValidMediaUrl(mapped, /\.(mp4|webm)(\?.*)?$/i)) return mapped.trim();
    return "";
  }

  /* ==========================================================================
   * 2. CLEAN GPU DISPOSAL & CINEMATIC 3-POINT LIGHTING + CONTACT SHADOW
   * ========================================================================== */
  function disposeObject3D(root) {
    if (!root) return;
    const texKeys = [
      "map", "bumpMap", "normalMap", "roughnessMap", "metalnessMap",
      "aoMap", "alphaMap", "emissiveMap", "clearcoatMap", "clearcoatNormalMap", "clearcoatRoughnessMap"
    ];
    root.traverse((obj) => {
      if (obj.userData && obj.userData.mixer && typeof obj.userData.mixer.stopAllAction === "function") {
        try {
          obj.userData.mixer.stopAllAction();
          obj.userData.mixer.uncacheRoot(obj);
        } catch (_) {}
      }
      if (obj.isInstancedMesh && typeof obj.dispose === "function") {
        try { obj.dispose(); } catch (_) {}
      }
      if (obj.geometry) {
        try { obj.geometry.dispose(); } catch (_) {}
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (!m.userData) m.userData = {};
          m.userData._disposed = true;
          for (const key of texKeys) {
            const tex = m[key];
            if (tex && typeof tex.dispose === "function" && !(tex.userData && tex.userData._shared)) {
              try { tex.dispose(); } catch (_) {}
            }
          }
          try { m.dispose(); } catch (_) {}
        });
      }
    });
  }

  function createContactShadowTexture(THREE) {
    if (_sharedTexCache.contactShadow) return _sharedTexCache.contactShadow;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
    g.addColorStop(0, "rgba(18, 44, 30, 0.34)");
    g.addColorStop(0.38, "rgba(23, 55, 39, 0.18)");
    g.addColorStop(0.72, "rgba(23, 55, 39, 0.05)");
    g.addColorStop(1, "rgba(23, 55, 39, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    _sharedTexCache.contactShadow = tex;
    return tex;
  }

  function getLightweightStudioEnvTex(THREE) {
    if (_sharedTexCache.studioEnv) return _sharedTexCache.studioEnv;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 32;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 32);
    grad.addColorStop(0.0, "#fff8e8");
    grad.addColorStop(0.28, "#fffdf8");
    grad.addColorStop(0.50, "#ffffff");
    grad.addColorStop(0.66, "#eef6ea");
    grad.addColorStop(1.0, "#bdd8b7");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 32);
    // Two soft studio softboxes for natural appetizing specular sheen
    ctx.fillStyle = "rgba(255, 253, 245, 0.85)";
    ctx.fillRect(10, 4, 14, 7);
    ctx.fillStyle = "rgba(255, 246, 224, 0.72)";
    ctx.fillRect(42, 6, 12, 6);
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.mapping = THREE.EquirectangularReflectionMapping;
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    _sharedTexCache.studioEnv = tex;
    return tex;
  }

  const LIGHTING_MOODS = {
    morning: {
      ambientColor: 0xfffdf6,
      ambientIntensity: 0.44,
      hemiSky: 0xfffef8,
      hemiGround: 0x2b5a40,
      hemiIntensity: 0.92,
      keyColor: 0xfff4df,
      keyIntensity: 2.08,
      fillColor: 0xd6f5e3,
      fillIntensity: 0.68,
      rimColor: 0xffe2b0,
      rimIntensity: 1.55,
      exposure: 1.18,
      envIntensity: 0.68,
      moodVal: 0.0
    },
    golden: {
      ambientColor: 0xfff0d4,
      ambientIntensity: 0.48,
      hemiSky: 0xffe6ba,
      hemiGround: 0x3f532f,
      hemiIntensity: 0.88,
      keyColor: 0xffc880,
      keyIntensity: 2.25,
      fillColor: 0xffe7c2,
      fillIntensity: 0.56,
      rimColor: 0xff963d,
      rimIntensity: 1.88,
      exposure: 1.22,
      envIntensity: 0.58,
      moodVal: 1.0
    }
  };

  let _lightingMood = "morning";

  function getLightingMood() {
    return _lightingMood;
  }

  function createStudioLighting(THREE, scene, opts = {}) {
    const init = LIGHTING_MOODS[_lightingMood] || LIGHTING_MOODS.morning;
    const ambient = new THREE.AmbientLight(init.ambientColor, init.ambientIntensity);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(init.hemiSky, init.hemiGround, init.hemiIntensity);
    hemi.position.set(0, 9, 0);
    scene.add(hemi);

    // Key Warm Daylight (PCFSoftShadowMap — 512 on Hero/Combo/Mobile, 1024 on Desktop Quick View)
    const key = new THREE.DirectionalLight(init.keyColor, init.keyIntensity);
    key.position.set(4.5, 7.9, 5.2);
    key.castShadow = true;
    const smSize = opts.shadowMapSize || 512;
    key.shadow.mapSize.width = smSize;
    key.shadow.mapSize.height = smSize;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 22;
    const d = opts.shadowExtent || 3.8;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.00045;
    key.shadow.radius = opts.turntable ? 6.8 : 4.8;
    scene.add(key);

    // Cool Botanical Fill Light (left side)
    const fill = new THREE.DirectionalLight(init.fillColor, init.fillIntensity);
    fill.position.set(-5.0, 3.6, 3.2);
    scene.add(fill);

    // Cinematic Morning/Golden Rim Light (carves luminous silhouette on leaves, glass & fruit)
    const rim = new THREE.DirectionalLight(init.rimColor, init.rimIntensity);
    rim.position.set(-3.8, 4.7, -5.0);
    scene.add(rim);

    let turntableMat = null;
    let plinthMat = null;
    const tmpColor = new THREE.Color();
    const ttMorningCol = new THREE.Color(0xffffff);
    const ttGoldenCol = new THREE.Color(0xfff1d4);
    const plMorningCol = new THREE.Color(0xf3f7f0);
    const plGoldenCol = new THREE.Color(0xfdf0d5);
    let curMoodVal = init.moodVal;
    const updateMood = (dt, renderer, snap = false) => {
      const cfg = LIGHTING_MOODS[_lightingMood] || LIGHTING_MOODS.morning;
      const k = snap ? 1 : Math.min(1, dt * 4.8);
      ambient.color.lerp(tmpColor.setHex(cfg.ambientColor), k);
      ambient.intensity += (cfg.ambientIntensity - ambient.intensity) * k;
      hemi.color.lerp(tmpColor.setHex(cfg.hemiSky), k);
      hemi.groundColor.lerp(tmpColor.setHex(cfg.hemiGround), k);
      hemi.intensity += (cfg.hemiIntensity - hemi.intensity) * k;
      key.color.lerp(tmpColor.setHex(cfg.keyColor), k);
      key.intensity += (cfg.keyIntensity - key.intensity) * k;
      fill.color.lerp(tmpColor.setHex(cfg.fillColor), k);
      fill.intensity += (cfg.fillIntensity - fill.intensity) * k;
      rim.color.lerp(tmpColor.setHex(cfg.rimColor), k);
      rim.intensity += (cfg.rimIntensity - rim.intensity) * k;
      curMoodVal += (cfg.moodVal - curMoodVal) * k;
      if (turntableMat) {
        turntableMat.color.lerp(cfg.moodVal > 0.5 ? ttGoldenCol : ttMorningCol, k);
      }
      if (plinthMat) {
        plinthMat.color.lerp(cfg.moodVal > 0.5 ? plGoldenCol : plMorningCol, k);
      }
      if (renderer) {
        renderer.toneMappingExposure += (cfg.exposure - renderer.toneMappingExposure) * k;
      }
      if (scene && "environmentIntensity" in scene && typeof cfg.envIntensity === "number") {
        scene.environmentIntensity += (cfg.envIntensity - scene.environmentIntensity) * k;
      }
      return curMoodVal;
    };

    // Soft Shadow-Receiving Ground Plane (matched to turntable radius in Quick View to avoid horizon seams)
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(opts.turntable ? 1.33 : 4.8, 48),
      new THREE.ShadowMaterial({ opacity: opts.turntable ? 0.11 : 0.16, color: 0x132e20 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // Soft Radial Contact Shadow Gradient Puddle under object center
    const contactRadius = opts.contactRadius || 1.38;
    const contactMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(contactRadius * 2, contactRadius * 2),
      new THREE.MeshBasicMaterial({
        map: createContactShadowTexture(THREE),
        transparent: true,
        opacity: opts.contactOpacity ?? 0.62,
        depthWrite: false
      })
    );
    contactMesh.rotation.x = -Math.PI / 2;
    contactMesh.position.y = 0.002;
    scene.add(contactMesh);

    // Optional Apple-grade etched studio 360° calibration turntable disc (Quick View / Detail 360°)
    if (opts.turntable) {
      let dialTex = _sharedTexCache.turntableDial;
      if (!dialTex) {
        const dialCanvas = document.createElement("canvas");
        dialCanvas.width = 512;
        dialCanvas.height = 512;
        const dCtx = dialCanvas.getContext("2d");
        const cx = 256, cy = 256;

        // Soft radial frosted ceramic surface sheen
        const bg = dCtx.createRadialGradient(cx, cy, 24, cx, cy, 246);
        bg.addColorStop(0, "rgba(255, 255, 255, 0.38)");
        bg.addColorStop(0.74, "rgba(244, 249, 242, 0.22)");
        bg.addColorStop(0.95, "rgba(35, 77, 56, 0.09)");
        bg.addColorStop(1, "rgba(35, 77, 56, 0)");
        dCtx.fillStyle = bg;
        dCtx.beginPath();
        dCtx.arc(cx, cy, 248, 0, Math.PI * 2);
        dCtx.fill();

        // Concentric studio hairline rings
        dCtx.strokeStyle = "rgba(35, 77, 56, 0.22)";
        dCtx.lineWidth = 2.5;
        dCtx.beginPath();
        dCtx.arc(cx, cy, 236, 0, Math.PI * 2);
        dCtx.stroke();

        dCtx.strokeStyle = "rgba(35, 77, 56, 0.1)";
        dCtx.lineWidth = 1.5;
        dCtx.beginPath();
        dCtx.arc(cx, cy, 212, 0, Math.PI * 2);
        dCtx.stroke();

        // 72 precision compass degree ticks (major ticks every 30°)
        for (let i = 0; i < 72; i++) {
          const ang = (i / 72) * Math.PI * 2;
          const isMajor = i % 6 === 0;
          const rIn = isMajor ? 216 : 225;
          const rOut = 235;
          dCtx.strokeStyle = isMajor ? "rgba(35, 77, 56, 0.36)" : "rgba(35, 77, 56, 0.14)";
          dCtx.lineWidth = isMajor ? 2.4 : 1.2;
          dCtx.beginPath();
          dCtx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
          dCtx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
          dCtx.stroke();
        }

        // Precision Leica/Hasselblad-style cardinal degree numerals (0° / 90° / 180° / 270°)
        dCtx.fillStyle = "rgba(23, 55, 39, 0.44)";
        dCtx.font = "800 14px Inter, sans-serif";
        dCtx.textAlign = "center";
        dCtx.textBaseline = "middle";
        [
          [Math.PI / 2, "0°"],
          [0, "90°"],
          [-Math.PI / 2, "180°"],
          [Math.PI, "270°"]
        ].forEach(([ang, lbl]) => {
          dCtx.save();
          dCtx.translate(cx + Math.cos(ang) * 198, cy + Math.sin(ang) * 198);
          dCtx.rotate(ang - Math.PI / 2);
          dCtx.fillText(lbl, 0, 0);
          dCtx.restore();
        });

        dialTex = markSharedTex(new THREE.CanvasTexture(dialCanvas));
        dialTex.colorSpace = THREE.SRGBColorSpace;
        dialTex.anisotropy = 4;
        _sharedTexCache.turntableDial = dialTex;
      }

      turntableMat = new THREE.MeshBasicMaterial({
        map: dialTex,
        color: _lightingMood === "golden" ? 0xfff1d4 : 0xffffff,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      const turntableDisc = new THREE.Mesh(new THREE.CircleGeometry(1.34, 64), turntableMat);
      turntableDisc.rotation.x = -Math.PI / 2;
      turntableDisc.position.y = 0.003;
      scene.add(turntableDisc);

      // Sculpted ivory-ceramic studio turntable plinth + slender forest-green glazed rim
      plinthMat = new THREE.MeshPhysicalMaterial({
        color: _lightingMood === "golden" ? 0xfdf3dc : 0xfaf8f2,
        roughness: 0.22,
        metalness: 0.02,
        clearcoat: 0.72,
        clearcoatRoughness: 0.18
      });
      const plinthBody = new THREE.Mesh(new THREE.CylinderGeometry(1.345, 1.375, 0.064, 64), plinthMat);
      plinthBody.position.y = -0.032;
      plinthBody.receiveShadow = true;
      scene.add(plinthBody);

      const plinthBezel = new THREE.Mesh(
        new THREE.TorusGeometry(1.346, 0.011, 10, 64),
        new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.26, metalness: 0.15, clearcoat: 0.65 })
      );
      plinthBezel.rotation.x = Math.PI / 2;
      plinthBezel.position.y = 0.001;
      scene.add(plinthBezel);

      // Precision horological bezel index pips: emerald 0° front arrow + 3 champagne cardinal markers (90°/180°/270°)
      const frontPip = new THREE.Mesh(
        new THREE.ConeGeometry(0.036, 0.072, 3),
        new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.24, metalness: 0.25, clearcoat: 0.72 })
      );
      frontPip.rotation.x = -Math.PI / 2;
      frontPip.scale.set(1, 1, 0.32);
      frontPip.position.set(0, 0.011, 1.31);
      scene.add(frontPip);

      const cardPipMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.22, metalness: 0.82, clearcoat: 0.55 });
      [[1.346, 0], [0, -1.346], [-1.346, 0]].forEach(([px, pz]) => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), cardPipMat);
        dot.scale.set(1, 0.52, 1);
        dot.position.set(px, 0.011, pz);
        scene.add(dot);
      });

      const plinthShadow = new THREE.Mesh(
        new THREE.CircleGeometry(1.52, 48),
        new THREE.MeshBasicMaterial({
          map: createContactShadowTexture(THREE),
          transparent: true,
          opacity: 0.34,
          depthWrite: false
        })
      );
      plinthShadow.rotation.x = -Math.PI / 2;
      plinthShadow.position.y = -0.065;
      scene.add(plinthShadow);
    }

    return { ambient, hemi, key, fill, rim, floor, contactMesh, updateMood };
  }

  /* ==========================================================================
   * 2B. CUSTOM GLSL SHADERS (Dappled Sunlight Caustics & Volumetric Halo Glow)
   * ========================================================================== */
  function createVolumetricGlowPlane(THREE) {
    const uniforms = {
      uTime: { value: 0 },
      uMood: { value: _lightingMood === "golden" ? 1.0 : 0.0 }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision mediump float;
        uniform float uTime;
        uniform float uMood;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv - 0.5;
          float d = length(p);
          float angle = atan(p.y, p.x);
          // Soft organic sunlit volumetric rays
          float rays = 0.5 + 0.5 * sin(angle * 7.0 + uTime * 0.35) * cos(angle * 4.0 - uTime * 0.22);
          float core = smoothstep(0.50, 0.04, d);
          float halo = smoothstep(0.50, 0.16, d) * (0.72 + 0.28 * rays);
          vec3 morningCol = mix(vec3(0.84, 0.96, 0.87), vec3(1.0, 0.97, 0.84), core);
          vec3 goldenCol  = mix(vec3(1.0, 0.82, 0.56), vec3(1.0, 0.93, 0.72), core);
          vec3 col = mix(morningCol, goldenCol, uMood);
          float alpha = halo * mix(0.42, 0.54, uMood);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), mat);
    mesh.renderOrder = -1;
    return { mesh, uniforms };
  }

  // Refractive Glass Base Caustic Ring (Custom GLSL Shader cast beneath bottles & crystal jars)
  function createGlassCausticRingMesh(THREE, colorHex = 0x4ade80, baseRadius = 0.56) {
    const uniforms = {
      uTime: { value: 0 },
      uMood: { value: _lightingMood === "golden" ? 1.0 : 0.0 },
      uColor: { value: new THREE.Color(colorHex) }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision mediump float;
        uniform float uTime;
        uniform float uMood;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float d = length(p);
          if (d > 1.0) discard;
          float ang = atan(p.y, p.x);
          // Crisp annular caustic band just outside the curved glass foot
          float inner = smoothstep(0.32, 0.54, d);
          float outer = smoothstep(1.0, 0.58, d);
          float ring = inner * outer;
          // Sunlit directional refractive lobe cast opposite the studio Key Light
          vec2 dir = d > 0.001 ? p / d : vec2(0.0, 1.0);
          float lobe = 0.52 + 0.48 * smoothstep(-0.35, 0.85, dot(dir, normalize(vec2(-0.58, 0.81))));
          // Delicate intersecting caustic filaments
          float f1 = pow(0.5 + 0.5 * sin(ang * 5.0 + d * 14.0 - uTime * 0.55), 2.5);
          float f2 = pow(0.5 + 0.5 * cos(ang * 3.0 - d * 11.0 + uTime * 0.38), 2.0);
          float shimmer = 0.58 + 0.42 * (f1 * 0.65 + f2 * 0.35);
          vec3 warmTint = mix(uColor, vec3(1.0, 0.86, 0.45), uMood * 0.42);
          vec3 col = mix(warmTint, vec3(1.0, 0.99, 0.92), f1 * 0.45);
          float alpha = ring * lobe * shimmer * mix(0.28, 0.38, uMood);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const size = baseRadius * 2.65;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.007;
    mesh.renderOrder = 1;
    mesh.userData.noShadow = true;
    return { mesh, uniforms };
  }

  // Custom GLSL Rising Organic Steam/Aroma Wisps for Warm Pan-Seared Dishes (0 extra WebGL contexts!)
  function createWarmSteamFX(THREE, opts = {}) {
    const width = opts.width || 1.25;
    const height = opts.height || 1.15;
    const opacity = opts.opacity || 0.26;
    const uniforms = {
      uTime: { value: 0 },
      uMood: { value: _lightingMood === "golden" ? 1.0 : 0.0 },
      uOpacity: { value: opacity }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision mediump float;
        uniform float uTime;
        uniform float uMood;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float y = vUv.y;
          float x = (vUv.x - 0.5) * 2.0;
          // Delicate curling rising steam ribbons
          float curlA = sin(y * 7.2 - uTime * 1.45 + x * 1.8) * 0.26;
          float curlB = cos(y * 10.5 - uTime * 1.95 - x * 2.2) * 0.14;
          float distA = abs(x - curlA * (0.35 + y * 0.85));
          float distB = abs(x + 0.22 - curlB * (0.4 + y * 0.8));
          float wispA = exp(-distA * distA * 9.5);
          float wispB = exp(-distB * distB * 13.0) * 0.65;
          float pulse = 0.72 + 0.28 * sin(y * 5.0 - uTime * 1.7);
          float vFade = smoothstep(0.0, 0.22, y) * smoothstep(1.0, 0.26, y);
          float hFade = smoothstep(1.0, 0.25, abs(x));
          float alpha = (wispA + wispB) * pulse * vFade * hFade * uOpacity;
          vec3 morningCol = mix(vec3(0.78, 0.90, 0.83), vec3(1.00, 0.98, 0.91), smoothstep(0.15, 0.75, wispA));
          vec3 goldenCol  = vec3(1.00, 0.90, 0.72);
          vec3 col = mix(morningCol, goldenCol, uMood);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const group = new THREE.Group();
    const geom = new THREE.PlaneGeometry(width, height, 1, 1);
    for (let i = 0; i < 3; i++) {
      const plane = new THREE.Mesh(geom, mat);
      plane.rotation.y = (i * Math.PI) / 3;
      plane.position.y = height * 0.5;
      plane.renderOrder = 4;
      group.add(plane);
    }
    return {
      group,
      update(elapsed, moodVal) {
        uniforms.uTime.value = elapsed;
        if (typeof moodVal === "number") uniforms.uMood.value = moodVal;
      }
    };
  }

  let _causticsSession = null;

  function unmountHeroCaustics() {
    if (!_causticsSession) return;
    const s = _causticsSession;
    _causticsSession = null;
    s.destroyed = true;
    s._comboGen = (s._comboGen || 0) + 1;
    s._comboLoading = false;
    if (s.rafId) cancelAnimationFrame(s.rafId);
    if (s.io) s.io.disconnect();
    if (s.ro) s.ro.disconnect();
    if (s.onVis) document.removeEventListener("visibilitychange", s.onVis);
    if (s.heroEl && s.onPointerMove) s.heroEl.removeEventListener("pointermove", s.onPointerMove);
    if (s.heroEl && s.onPointerLeave) s.heroEl.removeEventListener("pointerleave", s.onPointerLeave);
    if (s.onInvalidateRect) {
      window.removeEventListener("scroll", s.onInvalidateRect);
      window.removeEventListener("resize", s.onInvalidateRect);
    }
    if (s.scene) disposeObject3D(s.scene);
    if (s.renderer) { try { s.renderer.dispose(); } catch (_) {} }
  }

  function mountHeroCaustics() {
    // Stage 18: Disabled #nbHeroCanvas caustics WebGLRenderer on both PC & Mobile
    // (Hero uses clean organic gradient + farm-meadow background with 0 extra WebGL context).
    unmountHeroCaustics();
    return false;
  }

  let _nb3dScrolling = false;
  let _nb3dScrollTimer = null;
  if (typeof window !== "undefined") {
    window.addEventListener("scroll", () => {
      _nb3dScrolling = true;
      if (_nb3dScrollTimer) clearTimeout(_nb3dScrollTimer);
      _nb3dScrollTimer = setTimeout(() => { _nb3dScrolling = false; }, 150);
    }, { passive: true });
  }

  function _mountHeroCausticsLegacy(THREE) {
    if (nbIsEcoMode()) return false;
    if (typeof window !== "undefined" && (window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4))) {
      return false;
    }
    const heroEl = document.getElementById("nbHero3d");
    const canvas = document.getElementById("nbHeroCanvas");
    if (!heroEl || !canvas || !hasWebGL()) {
      unmountHeroCaustics();
      return;
    }
    if (_causticsSession && _causticsSession.canvas === canvas) return;
    unmountHeroCaustics();

    const session = {
      heroEl,
      canvas,
      destroyed: false,
      inView: true,
      tabVisible: document.visibilityState !== "hidden",
      rafId: 0,
      mx: 0.5,
      my: 0.5,
      curMx: 0.5,
      curMy: 0.5,
      ripple: 0,
      targetRipple: 0,
      curMood: _lightingMood === "golden" ? 1.0 : 0.0,
      renderer: null,
      scene: null,
      camera: null,
      uniforms: null,
      io: null,
      ro: null
    };
    _causticsSession = session;

    try {
      const rect = heroEl.getBoundingClientRect();
      const width = Math.max(280, Math.round(rect.width));
      const height = Math.max(220, Math.round(rect.height));

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: "low-power"
      });
      // Soft ambient shader at 0.5x DPR — silky background caustics with ~6x lower pixel fill cost
      renderer.setPixelRatio(0.5);
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);
      session.renderer = renderer;

      const scene = new THREE.Scene();
      session.scene = scene;
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      session.camera = camera;

      const uniforms = {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uRipple: { value: 0.0 },
        uMood: { value: session.curMood },
        uAspect: { value: width / height }
      };
      session.uniforms = uniforms;

      const mat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          precision mediump float;
          uniform float uTime;
          uniform vec2 uMouse;
          uniform float uRipple;
          uniform float uMood;
          uniform float uAspect;
          varying vec2 vUv;

          // Ultra-light smooth value noise for dappled canopy sunlight
          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }
          float vnoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));
            return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
          }

          void main() {
            vec2 uv = vUv;
            vec2 p = vec2(uv.x * uAspect, uv.y);
            float t = uTime * 0.22;

            // Layered organic foliage caustics waves
            float n1 = vnoise(p * 2.1 + vec2(t, -t * 0.65));
            float n2 = vnoise(p * 3.8 + vec2(-t * 0.75 + n1 * 0.7, t * 0.55));
            float caustics = smoothstep(0.32, 0.84, n1 * 0.52 + n2 * 0.48);

            // Subtle interactive sunlight water-ripple under cursor
            vec2 mp = vec2((uv.x - uMouse.x) * uAspect, uv.y - uMouse.y);
            float md = length(mp);
            float ring = sin(md * 18.0 - uTime * 2.8) * exp(-md * 3.6) * uRipple;
            float cursorGlow = exp(-md * 2.6) * 0.24 * uRipple;

            // Brand-harmonized palette: Morning Fresh (sage-mint-cream) <-> Golden Hour (amber-honey-cream)
            vec3 morningBase  = vec3(0.955, 0.978, 0.942);
            vec3 morningShade = vec3(0.865, 0.945, 0.885);
            vec3 morningSun   = vec3(1.000, 0.985, 0.910);

            vec3 goldenBase   = vec3(0.988, 0.955, 0.892);
            vec3 goldenShade  = vec3(0.960, 0.875, 0.745);
            vec3 goldenSun    = vec3(1.000, 0.945, 0.805);

            vec3 baseCol  = mix(morningBase, goldenBase, uMood);
            vec3 shadeCol = mix(morningShade, goldenShade, uMood);
            vec3 sunCol   = mix(morningSun, goldenSun, uMood);

            // Subtle drifting sunlit greenhouse dust motes (pure fragment math, 0 extra geometry)
            float motes = 0.0;
            for (int i = 0; i < 4; i++) {
              float fi = float(i);
              vec2 mPos = vec2(
                fract(0.18 + fi * 0.23 + uTime * (0.012 + fi * 0.003)) * uAspect,
                fract(0.22 + fi * 0.19 + sin(uTime * 0.35 + fi * 1.9) * 0.06)
              );
              float dMote = length(p - mPos);
              motes += smoothstep(0.085, 0.012, dMote) * (0.14 + 0.08 * sin(uTime * 1.4 + fi * 2.1));
            }

            // Soft diagonal greenhouse sunbeam shafts drifting over right-side 3D stage (keeps left text WCAG > 9:1)
            float beamCoord = uv.x * 0.82 + uv.y * 0.48;
            float s1 = exp(-pow((beamCoord - (0.76 + sin(uTime * 0.18) * 0.04)) * 7.5, 2.0));
            float s2 = exp(-pow((beamCoord - (1.02 + cos(uTime * 0.14) * 0.035)) * 8.5, 2.0));
            float rightMask = smoothstep(0.28, 0.72, uv.x);
            float sunShafts = (s1 * 0.16 + s2 * 0.12) * rightMask * mix(0.85, 1.35, uMood);

            // Soft diagonal dappled light veil — preserves crisp WCAG contrast under dark text
            float diag = clamp(uv.x * 0.55 + uv.y * 0.45, 0.0, 1.0);
            vec3 col = mix(baseCol, shadeCol, (1.0 - diag) * 0.48);
            col = mix(col, sunCol, clamp(caustics * 0.58 + ring * 0.14 + cursorGlow + motes + sunShafts, 0.0, 0.9));

            gl_FragColor = vec4(col, 0.82);
          }
        `
      });

      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
      scene.add(quad);

      let cachedHeroRect = null;
      session.onInvalidateRect = () => { cachedHeroRect = null; };
      window.addEventListener("scroll", session.onInvalidateRect, { passive: true });
      window.addEventListener("resize", session.onInvalidateRect, { passive: true });

      if (isFinePointer() && !prefersReducedMotion()) {
        session.onPointerMove = (e) => {
          const r = cachedHeroRect || (cachedHeroRect = heroEl.getBoundingClientRect());
          if (!r.width || !r.height) return;
          session.mx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          session.my = 1.0 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          session.targetRipple = 1.0;
        };
        session.onPointerLeave = () => {
          session.targetRipple = 0.0;
        };
        heroEl.addEventListener("pointermove", session.onPointerMove, { passive: true });
        heroEl.addEventListener("pointerleave", session.onPointerLeave, { passive: true });
      }

      if ("ResizeObserver" in window) {
        session.ro = new ResizeObserver(() => {
          if (session.destroyed) return;
          const r = heroEl.getBoundingClientRect();
          cachedHeroRect = r;
          const w = Math.max(260, Math.round(r.width));
          const h = Math.max(200, Math.round(r.height));
          renderer.setPixelRatio(0.5);
          renderer.setSize(w, h, false);
          uniforms.uAspect.value = w / h;
          renderer.render(scene, camera);
        });
        session.ro.observe(heroEl);
      }

      const reduced = prefersReducedMotion();
      let elapsed = 0;
      let lastTime = performance.now();

      const startLoop = () => {
        if (session.destroyed || session.rafId || !session.inView || !session.tabVisible || isAnyOverlayModalOpen() || reduced) return;
        lastTime = performance.now();
        session.rafId = requestAnimationFrame(tickCaustics);
      };
      const stopLoop = () => {
        if (session.rafId) { cancelAnimationFrame(session.rafId); session.rafId = 0; }
      };
      session.startLoop = startLoop;
      session.stopLoop = stopLoop;
      session.renderOnce = () => {
        if (session.destroyed || !session.renderer) return;
        session.curMood = _lightingMood === "golden" ? 1.0 : 0.0;
        uniforms.uMood.value = session.curMood;
        renderer.render(scene, camera);
      };

      if ("IntersectionObserver" in window) {
        session.io = new IntersectionObserver(
          (entries) => {
            session.inView = !!(entries[0] && entries[0].isIntersecting);
            if (session.inView && session.tabVisible) startLoop();
            else stopLoop();
          },
          { threshold: 0.01 }
        );
        session.io.observe(heroEl);
      }

      session.onVis = () => {
        session.tabVisible = document.visibilityState !== "hidden";
        if (session.inView && session.tabVisible) startLoop();
        else stopLoop();
      };
      document.addEventListener("visibilitychange", session.onVis);
      ensureModalPauseObserver();

      function tickCaustics(now) {
        session.rafId = 0;
        if (session.destroyed || !session.inView || !session.tabVisible || isAnyOverlayModalOpen()) return;
        // Cap ambient caustics shader at ~30 FPS to conserve GPU
        if (session.lastRenderAt && (now - session.lastRenderAt) < 33) {
          session.rafId = requestAnimationFrame(tickCaustics);
          return;
        }
        session.lastRenderAt = now;
        const dt = Math.min(0.08, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += dt;

        session.curMx += (session.mx - session.curMx) * 0.09;
        session.curMy += (session.my - session.curMy) * 0.09;
        session.ripple += (session.targetRipple - session.ripple) * 0.08;
        const targetMood = _lightingMood === "golden" ? 1.0 : 0.0;
        session.curMood += (targetMood - session.curMood) * Math.min(1, dt * 4.5);

        uniforms.uTime.value = elapsed;
        uniforms.uMouse.value.set(session.curMx, session.curMy);
        uniforms.uRipple.value = session.ripple;
        uniforms.uMood.value = session.curMood;

        renderer.render(scene, camera);
        session.rafId = requestAnimationFrame(tickCaustics);
      }

      renderer.render(scene, camera);
      canvas.classList.add("nb-canvas-ready");
      heroEl.classList.toggle("nb-hero-golden", _lightingMood === "golden");
      if (!reduced) startLoop();
    } catch (err) {
      console.warn("[NBFood3D] Hero caustics init failed:", err && err.message ? err.message : err);
    }
  }

  function applyShadows(group) {
    group.traverse((obj) => {
      if (obj.isMesh) {
        const skipCast = obj.isInstancedMesh || (obj.userData && obj.userData.noShadow === true);
        obj.castShadow = !skipCast;
        obj.receiveShadow = !(obj.userData && obj.userData.noShadow === true);
      }
    });
  }

  /* ==========================================================================
   * 3. PROCEDURAL PBR TEXTURES (bumpMap + roughnessMap + Retina CanvasTexture)
   * ========================================================================== */
  function createPBRSurfaceMaps(THREE, mode = "pebble", repeat = 3) {
    const cacheKey = `pbr|${mode}|${repeat}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];
    const bumpCanvas = document.createElement("canvas");
    const roughCanvas = document.createElement("canvas");
    bumpCanvas.width = roughCanvas.width = 128;
    bumpCanvas.height = roughCanvas.height = 128;
    const bCtx = bumpCanvas.getContext("2d");
    const rCtx = roughCanvas.getContext("2d");

    if (mode === "citrus") {
      // Dimpled citrus oil-gland pores
      bCtx.fillStyle = "#989898";
      bCtx.fillRect(0, 0, 128, 128);
      rCtx.fillStyle = "#626262";
      rCtx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 240; i++) {
        const x = (i * 47 + (i % 7) * 11) % 128;
        const y = (i * 83 + (i % 5) * 13) % 128;
        const r = 1.1 + (i % 3) * 0.45;
        bCtx.fillStyle = "rgba(42,42,42,0.75)";
        bCtx.beginPath();
        bCtx.arc(x, y, r, 0, Math.PI * 2);
        bCtx.fill();
        rCtx.fillStyle = "rgba(140,140,140,0.6)";
        rCtx.beginPath();
        rCtx.arc(x, y, r * 1.1, 0, Math.PI * 2);
        rCtx.fill();
      }
    } else if (mode === "kraft") {
      // Fibrous kraft paper micro-strands
      bCtx.fillStyle = "#808080";
      bCtx.fillRect(0, 0, 128, 128);
      rCtx.fillStyle = "#c8c8c8";
      rCtx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 360; i++) {
        const x = (i * 37) % 128;
        const y = (i * 71) % 128;
        const w = 3 + (i % 6);
        bCtx.fillStyle = i % 2 ? "rgba(180,180,180,0.45)" : "rgba(70,70,70,0.4)";
        bCtx.fillRect(x, y, w, 1);
        rCtx.fillStyle = i % 2 ? "rgba(230,230,230,0.5)" : "rgba(165,165,165,0.45)";
        rCtx.fillRect(x, y, w, 1.5);
      }
    } else if (mode === "wood") {
      // Fine organic wood fiber channels
      bCtx.fillStyle = "#828282";
      bCtx.fillRect(0, 0, 128, 128);
      rCtx.fillStyle = "#8e8e8e";
      rCtx.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 3) {
        const shade = 110 + Math.round(Math.sin(y * 0.35) * 28);
        bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
        bCtx.fillRect(0, y, 128, 2);
        const rShade = 118 + Math.round(Math.cos(y * 0.25) * 32);
        rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
        rCtx.fillRect(0, y, 128, 2);
      }
    } else {
      // Natural bumpy Hass avocado / grain pebble
      const bImg = bCtx.createImageData(128, 128);
      const rImg = rCtx.createImageData(128, 128);
      for (let i = 0; i < bImg.data.length; i += 4) {
        const n = Math.random();
        const bv = Math.round(80 + n * 105);
        const rv = Math.round(135 + (1 - n) * 85);
        bImg.data[i] = bImg.data[i + 1] = bImg.data[i + 2] = bv;
        bImg.data[i + 3] = 255;
        rImg.data[i] = rImg.data[i + 1] = rImg.data[i + 2] = rv;
        rImg.data[i + 3] = 255;
      }
      bCtx.putImageData(bImg, 0, 0);
      rCtx.putImageData(rImg, 0, 0);
    }

    const bumpMap = markSharedTex(new THREE.CanvasTexture(bumpCanvas));
    const roughnessMap = markSharedTex(new THREE.CanvasTexture(roughCanvas));
    [bumpMap, roughnessMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat, repeat);
    });
    const out = { bumpMap, roughnessMap };
    _sharedTexCache[cacheKey] = out;
    return out;
  }

  function createWovenRattanMaps(THREE) {
    if (_sharedTexCache.rattan) return _sharedTexCache.rattan;
    const c = document.createElement("canvas");
    const b = document.createElement("canvas");
    c.width = b.width = 256;
    c.height = b.height = 256;
    const ctx = c.getContext("2d");
    const bCtx = b.getContext("2d");

    ctx.fillStyle = "#b98e59";
    ctx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#606060";
    bCtx.fillRect(0, 0, 256, 256);

    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const horiz = ((x / step) + (y / step)) % 2 === 0;
        const grad = horiz
          ? ctx.createLinearGradient(x, y, x + step, y)
          : ctx.createLinearGradient(x, y, x, y + step);
        grad.addColorStop(0, "#a87a46");
        grad.addColorStop(0.5, "#dfc091");
        grad.addColorStop(1, "#a87a46");
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);

        const bGrad = horiz
          ? bCtx.createLinearGradient(x, y, x + step, y)
          : bCtx.createLinearGradient(x, y, x, y + step);
        bGrad.addColorStop(0, "#505050");
        bGrad.addColorStop(0.5, "#f0f0f0");
        bGrad.addColorStop(1, "#505050");
        bCtx.fillStyle = bGrad;
        bCtx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }

    const map = markSharedTex(new THREE.CanvasTexture(c));
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = markSharedTex(new THREE.CanvasTexture(b));
    [map, bumpMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 2);
    });
    const out = { map, bumpMap };
    _sharedTexCache.rattan = out;
    return out;
  }

  function createSpeckledStonewareTexture(THREE, baseHex = "#f5f2e9", speckleHex = "rgba(110, 92, 68, 0.28)") {
    const cacheKey = `stoneware|${baseHex}|${speckleHex}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, baseHex);
    g.addColorStop(1, "#ebe5d7");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = speckleHex;
    for (let i = 0; i < 320; i++) {
      const x = (i * 53 + (i % 7) * 19) % 256;
      const y = (i * 97 + (i % 5) * 23) % 256;
      const r = 0.6 + (i % 3) * 0.55;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    _sharedTexCache[cacheKey] = tex;
    return tex;
  }

  function createWoodGrainTexture(THREE, light = "#d8b384", dark = "#a87c49", repeat = 1) {
    const cacheKey = `wood|${light}|${dark}|${repeat}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, light);
    g.addColorStop(0.5, "#caa06c");
    g.addColorStop(1, light);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = dark;
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 256;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      for (let x = 0; x <= 256; x += 16) {
        const wy = y + Math.sin(x * 0.04 + i * 0.6) * 4.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repeat !== 1) tex.repeat.set(repeat, repeat);
    _sharedTexCache[cacheKey] = tex;
    return tex;
  }

  function createVeinedLeafTexture(THREE, baseHex = "#347846", veinHex = "#8fd194") {
    const cacheKey = `leaf:${baseHex}:${veinHex}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, "#1f5331");
    g.addColorStop(0.55, baseHex);
    g.addColorStop(1, "#559e59");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);

    ctx.strokeStyle = veinHex;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(64, 248);
    ctx.lineTo(64, 18);
    ctx.stroke();

    ctx.lineWidth = 1.8;
    for (let i = 1; i <= 6; i++) {
      const y = 230 - i * 32;
      ctx.beginPath();
      ctx.moveTo(64, y);
      ctx.quadraticCurveTo(92, y - 14, 118, y - 26);
      ctx.moveTo(64, y);
      ctx.quadraticCurveTo(36, y - 14, 10, y - 26);
      ctx.stroke();
    }
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache[cacheKey] = tex;
    return tex;
  }

  function createTomatoCutTexture(THREE) {
    if (_sharedTexCache.tomatoCut) return _sharedTexCache.tomatoCut;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e12d2d";
    ctx.fillRect(0, 0, 128, 128);

    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    g.addColorStop(0, "#f87171");
    g.addColorStop(0.42, "#ef4444");
    g.addColorStop(0.82, "#dc2626");
    g.addColorStop(1, "#991b1b");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(153, 27, 27, 0.55)";
    ctx.beginPath();
    ctx.ellipse(42, 64, 15, 28, -0.15, 0, Math.PI * 2);
    ctx.ellipse(86, 64, 15, 28, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fde68a";
    [[38, 52], [44, 64], [40, 76], [88, 52], [84, 64], [88, 76]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, 3, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache.tomatoCut = tex;
    return tex;
  }

  function createSalmonFilletTexture(THREE) {
    if (_sharedTexCache.salmonFillet) return _sharedTexCache.salmonFillet;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "#f58258");
    g.addColorStop(0.5, "#ec6d43");
    g.addColorStop(1, "#dc5c33");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Natural curved white Omega-3 marbling striations
    ctx.strokeStyle = "rgba(255, 240, 224, 0.72)";
    ctx.lineCap = "round";
    for (let i = -3; i < 12; i++) {
      ctx.lineWidth = 4 + (i % 3) * 1.4;
      ctx.beginPath();
      const ox = i * 28;
      ctx.moveTo(ox, 0);
      ctx.bezierCurveTo(ox + 26, 82, ox + 12, 172, ox + 46, 256);
      ctx.stroke();
    }

    // Subtle golden pan-seared crust vignette around edges
    const sear = ctx.createRadialGradient(128, 128, 72, 128, 128, 148);
    sear.addColorStop(0, "rgba(180, 82, 24, 0)");
    sear.addColorStop(0.75, "rgba(165, 76, 22, 0.22)");
    sear.addColorStop(1, "rgba(120, 52, 16, 0.56)");
    ctx.fillStyle = sear;
    ctx.fillRect(0, 0, 256, 256);

    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache.salmonFillet = tex;
    return tex;
  }

  function createGrillMarksTexture(THREE, baseHex = "#f0d5a8", searHex = "rgba(128, 72, 24, 0.56)") {
    const cacheKey = `grill:${baseHex}:${searHex}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 22, 128, 128, 152);
    g.addColorStop(0, baseHex);
    g.addColorStop(1, "#cfa36c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic fiber grain
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    for (let i = 0; i < 140; i++) {
      ctx.fillRect((i * 47) % 256, (i * 83) % 256, 14, 2);
    }

    // Diagonal golden grill sear stripes
    ctx.strokeStyle = searHex;
    ctx.lineCap = "round";
    for (let i = -2; i <= 5; i++) {
      ctx.lineWidth = 11 + (i % 2) * 3;
      ctx.beginPath();
      ctx.moveTo(i * 48 - 20, 0);
      ctx.lineTo(i * 48 + 90, 256);
      ctx.stroke();
    }

    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache[cacheKey] = tex;
    return tex;
  }

  function createBrownRiceTexture(THREE) {
    if (_sharedTexCache.brownRice) return _sharedTexCache.brownRice;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#c9a57b";
    ctx.fillRect(0, 0, 256, 256);
    const tones = ["#e7d0b1", "#b88c5e", "#d8ba93", "#9b6f45", "#f3e4ce"];
    for (let i = 0; i < 650; i++) {
      const x = (i * 59 + (i % 11) * 13) % 256;
      const y = (i * 97 + (i % 7) * 19) % 256;
      const ang = (i * 1.13) % Math.PI;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = tones[i % tones.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    _sharedTexCache.brownRice = tex;
    return tex;
  }

  // Fluffy Tri-Color Organic Quinoa & Minced Herb Bed Texture
  function createQuinoaGrainBedTexture(THREE) {
    if (_sharedTexCache.quinoaBed) return _sharedTexCache.quinoaBed;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#c9b386";
    ctx.fillRect(0, 0, 256, 256);

    const palette = ["#f4e7c8", "#e8d2a0", "#d4a86a", "#9c4a32", "#473124", "#4f8d4e"];
    for (let i = 0; i < 620; i++) {
      const px = (i * 53 + (i % 13) * 19) % 256;
      const py = (i * 97 + (i % 7) * 29) % 256;
      const col = palette[i % 10 === 0 ? 5 : (i % 7 === 0 ? 3 : (i % 9 === 0 ? 4 : i % 3))];
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(px, py, 3.6 + (i % 2), 2.5 + (i % 2) * 0.6, (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
      // Subtle translucent quinoa germ ring highlight
      if (i % 3 === 0) {
        ctx.strokeStyle = "rgba(255, 252, 240, 0.48)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.4, 2.4);
    _sharedTexCache.quinoaBed = tex;
    return tex;
  }

  // Dark-Emerald Curly Organic Kale & Herb Bed Texture (for Chicken Kale Salad)
  function createKaleBedTexture(THREE) {
    if (_sharedTexCache.kaleBed) return _sharedTexCache.kaleBed;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#245431";
    ctx.fillRect(0, 0, 256, 256);

    const greens = ["#1a4326", "#2c673b", "#3d824b", "#59a15d", "#8cc77a"];
    for (let i = 0; i < 420; i++) {
      const px = (i * 67 + (i % 11) * 17) % 256;
      const py = (i * 103 + (i % 9) * 23) % 256;
      ctx.fillStyle = greens[i % greens.length];
      ctx.beginPath();
      ctx.ellipse(px, py, 9 + (i % 6), 5 + (i % 4), (i % 8) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    _sharedTexCache.kaleBed = tex;
    return tex;
  }

  // Luxury Laser-Etched Bamboo Cap Top Seal Texture (visible in Top-down 3D preset)
  function createBambooCapTopTexture(THREE, light = "#d6ae7c", dark = "#a57948") {
    const cacheKey = `bambooCap:${light}:${dark}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const cx = 128, cy = 128;

    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, light);
    grad.addColorStop(0.55, "#c39763");
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle fine bamboo wood grain lines
    ctx.strokeStyle = "rgba(86, 54, 24, 0.18)";
    ctx.lineWidth = 2;
    for (let y = 8; y < 256; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(84, y + (y % 20 ? 3 : -3), 172, y - 2, 256, y);
      ctx.stroke();
    }

    // Align laser stamp upright horizontally left-to-right for cylinder top-cap UV (+Z front)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 2);
    ctx.translate(-cx, -cy);

    // Laser-etched concentric botanical emblem rings
    ctx.strokeStyle = "rgba(74, 44, 18, 0.52)";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 94, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(74, 44, 18, 0.28)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 82, 0, Math.PI * 2);
    ctx.stroke();

    // Laser-etched minimalist organic twin-leaf mark
    ctx.fillStyle = "rgba(74, 44, 18, 0.56)";
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy + 32);
    ctx.bezierCurveTo(cx - 40, cy + 12, cx - 34, cy - 30, cx - 2, cy - 40);
    ctx.bezierCurveTo(cx + 18, cy - 16, cx + 14, cy + 16, cx - 2, cy + 32);
    ctx.fill();

    ctx.fillStyle = "rgba(74, 44, 18, 0.42)";
    ctx.beginPath();
    ctx.moveTo(cx + 4, cy + 30);
    ctx.bezierCurveTo(cx + 42, cy + 14, cx + 38, cy - 16, cx + 26, cy - 28);
    ctx.bezierCurveTo(cx + 8, cy - 12, cx + 2, cy + 10, cx + 4, cy + 30);
    ctx.fill();

    ctx.fillStyle = "rgba(68, 38, 14, 0.62)";
    ctx.font = "800 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NOURISHBITFE", cx, cy + 62);
    ctx.font = "700 10px Inter, sans-serif";
    ctx.fillText("100% ORGANIC", cx, cy - 52);
    ctx.restore();

    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache[cacheKey] = tex;
    return tex;
  }

  function createAlmondSkinTexture(THREE) {
    if (_sharedTexCache.almondSkin) return _sharedTexCache.almondSkin;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "#a86d3b");
    g.addColorStop(0.5, "#8b5428");
    g.addColorStop(1, "#6f3f1c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = "rgba(62, 32, 12, 0.36)";
    ctx.lineWidth = 1.4;
    for (let x = 4; x < 128; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 2, 42, x - 2, 86, x, 128);
      ctx.stroke();
    }
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache.almondSkin = tex;
    return tex;
  }

  // Persian Seeded Cucumber Coin Cross-Section Texture (jade rind + translucent radial seed pockets)
  function createCucumberSliceTexture(THREE) {
    if (_sharedTexCache.cucumberSlice) return _sharedTexCache.cucumberSlice;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const cx = 128, cy = 128;

    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 126);
    grad.addColorStop(0, "#d8f3dc");
    grad.addColorStop(0.46, "#b7e4c7");
    grad.addColorStop(0.82, "#74c69d");
    grad.addColorStop(0.92, "#2d6a4f");
    grad.addColorStop(1, "#1b4332");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Inner translucent seed gel core
    ctx.fillStyle = "rgba(232, 249, 235, 0.65)";
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fill();

    // 3 natural cucumber carpels + teardrop ivory seeds
    for (let i = 0; i < 3; i++) {
      const baseAng = (i / 3) * Math.PI * 2 + 0.3;
      ctx.strokeStyle = "rgba(74, 154, 102, 0.32)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(baseAng) * 64, cy + Math.sin(baseAng) * 64);
      ctx.stroke();

      for (let s = -1; s <= 1; s += 2) {
        const sa = baseAng + s * 0.42;
        const sx = cx + Math.cos(sa) * 34;
        const sy = cy + Math.sin(sa) * 34;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sa);
        ctx.fillStyle = "rgba(255, 252, 232, 0.92)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache.cucumberSlice = tex;
    return tex;
  }

  // Organic Cold-Pressed Smoothie Swirl & Chia Fleck Texture
  function createSmoothieSwirlTexture(THREE, subtype = "green") {
    const cacheKey = `smoothie:${subtype}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const palettes = {
      green: ["#2c7838", "#3d9449", "#72b969", "#c7e8b4"],
      berry: ["#881337", "#be185d", "#ec4899", "#fbcfe8"],
      citrus: ["#c2410c", "#ea580c", "#fb923c", "#fed7aa"]
    };
    const [deep, mid, light, cream] = palettes[subtype] || palettes.green;

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, light);
    grad.addColorStop(0.45, mid);
    grad.addColorStop(1, deep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Creamy avocado-coconut marbled swirl ribbons
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 === 0 ? cream : light;
      ctx.globalAlpha = i % 2 === 0 ? 0.22 : 0.28;
      ctx.lineWidth = 18 + (i % 3) * 10;
      ctx.beginPath();
      const y0 = 70 + i * 74;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(150, y0 - 38, 340, y0 + 44, 512, y0 - 12);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Fine suspended organic chia & herb pulp flecks
    for (let i = 0; i < 240; i++) {
      const px = (i * 113 + (i % 9) * 23) % 512;
      const py = (i * 179 + (i % 7) * 31) % 512;
      ctx.fillStyle = i % 4 === 0 ? "rgba(255,255,255,0.28)" : "rgba(22, 42, 26, 0.34)";
      ctx.beginPath();
      ctx.ellipse(px, py, 2.2, 1.4, (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    _sharedTexCache[cacheKey] = tex;
    return tex;
  }

  function getProteinUnitLabel() {
    const lang = (window.State && window.State.language) || "vi";
    if (lang === "en") return "Pro";
    if (lang === "zh") return "蛋白";
    if (lang === "ko") return "단백질";
    if (lang === "ja") return "P";
    return "Đạm";
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    const lines = [];
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
        if (lines.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    lines.forEach((l, idx) => ctx.fillText(l, x, y + idx * lineHeight));
    return lines.length;
  }

  function getProductDisplayName(product) {
    if (!product) return "NourishBitfe Organics";
    const lang = (window.State && window.State.language) || "vi";
    if (lang === "en") return product.name_en || product.name_vi || "Organic Product";
    if (lang === "zh") return product.name_zh || product.name_en || product.name_vi || "Organic Product";
    if (lang === "ko") return product.name_ko || product.name_en || product.name_vi || "Organic Product";
    if (lang === "ja") return product.name_ja || product.name_en || product.name_vi || "Organic Product";
    return product.name_vi || product.name_en || "NourishBitfe Organics";
  }

  function loadCorsSafeImage(url, onSuccess) {
    if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) return;
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const probe = document.createElement("canvas");
          probe.width = 4;
          probe.height = 4;
          const pctx = probe.getContext("2d");
          pctx.drawImage(img, 0, 0, 4, 4);
          pctx.getImageData(0, 0, 1, 1);
          onSuccess(img);
        } catch (_) {}
      };
      img.onerror = () => {};
      img.src = url;
    } catch (_) {}
  }

  // High-Res 1024x512 Retina Bottle Label
  function createCurvedBottleLabelTexture(THREE, product, accentHex = "#234d38") {
    const lang = (window.State && window.State.language) || "vi";
    const imgUrl = product && product.image_url ? String(product.image_url) : "";
    const cacheKey = `bottleFront|${product && product.id ? product.id : "0"}|${lang}|${accentHex}|${imgUrl}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];

    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    _sharedTexCache[cacheKey] = tex;

    const title = getProductDisplayName(product);
    const kcal = product && product.calories_kcal ? `${product.calories_kcal} kcal` : "100% Organic";
    const pro = product && product.protein_g ? `${product.protein_g}g Protein` : "Cold-Pressed";

    const renderLabel = (loadedImg) => {
      ctx.fillStyle = "#fafaf3";
      ctx.fillRect(0, 0, 1024, 512);

      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 1024, 34);
      ctx.fillRect(0, 478, 1024, 34);

      ctx.fillStyle = "#e8f5e9";
      ctx.fillRect(0, 34, 1024, 68);
      ctx.strokeStyle = "rgba(35, 77, 56, 0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 102);
      ctx.lineTo(1024, 102);
      ctx.stroke();

      ctx.fillStyle = "#234d38";
      ctx.font = "800 28px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("NOURISHBITFE ORGANICS · COLD-CRAFTED", 512, 78);

      // Keep front hero composition centered strictly inside visible front arc [210..814] around u=0.5 (x=512)
      const cx = 342, cy = 288, r = 92;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (loadedImg) {
        const aspect = loadedImg.width / Math.max(1, loadedImg.height);
        const dw = aspect >= 1 ? r * 2 * aspect : r * 2;
        const dh = aspect >= 1 ? r * 2 : (r * 2) / aspect;
        ctx.drawImage(loadedImg, cx - dw / 2, cy - dh / 2, dw, dh);
      } else {
        // Bespoke bright botanical crest illustration (Stevia crystals / Olive branch / Cold-pressed leaf)
        const radBg = ctx.createRadialGradient(cx, cy - 16, 10, cx, cy, r);
        radBg.addColorStop(0, "#ffffff");
        radBg.addColorStop(0.65, "#e8f5e9");
        radBg.addColorStop(1, "#cfe8d5");
        ctx.fillStyle = radBg;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Twin organic botanical leaves
        ctx.fillStyle = accentHex;
        ctx.beginPath();
        ctx.moveTo(cx - 3, cy + 44);
        ctx.bezierCurveTo(cx - 56, cy + 16, cx - 50, cy - 42, cx - 2, cy - 52);
        ctx.bezierCurveTo(cx + 26, cy - 20, cx + 18, cy + 22, cx - 3, cy + 44);
        ctx.fill();

        ctx.fillStyle = "#529b59";
        ctx.beginPath();
        ctx.moveTo(cx + 5, cy + 42);
        ctx.bezierCurveTo(cx + 60, cy + 20, cx + 54, cy - 22, cx + 38, cy - 38);
        ctx.bezierCurveTo(cx + 10, cy - 20, cx + 2, cy + 12, cx + 5, cy + 42);
        ctx.fill();

        // Sparkling botanical dew highlight
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 3, cy + 34);
        ctx.quadraticCurveTo(cx - 12, cy - 6, cx - 5, cy - 36);
        ctx.stroke();

        // Golden droplets for oil / sparkling crystals for stevia
        ctx.fillStyle = accentHex === "#854d0e" ? "#eab308" : "#ffffff";
        [[cx + 28, cy + 18, 7], [cx - 34, cy - 18, 5], [cx + 18, cy - 42, 6]].forEach(([dx, dy, dr]) => {
          ctx.beginPath();
          ctx.arc(dx, dy, dr, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();

      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#112b1e";
      ctx.font = "900 36px 'Be Vietnam Pro', Inter, sans-serif";
      wrapCanvasText(ctx, title, 456, 224, 344, 44, 2);

      drawRoundedRect(ctx, 456, 316, 336, 54, 27);
      ctx.fillStyle = "#fff3e0";
      ctx.fill();
      ctx.strokeStyle = "rgba(234, 88, 12, 0.38)";
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = "#b43c08";
      ctx.font = "800 24px Inter, sans-serif";
      ctx.fillText(`${kcal}  ·  ${pro}`, 480, 351);

      ctx.fillStyle = "#234d38";
      ctx.font = "700 18px Inter, sans-serif";
      ctx.fillText("100% TRACEABLE ORGANIC", 456, 412);

      tex.needsUpdate = true;
    };

    renderLabel(null);
    // Avoid dark/mismatched stock rose photo on Stevia jar label so 3D packaging stays clean & organic
    const skipStock = /photo-1581441363689|photo-1517673132405/i.test(imgUrl);
    if (imgUrl && !skipStock) loadCorsSafeImage(imgUrl, renderLabel);
    return tex;
  }

  // Retina 768x512 Curved Back-Side Nutrition Facts & EAN-13 Barcode Label (centered on 180 deg / -Z)
  function createCurvedBackLabelTexture(THREE, product, accentHex = "#234d38") {
    const lang = (window.State && window.State.language) || "vi";
    const imgUrl = product && product.image_url ? String(product.image_url) : "";
    const cacheKey = `bottleBack|${product && product.id ? product.id : "0"}|${lang}|${accentHex}|${imgUrl}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];

    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 512;
    const ctx = c.getContext("2d");
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    _sharedTexCache[cacheKey] = tex;

    const title = getProductDisplayName(product);
    const kcal = product && product.calories_kcal != null ? `${Math.round(product.calories_kcal)} kcal` : "180 kcal";
    const pro = product && product.protein_g != null ? `${product.protein_g} g` : "12 g";
    const fib = product && product.fiber_g != null ? `${product.fiber_g} g` : "4.5 g";
    const carb = product && product.carbohydrate_g != null ? `${product.carbohydrate_g} g` : "18 g";
    const fat = product && product.fat_g != null ? `${product.fat_g} g` : "6 g";
    const sod = product && product.sodium_mg != null ? `${Math.round(product.sodium_mg)} mg` : "35 mg";

    // Artisanal linen paper backdrop
    const bg = ctx.createLinearGradient(0, 0, 768, 512);
    bg.addColorStop(0, "#fdfbf5");
    bg.addColorStop(0.5, "#f7f3e6");
    bg.addColorStop(1, "#fdfbf5");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 512);

    // Subtle double frame border
    ctx.strokeStyle = "rgba(35, 77, 56, 0.24)";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 740, 484);

    // Top accent header bar
    ctx.fillStyle = accentHex;
    ctx.fillRect(14, 14, 740, 62);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 24px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NUTRITION FACTS  ·  NOURISHBITFE ORGANICS", 36, 54);
    ctx.fillStyle = "rgba(255, 241, 212, 0.92)";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("LOT #NB-2026", 732, 52);

    // Left column: Nutrition Facts panel
    ctx.textAlign = "left";
    ctx.fillStyle = "#173727";
    ctx.font = "800 22px 'Be Vietnam Pro', Inter, sans-serif";
    const shortTitle = title.length > 28 ? `${title.slice(0, 27)}…` : title;
    ctx.fillText(shortTitle, 36, 114);

    ctx.fillStyle = "#4b6456";
    ctx.font = "600 16px Inter, sans-serif";
    ctx.fillText("Amount per serving (100g / 1 unit)", 36, 138);

    // Bold forest divider
    ctx.fillStyle = "#173727";
    ctx.fillRect(36, 150, 386, 5);

    const rows = [
      ["Energy / Calories", kcal, true],
      ["Plant Protein", pro, false],
      ["Dietary Fiber", fib, false],
      ["Total Carbohydrate", carb, false],
      ["Healthy Fats", fat, false],
      ["Sodium", sod, false]
    ];
    let ry = 186;
    rows.forEach(([label, val, bold], idx) => {
      ctx.textAlign = "left";
      ctx.fillStyle = bold ? "#112b1e" : "#244434";
      ctx.font = bold ? "800 22px Inter, sans-serif" : "600 19px Inter, sans-serif";
      ctx.fillText(label, 38, ry);
      ctx.textAlign = "right";
      ctx.fillStyle = bold ? "#b43c08" : "#112b1e";
      ctx.font = bold ? "900 22px Inter, sans-serif" : "800 19px Inter, sans-serif";
      ctx.fillText(val, 420, ry);
      if (idx < rows.length - 1) {
        ctx.fillStyle = "rgba(23, 55, 39, 0.16)";
        ctx.fillRect(36, ry + 12, 386, 1.5);
      }
      ry += 44;
    });

    // Bottom allergen / purity footnote
    ctx.fillStyle = "#173727";
    ctx.fillRect(36, 434, 386, 3);
    ctx.textAlign = "left";
    ctx.fillStyle = "#4b6456";
    ctx.font = "600 14px Inter, sans-serif";
    ctx.fillText("100% Organic · Non-GMO · Cold-Pressed / Clean Process", 36, 464);

    // Vertical column divider
    ctx.fillStyle = "rgba(35, 77, 56, 0.16)";
    ctx.fillRect(442, 96, 2, 378);

    // Right column top: Organic Certified Seal + Provenance copy
    const sx = 508, sy = 154;
    ctx.strokeStyle = "#234d38";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx, sy, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(sx, sy, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Twin leaf inside seal
    ctx.fillStyle = "#2b6e44";
    ctx.beginPath();
    ctx.ellipse(sx - 9, sy - 4, 12, 6, -0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#43945d";
    ctx.beginPath();
    ctx.ellipse(sx + 10, sy - 4, 12, 6, 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#173727";
    ctx.font = "800 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ORGANIC", sx, sy + 20);

    ctx.textAlign = "left";
    ctx.fillStyle = "#173727";
    ctx.font = "800 18px Inter, sans-serif";
    ctx.fillText("TRACEABLE", 564, 134);
    ctx.fillText("CLEAN FOOD", 564, 158);
    ctx.fillStyle = "#4b6456";
    ctx.font = "600 14px Inter, sans-serif";
    ctx.fillText("No Preservatives", 564, 182);

    // Storage badge pill
    drawRoundedRect(ctx, 464, 214, 268, 44, 22);
    ctx.fillStyle = "#eaf3e8";
    ctx.fill();
    ctx.strokeStyle = "rgba(35, 77, 56, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#1e4b34";
    ctx.font = "700 15px Inter, sans-serif";
    ctx.fillText("Store cool & dry · Best fresh", 598, 241);

    // Crisp EAN-13 Barcode Card
    drawRoundedRect(ctx, 464, 278, 268, 194, 16);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "rgba(23, 55, 39, 0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Deterministic barcode seed from product id or title
    const seedStr = String((product && (product.id || product.name_en || product.name_vi)) || "NB2026");
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    const barStartX = 488;
    const barEndX = 708;
    ctx.fillStyle = "#111827";
    let bx = barStartX;
    let bitIdx = 0;
    while (bx < barEndX - 4) {
      const isGuard = bitIdx < 3 || bitIdx > 44 || (bitIdx >= 22 && bitIdx <= 24);
      const barH = isGuard ? 132 : 114;
      const bw = isGuard ? 3 : ((hash >>> (bitIdx % 24)) & 1) ? 5 : 2.5;
      const gap = isGuard ? 3 : (((hash >>> ((bitIdx + 7) % 24)) & 1) ? 4 : 2.5);
      if (bx + bw <= barEndX) ctx.fillRect(bx, 298, bw, barH);
      bx += bw + gap;
      bitIdx++;
    }
    const codeTail = String(hash % 1000000000).padStart(9, "0");
    ctx.textAlign = "center";
    ctx.fillStyle = "#111827";
    ctx.font = "700 18px monospace";
    ctx.fillText(`8 936204 ${codeTail.slice(0, 6)}`, 598, 456);

    tex.needsUpdate = true;
    return tex;
  }

  // High-Res 1024x1280 Kraft Zip Pouch Front
  function createKraftPouchFrontTexture(THREE, product) {
    const lang = (window.State && window.State.language) || "vi";
    const imgUrl = product && product.image_url ? String(product.image_url) : "";
    const cacheKey = `pouchFront|${product && product.id ? product.id : "0"}|${lang}|${imgUrl}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];

    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1280;
    const ctx = c.getContext("2d");
    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    _sharedTexCache[cacheKey] = tex;

    const title = getProductDisplayName(product);
    const kcal = product && product.calories_kcal ? `${product.calories_kcal} kcal` : "Organic";
    const pro = product && product.protein_g ? `${product.protein_g}g ${getProteinUnitLabel()}` : "Clean Food";

    const renderFace = (loadedImg) => {
      const grad = ctx.createLinearGradient(0, 0, 1024, 1280);
      grad.addColorStop(0, "#d5b485");
      grad.addColorStop(0.5, "#c59f6c");
      grad.addColorStop(1, "#b18956");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 1280);

      ctx.fillStyle = "rgba(105, 76, 42, 0.18)";
      for (let x = 0; x < 1024; x += 14) {
        ctx.fillRect(x, 0, 6, 48);
        ctx.fillRect(x, 1236, 6, 44);
      }

      ctx.fillStyle = "rgba(95, 68, 38, 0.09)";
      for (let i = 0; i < 900; i++) {
        const px = (i * 107 + (i % 11) * 19) % 1024;
        const py = (i * 191 + (i % 7) * 29) % 1280;
        ctx.fillRect(px, py, 3 + (i % 4), 2);
      }

      ctx.fillStyle = "rgba(88, 62, 34, 0.3)";
      ctx.fillRect(36, 134, 952, 12);
      ctx.fillStyle = "rgba(255, 249, 238, 0.44)";
      ctx.fillRect(36, 146, 952, 6);

      ctx.save();
      ctx.shadowColor = "rgba(56, 38, 18, 0.24)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      drawRoundedRect(ctx, 82, 206, 860, 976, 52);
      ctx.fillStyle = "#fafaf5";
      ctx.fill();
      ctx.restore();

      drawRoundedRect(ctx, 102, 226, 820, 936, 40);
      ctx.strokeStyle = "rgba(35, 77, 56, 0.18)";
      ctx.lineWidth = 3;
      ctx.stroke();

      drawRoundedRect(ctx, 258, 256, 508, 66, 33);
      ctx.fillStyle = "#234d38";
      ctx.fill();
      ctx.fillStyle = "#e8f5e9";
      ctx.font = "800 26px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("NOURISHBITFE ORGANICS", 512, 299);

      const wx = 144, wy = 358, ww = 736, wh = 496;
      ctx.save();
      drawRoundedRect(ctx, wx, wy, ww, wh, 36);
      ctx.clip();
      if (loadedImg) {
        const imgAspect = loadedImg.width / Math.max(1, loadedImg.height);
        const boxAspect = ww / wh;
        let dw = ww, dh = wh;
        if (imgAspect > boxAspect) dw = wh * imgAspect;
        else dh = ww / imgAspect;
        ctx.drawImage(loadedImg, wx + (ww - dw) / 2, wy + (wh - dh) / 2, dw, dh);
      } else {
        // Bespoke Studio Organic Granola Bowl & Roasted Oats/Almonds/Berries Illustration
        const bg = ctx.createRadialGradient(512, 590, 40, 512, 606, 440);
        bg.addColorStop(0, "#fffdf6");
        bg.addColorStop(0.55, "#f6eedb");
        bg.addColorStop(1, "#e6d8be");
        ctx.fillStyle = bg;
        ctx.fillRect(wx, wy, ww, wh);

        // Soft studio shadow under artisan bowl
        ctx.fillStyle = "rgba(66, 44, 22, 0.16)";
        ctx.beginPath();
        ctx.ellipse(512, 636, 228, 178, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cream ceramic bowl exterior + rim
        ctx.fillStyle = "#faf8f2";
        ctx.beginPath();
        ctx.arc(512, 610, 212, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#234d38";
        ctx.lineWidth = 10;
        ctx.stroke();

        // Warm honey-roasted oat cluster bed
        const oatGrad = ctx.createRadialGradient(480, 575, 25, 512, 610, 194);
        oatGrad.addColorStop(0, "#e7be7c");
        oatGrad.addColorStop(0.65, "#c9924a");
        oatGrad.addColorStop(1, "#9a6328");
        ctx.fillStyle = oatGrad;
        ctx.beginPath();
        ctx.arc(512, 610, 192, 0, Math.PI * 2);
        ctx.fill();

        // 70 textured crunchy toasted oat flakes & clusters
        const oatColors = ["#f3d59b", "#d89f54", "#b77732", "#fae4b8", "#c5863d"];
        for (let i = 0; i < 72; i++) {
          const a = i * 2.39996;
          const r = 18 + Math.sqrt(i / 72) * 168;
          const ox = 512 + Math.cos(a) * r;
          const oy = 610 + Math.sin(a) * r;
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(a);
          ctx.fillStyle = oatColors[i % oatColors.length];
          ctx.beginPath();
          ctx.ellipse(0, 0, 18 + (i % 4) * 4, 10 + (i % 3) * 3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Whole California roasted almonds arranged cleanly
        [[430, 560, -0.4], [575, 540, 0.5], [470, 680, 0.9], [600, 650, -0.7], [512, 598, 0.2], [395, 635, 0.4]].forEach(([ax, ay, ar]) => {
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ar);
          ctx.fillStyle = "#7c451d";
          ctx.beginPath();
          ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 224, 178, 0.45)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-16, -2);
          ctx.lineTo(16, -2);
          ctx.stroke();
          ctx.restore();
        });

        // Emerald pumpkin seeds & ruby dried cranberries
        [[462, 516], [548, 692], [626, 592], [386, 588], [526, 530]].forEach(([px, py], idx) => {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(idx * 0.7);
          ctx.fillStyle = "#4d8b46";
          ctx.beginPath();
          ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        [[492, 646], [564, 594], [434, 622], [534, 558]].forEach(([bx, by]) => {
          ctx.fillStyle = "#9f1239";
          ctx.beginPath();
          ctx.arc(bx, by, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.arc(bx - 4, by - 4, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // Golden wildflower honey drizzle ribbon
        ctx.strokeStyle = "rgba(245, 158, 11, 0.78)";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(372, 560);
        ctx.bezierCurveTo(452, 505, 572, 680, 648, 616);
        ctx.stroke();
      }
      ctx.restore();

      drawRoundedRect(ctx, wx, wy, ww, wh, 36);
      ctx.strokeStyle = "rgba(35, 77, 56, 0.18)";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.save();
      ctx.translate(824, 412);
      ctx.fillStyle = "#234d38";
      ctx.beginPath();
      ctx.arc(0, 0, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fef3c7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.font = "800 22px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("100%", 0, -4);
      ctx.font = "700 16px Inter, sans-serif";
      ctx.fillText("CLEAN", 0, 20);
      ctx.restore();

      ctx.fillStyle = "#112b1e";
      ctx.font = "900 52px 'Be Vietnam Pro', Inter, sans-serif";
      ctx.textAlign = "center";
      wrapCanvasText(ctx, title, 512, 926, 740, 62, 2);

      drawRoundedRect(ctx, 196, 1036, 296, 74, 37);
      ctx.fillStyle = "#c2410c";
      ctx.fill();
      ctx.strokeStyle = "#9a3412";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 34px Inter, sans-serif";
      ctx.fillText(kcal, 344, 1085);

      drawRoundedRect(ctx, 532, 1036, 296, 74, 37);
      ctx.fillStyle = "#234d38";
      ctx.fill();
      ctx.strokeStyle = "#173727";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(pro, 680, 1085);

      tex.needsUpdate = true;
    };

    renderFace(null);
    // Avoid mismatched book stock image on Granola Kraft pouch — render bespoke culinary illustration instead
    const skipStock = /photo-1517673132405|photo-1581441363689/i.test(imgUrl);
    if (imgUrl && !skipStock) loadCorsSafeImage(imgUrl, renderFace);
    return tex;
  }

  // High-Res 1024x1280 Kraft Zip Pouch BACK Label (Nutrition Facts + Farm Traceability + Barcode)
  function createKraftPouchBackTexture(THREE, product) {
    const lang = (window.State && window.State.language) || "vi";
    const imgUrl = product && product.image_url ? String(product.image_url) : "";
    const cacheKey = `pouchBack|${product && product.id ? product.id : "0"}|${lang}|${imgUrl}`;
    if (_sharedTexCache[cacheKey]) return _sharedTexCache[cacheKey];

    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1280;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 1024, 1280);
    grad.addColorStop(0, "#d2b080");
    grad.addColorStop(0.5, "#c29b68");
    grad.addColorStop(1, "#ad8452");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1280);

    // Top & bottom heat-seal crimped ridges
    ctx.fillStyle = "rgba(105, 76, 42, 0.18)";
    for (let x = 0; x < 1024; x += 14) {
      ctx.fillRect(x, 0, 6, 48);
      ctx.fillRect(x, 1236, 6, 44);
    }

    // Subtle organic fiber speckles
    ctx.fillStyle = "rgba(95, 68, 38, 0.08)";
    for (let i = 0; i < 700; i++) {
      ctx.fillRect((i * 113 + (i % 9) * 17) % 1024, (i * 181 + (i % 7) * 23) % 1280, 3 + (i % 4), 2);
    }

    // Zipper crease line
    ctx.fillStyle = "rgba(88, 62, 34, 0.28)";
    ctx.fillRect(36, 134, 952, 12);

    // Cream Back Nutrition & Traceability Card
    ctx.save();
    ctx.shadowColor = "rgba(56, 38, 18, 0.2)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    drawRoundedRect(ctx, 84, 198, 856, 984, 48);
    ctx.fillStyle = "#fafaf5";
    ctx.fill();
    ctx.restore();

    drawRoundedRect(ctx, 104, 218, 816, 944, 38);
    ctx.strokeStyle = "rgba(35, 77, 56, 0.2)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Header
    ctx.fillStyle = "#234d38";
    ctx.font = "800 34px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NUTRITION FACTS", 146, 294);
    ctx.fillStyle = "#526348";
    ctx.font = "600 22px Inter, sans-serif";
    const srv = product && product.serving_size_g ? `Serving Size: ${product.serving_size_g}g` : "100% Organic Clean Serving";
    ctx.fillText(srv, 146, 330);

    // Thick botanical divider
    ctx.fillStyle = "#234d38";
    ctx.fillRect(146, 352, 732, 10);

    const fmtVal = (v, unit) => (v !== null && v !== undefined && v !== "" ? `${v}${unit}` : "—");
    const rows = [
      ["Calories / Năng lượng", fmtVal(product && product.calories_kcal, " kcal"), true],
      ["Protein / Chất đạm", fmtVal(product && product.protein_g, " g"), true],
      ["Dietary Fiber / Chất xơ", fmtVal(product && product.fiber_g, " g"), false],
      ["Carbohydrate / Tinh bột", fmtVal(product && product.carbohydrate_g, " g"), false],
      ["Healthy Fat / Chất béo", fmtVal(product && product.fat_g, " g"), false],
      ["Natural Sugars / Đường", fmtVal(product && product.sugar_g, " g"), false],
      ["Sodium / Natri", fmtVal(product && product.sodium_mg, " mg"), false]
    ];

    let ry = 416;
    rows.forEach(([label, val, bold], idx) => {
      ctx.fillStyle = bold ? "#173727" : "#434f3d";
      ctx.font = bold ? "800 28px 'Be Vietnam Pro', Inter, sans-serif" : "600 26px 'Be Vietnam Pro', Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(label, 146, ry);
      ctx.fillStyle = idx === 0 ? "#c2410c" : "#173727";
      ctx.font = "800 28px Inter, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(val, 878, ry);
      ctx.fillStyle = "rgba(35, 77, 56, 0.14)";
      ctx.fillRect(146, ry + 18, 732, 2);
      ry += 62;
    });

    // Organic Traceability Box
    drawRoundedRect(ctx, 146, 868, 732, 128, 22);
    ctx.fillStyle = "#edf4e7";
    ctx.fill();
    ctx.fillStyle = "#234d38";
    ctx.font = "800 22px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("✓ 100% TRACEABLE ORGANIC · NO REFINED SUGAR", 174, 916);
    ctx.fillStyle = "#45563d";
    ctx.font = "600 20px 'Be Vietnam Pro', Inter, sans-serif";
    ctx.fillText("Small-batch crafted daily by NourishBitfe Organics · VietGAP & Clean", 174, 958);

    // Bottom Seal + Crisp EAN-13 Barcode
    ctx.save();
    ctx.translate(220, 1072);
    ctx.fillStyle = "#234d38";
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9f2e1";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 47, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 18px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ORGANIC", 0, -4);
    ctx.fillStyle = "#86efac";
    ctx.font = "700 15px Inter, sans-serif";
    ctx.fillText("CLEAN", 0, 18);
    ctx.restore();

    // Barcode bars
    const bx = 566, by = 1022;
    ctx.fillStyle = "#173727";
    let cx = bx;
    for (let i = 0; i < 42; i++) {
      const bw = i % 5 === 0 ? 6 : (i % 2 === 0 ? 4 : 2);
      const bh = i === 0 || i === 20 || i === 41 ? 82 : 70;
      ctx.fillRect(cx, by, bw, bh);
      cx += bw + (i % 3 === 0 ? 4 : 3);
    }
    ctx.font = "700 18px monospace";
    ctx.textAlign = "center";
    ctx.fillText("8 936019 420" + String((product && product.id) || 4).padStart(3, "0"), bx + 148, by + 102);

    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    _sharedTexCache[cacheKey] = tex;
    return tex;
  }

  /* ==========================================================================
   * 4. PROCEDURAL FOOD BUILDERS (with Full PBR Bump + Roughness Maps)
   * ========================================================================== */
  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  }

  function classifyFood(product) {
    const raw = `${product?.name_vi || ""} ${product?.name_en || ""}`;
    const txt = normalizeText(raw);
    const cat = String(product?.category || "").toLowerCase();

    if (/\b(sinh to|smoothie|nuoc ep|juice|kombucha|mat ong|honey|dau |oil|olive|sot |sauce|giam|vinegar|matcha|latte|drink|beverage)\b/.test(txt)) {
      if (/\b(dau |oil|olive)\b/.test(txt)) {
        if (/\b(xit|spray)\b/.test(txt)) return { type: "bottle", subtype: "oil_spray" };
        return { type: "bottle", subtype: "oil" };
      }
      if (/\b(mat ong|honey)\b/.test(txt)) return { type: "bottle", subtype: "honey" };
      if (/\b(xanh|green|matcha|bo xoi|spinach|kale)\b/.test(txt)) return { type: "bottle", subtype: "green" };
      if (/\b(dau tay|berry|hong|pink|man)\b/.test(txt)) return { type: "bottle", subtype: "berry" };
      if (/\b(cam|orange|xoai|mango|chanh|lemon)\b/.test(txt)) return { type: "bottle", subtype: "citrus" };
      return { type: "bottle", subtype: "green" };
    }

    if (/\b(hanh nhan|almond|hat dieu|cashew|oc cho|walnut)\b/.test(txt)) {
      return { type: "jar", subtype: "almonds" };
    }
    if (/\b(duong|sugar|erythritol|stevia|sweetener)\b/.test(txt)) {
      return { type: "jar", subtype: "stevia" };
    }

    const isMealDish = /\b(bowl|salad|rau cu|ca hoi|salmon|uc ga|chicken|tom|shrimp|quinoa|gao lut|rice)\b/.test(txt);
    if (!isMealDish) {
      if (/\b(trai bo|qua bo|bo sap|avocado)\b/.test(txt)) return { type: "fruit", subtype: "avocado" };
      if (/\b(tao |apple)\b/.test(txt)) return { type: "fruit", subtype: "apple" };
      if (/\b(cam |orange|chanh|lemon|lime)\b/.test(txt)) return { type: "fruit", subtype: "citrus" };
      if (/\b(dau tay|blueberry|viet quat|berry|nho)\b/.test(txt)) return { type: "fruit", subtype: "berry" };
    }

    if (isMealDish || /\b(rau thom|herbs|kale|veggie|rau xanh)\b/.test(txt) || cat === "meals") {
      if (/\b(ca hoi|salmon)\b/.test(txt)) return { type: "bowl", subtype: "salmon" };
      if (/\b(uc ga|chicken)\b/.test(txt)) return { type: "bowl", subtype: "chicken" };
      if (/\b(tom|shrimp)\b/.test(txt)) return { type: "bowl", subtype: "shrimp" };
      if (/\b(rau thom|herbs)\b/.test(txt)) return { type: "bowl", subtype: "herbs" };
      if (/\b(bo|avocado)\b/.test(txt)) return { type: "bowl", subtype: "avocado_veggie" };
      return { type: "bowl", subtype: "quinoa" };
    }

    if (cat === "supplements" || /\b(bot dam|protein powder|whey|collagen|supplement)\b/.test(txt)) {
      return { type: "canister", subtype: "protein" };
    }

    return { type: "pouch", subtype: "kraft" };
  }

  function createLeafGeometry(THREE, scale = 1) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.42 * scale, 0.14 * scale, 0.46 * scale, 0.68 * scale, 0, 0.94 * scale);
    shape.bezierCurveTo(-0.46 * scale, 0.68 * scale, -0.42 * scale, 0.14 * scale, 0, 0);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.016 * scale,
      bevelEnabled: true,
      bevelSize: 0.01 * scale,
      bevelThickness: 0.008 * scale,
      bevelSegments: 2,
      curveSegments: 14
    });

    geom.computeBoundingBox();
    const bb = geom.boundingBox;
    const spanX = Math.max(0.001, bb.max.x - bb.min.x);
    const spanY = Math.max(0.001, bb.max.y - bb.min.y);
    const pos = geom.attributes.position;
    const uv = geom.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = (y - bb.min.y) / spanY;
      const nx = (x - bb.min.x) / spanX;
      const cup = Math.abs(nx - 0.5) * 0.16 * scale;
      const arcBend = Math.sin(ny * Math.PI) * 0.09 * scale - ny * ny * 0.08 * scale;
      const ruffle = Math.sin(ny * 12.0) * Math.abs(nx - 0.5) * 0.055 * scale;
      pos.setZ(i, z + arcBend + cup + ruffle);
      if (uv) uv.setXY(i, nx, ny);
    }
    geom.computeVertexNormals();
    return geom;
  }

  function createLeafMesh(THREE, baseHex = "#347846", scale = 1, sharedTex = null) {
    const geom = createLeafGeometry(THREE, scale);
    const mat = new THREE.MeshPhysicalMaterial({
      color: sharedTex ? 0xffffff : baseHex,
      map: sharedTex || null,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.34,
      clearcoatRoughness: 0.34
    });
    return new THREE.Mesh(geom, mat);
  }

  function createAvocadoSliceMesh(THREE, scale = 1) {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.28 * scale, -Math.PI * 0.12, Math.PI * 1.12, false);
    shape.absarc(0, -0.04 * scale, 0.14 * scale, Math.PI * 1.05, -Math.PI * 0.05, true);
    shape.closePath();

    const fleshGeom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.065 * scale,
      bevelEnabled: true,
      bevelSize: 0.014 * scale,
      bevelThickness: 0.014 * scale,
      bevelSegments: 2,
      curveSegments: 16
    });
    fleshGeom.center();
    g.add(
      new THREE.Mesh(
        fleshGeom,
        new THREE.MeshPhysicalMaterial({ color: 0xc8df6e, roughness: 0.42, clearcoat: 0.22, clearcoatRoughness: 0.4 })
      )
    );
    const peelArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.275 * scale, 0.022 * scale, 8, 18, Math.PI * 1.1),
      new THREE.MeshPhysicalMaterial({ color: 0x2a5429, roughness: 0.58 })
    );
    peelArc.position.set(0, -0.055 * scale, 0);
    peelArc.rotation.z = -0.15;
    g.add(peelArc);
    return g;
  }

  function createCherryTomatoHalf(THREE, cutTex, radius = 0.15) {
    const grp = new THREE.Group();
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.16, clearcoat: 0.92, clearcoatRoughness: 0.12 })
    );
    dome.rotation.x = Math.PI;
    grp.add(dome);
    const cutFace = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.99, 24),
      new THREE.MeshPhysicalMaterial({ map: cutTex, roughness: 0.22, clearcoat: 0.85, clearcoatRoughness: 0.18 })
    );
    cutFace.rotation.x = -Math.PI / 2;
    cutFace.position.y = 0.002;
    grp.add(cutFace);
    return grp;
  }

  // BUILDER A: Studio Halved Hass Avocado (PBR bumpMap + roughnessMap + UV-centered radial flesh)
  function buildAvocadoModel(THREE) {
    const group = new THREE.Group();
    const pbr = createPBRSurfaceMaps(THREE, "pebble", 4);

    const shellPts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const angle = t * Math.PI;
      const r = Math.sin(angle) * (0.5 + 0.18 * Math.sin(t * Math.PI * 0.82));
      const y = -Math.cos(angle) * 0.88;
      shellPts.push(new THREE.Vector2(Math.max(0.005, r), y));
    }
    const outerGeom = new THREE.LatheGeometry(shellPts, 36, Math.PI / 2, Math.PI);
    outerGeom.scale(1, 1, 0.72);
    group.add(
      new THREE.Mesh(
        outerGeom,
        new THREE.MeshPhysicalMaterial({
          color: 0x223b24,
          roughness: 0.78,
          roughnessMap: pbr.roughnessMap,
          bumpMap: pbr.bumpMap,
          bumpScale: 0.036,
          clearcoat: 0.16
        })
      )
    );

    const fleshShape = new THREE.Shape();
    fleshShape.moveTo(0, -0.84);
    fleshShape.bezierCurveTo(0.67, -0.78, 0.67, 0.1, 0.41, 0.56);
    fleshShape.bezierCurveTo(0.24, 0.86, -0.24, 0.86, -0.41, 0.56);
    fleshShape.bezierCurveTo(-0.67, 0.1, -0.67, -0.78, 0, -0.84);
    const fleshGeom = new THREE.ExtrudeGeometry(fleshShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelSize: 0.032,
      bevelThickness: 0.028,
      bevelSegments: 3
    });
    fleshGeom.translate(0, 0, -0.025);
    fleshGeom.computeBoundingBox();
    const fbb = fleshGeom.boundingBox;
    const fSpanX = Math.max(0.001, fbb.max.x - fbb.min.x);
    const fSpanY = Math.max(0.001, fbb.max.y - fbb.min.y);
    const fPos = fleshGeom.attributes.position;
    const fUv = fleshGeom.attributes.uv;
    if (fUv) {
      for (let i = 0; i < fPos.count; i++) {
        fUv.setXY(i, (fPos.getX(i) - fbb.min.x) / fSpanX, (fPos.getY(i) - fbb.min.y) / fSpanY);
      }
      fUv.needsUpdate = true;
    }

    let fleshTex = _sharedTexCache.avoFlesh;
    if (!fleshTex) {
      const fc = document.createElement("canvas");
      fc.width = 256;
      fc.height = 256;
      const fctx = fc.getContext("2d");
      const fg = fctx.createRadialGradient(128, 162, 24, 128, 148, 126);
      fg.addColorStop(0, "#fbf8be");
      fg.addColorStop(0.38, "#e3ef88");
      fg.addColorStop(0.72, "#7ab049");
      fg.addColorStop(0.9, "#35662d");
      fg.addColorStop(1, "#1e3a20");
      fctx.fillStyle = fg;
      fctx.fillRect(0, 0, 256, 256);
      // Delicate creamy radial butter-flesh fibers
      fctx.strokeStyle = "rgba(255, 255, 232, 0.18)";
      fctx.lineWidth = 1.6;
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        fctx.beginPath();
        fctx.moveTo(128 + Math.cos(ang) * 32, 152 + Math.sin(ang) * 32);
        fctx.lineTo(128 + Math.cos(ang) * 108, 152 + Math.sin(ang) * 108);
        fctx.stroke();
      }
      fleshTex = markSharedTex(new THREE.CanvasTexture(fc));
      fleshTex.colorSpace = THREE.SRGBColorSpace;
      _sharedTexCache.avoFlesh = fleshTex;
    }

    group.add(
      new THREE.Mesh(
        fleshGeom,
        new THREE.MeshPhysicalMaterial({
          map: fleshTex,
          color: 0xeef3bc,
          roughness: 0.38,
          clearcoat: 0.26,
          clearcoatRoughness: 0.4
        })
      )
    );

    const pitRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.265, 0.024, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0x9aa952, roughness: 0.6 })
    );
    pitRim.position.set(0, -0.22, 0.068);
    group.add(pitRim);

    // Procedural papery-nutty Hass pit texture (delicate vertical veins + warm mahogany sheen)
    let pitTex = _sharedTexCache.avoPit;
    if (!pitTex) {
      const pitCanvas = document.createElement("canvas");
      pitCanvas.width = 128;
      pitCanvas.height = 128;
      const pctx = pitCanvas.getContext("2d");
      const pgrad = pctx.createLinearGradient(0, 0, 0, 128);
      pgrad.addColorStop(0, "#7c4526");
      pgrad.addColorStop(0.5, "#5c2e16");
      pgrad.addColorStop(1, "#3f1e0d");
      pctx.fillStyle = pgrad;
      pctx.fillRect(0, 0, 128, 128);
      pctx.strokeStyle = "rgba(180, 128, 86, 0.24)";
      pctx.lineWidth = 1.2;
      for (let v = 0; v < 18; v++) {
        const vx = (v / 18) * 128;
        pctx.beginPath();
        pctx.moveTo(vx, 0);
        pctx.bezierCurveTo(vx + 5, 42, vx - 4, 84, vx + 2, 128);
        pctx.stroke();
      }
      pitTex = markSharedTex(new THREE.CanvasTexture(pitCanvas));
      pitTex.colorSpace = THREE.SRGBColorSpace;
      _sharedTexCache.avoPit = pitTex;
    }

    const pitGeom = new THREE.SphereGeometry(0.26, 30, 24);
    pitGeom.scale(0.95, 1.12, 0.85);
    const pitMesh = new THREE.Mesh(
      pitGeom,
      new THREE.MeshPhysicalMaterial({
        map: pitTex,
        color: 0xffffff,
        roughness: 0.2,
        clearcoat: 0.86,
        clearcoatRoughness: 0.14
      })
    );
    pitMesh.position.set(0, -0.22, 0.14);
    group.add(pitMesh);

    // Subtle organic woody calyx button anchoring stem to avocado apex
    const calyxCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.016, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0x3b2c1a, roughness: 0.9 })
    );
    calyxCollar.rotation.x = Math.PI / 2;
    calyxCollar.position.set(0, 0.822, 0);
    group.add(calyxCollar);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.042, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.85 })
    );
    stem.position.set(0, 0.89, 0);
    group.add(stem);

    const leaf = createLeafMesh(THREE, "#347846", 0.46, createVeinedLeafTexture(THREE, "#347846", "#8fd194"));
    leaf.position.set(0.06, 0.8, 0.04);
    leaf.rotation.set(0.25, 0.4, -0.55);
    group.add(leaf);

    // 5 Tiny refractive water droplets on Hass avocado flesh rim & leaf (1 InstancedMesh draw call)
    const avoDews = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.017, 8, 8),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.84 }),
      5
    );
    const adDummy = new THREE.Object3D();
    [[-0.36, 0.24, 0.09], [0.38, -0.14, 0.09], [-0.28, -0.52, 0.09], [0.22, 0.48, 0.09], [0.16, 0.84, 0.09]].forEach(([dx, dy, dz], i) => {
      adDummy.position.set(dx, dy, dz);
      adDummy.scale.setScalar(0.85 + (i % 3) * 0.2);
      adDummy.updateMatrix();
      avoDews.setMatrixAt(i, adDummy.matrix);
    });
    avoDews.instanceMatrix.needsUpdate = true;
    group.add(avoDews);

    group.rotation.x = -0.26;
    group.position.y = 0.86;
    applyShadows(group);
    return group;
  }

  function buildFruitModel(THREE, subtype) {
    if (subtype === "avocado") return buildAvocadoModel(THREE);

    const group = new THREE.Group();
    const leafTex = createVeinedLeafTexture(THREE);

    if (subtype === "apple") {
      const pbr = createPBRSurfaceMaps(THREE, "pebble", 3);
      // Procedural Organic Honeycrisp Apple skin CanvasTexture (crimson-gold blush, vertical striations & golden lenticels)
      let appleTex = _sharedTexCache.appleSkin;
      if (!appleTex) {
        const ac = document.createElement("canvas");
        ac.width = 256;
        ac.height = 256;
        const actx = ac.getContext("2d");
        const ag = actx.createLinearGradient(0, 0, 0, 256);
        ag.addColorStop(0, "#7f1d1d");
        ag.addColorStop(0.24, "#dc2626");
        ag.addColorStop(0.58, "#e14c2a");
        ag.addColorStop(0.84, "#eab308");
        ag.addColorStop(1, "#a3a832");
        actx.fillStyle = ag;
        actx.fillRect(0, 0, 256, 256);
        // Fine organic vertical blush stripes
        for (let s = 0; s < 38; s++) {
          const sx = (s / 38) * 256;
          actx.fillStyle = s % 2 === 0 ? "rgba(153, 27, 27, 0.22)" : "rgba(254, 240, 138, 0.16)";
          actx.fillRect(sx, 0, 3 + (s % 4), 256);
        }
        // Natural pale-golden lenticel skin freckles
        actx.fillStyle = "rgba(254, 249, 195, 0.48)";
        for (let d = 0; d < 140; d++) {
          const dx = ((d * 73) % 250) + 3;
          const dy = ((d * 47) % 210) + 22;
          actx.beginPath();
          actx.arc(dx, dy, 0.9 + (d % 3) * 0.45, 0, Math.PI * 2);
          actx.fill();
        }
        appleTex = markSharedTex(new THREE.CanvasTexture(ac));
        appleTex.colorSpace = THREE.SRGBColorSpace;
        _sharedTexCache.appleSkin = appleTex;
      }

      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const a = t * Math.PI;
        const r = Math.sin(a) * (0.72 + 0.1 * Math.sin(a * 2));
        const dimple = t < 0.12 || t > 0.88 ? 0.14 : 0;
        const y = -Math.cos(a) * 0.72 + (t > 0.5 ? -dimple : dimple);
        pts.push(new THREE.Vector2(Math.max(0.01, r), y));
      }
      const apple = new THREE.Mesh(
        new THREE.LatheGeometry(pts, 40),
        new THREE.MeshPhysicalMaterial({
          map: appleTex,
          color: 0xffffff,
          roughness: 0.22,
          roughnessMap: pbr.roughnessMap,
          bumpMap: pbr.bumpMap,
          bumpScale: 0.008,
          clearcoat: 0.78,
          clearcoatRoughness: 0.15
        })
      );
      apple.position.y = 0.74;
      group.add(apple);

      const appleCalyx = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.018, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.92 })
      );
      appleCalyx.rotation.x = Math.PI / 2;
      appleCalyx.position.set(0.01, 1.32, 0);
      group.add(appleCalyx);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.042, 0.34, 10),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 })
      );
      stem.position.set(0.03, 1.48, 0);
      stem.rotation.z = -0.18;
      group.add(stem);

      const leaf = createLeafMesh(THREE, "#347846", 0.56, leafTex);
      leaf.position.set(0.04, 1.44, 0.02);
      leaf.rotation.set(0.45, 0.2, -0.78);
      group.add(leaf);
    } else if (subtype === "citrus") {
      const citrusPbr = createPBRSurfaceMaps(THREE, "citrus", 4);
      const orange = new THREE.Mesh(
        new THREE.SphereGeometry(0.76, 36, 32),
        new THREE.MeshPhysicalMaterial({
          color: 0xea6a12,
          roughness: 0.44,
          roughnessMap: citrusPbr.roughnessMap,
          bumpMap: citrusPbr.bumpMap,
          bumpScale: 0.034,
          clearcoat: 0.32,
          clearcoatRoughness: 0.34
        })
      );
      orange.position.set(-0.22, 0.76, 0);
      group.add(orange);

      const halfGrp = new THREE.Group();
      const half = new THREE.Mesh(
        new THREE.SphereGeometry(0.56, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshPhysicalMaterial({
          color: 0xea6a12,
          roughness: 0.42,
          bumpMap: citrusPbr.bumpMap,
          bumpScale: 0.028,
          clearcoat: 0.34
        })
      );
      halfGrp.add(half);

      // Juicy 10-segment citrus cross-section CanvasTexture flush on the cut plane
      let cutTex = _sharedTexCache.citrusCut;
      if (!cutTex) {
        const cc = document.createElement("canvas");
        cc.width = 256;
        cc.height = 256;
        const cctx = cc.getContext("2d");
        const cx = 128, cy = 128;
        cctx.fillStyle = "#fef3c7";
        cctx.beginPath();
        cctx.arc(cx, cy, 126, 0, Math.PI * 2);
        cctx.fill();
        cctx.strokeStyle = "#ea580c";
        cctx.lineWidth = 10;
        cctx.beginPath();
        cctx.arc(cx, cy, 121, 0, Math.PI * 2);
        cctx.stroke();
        for (let s = 0; s < 10; s++) {
          const a0 = (s / 10) * Math.PI * 2 + 0.06;
          const a1 = ((s + 1) / 10) * Math.PI * 2 - 0.06;
          const sg = cctx.createRadialGradient(cx, cy, 12, cx, cy, 108);
          sg.addColorStop(0, "#fde047");
          sg.addColorStop(0.55, "#fb923c");
          sg.addColorStop(1, "#ea580c");
          cctx.fillStyle = sg;
          cctx.beginPath();
          cctx.moveTo(cx + Math.cos((a0 + a1) * 0.5) * 14, cy + Math.sin((a0 + a1) * 0.5) * 14);
          cctx.arc(cx, cy, 106, a0, a1);
          cctx.closePath();
          cctx.fill();
        }
        cctx.fillStyle = "#fffbeb";
        cctx.beginPath();
        cctx.arc(cx, cy, 13, 0, Math.PI * 2);
        cctx.fill();
        cutTex = markSharedTex(new THREE.CanvasTexture(cc));
        cutTex.colorSpace = THREE.SRGBColorSpace;
        _sharedTexCache.citrusCut = cutTex;
      }
      const cutFace = new THREE.Mesh(
        new THREE.CircleGeometry(0.554, 28),
        new THREE.MeshPhysicalMaterial({ map: cutTex, roughness: 0.16, clearcoat: 0.88, clearcoatRoughness: 0.1 })
      );
      cutFace.rotation.x = Math.PI / 2;
      cutFace.position.y = 0.002;
      halfGrp.add(cutFace);
      halfGrp.position.set(0.68, 0.42, 0.28);
      halfGrp.rotation.set(Math.PI * 0.65, 0.3, -0.45);
      group.add(halfGrp);

      const leaf = createLeafMesh(THREE, "#2f6b40", 0.52, leafTex);
      leaf.position.set(-0.22, 1.48, 0);
      leaf.rotation.set(0.35, 0.4, -0.7);
      group.add(leaf);
    } else {
      // Mixed organic ruby berries & powdery-bloom indigo blueberries with floral crown rings + instanced golden achenes
      const berryPbr = createPBRSurfaceMaps(THREE, "pebble", 5);
      const rubyBerryMat = new THREE.MeshPhysicalMaterial({
        color: 0xb91c3a,
        roughness: 0.2,
        bumpMap: berryPbr.bumpMap,
        bumpScale: 0.018,
        clearcoat: 0.86,
        clearcoatRoughness: 0.14
      });
      const blueBerryMat = new THREE.MeshPhysicalMaterial({
        color: 0x312e81,
        roughness: 0.42,
        clearcoat: 0.36,
        clearcoatRoughness: 0.35
      });
      const crownMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.75 });
      const berrySpecs = [
        [0, 0.42, 0, 0.34, false], [-0.42, 0.34, 0.22, 0.26, true], [0.44, 0.36, 0.16, 0.3, false],
        [0.12, 0.34, -0.4, 0.26, true], [-0.28, 0.66, -0.1, 0.27, false], [0.24, 0.68, 0.08, 0.23, true]
      ];
      berrySpecs.forEach(([x, y, z, r, isBlue]) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 20), isBlue ? blueBerryMat : rubyBerryMat);
        b.scale.set(1, isBlue ? 0.88 : 1.06, 1);
        b.position.set(x, y, z);
        group.add(b);
        if (isBlue) {
          const crown = new THREE.Mesh(new THREE.TorusGeometry(r * 0.26, r * 0.075, 6, 5), crownMat);
          crown.rotation.x = Math.PI / 2;
          crown.position.set(x, y + r * 0.84, z);
          group.add(crown);
        }
      });

      // 30 Instanced tiny golden berry achenes/seeds glistening on the ruby berries (1 draw call)
      const acheneCount = 30;
      const achenes = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.014, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.32 }),
        acheneCount
      );
      const acDummy = new THREE.Object3D();
      const rubyCenters = berrySpecs.filter(([, , , , isBlue]) => !isBlue);
      for (let i = 0; i < acheneCount; i++) {
        const [bx, by, bz, br] = rubyCenters[i % rubyCenters.length];
        const ang = i * 2.39996;
        const elev = -0.3 + ((i * 19) % 10) * 0.12;
        acDummy.position.set(
          bx + Math.cos(ang) * Math.cos(elev) * br * 0.99,
          by + Math.sin(elev) * br * 1.04,
          bz + Math.sin(ang) * Math.cos(elev) * br * 0.99
        );
        acDummy.scale.set(0.8, 1.35, 0.7);
        acDummy.updateMatrix();
        achenes.setMatrixAt(i, acDummy.matrix);
      }
      achenes.instanceMatrix.needsUpdate = true;
      group.add(achenes);

      for (let i = 0; i < 3; i++) {
        const leaf = createLeafMesh(THREE, "#2e6b40", 0.48, leafTex);
        const ang = (i * Math.PI * 2) / 3;
        leaf.position.set(Math.cos(ang) * 0.35, 0.28, Math.sin(ang) * 0.35);
        leaf.rotation.set(1.15, ang, 0);
        group.add(leaf);
      }
    }

    // 14 Sparkling morning dew drops on fresh fruit skin (1 InstancedMesh draw call)
    const fDewCount = 14;
    const fDews = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.02, 8, 8),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.8 }),
      fDewCount
    );
    const fdDummy = new THREE.Object3D();
    for (let i = 0; i < fDewCount; i++) {
      const a = i * 2.39996;
      const elev = 0.25 + (i % 4) * 0.22;
      const r = subtype === "apple" ? 0.72 : (subtype === "citrus" ? 0.76 : 0.42);
      const cx = subtype === "citrus" ? -0.22 : 0;
      const cy = subtype === "apple" || subtype === "citrus" ? 0.75 : 0.46;
      fdDummy.position.set(cx + Math.cos(a) * Math.cos(elev) * r, cy + Math.sin(elev) * r, Math.sin(a) * Math.cos(elev) * r);
      fdDummy.scale.setScalar(0.75 + (i % 3) * 0.22);
      fdDummy.updateMatrix();
      fDews.setMatrixAt(i, fdDummy.matrix);
    }
    fDews.instanceMatrix.needsUpdate = true;
    group.add(fDews);

    applyShadows(group);
    return group;
  }

  // Helper: normalize ExtrudeGeometry UVs to [0..1] for clean CanvasTexture mapping
  function normalizeExtrudeUV(geom) {
    geom.computeBoundingBox();
    const bb = geom.boundingBox;
    const spanX = Math.max(0.001, bb.max.x - bb.min.x);
    const spanY = Math.max(0.001, bb.max.y - bb.min.y);
    const pos = geom.attributes.position;
    const uv = geom.attributes.uv;
    if (uv) {
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, (pos.getX(i) - bb.min.x) / spanX, (pos.getY(i) - bb.min.y) / spanY);
      }
      uv.needsUpdate = true;
    }
    return geom;
  }

  function createShrimpTexture(THREE) {
    if (_sharedTexCache.shrimp) return _sharedTexCache.shrimp;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, "#ea5828");
    g.addColorStop(0.55, "#f4794b");
    g.addColorStop(1, "#dc3522");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    // Subtle organic translucent cream-peach muscle segment bands (not stark white beads)
    for (let i = 0; i < 6; i++) {
      const x = 18 + i * 38;
      const bg = ctx.createLinearGradient(x, 0, x + 22, 0);
      bg.addColorStop(0, "rgba(255, 226, 204, 0)");
      bg.addColorStop(0.5, "rgba(255, 224, 198, 0.52)");
      bg.addColorStop(1, "rgba(255, 226, 204, 0)");
      ctx.fillStyle = bg;
      ctx.fillRect(x, 0, 22, 128);
    }
    // Delicate golden garlic-butter sear tint along dorsal ridge
    const ridge = ctx.createLinearGradient(0, 0, 0, 128);
    ridge.addColorStop(0, "rgba(185, 52, 18, 0.35)");
    ridge.addColorStop(0.5, "rgba(255, 240, 218, 0.14)");
    ridge.addColorStop(1, "rgba(170, 48, 16, 0.3)");
    ctx.fillStyle = ridge;
    ctx.fillRect(0, 0, 256, 128);

    const tex = markSharedTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    _sharedTexCache.shrimp = tex;
    return tex;
  }

  // Sculpted Continuous Tapered C-Curved Tiger Prawn (CatmullRomCurve3 tapered Tube + crimson tail fan)
  function createSculptedShrimpMesh(THREE, scale = 1, sharedTex = null) {
    const grp = new THREE.Group();
    const tex = sharedTex || createShrimpTexture(THREE);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.2,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    });
    const tailMat = new THREE.MeshPhysicalMaterial({
      color: 0xd62828,
      roughness: 0.18,
      clearcoat: 0.88
    });

    // Smooth C-arc spine
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const ang = -0.35 + t * 2.7;
      const rad = (0.22 - t * 0.025) * scale;
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(t * Math.PI) * 0.04 * scale, Math.sin(ang) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubularSegs = 28;
    const radialSegs = 12;
    const tubeGeom = new THREE.TubeGeometry(curve, tubularSegs, 0.088 * scale, radialSegs, false);

    // Taper tube smoothly from plump head end (1.12x) to narrow tail end (0.38x)
    const pos = tubeGeom.attributes.position;
    const frames = curve.computeFrenetFrames(tubularSegs, false);
    const center = new THREE.Vector3();
    const offset = new THREE.Vector3();
    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      curve.getPointAt(t, center);
      // Plump shrimp body with gentle segment ribbing
      const taper = (1.14 - t * 0.74) * (1.0 + Math.sin(t * Math.PI * 10) * 0.055);
      for (let j = 0; j <= radialSegs; j++) {
        const idx = i * (radialSegs + 1) + j;
        offset.fromBufferAttribute(pos, idx).sub(center);
        offset.multiplyScalar(taper);
        pos.setXYZ(idx, center.x + offset.x, center.y + offset.y * 0.86, center.z + offset.z);
      }
    }
    tubeGeom.computeVertexNormals();
    grp.add(new THREE.Mesh(tubeGeom, bodyMat));

    // Rounded plump front head cap
    const headPt = curve.getPointAt(0);
    const headCap = new THREE.Mesh(new THREE.SphereGeometry(0.098 * scale, 12, 10), bodyMat);
    headCap.scale.set(1.05, 0.88, 1.05);
    headCap.position.copy(headPt);
    grp.add(headCap);

    // Twin flared crimson tail fins at t = 1
    const tailPt = curve.getPointAt(1);
    const tailTan = frames.tangents[tubularSegs];
    const tailAngle = Math.atan2(tailTan.z, tailTan.x);
    [-0.36, 0.36].forEach((spread) => {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.052 * scale, 0.145 * scale, 8), tailMat);
      fin.scale.set(1.25, 1, 0.28);
      fin.position.set(
        tailPt.x + Math.cos(tailAngle + spread) * 0.06 * scale,
        tailPt.y + 0.01 * scale,
        tailPt.z + Math.sin(tailAngle + spread) * 0.06 * scale
      );
      fin.rotation.set(Math.PI / 2, spread * 0.6, -(tailAngle + spread) + Math.PI / 2);
      grp.add(fin);
    });
    return grp;
  }

  // Sculpted Lemon / Fresh Lime Wedge for grilled dishes & smoothies
  function createLemonWedgeMesh(THREE, scale = 1, isLime = false) {
    const grp = new THREE.Group();
    const rind = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * scale, 0.24 * scale, 0.075 * scale, 20, 1, false, 0, Math.PI),
      new THREE.MeshPhysicalMaterial({ color: isLime ? 0x2d7a36 : 0xfacc15, roughness: 0.36, clearcoat: 0.48 })
    );
    grp.add(rind);
    const pith = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21 * scale, 0.21 * scale, 0.08 * scale, 18, 1, false, 0, Math.PI),
      new THREE.MeshPhysicalMaterial({ color: isLime ? 0xeafcd4 : 0xfef9c3, roughness: 0.34, clearcoat: 0.6 })
    );
    grp.add(pith);
    if (isLime) {
      const pulp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.185 * scale, 0.185 * scale, 0.084 * scale, 16, 1, false, 0.06, Math.PI - 0.12),
        new THREE.MeshPhysicalMaterial({ color: 0xa3e635, roughness: 0.2, clearcoat: 0.85 })
      );
      grp.add(pulp);
    }
    return grp;
  }

  // Photorealistic helper: planar top-down UVs for domed food surface (zero polar pinching)
  function applyPlanarTopUVs(geom, radius) {
    const pos = geom.attributes.position;
    const uv = geom.attributes.uv;
    if (!pos || !uv) return geom;
    const invD = 1 / Math.max(0.001, radius * 2);
    for (let i = 0; i < pos.count; i++) {
      const u = 0.5 + pos.getX(i) * invD;
      const v = 0.5 - pos.getZ(i) * invD;
      uv.setXY(i, Math.max(0, Math.min(1, u)), Math.max(0, Math.min(1, v)));
    }
    uv.needsUpdate = true;
    return geom;
  }

  // Photorealistic helper: project real product photograph (image_url) onto a gently domed 3D dish surface
  // with circular feathering, SRGBColorSpace, anisotropy & CORS-safe procedural fallback (0 Console errors)
  function applyRealFoodPhotoToMound(THREE, mat, imageUrl, rimTint = "#355e3b") {
    if (!mat || typeof imageUrl !== "string" || !/^https?:\/\//i.test(imageUrl.trim())) return;
    const url = imageUrl.trim();
    const cacheKey = `foodMound|${url}|${rimTint}`;
    if (_sharedTexCache[cacheKey]) {
      const cachedTex = _sharedTexCache[cacheKey];
      mat.map = cachedTex;
      mat.color.setHex(0xffffff);
      mat.needsUpdate = true;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (mat.userData && mat.userData._disposed) return;
      try {
        if (_sharedTexCache[cacheKey]) {
          mat.map = _sharedTexCache[cacheKey];
          mat.color.setHex(0xffffff);
          mat.needsUpdate = true;
          return;
        }
        const size = 512;
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d");
        ctx.fillStyle = rimTint;
        ctx.fillRect(0, 0, size, size);

        // Center-square cover crop focused tightly on the culinary heart (1.48x zoom eliminates any outer photo table border)
        const sw = img.naturalWidth || img.width || size;
        const sh = img.naturalHeight || img.height || size;
        const crop = Math.min(sw, sh) / 1.48;
        const sx = (sw - crop) * 0.5;
        const sy = (sh - crop) * 0.5;

        ctx.save();
        ctx.beginPath();
        ctx.arc(size * 0.5, size * 0.5, size * 0.49, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, sx, sy, crop, crop, 0, 0, size, size);
        ctx.restore();

        // Subtle studio lighting depth ring along outer bowl wall so photo blends seamlessly into stoneware ceramic
        const edgeGrad = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.34, size * 0.5, size * 0.5, size * 0.5);
        edgeGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        edgeGrad.addColorStop(0.76, "rgba(28, 46, 32, 0.08)");
        edgeGrad.addColorStop(1, "rgba(24, 42, 28, 0.38)");
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, size, size);

        const tex = markSharedTex(new THREE.CanvasTexture(c));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        _sharedTexCache[cacheKey] = tex;

        if (mat.userData && mat.userData._disposed) {
          return;
        }
        const prevMap = mat.map;
        mat.map = tex;
        mat.color.setHex(0xffffff);
        mat.needsUpdate = true;
        if (prevMap && prevMap !== tex && !(prevMap.userData && prevMap.userData._shared) && typeof prevMap.dispose === "function") {
          try { prevMap.dispose(); } catch (_) {}
        }
      } catch (_) {
        // Silent graceful fallback to procedural PBR texture if canvas tainted
      }
    };
    img.onerror = () => {};
    img.src = url;
  }

  // BUILDER B: Artisan Speckled Stoneware / Skillet Dishes (Quinoa, Salmon, Chicken, Shrimp, Roasted Veggies, Herbs)
  function buildSaladBowlModel(THREE, subtype = "quinoa", product = null) {
    const group = new THREE.Group();

    const stonewareTex = createSpeckledStonewareTexture(THREE);
    const woodTex = createWoodGrainTexture(THREE, "#c79a66", "#966939");
    const woodPbr = createPBRSurfaceMaps(THREE, "wood", 3);
    const grainPbr = createPBRSurfaceMaps(THREE, "pebble", 5);
    const leafTexA = createVeinedLeafTexture(THREE, "#2f7042", "#86c88a");
    const leafTexB = createVeinedLeafTexture(THREE, "#4d944f", "#a9df9e");
    const tomCutTex = createTomatoCutTexture(THREE);

    // SPECIAL BESPOKE DISH 1: Garlic Herb Butter Shrimp on Artisan Shallow Slate-Stoneware Skillet Plate
    if (subtype === "shrimp") {
      const platePts = [
        new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.84, 0.0),
        new THREE.Vector2(1.06, 0.07), new THREE.Vector2(1.24, 0.26),
        new THREE.Vector2(1.28, 0.34), new THREE.Vector2(1.2, 0.36),
        new THREE.Vector2(1.02, 0.17), new THREE.Vector2(0.01, 0.13)
      ];
      group.add(
        new THREE.Mesh(
          new THREE.LatheGeometry(platePts, 52),
          new THREE.MeshPhysicalMaterial({
            color: 0x2b3630,
            roughness: 0.46,
            metalness: 0.08,
            clearcoat: 0.35,
            clearcoatRoughness: 0.32
          })
        )
      );
      // Warm ceramic rim highlight
      const plateRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.24, 0.022, 10, 52),
        new THREE.MeshPhysicalMaterial({ color: 0xb7966b, roughness: 0.42, clearcoat: 0.45 })
      );
      plateRim.rotation.x = Math.PI / 2;
      plateRim.position.y = 0.345;
      group.add(plateRim);

      // Twin sculpted matte-slate cast-iron skillet loop handles + brushed-bronze rim rivets
      const handleMat = new THREE.MeshPhysicalMaterial({ color: 0x242e29, roughness: 0.44, metalness: 0.24, clearcoat: 0.3 });
      const rivetMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.26, metalness: 0.78 });
      [-1, 1].forEach((side) => {
        const ear = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 10, 22, Math.PI), handleMat);
        ear.position.set(side * 1.24, 0.335, 0);
        ear.rotation.set(Math.PI / 2, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2);
        group.add(ear);

        [-0.17, 0.17].forEach((rz) => {
          const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), rivetMat);
          rivet.position.set(side * 1.22, 0.352, rz);
          group.add(rivet);
        });
      });

      // Glossy golden garlic-butter & real-photo domed skillet surface (photorealistic clearcoat + procedural bump)
      const skilletPhotoUrl = product && product.image_url ? String(product.image_url).trim() : "";
      const glazeGeom = applyPlanarTopUVs(
        new THREE.SphereGeometry(1.04, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
        1.04
      );
      const glazeMat = new THREE.MeshPhysicalMaterial({
        color: skilletPhotoUrl ? 0xffffff : 0xf4c44e,
        roughness: skilletPhotoUrl ? 0.24 : 0.1,
        bumpMap: grainPbr.bumpMap,
        bumpScale: skilletPhotoUrl ? 0.036 : 0.008,
        roughnessMap: grainPbr.roughnessMap,
        clearcoat: 0.92,
        clearcoatRoughness: 0.09,
        envMapIntensity: 1.2
      });
      if (skilletPhotoUrl) {
        applyRealFoodPhotoToMound(THREE, glazeMat, skilletPhotoUrl, "#6d4822");
      }
      const glaze = new THREE.Mesh(glazeGeom, glazeMat);
      glaze.scale.set(1, skilletPhotoUrl ? 0.16 : 0.03, 1);
      glaze.position.y = 0.145;
      group.add(glaze);

      // 6 Sculpted C-curved pan-seared tiger prawns arranged in appetizing star burst
      const sharedShrimpTex = createShrimpTexture(THREE);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.18;
        const rad = 0.56 + (i % 2) * 0.06;
        const prawn = createSculptedShrimpMesh(THREE, 1.12, sharedShrimpTex);
        prawn.position.set(Math.cos(ang) * rad, 0.25 + (i % 2) * 0.022, Math.sin(ang) * rad);
        prawn.rotation.set(0.12, -ang + 0.65, 0.08);
        group.add(prawn);
      }

      // Golden pan-roasted garlic slices & lemon wedge centerpiece
      const garlicMat = new THREE.MeshPhysicalMaterial({ color: 0xfbe5a2, roughness: 0.32, clearcoat: 0.55 });
      [[-0.14, 0.2, 0.12], [0.16, 0.21, -0.08], [0.02, 0.22, -0.24], [-0.26, 0.2, -0.2], [0.28, 0.2, 0.24]].forEach(([x, y, z], idx) => {
        const gSlice = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.024, 14), garlicMat);
        gSlice.position.set(x, y, z);
        gSlice.rotation.set(0.16, idx * 0.8, 0.12);
        group.add(gSlice);
      });

      const lemon = createLemonWedgeMesh(THREE, 1.05);
      lemon.position.set(-0.04, 0.28, 0.04);
      lemon.rotation.set(0.45, 0.6, -0.25);
      group.add(lemon);

      // 3 Blistered glossy pan-roasted cherry tomatoes linked by a slender emerald vine stem
      const roastTomMat = new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.12, clearcoat: 0.96 });
      const vinePts = [
        new THREE.Vector3(-0.34, 0.33, -0.34),
        new THREE.Vector3(-0.18, 0.34, -0.44),
        new THREE.Vector3(0.02, 0.32, -0.4)
      ];
      group.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vinePts), 16, 0.011, 6, false),
          new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.72 })
        )
      );
      [[-0.34, 0.24, -0.34, 0.095], [-0.18, 0.25, -0.44, 0.09], [0.02, 0.23, -0.4, 0.085]].forEach(([x, y, z, r]) => {
        const rt = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), roastTomMat);
        rt.scale.set(1.06, 0.88, 1.02);
        rt.position.set(x, y, z);
        group.add(rt);
      });

      // 3 Sizzling crimson bird's-eye chili rings for color pop against garlic butter
      const chiliMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.16, clearcoat: 0.92 });
      [[-0.36, 0.26, 0.28], [0.34, 0.27, -0.24], [0.06, 0.26, 0.42]].forEach(([x, y, z], idx) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 8, 14), chiliMat);
        ring.position.set(x, y, z);
        ring.rotation.set(Math.PI / 2.2, idx * 0.6, 0.22);
        group.add(ring);
      });

      // 16 Specular golden garlic-butter micro-bubbles shimmering in glaze pool (1 InstancedMesh draw call)
      const bubCount = 16;
      const bubs = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.022, 8, 8),
        new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.72 }),
        bubCount
      );
      const bDummy = new THREE.Object3D();
      for (let i = 0; i < bubCount; i++) {
        const a = i * 2.39996 + 0.2;
        const r = 0.2 + ((i * 27) % 68) * 0.01;
        bDummy.position.set(Math.cos(a) * r, 0.155, Math.sin(a) * r);
        bDummy.scale.setScalar(0.65 + (i % 4) * 0.25);
        bDummy.updateMatrix();
        bubs.setMatrixAt(i, bDummy.matrix);
      }
      bubs.instanceMatrix.needsUpdate = true;
      group.add(bubs);

      // Fresh chopped flat-leaf parsley sprigs
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2;
        const r = 0.18 + (i % 3) * 0.25;
        const pLeaf = createLeafMesh(THREE, "#2d8a47", 0.24 + (i % 2) * 0.05, leafTexB);
        pLeaf.position.set(Math.cos(ang) * r, 0.29 + (i % 2) * 0.04, Math.sin(ang) * r);
        pLeaf.rotation.set(1.22, -ang, 0.3);
        group.add(pLeaf);
      }

      // 28 Instanced minced garlic & cracked black pepper flecks (1 draw call)
      const spiceCount = 28;
      const spices = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.018, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }),
        spiceCount
      );
      const sDummy = new THREE.Object3D();
      const sCols = [new THREE.Color(0xfef08a), new THREE.Color(0x27272a), new THREE.Color(0x16a34a)];
      for (let i = 0; i < spiceCount; i++) {
        const a = i * 2.39996;
        const r = 0.1 + ((i * 31) % 75) * 0.01;
        sDummy.position.set(Math.cos(a) * r, 0.3 + (i % 3) * 0.02, Math.sin(a) * r);
        sDummy.scale.set(1.2, 0.6, 1.0);
        sDummy.updateMatrix();
        spices.setMatrixAt(i, sDummy.matrix);
        spices.setColorAt(i, sCols[i % sCols.length]);
      }
      spices.instanceMatrix.needsUpdate = true;
      if (spices.instanceColor) spices.instanceColor.needsUpdate = true;
      group.add(spices);

      applyShadows(group);
      return group;
    }

    // SPECIAL BESPOKE DISH 2: Fresh Culinary Herbs Bouquet on Rustic Oak Harvest Board
    if (subtype === "herbs") {
      const board = buildOakServingBoard(THREE);
      board.scale.set(0.74, 1, 0.78);
      board.position.set(0, 0.03, 0.06);
      board.rotation.y = 0.08;
      group.add(board);

      const perillaTex = createVeinedLeafTexture(THREE, "#5d2d57", "#a5699e");
      const basilTex = createVeinedLeafTexture(THREE, "#2c7a3e", "#8ee098");
      const mintTex = createVeinedLeafTexture(THREE, "#3b914c", "#b7f0bf");
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.72 });

      // Lush centered bouquet angled diagonally across the oak board
      const bouquet = new THREE.Group();
      bouquet.position.set(-0.04, 0.04, 0.06);
      bouquet.rotation.y = -0.32;
      group.add(bouquet);

      // Rosemary & herb woody stems fanning from natural hemp twine tie
      for (let i = 0; i < 9; i++) {
        const spread = (i - 4) * 0.15;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 1.48, 8), stemMat);
        stem.position.set(spread * 0.34, 0.24 + (i % 2) * 0.05, 0.02);
        stem.rotation.set(Math.PI / 2 - 0.12, spread * 0.52, spread * 0.55);
        bouquet.add(stem);
      }

      // Hemp twine wrap around bouquet waist
      const twineMat = new THREE.MeshStandardMaterial({ color: 0xc29b68, roughness: 0.88 });
      for (let t = 0; t < 3; t++) {
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 8, 24), twineMat);
        tie.position.set(0, 0.22, 0.36 + t * 0.034);
        tie.rotation.y = Math.PI * 0.05;
        bouquet.add(tie);
      }

      // Rustic Kraft Organic Farm Hang-Tag tied cleanly to bouquet hemp twine
      let tagTex = _sharedTexCache.herbTag;
      if (!tagTex) {
        const tc = document.createElement("canvas");
        tc.width = 256;
        tc.height = 144;
        const tctx = tc.getContext("2d");
        tctx.fillStyle = "#e6cfa8";
        tctx.fillRect(0, 0, 256, 144);
        tctx.strokeStyle = "#234d38";
        tctx.lineWidth = 6;
        tctx.strokeRect(10, 10, 236, 124);
        tctx.fillStyle = "#234d38";
        tctx.beginPath();
        tctx.arc(34, 72, 10, 0, Math.PI * 2);
        tctx.fill();
        tctx.fillStyle = "#173727";
        tctx.font = "800 24px Inter, sans-serif";
        tctx.textAlign = "left";
        tctx.fillText("FRESH FARM", 58, 64);
        tctx.fillStyle = "#2f7d4f";
        tctx.font = "700 18px Inter, sans-serif";
        tctx.fillText("100% ORGANIC", 58, 96);
        tagTex = markSharedTex(new THREE.CanvasTexture(tc));
        tagTex.colorSpace = THREE.SRGBColorSpace;
        _sharedTexCache.herbTag = tagTex;
      }
      const farmTag = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.012, 0.18),
        new THREE.MeshPhysicalMaterial({ map: tagTex, roughness: 0.78 })
      );
      farmTag.position.set(0.28, 0.165, 0.44);
      farmTag.rotation.set(0.08, -0.45, -0.14);
      bouquet.add(farmTag);

      // Lush 28-leaf dome of glossy sweet basil, burgundy-green perilla (tía tô), and bright mint
      for (let i = 0; i < 28; i++) {
        const ang = (i / 28) * Math.PI * 2 + (i % 3) * 0.18;
        const ring = i < 10 ? 0.18 : (i < 20 ? 0.42 : 0.62);
        const isPerilla = i % 3 === 0;
        const isMint = i % 3 === 2;
        const tex = isPerilla ? perillaTex : (isMint ? mintTex : basilTex);
        const leaf = createLeafMesh(THREE, isPerilla ? "#5d2d57" : "#2c7a3e", 0.52 + (i % 3) * 0.1, tex);
        leaf.position.set(
          Math.cos(ang) * ring * 1.15,
          0.26 + (1 - ring * 0.55) * 0.26 + (i % 2) * 0.04,
          -0.16 + Math.sin(ang) * ring * 0.85
        );
        leaf.rotation.set(1.05 + ring * 0.4, -ang + Math.PI / 2, (i % 2 ? 0.22 : -0.22));
        bouquet.add(leaf);
      }

      // 2 glossy cherry tomatoes + 1 juicy halved cherry tomato on front-left corner of oak board
      const gTomMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.14, clearcoat: 0.94 });
      [[-0.84, 0.22, 0.44, 0.11], [-0.66, 0.2, 0.56, 0.095]].forEach(([x, y, z, r]) => {
        const gt = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), gTomMat);
        gt.position.set(x, y, z);
        group.add(gt);
      });
      const halfBoardTom = createCherryTomatoHalf(THREE, tomCutTex, 0.115);
      halfBoardTom.position.set(-0.5, 0.19, 0.44);
      halfBoardTom.rotation.set(0.42, 0.55, -0.18);
      group.add(halfBoardTom);

      // 5 Delicate white & soft-lavender organic basil/herb blossoms perched atop bouquet
      const blossomCols = [0xfdf4ff, 0xe9d5ff, 0xffffff, 0xf5d0fe, 0xfefce8];
      [[-0.14, 0.56, -0.22], [0.22, 0.54, -0.12], [-0.32, 0.49, 0.04], [0.06, 0.58, -0.34], [0.34, 0.48, -0.26]].forEach(([bx, by, bz], idx) => {
        const bud = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.042, 1),
          new THREE.MeshPhysicalMaterial({ color: blossomCols[idx], roughness: 0.36, clearcoat: 0.25 })
        );
        bud.scale.set(1.1, 0.85, 1.1);
        bud.position.set(bx, by, bz);
        bouquet.add(bud);
      });

      // 22 Sparkling Morning Dew Drops on herbs (1 InstancedMesh draw call)
      const dewCount = 22;
      const dews = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.022, 8, 8),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.84 }),
        dewCount
      );
      const dDummy = new THREE.Object3D();
      for (let i = 0; i < dewCount; i++) {
        const a = i * 2.1;
        const r = 0.12 + (i % 5) * 0.14;
        dDummy.position.set(Math.cos(a) * r, 0.5 + (i % 3) * 0.06, -0.06 + Math.sin(a) * r * 0.78);
        dDummy.scale.set(1, 0.72, 1);
        dDummy.updateMatrix();
        dews.setMatrixAt(i, dDummy.matrix);
      }
      dews.instanceMatrix.needsUpdate = true;
      group.add(dews);

      applyShadows(group);
      return group;
    }

    // STANDARD / SHALLOW ARTISAN SPECKLED STONEWARE BOWL (Quinoa, Salmon, Chicken, Avocado-Veggie)
    const isShallow = subtype === "avocado_veggie";
    const bowlPts = isShallow
      ? [
          new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.68, 0.0),
          new THREE.Vector2(0.76, 0.06), new THREE.Vector2(1.06, 0.18),
          new THREE.Vector2(1.2, 0.42), new THREE.Vector2(1.24, 0.52),
          new THREE.Vector2(1.16, 0.54), new THREE.Vector2(0.98, 0.24),
          new THREE.Vector2(0.01, 0.14)
        ]
      : [
          new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.54, 0.0),
          new THREE.Vector2(0.58, 0.06), new THREE.Vector2(0.86, 0.2),
          new THREE.Vector2(1.08, 0.5), new THREE.Vector2(1.16, 0.79),
          new THREE.Vector2(1.1, 0.82), new THREE.Vector2(0.99, 0.52),
          new THREE.Vector2(0.72, 0.2), new THREE.Vector2(0.01, 0.14)
        ];

    group.add(
      new THREE.Mesh(
        new THREE.LatheGeometry(bowlPts, 48),
        new THREE.MeshPhysicalMaterial({
          map: stonewareTex,
          color: 0xffffff,
          roughness: 0.3,
          metalness: 0.02,
          clearcoat: 0.65,
          clearcoatRoughness: 0.24
        })
      )
    );

    const rimMesh = new THREE.Mesh(
      new THREE.TorusGeometry(isShallow ? 1.2 : 1.13, 0.025, 12, 52),
      new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.3, clearcoat: 0.65 })
    );
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = isShallow ? 0.525 : 0.8;
    group.add(rimMesh);

    // Hand-thrown unglazed raw stoneware foot-ring (kōdai) contrasting against glossy speckled glaze
    const footTopR = isShallow ? 0.77 : 0.61;
    const footBotR = isShallow ? 0.69 : 0.545;
    const footRing = new THREE.Mesh(
      new THREE.CylinderGeometry(footTopR, footBotR, 0.088, 44, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xcab293,
        roughness: 0.91,
        metalness: 0.02,
        bumpMap: grainPbr.bumpMap,
        bumpScale: 0.018
      })
    );
    footRing.position.y = 0.044;
    group.add(footRing);

    // Delicate brushed champagne-gold inner rim pinstripe catching 360 deg specular highlights
    const goldRim = new THREE.Mesh(
      new THREE.TorusGeometry(isShallow ? 1.168 : 1.098, 0.009, 10, 52),
      new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.25, metalness: 0.76, clearcoat: 0.52 })
    );
    goldRim.rotation.x = Math.PI / 2;
    goldRim.position.y = (isShallow ? 0.525 : 0.8) - 0.014;
    group.add(goldRim);

    // Subtle embossed artisan ceramic studio seal flush on rear exterior stoneware wall (-Z / 180 deg)
    const sealGrp = new THREE.Group();
    const sealR = isShallow ? 1.118 : 0.97;
    const sealY = isShallow ? 0.28 : 0.35;
    sealGrp.position.set(0, sealY, -sealR);
    sealGrp.rotation.x = isShallow ? -2.10 : -2.204;
    const sealDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.095, 0.022, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.34, clearcoat: 0.62 })
    );
    sealGrp.add(sealDisc);
    const sealRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.064, 0.009, 8, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.26, metalness: 0.74, clearcoat: 0.5 })
    );
    sealRing.rotation.x = Math.PI / 2;
    sealRing.position.y = 0.011;
    sealGrp.add(sealRing);
    group.add(sealGrp);

    const baseY = isShallow ? 0.32 : 0.48;
    const topY = isShallow ? 0.6 : 0.88;
    const photoUrl = product && product.image_url ? String(product.image_url).trim() : "";
    const hasRealPhoto = /^https?:\/\//i.test(photoUrl);

    // Photorealistic Domed Culinary Surface: projects real product photograph (image_url) onto curved dish mound
    // with procedural bumpMap + roughnessMap + glossy olive-oil/sauce clearcoat sheen (falls back seamlessly to PBR bed)
    const grainBedTex =
      subtype === "salmon"
        ? createBrownRiceTexture(THREE)
        : (subtype === "quinoa"
            ? createQuinoaGrainBedTexture(THREE)
            : createKaleBedTexture(THREE));
    const moundR = isShallow ? 1.04 : 0.99;
    const moundGeom = applyPlanarTopUVs(
      new THREE.SphereGeometry(moundR, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
      moundR
    );
    const moundMat = new THREE.MeshPhysicalMaterial({
      map: grainBedTex,
      color: 0xffffff,
      roughness: hasRealPhoto ? 0.32 : 0.82,
      bumpMap: grainPbr.bumpMap,
      bumpScale: hasRealPhoto ? 0.042 : 0.052,
      roughnessMap: grainPbr.roughnessMap,
      clearcoat: hasRealPhoto ? 0.62 : 0.18,
      clearcoatRoughness: hasRealPhoto ? 0.2 : 0.48,
      envMapIntensity: hasRealPhoto ? 1.18 : 0.95
    });
    if (hasRealPhoto) {
      applyRealFoodPhotoToMound(THREE, moundMat, photoUrl, subtype === "salmon" ? "#4b382a" : "#2f5738");
    }
    const mound = new THREE.Mesh(moundGeom, moundMat);
    mound.scale.set(1.04, hasRealPhoto ? (isShallow ? 0.34 : 0.46) : (isShallow ? 0.28 : 0.42), 1.04);
    mound.position.y = hasRealPhoto ? (isShallow ? 0.34 : 0.52) : baseY;
    group.add(mound);

    // Sculptural 3D leafy greens framing rim (outer ring when real photo shines in center; lush full bed in procedural mode)
    const kaleTex = subtype === "chicken" ? createVeinedLeafTexture(THREE, "#1f5a34", "#66a971") : leafTexA;
    const leafCount = hasRealPhoto
      ? 10
      : (subtype === "quinoa" ? 18 : (subtype === "avocado_veggie" ? 14 : (subtype === "chicken" ? 16 : 14)));
    for (let i = 0; i < leafCount; i++) {
      const ang = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.14;
      const rad = hasRealPhoto
        ? (isShallow ? 0.88 : 0.82) + (i % 2) * 0.07
        : (subtype === "avocado_veggie" ? 0.56 + (i % 3) * 0.18 : (subtype === "quinoa" ? 0.44 + (i % 3) * 0.18 : 0.38 + (i % 3) * 0.18));
      const leaf = createLeafMesh(THREE, "#347846", (hasRealPhoto ? 0.42 : (subtype === "avocado_veggie" ? 0.44 : 0.54)) + (i % 3) * 0.06, i % 2 === 0 ? kaleTex : leafTexB);
      leaf.position.set(Math.cos(ang) * rad, (isShallow ? 0.48 : 0.74) + (i % 2) * 0.04, Math.sin(ang) * rad);
      leaf.rotation.set(1.18 + (i % 3) * 0.1, -ang + Math.PI / 2, i % 2 ? 0.18 : -0.18);
      group.add(leaf);
    }

    // BESPOKE TOPPINGS BY SUBTYPE
    if (hasRealPhoto) {
      // Photorealistic Hybrid Mode: real food photograph shines across glossy curved center dome,
      // framed around outer bowl rim by sculptural 3D garnishes (avocado crescents, cherry tomato halves, lemon wedge, nori)
      const rimY = isShallow ? 0.56 : 0.84;
      const avoRimR = isShallow ? 0.78 : 0.72;
      for (let i = 0; i < 2; i++) {
        const slice = createAvocadoSliceMesh(THREE, 0.86);
        slice.position.set(avoRimR - i * 0.12, rimY + i * 0.025, 0.22 - i * 0.16);
        slice.rotation.set(1.16, 0.42 + i * 0.22, -0.32);
        group.add(slice);
      }
      [
        [-0.72, rimY + 0.01, 0.26, 0.22, 0.55],
        [0.44, rimY + 0.01, -0.64, -0.25, 1.1]
      ].forEach(([tx, ty, tz, rx, ry]) => {
        const halfTom = createCherryTomatoHalf(THREE, tomCutTex, 0.135);
        halfTom.position.set(tx, ty, tz);
        halfTom.rotation.set(rx, ry, 0.14);
        group.add(halfTom);
      });
      const rimLime = createLemonWedgeMesh(THREE, 0.74, subtype !== "chicken");
      rimLime.position.set(-0.62, rimY + 0.02, -0.44);
      rimLime.rotation.set(0.54, 0.85, -0.28);
      group.add(rimLime);

      if (subtype === "salmon") {
        const noriMat = new THREE.MeshPhysicalMaterial({ color: 0x16291e, roughness: 0.62, side: THREE.DoubleSide });
        [[-0.22, rimY + 0.1, -0.78, -0.35, -0.2], [0.08, rimY + 0.12, -0.82, -0.3, 0.18]].forEach(([nx, ny, nz, rx, rz]) => {
          const nori = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.014), noriMat);
          nori.position.set(nx, ny, nz);
          nori.rotation.set(rx, rz * 0.6, rz);
          group.add(nori);
        });
      }
    } else if (subtype === "avocado_veggie") {
      // 6 Pan-seared zucchini coins with golden grill marks fanned across dish
      const grillZucTex = createGrillMarksTexture(THREE, "#d9ec9b", "rgba(116, 64, 20, 0.58)");
      const zucSideMat = new THREE.MeshStandardMaterial({ color: 0x265c36, roughness: 0.5 });
      const zucFaceMat = new THREE.MeshPhysicalMaterial({ map: grillZucTex, roughness: 0.34, clearcoat: 0.48 });
      [
        [-0.56, 0.62, 0.24], [-0.32, 0.64, 0.46], [-0.62, 0.6, -0.14],
        [-0.34, 0.63, -0.4], [-0.08, 0.62, 0.54], [-0.46, 0.63, 0.04]
      ].forEach(([x, y, z], idx) => {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.065, 22), [zucSideMat, zucFaceMat, zucFaceMat]);
        coin.position.set(x, y, z);
        coin.rotation.set(0.24, idx * 0.7, -0.18);
        group.add(coin);
      });

      // 3 Sculpted pan-seared cremini/shiitake mushroom halves (chestnut cap + cream stem)
      const mushCapMat = new THREE.MeshPhysicalMaterial({ color: 0x7c4a2a, roughness: 0.42, clearcoat: 0.45 });
      const mushStemMat = new THREE.MeshStandardMaterial({ color: 0xeadbc5, roughness: 0.68 });
      [[0.18, 0.61, 0.48, 0.4], [0.48, 0.6, 0.42, -0.7], [0.12, 0.62, -0.52, 1.4]].forEach(([x, y, z, ry]) => {
        const mGrp = new THREE.Group();
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mushCapMat);
        cap.scale.set(1.15, 0.72, 0.95);
        cap.position.y = 0.05;
        mGrp.add(cap);
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.11, 12), mushStemMat);
        stalk.position.y = -0.01;
        mGrp.add(stalk);
        mGrp.position.set(x, y, z);
        mGrp.rotation.set(0.42, ry, 0.25);
        group.add(mGrp);
      });

      // 6 Sweet red & golden pan-seared bell pepper strips
      const redPepMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.22, clearcoat: 0.8 });
      const yelPepMat = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.24, clearcoat: 0.75 });
      [
        [-0.08, 0.64, -0.18, 0.4, redPepMat],
        [0.14, 0.65, -0.32, -0.5, yelPepMat],
        [0.02, 0.63, 0.18, 0.85, redPepMat],
        [-0.18, 0.64, 0.04, -0.9, yelPepMat],
        [0.34, 0.62, -0.44, 0.25, redPepMat],
        [-0.24, 0.62, 0.28, -0.35, yelPepMat]
      ].forEach(([x, y, z, ry, mat]) => {
        const strip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.036, 8, 16, Math.PI * 0.65), mat);
        strip.position.set(x, y, z);
        strip.rotation.set(Math.PI / 2.2, ry, 0.2);
        group.add(strip);
      });

      // 4 Char-seared tender green asparagus spears
      const aspMat = new THREE.MeshPhysicalMaterial({ color: 0x3f8f42, roughness: 0.38, clearcoat: 0.38 });
      for (let i = 0; i < 4; i++) {
        const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.72, 10), aspMat);
        spear.position.set(-0.12 + i * 0.09, 0.66 + (i % 2) * 0.02, -0.04 + i * 0.06);
        spear.rotation.set(Math.PI / 2, 0.42 + i * 0.1, 0.55);
        group.add(spear);
      }

      // 4 Fanned creamy Hass avocado slices
      for (let i = 0; i < 4; i++) {
        const slice = createAvocadoSliceMesh(THREE, 1.02);
        slice.position.set(0.32 + i * 0.095, 0.66 + i * 0.015, 0.24 - i * 0.11);
        slice.rotation.set(1.16, 0.32 + i * 0.14, -0.35);
        group.add(slice);
      }

      // 3 Glossy cherry tomato halves
      [[-0.04, 0.64, 0.42, 0.25, 0.5], [0.46, 0.62, -0.34, -0.2, 1.0], [-0.46, 0.62, -0.36, 0.3, -0.7]].forEach(([x, y, z, rx, ry]) => {
        const halfTom = createCherryTomatoHalf(THREE, tomCutTex, 0.15);
        halfTom.position.set(x, y, z);
        halfTom.rotation.set(rx, ry, 0.16);
        group.add(halfTom);
      });

      // 18 Golden toasted pine nuts scattered across pan-seared veggies & avocado (1 InstancedMesh draw call)
      const pineCount = 18;
      const pineNuts = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshPhysicalMaterial({ color: 0xe6c280, roughness: 0.38, clearcoat: 0.35 }),
        pineCount
      );
      const pDummy = new THREE.Object3D();
      for (let i = 0; i < pineCount; i++) {
        const a = i * 2.39996 + 0.3;
        const r = 0.14 + ((i * 31) % 62) * 0.01;
        pDummy.position.set(Math.cos(a) * r, 0.71 + (i % 3) * 0.016, Math.sin(a) * r);
        pDummy.scale.set(1.5, 0.62, 0.75);
        pDummy.rotation.set(0.15, a, 0.1);
        pDummy.updateMatrix();
        pineNuts.setMatrixAt(i, pDummy.matrix);
      }
      pineNuts.instanceMatrix.needsUpdate = true;
      group.add(pineNuts);

      // Glossy artisan balsamic reduction glaze drizzle arcs across seared veggies
      const glazeMat = new THREE.MeshPhysicalMaterial({ color: 0x26130b, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.05 });
      const drizzlePts = [
        new THREE.Vector3(-0.46, 0.69, 0.18),
        new THREE.Vector3(-0.14, 0.72, -0.08),
        new THREE.Vector3(0.16, 0.71, 0.16),
        new THREE.Vector3(0.48, 0.72, -0.06)
      ];
      const drizzleCurve = new THREE.CatmullRomCurve3(drizzlePts);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(drizzleCurve, 28, 0.012, 6, false), glazeMat));

      // 12 Crumbled creamy artisan white Feta cheese cubes (1 InstancedMesh draw call)
      const fetaCount = 12;
      const fetas = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.078, 0.062, 0.074),
        new THREE.MeshStandardMaterial({
          color: 0xfdfbf4,
          roughness: 0.78,
          bumpMap: grainPbr.bumpMap,
          bumpScale: 0.02
        }),
        fetaCount
      );
      const fDummy = new THREE.Object3D();
      for (let i = 0; i < fetaCount; i++) {
        const a = i * 2.39996 + 0.7;
        const r = 0.18 + (i % 4) * 0.13;
        fDummy.position.set(Math.cos(a) * r, 0.7 + (i % 3) * 0.018, Math.sin(a) * r);
        fDummy.rotation.set(0.2 + i * 0.3, a, -0.15 + (i % 2) * 0.25);
        fDummy.scale.set(0.85 + (i % 3) * 0.18, 0.8 + (i % 2) * 0.25, 0.9 + (i % 3) * 0.14);
        fDummy.updateMatrix();
        fetas.setMatrixAt(i, fDummy.matrix);
      }
      fetas.instanceMatrix.needsUpdate = true;
      group.add(fetas);

      // 5 Glossy Kalamata purple-black Mediterranean olives
      const kalamataMat = new THREE.MeshPhysicalMaterial({ color: 0x3b1d2e, roughness: 0.16, clearcoat: 0.9 });
      [[-0.22, 0.68, 0.34, 0.5], [0.24, 0.67, -0.22, 1.3], [-0.36, 0.67, -0.12, -0.8], [0.06, 0.69, 0.04, 0.2], [0.42, 0.66, 0.14, 1.9]].forEach(([x, y, z, ry]) => {
        const kol = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), kalamataMat);
        kol.scale.set(1.38, 0.82, 0.88);
        kol.position.set(x, y, z);
        kol.rotation.y = ry;
        group.add(kol);
      });
    } else {
      // Cherry tomatoes, avocado slices, cucumber, roasted sweet potato, purple cabbage, edamame
      [
        [-0.44, 0.87, 0.32, 0.35, 0.4],
        [-0.18, 0.91, 0.48, -0.25, 1.1],
        [0.46, 0.86, -0.32, 0.2, -0.5]
      ].forEach(([x, y, z, rx, ry]) => {
        const halfTom = createCherryTomatoHalf(THREE, tomCutTex, 0.155);
        halfTom.position.set(x, y, z);
        halfTom.rotation.set(rx, ry, 0.18);
        group.add(halfTom);
      });

      const wholeTom = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 22, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.14, clearcoat: 0.94, clearcoatRoughness: 0.1 })
      );
      wholeTom.position.set(0.16, 0.89, -0.46);
      group.add(wholeTom);

      for (let i = 0; i < 4; i++) {
        const slice = createAvocadoSliceMesh(THREE, 0.92);
        slice.position.set(0.32 + i * 0.095, 0.91 + i * 0.015, 0.26 - i * 0.1);
        slice.rotation.set(1.18, 0.35 + i * 0.14, -0.35);
        group.add(slice);
      }

      const cucTex = createCucumberSliceTexture(THREE);
      const cucMat = new THREE.MeshPhysicalMaterial({ map: cucTex, roughness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.22 });
      const cucRimMat = new THREE.MeshPhysicalMaterial({ color: 0x265d43, roughness: 0.45, clearcoat: 0.25 });
      [[-0.52, 0.87, -0.18], [-0.32, 0.9, -0.38], [-0.46, 0.88, 0.04]].forEach(([x, y, z], idx) => {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.046, 22), [cucRimMat, cucMat, cucMat]);
        coin.position.set(x, y, z);
        coin.rotation.set(0.32, idx * 0.65, -0.24);
        group.add(coin);
      });

      if (subtype === "quinoa") {
        // Caramelized beveled roasted sweet potato cushions
        const spShape = new THREE.Shape();
        const sr = 0.055;
        spShape.moveTo(-sr, -sr);
        spShape.lineTo(sr, -sr);
        spShape.lineTo(sr, sr);
        spShape.lineTo(-sr, sr);
        spShape.closePath();
        const spGeom = normalizeExtrudeUV(
          new THREE.ExtrudeGeometry(spShape, {
            depth: 0.068,
            bevelEnabled: true,
            bevelSize: 0.022,
            bevelThickness: 0.022,
            bevelSegments: 2
          })
        );
        spGeom.rotateX(-Math.PI / 2);
        const sweetPotMat = new THREE.MeshPhysicalMaterial({
          map: createGrillMarksTexture(THREE, "#f08a24", "rgba(124, 45, 18, 0.42)"),
          roughness: 0.42,
          clearcoat: 0.34,
          clearcoatRoughness: 0.3
        });
        [[0.02, 0.9, 0.18], [-0.15, 0.89, 0.07], [0.17, 0.88, 0.27]].forEach(([x, y, z], idx) => {
          const cube = new THREE.Mesh(spGeom, sweetPotMat);
          cube.position.set(x, y, z);
          cube.rotation.set(0.16, idx * 0.72, 0.12);
          group.add(cube);
        });

        // 18 Juicy glossy ruby pomegranate arils (InstancedMesh, 1 draw call)
        const arilCount = 18;
        const arils = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.036, 10, 8),
          new THREE.MeshPhysicalMaterial({
            color: 0xbe123c,
            roughness: 0.1,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08
          }),
          arilCount
        );
        const aDummy = new THREE.Object3D();
        for (let i = 0; i < arilCount; i++) {
          const ang = i * 2.39996 + 0.4;
          const r = 0.16 + ((i * 29) % 52) * 0.01;
          aDummy.position.set(Math.cos(ang) * r, 0.94 + (i % 3) * 0.02, Math.sin(ang) * r);
          aDummy.scale.set(1.15, 0.82, 0.95);
          aDummy.rotation.set(0.3, ang, 0.2);
          aDummy.updateMatrix();
          arils.setMatrixAt(i, aDummy.matrix);
        }
        arils.instanceMatrix.needsUpdate = true;
        group.add(arils);

        // 6 Plump golden roasted chickpeas
        const chickMat = new THREE.MeshPhysicalMaterial({ color: 0xe6be78, roughness: 0.44, clearcoat: 0.28 });
        [[-0.24, 0.92, 0.26], [-0.08, 0.93, 0.34], [0.28, 0.91, -0.06], [0.12, 0.92, -0.3], [-0.36, 0.9, -0.04], [0.05, 0.93, -0.02]].forEach(([x, y, z], idx) => {
          const cp = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), chickMat);
          cp.scale.set(1.12, 0.92, 1.05);
          cp.position.set(x, y, z);
          cp.rotation.y = idx * 0.8;
          group.add(cp);
        });

        // Creamy artisan lemon-tahini dressing ribbon drizzled gracefully across quinoa & sweet potato
        const tahiniMat = new THREE.MeshPhysicalMaterial({
          color: 0xf4e4c1,
          roughness: 0.14,
          clearcoat: 0.84,
          clearcoatRoughness: 0.12
        });
        const tahiniCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.44, 0.955, 0.12),
          new THREE.Vector3(-0.22, 0.975, -0.14),
          new THREE.Vector3(0.02, 0.985, 0.16),
          new THREE.Vector3(0.24, 0.97, -0.08),
          new THREE.Vector3(0.42, 0.95, 0.2)
        ]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(tahiniCurve, 32, 0.014, 7, false), tahiniMat));

        // 24 Toasted emerald pumpkin seeds & golden hemp hearts glistening atop quinoa bowl (1 InstancedMesh draw call)
        const pepCount = 24;
        const pepitas = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.022, 8, 6),
          new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.34, clearcoat: 0.44 }),
          pepCount
        );
        const pepDummy = new THREE.Object3D();
        const pepGreen = new THREE.Color(0x4d7c3f);
        const pepGold = new THREE.Color(0xebd5a7);
        for (let i = 0; i < pepCount; i++) {
          const ang = i * 2.39996 + 0.8;
          const r = 0.08 + ((i * 23) % 58) * 0.01;
          pepDummy.position.set(Math.cos(ang) * r, 0.962 + (i % 3) * 0.012, Math.sin(ang) * r);
          const isPumpkin = i % 2 === 0;
          pepDummy.scale.set(isPumpkin ? 1.65 : 0.88, 0.42, isPumpkin ? 0.92 : 0.82);
          pepDummy.rotation.set(0.18, ang, 0.12);
          pepDummy.updateMatrix();
          pepitas.setMatrixAt(i, pepDummy.matrix);
          pepitas.setColorAt(i, isPumpkin ? pepGreen : pepGold);
        }
        pepitas.instanceMatrix.needsUpdate = true;
        if (pepitas.instanceColor) pepitas.instanceColor.needsUpdate = true;
        group.add(pepitas);
      }

      const cabMat = new THREE.MeshPhysicalMaterial({ color: 0x7e22ce, roughness: 0.42, clearcoat: 0.28 });
      for (let i = 0; i < 6; i++) {
        const shred = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.24, 4, 8), cabMat);
        shred.position.set(-0.22 + i * 0.055, 0.89 + (i % 2) * 0.02, -0.28 + (i % 3) * 0.06);
        shred.rotation.set(Math.PI / 2.1, 0.2, 0.6 + i * 0.25);
        group.add(shred);
      }

      const edamameMat = new THREE.MeshPhysicalMaterial({ color: 0x65a30d, roughness: 0.28, clearcoat: 0.6 });
      [[0.02, 0.9, -0.18], [0.14, 0.9, -0.24], [-0.08, 0.91, -0.12], [0.22, 0.88, -0.14]].forEach(([x, y, z], idx) => {
        const bean = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), edamameMat);
        bean.scale.set(1.35, 0.78, 0.92);
        bean.position.set(x, y, z);
        bean.rotation.y = idx * 0.9;
        group.add(bean);
      });
    }

    // BESPOKE PROTEIN HEROES (Procedural fallback when no real product photo is projected)
    if (!hasRealPhoto && subtype === "salmon") {
      const salmonTex = createSalmonFilletTexture(THREE);
      const filletShape = new THREE.Shape();
      const fw = 0.21, fh = 0.14, fr = 0.045;
      filletShape.moveTo(-fw + fr, -fh);
      filletShape.lineTo(fw - fr, -fh);
      filletShape.quadraticCurveTo(fw, -fh, fw, -fh + fr);
      filletShape.lineTo(fw, fh - fr);
      filletShape.quadraticCurveTo(fw, fh, fw - fr, fh);
      filletShape.lineTo(-fw + fr, fh);
      filletShape.quadraticCurveTo(-fw, fh, -fw, fh - fr);
      filletShape.lineTo(-fw, -fh + fr);
      filletShape.quadraticCurveTo(-fw, -fh, -fw + fr, -fh);

      const filletGeom = normalizeExtrudeUV(
        new THREE.ExtrudeGeometry(filletShape, {
          depth: 0.11,
          bevelEnabled: true,
          bevelSize: 0.032,
          bevelThickness: 0.032,
          bevelSegments: 3
        })
      );
      filletGeom.rotateX(-Math.PI / 2);

      const salmonMat = new THREE.MeshPhysicalMaterial({
        map: salmonTex,
        roughness: 0.22,
        clearcoat: 0.78,
        clearcoatRoughness: 0.14
      });
      const skinMat = new THREE.MeshPhysicalMaterial({ color: 0x3b4248, roughness: 0.42, metalness: 0.22 });

      [[-0.14, 0.97, -0.02, 0.22], [0.14, 0.99, 0.08, -0.36], [-0.02, 0.96, 0.22, 0.58]].forEach(([x, y, z, ry]) => {
        const cutGrp = new THREE.Group();
        const flesh = new THREE.Mesh(filletGeom, salmonMat);
        cutGrp.add(flesh);
        const skin = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.024, 0.26), skinMat);
        skin.position.y = -0.02;
        cutGrp.add(skin);
        cutGrp.position.set(x, y, z);
        cutGrp.rotation.set(0.18, ry, 0.06);
        group.add(cutGrp);
      });

      // 14 Crisp sliced green scallion rings atop teriyaki salmon (1 InstancedMesh draw call)
      const scalCount = 14;
      const scallions = new THREE.InstancedMesh(
        new THREE.TorusGeometry(0.032, 0.011, 8, 14),
        new THREE.MeshPhysicalMaterial({ color: 0x22c55e, roughness: 0.28, clearcoat: 0.55 }),
        scalCount
      );
      const scDummy = new THREE.Object3D();
      for (let i = 0; i < scalCount; i++) {
        const a = i * 2.39996;
        const r = 0.04 + (i % 5) * 0.072;
        scDummy.position.set(Math.cos(a) * r, 1.13 + (i % 2) * 0.015, 0.06 + Math.sin(a) * r);
        scDummy.rotation.set(Math.PI / 2 + (i % 3) * 0.14, a, 0.1);
        scDummy.scale.setScalar(0.85 + (i % 3) * 0.15);
        scDummy.updateMatrix();
        scallions.setMatrixAt(i, scDummy.matrix);
      }
      scallions.instanceMatrix.needsUpdate = true;
      group.add(scallions);

      // 2 Crisp roasted nori seaweed strips fanned at back stoneware rim
      const noriMat = new THREE.MeshPhysicalMaterial({ color: 0x16291e, roughness: 0.62, side: THREE.DoubleSide });
      [[-0.26, 0.96, -0.72, -0.35, -0.22], [0.06, 0.98, -0.76, -0.3, 0.18]].forEach(([x, y, z, rx, rz]) => {
        const nori = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.014), noriMat);
        nori.position.set(x, y, z);
        nori.rotation.set(rx, rz * 0.6, rz);
        group.add(nori);
      });

      // 3 Blush-pink pickled ginger (gari) petals nestled cleanly in open front-center foreground beside salmon
      const gariMat = new THREE.MeshPhysicalMaterial({ color: 0xfb7185, roughness: 0.24, clearcoat: 0.72, side: THREE.DoubleSide });
      [[0.06, 0.98, 0.42, 0.25], [0.16, 0.99, 0.37, 0.95], [0.11, 0.97, 0.48, -0.45]].forEach(([x, y, z, ry]) => {
        const petal = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), gariMat);
        petal.scale.set(1.25, 0.82, 1);
        petal.position.set(x, y, z);
        petal.rotation.set(-0.78, ry, 0.22);
        group.add(petal);
      });

      // Sculpted pale-green wasabi dollop nestled cleanly beside pink gari ginger
      const wasabi = new THREE.Mesh(
        new THREE.ConeGeometry(0.068, 0.082, 14),
        new THREE.MeshStandardMaterial({ color: 0x86c963, roughness: 0.78, bumpMap: grainPbr.bumpMap, bumpScale: 0.018 })
      );
      wasabi.position.set(0.28, 0.96, 0.42);
      wasabi.rotation.set(0.14, 0.4, -0.1);
      group.add(wasabi);

      // 28 Toasted golden & black sesame seeds scattered atop glazed teriyaki salmon (1 InstancedMesh draw call)
      const sesCount = 28;
      const sesMesh = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.016, 6, 6),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.36, clearcoat: 0.42 }),
        sesCount
      );
      const sesDummy = new THREE.Object3D();
      const sesGold = new THREE.Color(0xf6dfad);
      const sesBlack = new THREE.Color(0x1f2421);
      for (let i = 0; i < sesCount; i++) {
        const a = i * 2.39996 + 0.5;
        const r = 0.03 + (i % 7) * 0.045;
        sesDummy.position.set(Math.cos(a) * r, 1.125 + (i % 3) * 0.012, 0.06 + Math.sin(a) * r);
        sesDummy.scale.set(1.5, 0.65, 0.85);
        sesDummy.rotation.set(0.2, a, 0.15);
        sesDummy.updateMatrix();
        sesMesh.setMatrixAt(i, sesDummy.matrix);
        sesMesh.setColorAt(i, i % 3 === 0 ? sesBlack : sesGold);
      }
      sesMesh.instanceMatrix.needsUpdate = true;
      if (sesMesh.instanceColor) sesMesh.instanceColor.needsUpdate = true;
      group.add(sesMesh);

      const lime = createLemonWedgeMesh(THREE, 0.78);
      lime.position.set(-0.38, 0.96, -0.04);
      lime.rotation.set(0.55, 0.9, -0.3);
      group.add(lime);
    } else if (!hasRealPhoto && subtype === "chicken") {
      const grillTex = createGrillMarksTexture(THREE, "#f1d7aa", "rgba(132, 74, 24, 0.58)");
      const medShape = new THREE.Shape();
      medShape.absellipse(0, 0, 0.2, 0.115, 0, Math.PI * 2, false, 0);
      const medGeom = normalizeExtrudeUV(
        new THREE.ExtrudeGeometry(medShape, {
          depth: 0.055,
          bevelEnabled: true,
          bevelSize: 0.022,
          bevelThickness: 0.022,
          bevelSegments: 3
        })
      );
      medGeom.rotateX(-Math.PI / 2);

      const chickMat = new THREE.MeshPhysicalMaterial({
        map: grillTex,
        roughness: 0.4,
        clearcoat: 0.34,
        clearcoatRoughness: 0.28
      });
      for (let i = 0; i < 5; i++) {
        const med = new THREE.Mesh(medGeom, chickMat);
        med.position.set(-0.24 + i * 0.115, 0.92 + (i % 2) * 0.025, 0.08 - i * 0.035);
        med.rotation.set(0.28, 0.35 + i * 0.12, -0.22);
        group.add(med);
      }

      // 4 Golden beveled sourdough croutons with herb crust
      const crShape = new THREE.Shape();
      crShape.moveTo(-0.045, -0.045);
      crShape.lineTo(0.045, -0.045);
      crShape.lineTo(0.045, 0.045);
      crShape.lineTo(-0.045, 0.045);
      crShape.closePath();
      const crGeom = normalizeExtrudeUV(
        new THREE.ExtrudeGeometry(crShape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2 })
      );
      crGeom.rotateX(-Math.PI / 2);
      const croutonMat = new THREE.MeshPhysicalMaterial({
        map: createGrillMarksTexture(THREE, "#d99b4a", "rgba(110, 56, 16, 0.55)"),
        roughness: 0.68
      });
      [[0.04, 0.97, 0.38], [0.2, 0.97, 0.28], [-0.28, 0.99, 0.24], [0.28, 0.99, -0.14]].forEach(([x, y, z], idx) => {
        const cr = new THREE.Mesh(crGeom, croutonMat);
        cr.scale.setScalar(1.22);
        cr.position.set(x, y, z);
        cr.rotation.set(0.24, idx * 0.9, 0.16);
        group.add(cr);
      });

      // 3 Delicate shaved ivory Parmesan ribbons resting cleanly atop seared chicken
      const parmMat = new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.34, clearcoat: 0.28, side: THREE.DoubleSide });
      [[-0.08, 1.07, 0.18, 0.4], [0.16, 1.08, 0.02, -0.7], [-0.22, 1.06, -0.02, 1.2]].forEach(([x, y, z, ry]) => {
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.085, 14, 1, true, 0, Math.PI * 0.8), parmMat);
        sh.position.set(x, y, z);
        sh.rotation.set(Math.PI / 2.2, ry, 0.25);
        group.add(sh);
      });

      // 12 Glossy ruby dried cranberries scattered across kale & chicken (1 InstancedMesh draw call)
      const cranCount = 12;
      const crans = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.042, 10, 8),
        new THREE.MeshPhysicalMaterial({ color: 0x9f1239, roughness: 0.18, clearcoat: 0.86, clearcoatRoughness: 0.12 }),
        cranCount
      );
      const crDummy = new THREE.Object3D();
      for (let i = 0; i < cranCount; i++) {
        const a = i * 2.39996 + 0.9;
        const r = 0.24 + (i % 4) * 0.12;
        crDummy.position.set(Math.cos(a) * r, 0.96 + (i % 2) * 0.025, Math.sin(a) * r);
        crDummy.scale.set(1.25, 0.74, 0.92);
        crDummy.rotation.set(0.25, a, 0.18);
        crDummy.updateMatrix();
        crans.setMatrixAt(i, crDummy.matrix);
      }
      crans.instanceMatrix.needsUpdate = true;
      group.add(crans);

      // Creamy honey-mustard dressing drizzle ribbon weaving cleanly across grilled chicken
      const dressCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, 1.01, 0.18),
        new THREE.Vector3(-0.18, 1.05, -0.04),
        new THREE.Vector3(-0.02, 1.06, 0.15),
        new THREE.Vector3(0.14, 1.05, -0.06),
        new THREE.Vector3(0.3, 1.0, 0.1)
      ]);
      group.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(dressCurve, 28, 0.015, 8, false),
          new THREE.MeshPhysicalMaterial({ color: 0xf6d584, roughness: 0.16, clearcoat: 0.85 })
        )
      );

      const lemon = createLemonWedgeMesh(THREE, 0.72);
      lemon.position.set(-0.34, 0.95, -0.1);
      lemon.rotation.set(0.5, 0.4, -0.25);
      group.add(lemon);
    }

    // 36 Instanced Quinoa / Sesame Seeds hugging curved dish dome (1 single draw call)
    const seedCount = hasRealPhoto ? 20 : 36;
    const seeds = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, clearcoat: 0.35 }),
      seedCount
    );
    const dummy = new THREE.Object3D();
    const seedPalette = [new THREE.Color(0xfef3c7), new THREE.Color(0xd97706), new THREE.Color(0x452f1e)];
    const domeBaseY = hasRealPhoto ? (isShallow ? 0.34 : 0.52) : baseY;
    const domeScaleY = hasRealPhoto ? (isShallow ? 0.34 : 0.46) : (isShallow ? 0.28 : 0.42);
    for (let i = 0; i < seedCount; i++) {
      const r = hasRealPhoto ? (0.48 + ((i * 29) % 36) * 0.01) : (0.12 + ((i * 37) % 68) * 0.01);
      const a = i * 2.39996;
      const frac = Math.min(0.92, r / (moundR * 1.04));
      const surfY = hasRealPhoto
        ? domeBaseY + Math.sqrt(Math.max(0.05, 1 - frac * frac)) * moundR * domeScaleY + 0.014
        : topY + 0.04 + (i % 3) * 0.035;
      dummy.position.set(Math.cos(a) * r, surfY, Math.sin(a) * r);
      dummy.scale.set(1, 0.72, 1.35);
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      seeds.setMatrixAt(i, dummy.matrix);
      seeds.setColorAt(i, seedPalette[i % seedPalette.length]);
    }
    seeds.instanceMatrix.needsUpdate = true;
    if (seeds.instanceColor) seeds.instanceColor.needsUpdate = true;
    group.add(seeds);

    applyShadows(group);
    return group;
  }

  // BUILDER C: Chilled Glass Bottle / Jar / Olive Oil Mist Spray with Sloshing Liquid Physics
  function isWeakDevice() {
    return typeof window !== "undefined" && (window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4));
  }

  function buildBottleModel(THREE, product, subtype = "green", opts = {}) {
    const group = new THREE.Group();
    const useLightGlass = !!(opts.lightGlass || isWeakDevice());
    const isSpray = subtype === "oil_spray";
    const isOil = subtype === "oil" || isSpray;
    const isHoney = subtype === "honey";

    const glassPts = isHoney
      ? [
          new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.56, 0.0),
          new THREE.Vector2(0.62, 0.12), new THREE.Vector2(0.62, 1.05),
          new THREE.Vector2(0.48, 1.24), new THREE.Vector2(0.48, 1.38)
        ]
      : isSpray
      ? [
          new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.4, 0.0),
          new THREE.Vector2(0.46, 0.1), new THREE.Vector2(0.46, 1.18),
          new THREE.Vector2(0.32, 1.44), new THREE.Vector2(0.22, 1.58),
          new THREE.Vector2(0.24, 1.64)
        ]
      : isOil
      ? [
          new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.42, 0.0),
          new THREE.Vector2(0.46, 0.1), new THREE.Vector2(0.46, 1.25),
          new THREE.Vector2(0.22, 1.58), new THREE.Vector2(0.18, 1.88),
          new THREE.Vector2(0.21, 1.94)
        ]
      : [
          new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.48, 0.0),
          new THREE.Vector2(0.54, 0.12), new THREE.Vector2(0.54, 1.26),
          new THREE.Vector2(0.33, 1.63), new THREE.Vector2(0.26, 1.88),
          new THREE.Vector2(0.29, 1.94)
        ];

    const glassCondensePbr = !isOil && !isHoney ? createPBRSurfaceMaps(THREE, "citrus", 5) : null;
    const glassMesh = new THREE.Mesh(
      new THREE.LatheGeometry(glassPts, 44),
      new THREE.MeshPhysicalMaterial({
        color: isSpray ? 0xcce0a3 : (isOil ? 0xe5f0cb : 0xf4fff7),
        roughness: 0.12,
        metalness: 0.02,
        transmission: 0,
        transparent: true,
        opacity: isSpray ? 0.44 : 0.48,
        depthWrite: false,
        ior: 1.45,
        thickness: 0,
        bumpMap: glassCondensePbr ? glassCondensePbr.bumpMap : null,
        bumpScale: glassCondensePbr ? 0.015 : 0,
        roughnessMap: glassCondensePbr ? glassCondensePbr.roughnessMap : null,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.25
      })
    );
    glassMesh.renderOrder = 2;
    group.add(glassMesh);

    const liquidColors = { green: 0x3b8c47, oil: 0xc9a227, oil_spray: 0xb99a1e, honey: 0xd97706, berry: 0xbe185d, citrus: 0xea7317 };
    const liqR = isHoney ? 0.55 : isOil ? 0.4 : 0.475;
    const liqH = isHoney ? 0.92 : isSpray ? 1.04 : isOil ? 1.14 : 1.18;
    const liquidCol = liquidColors[subtype] || 0x3b8c47;
    const smoothieTex = !isOil && !isHoney ? createSmoothieSwirlTexture(THREE, subtype) : null;
    const liquidMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(liqR, liqR * 0.98, liqH, 36),
      new THREE.MeshPhysicalMaterial({
        color: smoothieTex ? 0xffffff : liquidCol,
        map: smoothieTex || null,
        roughness: 0.16,
        clearcoat: 0.78,
        clearcoatRoughness: 0.12,
        transparent: isOil || isHoney,
        opacity: isOil || isHoney ? 0.9 : 0.99
      })
    );
    liquidMesh.position.y = liqH / 2 + 0.08;
    group.add(liquidMesh);

    // Dynamic sloshing liquid meniscus surface (reacts to OrbitControls rotation & bounce)
    const liquidPivot = new THREE.Group();
    liquidPivot.position.y = liqH + 0.078;
    const surfGeom = new THREE.CircleGeometry(liqR * 0.97, 28);
    surfGeom.rotateX(-Math.PI / 2);
    const surfBaseY = new Float32Array(surfGeom.attributes.position.count);
    for (let i = 0; i < surfBaseY.length; i++) {
      surfBaseY[i] = surfGeom.attributes.position.getY(i);
    }
    const surfMesh = new THREE.Mesh(
      surfGeom,
      new THREE.MeshPhysicalMaterial({
        color: liquidCol,
        roughness: 0.08,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        transparent: true,
        opacity: isOil || isHoney ? 0.92 : 0.98
      })
    );
    liquidPivot.add(surfMesh);
    group.add(liquidPivot);

    let foamMesh = null;
    if (!isOil && !isHoney) {
      foamMesh = new THREE.Mesh(
        new THREE.TorusGeometry(liqR * 0.93, 0.036, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xb7e4c7, roughness: 0.48 })
      );
      foamMesh.rotation.x = Math.PI / 2;
      foamMesh.position.y = 0.006;
      liquidPivot.add(foamMesh);

      // 38 Chilled Glass Condensation Water Droplets in 1 InstancedMesh draw call
      const dropCount = 38;
      const drops = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.02, 8, 8),
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.04,
          metalness: 0.05,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.76
        }),
        dropCount
      );
      const dummy = new THREE.Object3D();
      for (let i = 0; i < dropCount; i++) {
        const a = (i * 2.39996) % (Math.PI * 2);
        const y = i % 3 === 0 ? 1.08 + (i % 5) * 0.085 : 0.18 + (i % 8) * 0.15;
        const r = y > 1.26 ? 0.54 - (y - 1.26) * 0.52 : 0.546;
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        const s = 0.6 + (i % 4) * 0.25;
        dummy.scale.set(s, s * 1.3, s * 0.62);
        dummy.lookAt(0, y, 0);
        dummy.updateMatrix();
        drops.setMatrixAt(i, dummy.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
      group.add(drops);

      // 44 Suspended organic chia seeds near glass wall (1 InstancedMesh draw call for 3D parallax depth)
      const chiaCount = 44;
      const chias = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.011, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0x1a261c, roughness: 0.5 }),
        chiaCount
      );
      const cDummy = new THREE.Object3D();
      for (let i = 0; i < chiaCount; i++) {
        const a = (i * 2.39996) % (Math.PI * 2);
        const y = 0.16 + ((i * 37) % 102) * 0.01;
        const r = liqR + 0.008;
        cDummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        cDummy.scale.set(1.2, 0.75, 0.65);
        cDummy.lookAt(0, y, 0);
        cDummy.updateMatrix();
        chias.setMatrixAt(i, cDummy.matrix);
      }
      chias.instanceMatrix.needsUpdate = true;
      group.add(chias);

      // Subtle chilled lower-bottle cold-mist frost condensation band
      const frostBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.542, 0.542, 0.36, 36, 1, true),
        new THREE.MeshPhysicalMaterial({
          color: 0xeefbf2,
          roughness: 0.68,
          transparent: true,
          opacity: 0.14,
          depthWrite: false
        })
      );
      frostBand.position.y = 0.29;
      frostBand.renderOrder = 3;
      group.add(frostBand);

      // Fresh emerald lime wedge & twin mint leaves beside standalone Quick View / Detail bottle
      if (opts.withGarnish) {
        const limeGarnish = createLemonWedgeMesh(THREE, 0.88, true);
        limeGarnish.position.set(0.67, 0.16, 0.34);
        limeGarnish.rotation.set(0.52, -0.58, 0.22);
        group.add(limeGarnish);

        const mintTex = createVeinedLeafTexture(THREE, "#2f8548", "#a7f3d0");
        for (let m = 0; m < 2; m++) {
          const ml = createLeafMesh(THREE, "#2f8548", 0.34, mintTex);
          ml.position.set(0.52 + m * 0.14, 0.08 + m * 0.03, 0.46 - m * 0.08);
          ml.rotation.set(1.24, -0.35 + m * 0.55, 0.26);
          group.add(ml);
        }
      }
    }

    group.userData.liquidRig = {
      pivot: liquidPivot,
      surfMesh,
      surfBaseY,
      radius: liqR,
      viscous: isHoney || isOil
    };

    if (isSpray) {
      // Clear inner dip tube
      const dipTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 1.48, 10),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, roughness: 0.1 })
      );
      dipTube.position.y = 0.84;
      group.add(dipTube);

      // Brushed champagne-gold collar ring
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.245, 0.255, 0.14, 32),
        new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.26, metalness: 0.72, clearcoat: 0.4 })
      );
      collar.position.y = 1.69;
      group.add(collar);

      // Ergonomic forest-green mist atomizer head + spray nozzle orifice
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.205, 0.22, 0.24, 32),
        new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.28, clearcoat: 0.55 })
      );
      head.position.y = 1.88;
      group.add(head);

      const pressPad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24),
        new THREE.MeshPhysicalMaterial({ color: 0xf4f6f0, roughness: 0.36 })
      );
      pressPad.position.set(0, 2.01, -0.01);
      pressPad.rotation.x = -0.14;
      group.add(pressPad);

      const nozzleBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.056, 0.18, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xf4f6f0, roughness: 0.3, clearcoat: 0.5 })
      );
      nozzleBody.rotation.x = Math.PI / 2;
      nozzleBody.position.set(0, 1.9, 0.22);
      group.add(nozzleBody);

      const nozzleTip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.026, 0.03, 14),
        new THREE.MeshStandardMaterial({ color: 0xc9a86a, metalness: 0.75, roughness: 0.25 })
      );
      nozzleTip.rotation.x = Math.PI / 2;
      nozzleTip.position.set(0, 1.9, 0.315);
      group.add(nozzleTip);

      // Subtle brushed-gold chamfer ring framing spray press pad
      const pressRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.168, 0.009, 8, 28),
        new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.22, metalness: 0.8, clearcoat: 0.48 })
      );
      pressRing.rotation.x = Math.PI / 2 - 0.14;
      pressRing.position.set(0, 2.025, -0.01);
      group.add(pressRing);

      // 10 Freeze-frame golden extra-virgin olive oil micro-mist droplets ahead of atomizer tip (1 InstancedMesh draw call)
      const mistCount = 10;
      const mistDrops = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.012, 8, 8),
        new THREE.MeshPhysicalMaterial({ color: 0xfde047, roughness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.78 }),
        mistCount
      );
      const mdDummy = new THREE.Object3D();
      [
        [0.0, 1.90, 0.37, 0.75], [-0.032, 1.92, 0.42, 0.92], [0.036, 1.88, 0.43, 0.85],
        [-0.058, 1.94, 0.48, 0.68], [0.052, 1.93, 0.49, 0.72], [0.008, 1.87, 0.47, 0.8],
        [-0.022, 1.86, 0.52, 0.62], [0.072, 1.90, 0.54, 0.58], [-0.074, 1.89, 0.53, 0.6],
        [0.014, 1.95, 0.55, 0.54]
      ].forEach(([mx, my, mz, ms], idx) => {
        mdDummy.position.set(mx, my, mz);
        mdDummy.scale.set(ms, ms, ms * 1.35);
        mdDummy.updateMatrix();
        mistDrops.setMatrixAt(idx, mdDummy.matrix);
      });
      mistDrops.instanceMatrix.needsUpdate = true;
      group.add(mistDrops);

      // 2 glossy green Spanish olives & olive leaf resting beside spray base
      const oliveMat = new THREE.MeshPhysicalMaterial({ color: 0x6b8e23, roughness: 0.2, clearcoat: 0.82 });
      [[0.62, 0.08, 0.28, 0.4], [0.76, 0.075, 0.14, 1.2]].forEach(([x, y, z, ry]) => {
        const ol = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), oliveMat);
        ol.scale.set(1.25, 0.9, 0.9);
        ol.position.set(x, y, z);
        ol.rotation.y = ry;
        group.add(ol);
      });

      // 20 Suspended refractive golden micro-bubbles inside Extra-Virgin Olive Oil (1 InstancedMesh draw call)
      const oilBubCount = 20;
      const oilBubs = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.017, 8, 8),
        new THREE.MeshPhysicalMaterial({ color: 0xfef08a, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.68 }),
        oilBubCount
      );
      const obDummy = new THREE.Object3D();
      for (let i = 0; i < oilBubCount; i++) {
        const a = i * 2.39996;
        const r = 0.12 + (i % 4) * 0.065;
        const y = 0.24 + ((i * 29) % 78) * 0.01;
        obDummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        obDummy.scale.setScalar(0.6 + (i % 4) * 0.28);
        obDummy.updateMatrix();
        oilBubs.setMatrixAt(i, obDummy.matrix);
      }
      oilBubs.instanceMatrix.needsUpdate = true;
      group.add(oilBubs);

      // Fresh Mediterranean rosemary sprig resting beside the two green olives
      const rosGrp = new THREE.Group();
      const rosStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.016, 0.56, 8),
        new THREE.MeshStandardMaterial({ color: 0x5d4b32, roughness: 0.8 })
      );
      rosStem.rotation.z = Math.PI / 2;
      rosGrp.add(rosStem);
      const needleMat = new THREE.MeshPhysicalMaterial({ color: 0x2d6a4f, roughness: 0.42, clearcoat: 0.35 });
      for (let n = 0; n < 10; n++) {
        const side = n % 2 === 0 ? 1 : -1;
        const needle = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.11, 4, 6), needleMat);
        needle.position.set(-0.2 + n * 0.045, 0.018, side * 0.045);
        needle.rotation.set(side * 0.9, 0.3, Math.PI / 2.6);
        rosGrp.add(needle);
      }
      rosGrp.position.set(0.62, 0.055, 0.44);
      rosGrp.rotation.y = 0.48;
      group.add(rosGrp);
    } else {
      const capY = isHoney ? 1.44 : isOil ? 2.02 : 2.03;
      const capR = isHoney ? 0.5 : isOil ? 0.21 : 0.295;
      const capH = isHoney ? 0.2 : isOil ? 0.22 : 0.23;
      const woodCapTex = createWoodGrainTexture(THREE, "#cfa674", "#9e7343");
      const woodTopTex = createBambooCapTopTexture(THREE, "#d4aa78", "#9e7343");
      const woodPbr = createPBRSurfaceMaps(THREE, "wood", 2);
      const capMat = isOil
        ? new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.28, metalness: 0.45, clearcoat: 0.5 })
        : [
            new THREE.MeshPhysicalMaterial({
              map: woodCapTex,
              bumpMap: woodPbr.bumpMap,
              bumpScale: 0.012,
              roughnessMap: woodPbr.roughnessMap,
              roughness: 0.56,
              clearcoat: 0.2
            }),
            new THREE.MeshPhysicalMaterial({
              map: woodTopTex,
              bumpMap: woodPbr.bumpMap,
              bumpScale: 0.01,
              roughness: 0.52,
              clearcoat: 0.24
            }),
            new THREE.MeshPhysicalMaterial({ map: woodCapTex, roughness: 0.58 })
          ];
      const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(capR * 0.96, capR, capH, 36), capMat);
      capMesh.position.y = capY;
      group.add(capMesh);

      // Signature NourishBitfe brushed champagne-gold neck collar + recessed top bevel inlay ring on bamboo cap
      if (!isOil) {
        const neckCollar = new THREE.Mesh(
          new THREE.CylinderGeometry(capR * 0.985, capR * 1.01, 0.044, 36),
          new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.24, metalness: 0.78, clearcoat: 0.48 })
        );
        neckCollar.position.y = capY - capH * 0.5 - 0.02;
        group.add(neckCollar);

        const capGoldRing = new THREE.Mesh(
          new THREE.TorusGeometry(capR * 0.85, 0.0085, 10, 36),
          new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.22, metalness: 0.82, clearcoat: 0.52 })
        );
        capGoldRing.rotation.x = Math.PI / 2;
        capGoldRing.position.y = capY + capH * 0.502;
        group.add(capGoldRing);
      }

      // Artisanal braided hemp twine neck wrap + embossed amber-crimson wax seal medallion on Wild Honey jar
      if (isHoney) {
        const twineMat = new THREE.MeshStandardMaterial({ color: 0xb08a58, roughness: 0.92 });
        for (let tw = 0; tw < 2; tw++) {
          const coil = new THREE.Mesh(new THREE.TorusGeometry(capR * 1.02, 0.016, 8, 34), twineMat);
          coil.rotation.x = Math.PI / 2;
          coil.position.y = capY - capH * 0.5 - 0.056 - tw * 0.026;
          group.add(coil);
        }
        const waxSeal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.088, 0.095, 0.024, 18),
          new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.26, clearcoat: 0.72, clearcoatRoughness: 0.18 })
        );
        waxSeal.rotation.set(Math.PI / 2, 0, -0.25);
        waxSeal.position.set(0.28, capY - capH * 0.5 - 0.09, capR * 0.94);
        group.add(waxSeal);
      }

      // Bespoke Honeywood Grooved Dipper Stick + glistening golden amber honey droplet beside Honey jar
      if (isHoney && opts.withGarnish !== false) {
        const dipGrp = new THREE.Group();
        const dipMat = new THREE.MeshPhysicalMaterial({ map: woodCapTex, roughness: 0.48, clearcoat: 0.32 });
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.86, 14), dipMat);
        stick.rotation.z = Math.PI / 2;
        dipGrp.add(stick);
        for (let r = 0; r < 5; r++) {
          const groove = new THREE.Mesh(new THREE.TorusGeometry(0.068 - Math.abs(r - 2) * 0.011, 0.018, 8, 18), dipMat);
          groove.rotation.y = Math.PI / 2;
          groove.position.x = 0.26 + r * 0.042;
          dipGrp.add(groove);
        }
        const drop = new THREE.Mesh(
          new THREE.SphereGeometry(0.056, 14, 12),
          new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.88 })
        );
        drop.scale.set(1.15, 0.72, 0.95);
        drop.position.set(0.35, -0.045, 0.02);
        dipGrp.add(drop);
        dipGrp.position.set(0.76, 0.088, 0.36);
        dipGrp.rotation.y = -0.58;
        group.add(dipGrp);
      }

      // Cold-Pressed Olive Oil companion bubbles + glossy green Mediterranean olives
      if (isOil && !isSpray) {
        const oBubCount = 20;
        const oBubs = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.017, 8, 8),
          new THREE.MeshPhysicalMaterial({ color: 0xfef08a, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.66 }),
          oBubCount
        );
        const od = new THREE.Object3D();
        for (let i = 0; i < oBubCount; i++) {
          const a = i * 2.39996;
          const r = 0.11 + (i % 4) * 0.06;
          const y = 0.24 + ((i * 31) % 82) * 0.01;
          od.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          od.scale.setScalar(0.6 + (i % 4) * 0.26);
          od.updateMatrix();
          oBubs.setMatrixAt(i, od.matrix);
        }
        oBubs.instanceMatrix.needsUpdate = true;
        group.add(oBubs);

        if (opts.withGarnish !== false) {
          const oliveMat = new THREE.MeshPhysicalMaterial({ color: 0x6b8e23, roughness: 0.2, clearcoat: 0.82 });
          [[0.62, 0.08, 0.28, 0.4], [0.76, 0.075, 0.14, 1.2]].forEach(([x, y, z, ry]) => {
            const ol = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 12), oliveMat);
            ol.scale.set(1.25, 0.9, 0.9);
            ol.position.set(x, y, z);
            ol.rotation.y = ry;
            group.add(ol);
          });
        }
      }
    }

    const labelR = isHoney ? 0.625 : isOil ? 0.466 : 0.546;
    const labelH = isHoney ? 0.62 : isSpray ? 0.64 : 0.72;
    const labelY = isHoney ? 0.58 : isSpray ? 0.62 : 0.68;
    const accentHex = isOil ? "#854d0e" : "#234d38";
    const labelTex = createCurvedBottleLabelTexture(THREE, product, accentHex);
    const labelMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(labelR, labelR, labelH, 40, 1, true, -Math.PI * 0.65, Math.PI * 1.3),
      new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.48, side: THREE.DoubleSide })
    );
    labelMesh.position.y = labelY;
    labelMesh.rotation.y = 0;
    group.add(labelMesh);

    // Back-side curved Nutrition Facts & EAN-13 Barcode label centered on 180 deg (-Z)
    const backLabelTex = createCurvedBackLabelTexture(THREE, product, accentHex);
    const backLabelMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(labelR, labelR, labelH * 0.92, 28, 1, true, Math.PI * 0.72, Math.PI * 0.56),
      new THREE.MeshPhysicalMaterial({ map: backLabelTex, roughness: 0.48, side: THREE.DoubleSide })
    );
    backLabelMesh.position.y = labelY;
    backLabelMesh.rotation.y = 0;
    group.add(backLabelMesh);

    // Subtle GLSL refractive glass caustic halo cast onto turntable / board around bottle foot
    const causticHex = isHoney ? 0xf59e0b : isOil ? 0xeab308 : (subtype === "berry" ? 0xf43f5e : subtype === "citrus" ? 0xfb923c : 0x4ade80);
    const bottleCaustic = createGlassCausticRingMesh(THREE, causticHex, labelR);
    group.add(bottleCaustic.mesh);
    group.userData.causticUniforms = bottleCaustic.uniforms;

    applyShadows(group);
    bottleCaustic.mesh.castShadow = false;
    bottleCaustic.mesh.receiveShadow = false;
    return group;
  }

  // BUILDER D: Crystal Apothecary Jar (Instanced Roasted Almonds or Sparkling Stevia Crystals)
  function buildSnackJarModel(THREE, product, subtype = "almonds", opts = {}) {
    const group = new THREE.Group();
    const useLightGlass = !!(opts.lightGlass || isWeakDevice());
    const isStevia = subtype === "stevia";

    // Glass jar silhouette
    const jarPts = [
      new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.64, 0.12), new THREE.Vector2(0.64, 1.18),
      new THREE.Vector2(0.54, 1.32), new THREE.Vector2(0.52, 1.44)
    ];
    const jarGlassMesh = new THREE.Mesh(
      new THREE.LatheGeometry(jarPts, 44),
      new THREE.MeshPhysicalMaterial({
        color: 0xf8fffb,
        roughness: 0.12,
        metalness: 0.02,
        transmission: 0,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        ior: 1.45,
        thickness: 0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.2
      })
    );
    jarGlassMesh.renderOrder = 2;
    group.add(jarGlassMesh);

    if (isStevia) {
      // Sparkling crystalline white Erythritol & Stevia sugar mound inside jar
      const crystalPbr = createPBRSurfaceMaps(THREE, "pebble", 6);
      const sugarBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.57, 0.56, 0.96, 36),
        new THREE.MeshPhysicalMaterial({
          color: 0xfbfdf8,
          roughness: 0.24,
          bumpMap: crystalPbr.bumpMap,
          bumpScale: 0.022,
          clearcoat: 0.85,
          clearcoatRoughness: 0.16
        })
      );
      sugarBody.position.y = 0.54;
      group.add(sugarBody);

      // 28 Sparkling Erythritol octahedral crystal prism facets glistening on top & rim (1 InstancedMesh draw call)
      const crysCount = 28;
      const crystals = new THREE.InstancedMesh(
        new THREE.OctahedronGeometry(0.032, 0),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.04 }),
        crysCount
      );
      const crDummy = new THREE.Object3D();
      for (let i = 0; i < crysCount; i++) {
        const a = i * 2.39996;
        const onTop = i < 16;
        const r = onTop ? 0.08 + ((i * 29) % 44) * 0.01 : 0.555;
        const y = onTop ? 1.03 + (i % 3) * 0.014 : 0.24 + ((i * 41) % 72) * 0.01;
        crDummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        crDummy.rotation.set(i * 0.7, a, i * 0.4);
        crDummy.scale.setScalar(0.75 + (i % 4) * 0.22);
        crDummy.updateMatrix();
        crystals.setMatrixAt(i, crDummy.matrix);
      }
      crystals.instanceMatrix.needsUpdate = true;
      group.add(crystals);

      // Fresh green Stevia botanical garnish + miniature bamboo tasting scoop with sparkling erythritol crystals
      const steviaTex = createVeinedLeafTexture(THREE, "#3b8c47", "#a7f3d0");
      for (let i = 0; i < 2; i++) {
        const sl = createLeafMesh(THREE, "#3b8c47", 0.36, steviaTex);
        sl.position.set(0.62 + i * 0.12, 0.09 + i * 0.04, 0.34 - i * 0.12);
        sl.rotation.set(1.18, -0.5 + i * 0.4, 0.35);
        group.add(sl);
      }

      // Miniature carved walnut-olivewood tasting spoon resting in foreground beside jar foot (pops crisply on frosted ceramic plinth)
      const scoopGrp = new THREE.Group();
      const scoopWoodMat = new THREE.MeshPhysicalMaterial({
        color: 0x8b5a2b,
        roughness: 0.42,
        clearcoat: 0.28,
        clearcoatRoughness: 0.38
      });
      const scoopBowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.135, 22, 16, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54),
        scoopWoodMat
      );
      scoopBowl.scale.set(1.02, 0.68, 1.28);
      scoopBowl.position.set(0, 0.09, 0.18);
      scoopGrp.add(scoopBowl);

      const scoopHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.02, 0.5, 14),
        scoopWoodMat
      );
      scoopHandle.rotation.x = Math.PI / 2 - 0.14;
      scoopHandle.position.set(0, 0.115, -0.14);
      scoopGrp.add(scoopHandle);

      // Sparkling white erythritol sugar heap nestled inside wooden scoop bowl
      const scoopHeap = new THREE.Mesh(
        new THREE.SphereGeometry(0.112, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshPhysicalMaterial({
          color: 0xfdfefb,
          roughness: 0.2,
          bumpMap: crystalPbr.bumpMap,
          bumpScale: 0.022,
          clearcoat: 0.92,
          clearcoatRoughness: 0.14
        })
      );
      scoopHeap.scale.set(0.96, 0.66, 1.18);
      scoopHeap.position.set(0, 0.092, 0.18);
      scoopGrp.add(scoopHeap);

      scoopGrp.position.set(-0.32, 0.01, 0.74);
      scoopGrp.rotation.y = 1.18;
      group.add(scoopGrp);

      // 10 Instanced scattered sparkling erythritol granules on turntable beside scoop (1 draw call)
      const looseGranules = new THREE.InstancedMesh(
        new THREE.OctahedronGeometry(0.022, 0),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.06, metalness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.04 }),
        10
      );
      const lgDummy = new THREE.Object3D();
      [
        [-0.08, 0.018, 0.78], [0.04, 0.016, 0.82], [-0.18, 0.016, 0.85], [0.16, 0.017, 0.79],
        [-0.44, 0.016, 0.64], [0.28, 0.018, 0.74], [-0.26, 0.017, 0.68], [0.46, 0.017, 0.58],
        [0.36, 0.016, 0.66], [0.54, 0.017, 0.52]
      ].forEach(([gx, gy, gz], idx) => {
        lgDummy.position.set(gx, gy, gz);
        lgDummy.rotation.set(idx * 0.8, idx * 1.1, idx * 0.5);
        lgDummy.scale.setScalar(0.7 + (idx % 3) * 0.24);
        lgDummy.updateMatrix();
        looseGranules.setMatrixAt(idx, lgDummy.matrix);
      });
      looseGranules.instanceMatrix.needsUpdate = true;
      group.add(looseGranules);
    } else {
      // Dense 64-almond packed crystal jar (1 InstancedMesh draw call) — zero smooth inner cylinder visible!
      const almTex = createAlmondSkinTexture(THREE);
      const almPbr = createPBRSurfaceMaps(THREE, "pebble", 3);
      const almMat = new THREE.MeshPhysicalMaterial({
        map: almTex,
        bumpMap: almPbr.bumpMap,
        bumpScale: 0.02,
        roughness: 0.5,
        clearcoat: 0.24
      });

      // Compact textured dark-roast inner shadow core hidden behind dense overlapping almonds
      const coreFill = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.86, 20),
        new THREE.MeshStandardMaterial({ map: almTex, color: 0x6b3b18, roughness: 0.86 })
      );
      coreFill.position.y = 0.52;
      group.add(coreFill);

      const almCount = 64;
      const almGeom = new THREE.SphereGeometry(0.118, 14, 12);
      almGeom.scale(0.7, 1.38, 0.54);
      const almonds = new THREE.InstancedMesh(almGeom, almMat, almCount);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < almCount; i++) {
        if (i < 55) {
          const layer = Math.floor(i / 11);
          const idx = i % 11;
          const ang = (idx / 11) * Math.PI * 2 + layer * 0.31;
          const r = 0.42 + (idx % 2) * 0.045;
          const y = 0.19 + layer * 0.21 + (idx % 2) * 0.035;
          dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
          dummy.rotation.set(0.32 + (i % 4) * 0.36, ang + 0.45, (i % 2 ? 0.52 : -0.52));
          dummy.scale.setScalar(0.95 + (i % 3) * 0.08);
        } else {
          const ti = i - 55;
          const ang = ti * 2.39996;
          const r = 0.06 + (ti % 3) * 0.11;
          dummy.position.set(Math.cos(ang) * r, 1.04 + (ti % 2) * 0.04, Math.sin(ang) * r);
          dummy.rotation.set(1.15, ang, 0.4);
          dummy.scale.setScalar(0.96);
        }
        dummy.updateMatrix();
        almonds.setMatrixAt(i, dummy.matrix);
      }
      almonds.instanceMatrix.needsUpdate = true;
      group.add(almonds);

      // 3 loose roasted almonds resting beside jar on turntable
      [[0.74, 0.07, 0.32, 0.4], [0.88, 0.06, 0.16, 1.3], [0.68, 0.06, 0.48, -0.6]].forEach(([x, y, z, ry]) => {
        const loose = new THREE.Mesh(almGeom, almMat);
        loose.scale.setScalar(0.85);
        loose.position.set(x, y, z);
        loose.rotation.set(Math.PI / 2, ry, 0.2);
        group.add(loose);
      });
    }

    // Laser-etched Bamboo wood-grain screw lid (brand seal visible in Top-down preset)
    const woodTex = createWoodGrainTexture(THREE, "#d4aa78", "#a17544");
    const woodTopTex = createBambooCapTopTexture(THREE, "#d6ae7c", "#a17544");
    const woodPbr = createPBRSurfaceMaps(THREE, "wood", 2);
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.56, 0.22, 40),
      [
        new THREE.MeshPhysicalMaterial({
          map: woodTex,
          bumpMap: woodPbr.bumpMap,
          bumpScale: 0.012,
          roughnessMap: woodPbr.roughnessMap,
          roughness: 0.54,
          clearcoat: 0.22
        }),
        new THREE.MeshPhysicalMaterial({
          map: woodTopTex,
          bumpMap: woodPbr.bumpMap,
          bumpScale: 0.01,
          roughness: 0.5,
          clearcoat: 0.26
        }),
        new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.58 })
      ]
    );
    lid.position.y = 1.52;
    group.add(lid);

    // Recessed brushed champagne-gold top bevel inlay ring framing laser-etched bamboo lid seal
    const lidGoldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.495, 0.011, 10, 44),
      new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.22, metalness: 0.82, clearcoat: 0.52 })
    );
    lidGoldRing.rotation.x = Math.PI / 2;
    lidGoldRing.position.y = 1.632;
    group.add(lidGoldRing);

    // Signature brushed champagne-gold tamper neck band matching Protein Canister & Olive Oil family
    const jarCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.548, 0.556, 0.042, 40),
      new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.24, metalness: 0.78, clearcoat: 0.48 })
    );
    jarCollar.position.y = 1.392;
    group.add(jarCollar);

    // Curved Retina organic label
    const jarAccent = isStevia ? "#15803d" : "#92400e";
    const labelTex = createCurvedBottleLabelTexture(THREE, product, jarAccent);
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.648, 0.648, 0.58, 40, 1, true, -Math.PI * 0.62, Math.PI * 1.24),
      new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.46, side: THREE.DoubleSide })
    );
    label.position.y = 0.64;
    label.rotation.y = 0;
    group.add(label);

    // Back-side curved Nutrition Facts & EAN-13 Barcode label centered on 180 deg (-Z)
    const backJarTex = createCurvedBackLabelTexture(THREE, product, jarAccent);
    const backJarLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.648, 0.648, 0.54, 28, 1, true, Math.PI * 0.72, Math.PI * 0.56),
      new THREE.MeshPhysicalMaterial({ map: backJarTex, roughness: 0.46, side: THREE.DoubleSide })
    );
    backJarLabel.position.y = 0.64;
    backJarLabel.rotation.y = 0;
    group.add(backJarLabel);

    // Subtle GLSL refractive glass caustic halo cast beneath crystal apothecary jar
    const jarCaustic = createGlassCausticRingMesh(THREE, isStevia ? 0x6ee7b7 : 0xf59e0b, 0.64);
    group.add(jarCaustic.mesh);
    group.userData.causticUniforms = jarCaustic.uniforms;

    applyShadows(group);
    jarCaustic.mesh.castShadow = false;
    jarCaustic.mesh.receiveShadow = false;
    return group;
  }

  // BUILDER D2: Artisan Ribbed-Cap Plant Protein Canister + 3D Measuring Scoop
  function buildCanisterModel(THREE, product) {
    const group = new THREE.Group();
    const tubPts = [
      new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.62, 0.0),
      new THREE.Vector2(0.68, 0.09), new THREE.Vector2(0.68, 1.34),
      new THREE.Vector2(0.6, 1.48), new THREE.Vector2(0.58, 1.56)
    ];
    group.add(
      new THREE.Mesh(
        new THREE.LatheGeometry(tubPts, 44),
        new THREE.MeshPhysicalMaterial({ color: 0xf4f6ef, roughness: 0.34, clearcoat: 0.36, clearcoatRoughness: 0.28 })
      )
    );

    // Champagne-gold metallic tamper neck band
    const goldBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.605, 0.612, 0.055, 40),
      new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.24, metalness: 0.78, clearcoat: 0.45 })
    );
    goldBand.position.y = 1.53;
    group.add(goldBand);

    // Forest-green screw lid + embossed champagne-gold top emblem + 24 InstancedMesh tactile grip ribs
    const lidMat = new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.3, metalness: 0.06, clearcoat: 0.52 });
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.62, 0.25, 40), lidMat);
    lid.position.y = 1.68;
    group.add(lid);

    const lidTopSeal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.43, 0.016, 36),
      new THREE.MeshPhysicalMaterial({
        map: createBambooCapTopTexture(THREE, "#d9be89", "#b79558"),
        roughness: 0.32,
        metalness: 0.58,
        clearcoat: 0.42
      })
    );
    lidTopSeal.position.y = 1.81;
    group.add(lidTopSeal);

    const ribCount = 24;
    const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.19, 0.032), lidMat, ribCount);
    const rDummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i++) {
      const a = (i / ribCount) * Math.PI * 2;
      rDummy.position.set(Math.cos(a) * 0.618, 1.68, Math.sin(a) * 0.618);
      rDummy.rotation.set(0, -a, 0);
      rDummy.updateMatrix();
      ribs.setMatrixAt(i, rDummy.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    group.add(ribs);

    const labelTex = createCurvedBottleLabelTexture(THREE, product, "#234d38");
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.688, 0.688, 1.04, 44, 1, true, -Math.PI * 0.65, Math.PI * 1.3),
      new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.44, side: THREE.DoubleSide })
    );
    label.position.y = 0.74;
    label.rotation.y = 0;
    group.add(label);

    // Back-side curved Nutrition Facts & EAN-13 Barcode label centered on 180 deg (-Z)
    const backCanisterTex = createCurvedBackLabelTexture(THREE, product, "#234d38");
    const backCanisterLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.688, 0.688, 0.96, 28, 1, true, Math.PI * 0.72, Math.PI * 0.56),
      new THREE.MeshPhysicalMaterial({ map: backCanisterTex, roughness: 0.44, side: THREE.DoubleSide })
    );
    backCanisterLabel.position.y = 0.74;
    backCanisterLabel.rotation.y = 0;
    group.add(backCanisterLabel);

    // Brushed champagne-gold decorative foot accent ring around canister base
    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.682, 0.01, 8, 48),
      new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.24, metalness: 0.78, clearcoat: 0.48 })
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.11;
    group.add(baseRing);

    // Resting 3D sage-green measuring scoop filled with creamy plant protein powder beside tub
    const scoopGrp = new THREE.Group();
    const scoopCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.13, 0.18, 22),
      new THREE.MeshPhysicalMaterial({ color: 0x2e6445, roughness: 0.34, clearcoat: 0.45 })
    );
    scoopCup.position.y = 0.09;
    scoopGrp.add(scoopCup);
    // Beveled lip rim + embossed gold measurement graduation ring on scoop
    const scoopLip = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.011, 8, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.28, clearcoat: 0.6 })
    );
    scoopLip.rotation.x = Math.PI / 2;
    scoopLip.position.y = 0.18;
    scoopGrp.add(scoopLip);
    const scoopGrad = new THREE.Mesh(
      new THREE.TorusGeometry(0.146, 0.005, 6, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.26, metalness: 0.75 })
    );
    scoopGrad.rotation.x = Math.PI / 2;
    scoopGrad.position.y = 0.1;
    scoopGrp.add(scoopGrad);
    const powderMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.148, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.92 })
    );
    powderMound.scale.set(1, 0.65, 1);
    powderMound.position.y = 0.16;
    scoopGrp.add(powderMound);
    const scoopHandle = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.028, 0.055),
      new THREE.MeshPhysicalMaterial({ color: 0x2e6445, roughness: 0.34, clearcoat: 0.45 })
    );
    scoopHandle.position.set(0.24, 0.15, 0);
    scoopHandle.rotation.z = 0.12;
    scoopGrp.add(scoopHandle);
    scoopGrp.position.set(0.84, 0.01, 0.36);
    scoopGrp.rotation.y = -0.58;
    group.add(scoopGrp);

    // 14 Velvety plant-protein powder crumbs scattered naturally around scoop on turntable (1 InstancedMesh draw call)
    const crumbCount = 14;
    const crumbs = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.024, 0),
      new THREE.MeshStandardMaterial({ color: 0xf1e5cb, roughness: 0.94 }),
      crumbCount
    );
    const crDummy = new THREE.Object3D();
    for (let i = 0; i < crumbCount; i++) {
      const a = i * 2.39996;
      const r = 0.14 + (i % 4) * 0.055;
      crDummy.position.set(0.76 + Math.cos(a) * r, 0.015, 0.36 + Math.sin(a) * r);
      crDummy.scale.set(1.1 + (i % 3) * 0.25, 0.45, 0.9 + (i % 2) * 0.3);
      crDummy.rotation.set(0, a, 0);
      crDummy.updateMatrix();
      crumbs.setMatrixAt(i, crDummy.matrix);
    }
    crumbs.instanceMatrix.needsUpdate = true;
    group.add(crumbs);

    applyShadows(group);
    return group;
  }

  // BUILDER E: Gusseted Kraft Zip Pouch with Fibrous Kraft PBR Bump + Roughness Maps
  function buildKraftPouchModel(THREE, product) {
    const group = new THREE.Group();
    const kraftPbr = createPBRSurfaceMaps(THREE, "kraft", 4);

    const width = 1.48;
    const height = 1.9;
    const depth = 0.54;
    const geom = new THREE.BoxGeometry(width, height, depth, 16, 20, 10);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      const ny = (y + height / 2) / height;
      const nx = x / (width / 2);

      const zScale = 1.0 - Math.pow(ny, 1.5) * 0.85;
      const pillow = Math.cos(nx * Math.PI * 0.48) * 0.095 * (1 - ny * 0.68);
      const sideGusset = Math.abs(nx) > 0.92 ? -Math.cos((z / (depth / 2)) * Math.PI * 0.5) * 0.045 * (1 - ny) : 0;
      z = z * zScale + Math.sign(z) * pillow;
      x = x * (1 - Math.pow(Math.abs(ny - 0.5) * 2, 6) * 0.025) + Math.sign(x) * sideGusset;

      pos.setXYZ(i, x, y + height / 2, z);
    }
    geom.computeVertexNormals();

    const kraftMat = new THREE.MeshPhysicalMaterial({
      color: 0xc29c68,
      roughness: 0.88,
      roughnessMap: kraftPbr.roughnessMap,
      bumpMap: kraftPbr.bumpMap,
      bumpScale: 0.02
    });

    const frontTex = createKraftPouchFrontTexture(THREE, product);
    const frontMat = new THREE.MeshPhysicalMaterial({
      map: frontTex,
      roughness: 0.7,
      bumpMap: kraftPbr.bumpMap,
      bumpScale: 0.009,
      clearcoat: 0.05,
      clearcoatRoughness: 0.65
    });

    const backTex = createKraftPouchBackTexture(THREE, product);
    const backMat = new THREE.MeshPhysicalMaterial({
      map: backTex,
      roughness: 0.72,
      bumpMap: kraftPbr.bumpMap,
      bumpScale: 0.01,
      clearcoat: 0.05,
      clearcoatRoughness: 0.65
    });

    // Bespoke 256x1024 Kraft Side-Gusset Organic Brand Print (visible at 90° & 270° orbit)
    let sideTex = _sharedTexCache.kraftSide;
    if (!sideTex) {
      const sc = document.createElement("canvas");
      sc.width = 256;
      sc.height = 1024;
      const sctx = sc.getContext("2d");
      const sg = sctx.createLinearGradient(0, 0, 256, 1024);
      sg.addColorStop(0, "#cfa977");
      sg.addColorStop(0.5, "#bd9460");
      sg.addColorStop(1, "#aa804d");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 256, 1024);
      // Subtle center gusset crease shadow
      const crease = sctx.createLinearGradient(96, 0, 160, 0);
      crease.addColorStop(0, "rgba(72, 48, 22, 0)");
      crease.addColorStop(0.5, "rgba(72, 48, 22, 0.22)");
      crease.addColorStop(1, "rgba(72, 48, 22, 0)");
      sctx.fillStyle = crease;
      sctx.fillRect(96, 0, 64, 1024);
      // Vertical botanical stripe & brand stamp
      sctx.fillStyle = "rgba(35, 77, 56, 0.86)";
      sctx.fillRect(114, 170, 28, 684);
      sctx.save();
      sctx.translate(128, 512);
      sctx.rotate(-Math.PI / 2);
      sctx.fillStyle = "#f0fdf4";
      sctx.font = "800 18px Inter, sans-serif";
      sctx.textAlign = "center";
      sctx.textBaseline = "middle";
      sctx.fillText("NOURISHBITFE ORGANICS  ·  100% CLEAN  ·  ECO POUCH", 0, 0);
      sctx.restore();
      sideTex = markSharedTex(new THREE.CanvasTexture(sc));
      sideTex.colorSpace = THREE.SRGBColorSpace;
      _sharedTexCache.kraftSide = sideTex;
    }
    const sideMat = new THREE.MeshPhysicalMaterial({
      map: sideTex,
      roughness: 0.82,
      roughnessMap: kraftPbr.roughnessMap,
      bumpMap: kraftPbr.bumpMap,
      bumpScale: 0.016
    });

    group.add(new THREE.Mesh(geom, [sideMat, sideMat, kraftMat, kraftMat, frontMat, backMat]));

    const zipBar = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.94, 0.032, 0.12),
      new THREE.MeshPhysicalMaterial({ color: 0xcab089, roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.24 })
    );
    zipBar.position.set(0, height - 0.21, 0);
    group.add(zipBar);

    // 28 Embossed Vertical Heat-Seal Crimp Ridges along top kraft header (1 InstancedMesh draw call)
    const crimpCount = 28;
    const crimps = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.016, 0.088, 0.098),
      new THREE.MeshPhysicalMaterial({ color: 0xa68052, roughness: 0.62, clearcoat: 0.16 }),
      crimpCount
    );
    const crDummy = new THREE.Object3D();
    for (let i = 0; i < crimpCount; i++) {
      const tx = -width * 0.445 + (i / (crimpCount - 1)) * (width * 0.89);
      crDummy.position.set(tx, height - 0.048, 0);
      crDummy.updateMatrix();
      crimps.setMatrixAt(i, crDummy.matrix);
    }
    crimps.instanceMatrix.needsUpdate = true;
    group.add(crimps);

    // 3D Die-Cut Side Tear Notches + centered retail hang-hole eyelet on top kraft seal
    const notchMat = new THREE.MeshStandardMaterial({ color: 0x7c5c36, roughness: 0.85 });
    [-1, 1].forEach((side) => {
      const notch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 0.085), notchMat);
      notch.position.set(side * (width * 0.49), height - 0.13, 0);
      group.add(notch);
    });
    const hangEyelet = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.011, 8, 22),
      new THREE.MeshPhysicalMaterial({ color: 0x8d693f, roughness: 0.56, clearcoat: 0.22 })
    );
    hangEyelet.position.set(0, height - 0.095, 0.052);
    group.add(hangEyelet);

    // Scattered 3D Crunchy Golden Granola Clusters & Green Pumpkin Seeds beside & in front of pouch base (1 InstancedMesh draw call)
    const clusterCount = 22;
    const clusters = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.058, 1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }),
      clusterCount
    );
    const cDummy = new THREE.Object3D();
    const cPalette = [
      new THREE.Color(0xd4a056),
      new THREE.Color(0xc2863e),
      new THREE.Color(0xe6be7a),
      new THREE.Color(0x5a8c44),
      new THREE.Color(0x9f1239)
    ];
    for (let i = 0; i < clusterCount; i++) {
      let ox, oz;
      if (i < 16) {
        const side = i < 10 ? 1 : -1;
        const idx = i < 10 ? i : i - 10;
        ox = side * (0.76 + (idx % 4) * 0.085);
        oz = 0.22 + ((idx * 37) % 10) * 0.035 - 0.12;
      } else {
        const fi = i - 16;
        ox = -0.44 + fi * 0.18 + (fi % 2 ? 0.04 : -0.03);
        oz = 0.48 + (fi % 3) * 0.065;
      }
      const isSeed = i % 5 === 3;
      const isCran = i % 5 === 4;
      cDummy.position.set(ox, isSeed ? 0.022 : (isCran ? 0.036 : 0.048), oz);
      cDummy.scale.set(
        isSeed ? 1.25 : (isCran ? 0.85 : 0.9 + (i % 3) * 0.22),
        isSeed ? 0.35 : (isCran ? 0.52 : 0.68),
        isSeed ? 0.72 : (isCran ? 1.05 : 0.88)
      );
      cDummy.rotation.set(i * 0.5, i * 1.1, i * 0.3);
      cDummy.updateMatrix();
      clusters.setMatrixAt(i, cDummy.matrix);
      clusters.setColorAt(i, cPalette[i % cPalette.length]);
    }
    clusters.instanceMatrix.needsUpdate = true;
    if (clusters.instanceColor) clusters.instanceColor.needsUpdate = true;
    group.add(clusters);

    // 3 Glossy whole roasted almonds resting in foreground granola spill
    const pouchAlmTex = createAlmondSkinTexture(THREE);
    const pouchAlmMat = new THREE.MeshPhysicalMaterial({ map: pouchAlmTex, roughness: 0.46, clearcoat: 0.28 });
    const pouchAlmGeom = new THREE.SphereGeometry(0.088, 14, 12);
    pouchAlmGeom.scale(0.68, 1.35, 0.52);
    [[-0.28, 0.046, 0.56, 0.7], [0.22, 0.046, 0.58, -0.9], [0.46, 0.046, 0.52, 0.35]].forEach(([ax, ay, az, ary]) => {
      const alm = new THREE.Mesh(pouchAlmGeom, pouchAlmMat);
      alm.position.set(ax, ay, az);
      alm.rotation.set(Math.PI / 2, ary, 0.15);
      group.add(alm);
    });

    applyShadows(group);
    return group;
  }

  function buildProceduralFood(THREE, product, opts = {}) {
    const cls = classifyFood(product);
    if (cls.type === "fruit") return buildFruitModel(THREE, cls.subtype);
    if (cls.type === "bowl") return buildSaladBowlModel(THREE, cls.subtype, product);
    if (cls.type === "bottle") return buildBottleModel(THREE, product, cls.subtype, opts);
    if (cls.type === "jar") return buildSnackJarModel(THREE, product, cls.subtype, opts);
    if (cls.type === "canister") return buildCanisterModel(THREE, product);
    return buildKraftPouchModel(THREE, product);
  }

  function normalizeGlbModel(THREE, gltf, targetRadius = 1.0) {
    const model = gltf && (gltf.scene || (gltf.scenes && gltf.scenes[0]));
    if (!model) return null;
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = (targetRadius * 2.0) / maxDim;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, 0.015 - box.min.y * scale, -center.z * scale);
    const hslTmp = { h: 0, s: 0, l: 0 };
    model.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if (!mat) return;
          if (mat.map) {
            if ("colorSpace" in mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
            mat.map.anisotropy = 4;
            mat.map.needsUpdate = true;
          }
          if (mat.emissiveMap && "colorSpace" in mat.emissiveMap) mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          if (typeof mat.metalness === "number") {
            mat.metalness = Math.min(mat.metalness, 0.06);
          }
          if (typeof mat.roughness === "number") {
            mat.roughness = Math.max(0.42, Math.min(0.65, mat.roughness));
          }
          if (mat.color && typeof mat.color.getHSL === "function") {
            mat.color.getHSL(hslTmp);
            if (hslTmp.s > 0.05 && hslTmp.s < 0.78) {
              mat.color.setHSL(hslTmp.h, Math.min(0.85, hslTmp.s + 0.07), Math.min(0.92, hslTmp.l + 0.02));
            }
          }
          if ("envMapIntensity" in mat) mat.envMapIntensity = 1.15;
          mat.needsUpdate = true;
        });
      }
    });
    const wrapper = new THREE.Group();
    wrapper.add(model);
    if (gltf.animations && gltf.animations.length && typeof THREE.AnimationMixer === "function") {
      try {
        const mixer = new THREE.AnimationMixer(model);
        const action = mixer.clipAction(gltf.animations[0]);
        if (action) action.play();
        wrapper.userData.mixer = mixer;
      } catch (_) {}
    }
    return wrapper;
  }

  async function loadGlbFromUrl(THREE, modelUrl, targetRadius = 1.0) {
    if (!isValidMediaUrl(modelUrl, /\.(glb|gltf)(\?.*)?$/i)) return null;
    const [GLTFLoader, DRACOLoader] = await Promise.all([loadGLTFLoader(), loadDRACOLoader()]);
    if (!GLTFLoader) return null;
    try {
      const loader = new GLTFLoader();
      loader.setCrossOrigin("anonymous");
      if (DRACOLoader) {
        if (!_sharedDracoLoader) {
          _sharedDracoLoader = new DRACOLoader();
          _sharedDracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
        }
        loader.setDRACOLoader(_sharedDracoLoader);
      }
      const gltf = await new Promise((resolve, reject) =>
        loader.load(modelUrl.trim(), resolve, undefined, reject)
      );
      return normalizeGlbModel(THREE, gltf, targetRadius);
    } catch (_) {
      return null;
    }
  }

  async function buildFoodOrGLB(THREE, product, opts = {}) {
    const manifest = await loadMediaManifest();
    const modelUrl = getGlbUrlForProduct(product, manifest);
    if (modelUrl) {
      const loaded = await loadGlbFromUrl(THREE, modelUrl, 1.0);
      if (loaded) return loaded;
    }
    return buildProceduralFood(THREE, product, opts);
  }

  /* ==========================================================================
   * 5. INSTANCEDMESH GPU-OPTIMIZED AMBIENT PARTICLES (2 Draw Calls Total!)
   * ========================================================================== */
  function createInstancedAmbientFX(THREE, orbCount = 24, leafCount = 6, radius = 2.5, orbSize = 0.036) {
    const group = new THREE.Group();
    const dummy = new THREE.Object3D();

    // 1. InstancedMesh Sunlit Dew Motes (1 draw call)
    const orbMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(orbSize, 8, 8),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.14,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.64
      }),
      orbCount
    );
    const palette = [
      new THREE.Color(0x86efac),
      new THREE.Color(0xfde68a),
      new THREE.Color(0xfdba74),
      new THREE.Color(0xffffff),
      new THREE.Color(0x648358)
    ];
    const orbData = [];
    for (let i = 0; i < orbCount; i++) {
      const ang = (i / orbCount) * Math.PI * 2;
      const rad = radius * (0.55 + ((i * 29) % 50) * 0.01);
      const baseY = 0.35 + ((i * 37) % 190) * 0.01;
      const scale = 0.55 + (i % 4) * 0.25;
      orbData.push({ ang, rad, baseY, scale, speed: 0.12 + (i % 3) * 0.04, phase: i * 0.7 });
      orbMesh.setColorAt(i, palette[i % palette.length]);
    }
    if (orbMesh.instanceColor) orbMesh.instanceColor.needsUpdate = true;
    group.add(orbMesh);

    // 2. InstancedMesh Orbiting Veined Botanical Leaves (1 draw call)
    const leafTex = createVeinedLeafTexture(THREE, "#458c4f", "#a9df9e");
    const leafMesh = new THREE.InstancedMesh(
      createLeafGeometry(THREE, 0.23),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: leafTex,
        roughness: 0.36,
        clearcoat: 0.32
      }),
      leafCount
    );
    const leafData = [];
    for (let i = 0; i < leafCount; i++) {
      const ang = (i / leafCount) * Math.PI * 2 + 0.4;
      const rad = radius * 0.82;
      const baseY = 0.65 + (i % 4) * 0.34;
      leafData.push({ ang, rad, baseY, phase: i * 1.25 });
    }
    group.add(leafMesh);

    function update(elapsed) {
      for (let i = 0; i < orbData.length; i++) {
        const d = orbData[i];
        const a = d.ang + elapsed * d.speed;
        dummy.position.set(
          Math.cos(a) * d.rad,
          d.baseY + Math.sin(elapsed * 1.15 + d.phase) * 0.14,
          Math.sin(a) * d.rad
        );
        dummy.rotation.set(0, a, 0);
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        orbMesh.setMatrixAt(i, dummy.matrix);
      }
      orbMesh.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < leafData.length; i++) {
        const l = leafData[i];
        const a = l.ang + elapsed * 0.28;
        dummy.position.set(
          Math.cos(a) * l.rad,
          l.baseY + Math.sin(elapsed * 1.4 + l.phase) * 0.16,
          Math.sin(a) * l.rad
        );
        dummy.rotation.set(0.45 + Math.sin(elapsed + l.phase) * 0.2, a + elapsed * 0.55, 0.5);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        leafMesh.setMatrixAt(i, dummy.matrix);
      }
      leafMesh.instanceMatrix.needsUpdate = true;
    }

    update(0);
    return { group, update };
  }

  /* ==========================================================================
   * 6. HERO 3D OAK-BOARD DIORAMA + SMOOTH 3D SCROLL STORYTELLING
   * ========================================================================== */
  function buildOakServingBoard(THREE, withHandle = false) {
    const shape = new THREE.Shape();
    const w = 1.65, h = 1.08, r = 0.38;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    if (withHandle) {
      // Sculpted artisan oak paddle handle extending cleanly within Hero viewport
      shape.lineTo(w, -0.24);
      shape.quadraticCurveTo(w + 0.04, -0.17, w + 0.36, -0.17);
      shape.quadraticCurveTo(w + 0.49, -0.17, w + 0.49, 0);
      shape.quadraticCurveTo(w + 0.49, 0.17, w + 0.36, 0.17);
      shape.quadraticCurveTo(w + 0.04, 0.17, w, 0.24);
    }
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);

    if (withHandle) {
      const hole = new THREE.Path();
      hole.absarc(w + 0.31, 0, 0.068, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.028,
      bevelSegments: 3
    });
    geom.rotateX(-Math.PI / 2);
    const woodTex = createWoodGrainTexture(THREE, "#dbb789", "#a97d4b", 0.5);
    const woodPbr = createPBRSurfaceMaps(THREE, "wood", 2);

    const boardGrp = new THREE.Group();
    const board = new THREE.Mesh(
      geom,
      new THREE.MeshPhysicalMaterial({
        map: woodTex,
        bumpMap: woodPbr.bumpMap,
        bumpScale: 0.012,
        roughnessMap: woodPbr.roughnessMap,
        roughness: 0.56,
        clearcoat: 0.24,
        clearcoatRoughness: 0.44
      })
    );
    board.castShadow = true;
    board.receiveShadow = true;
    boardGrp.add(board);

    // Artisanal recessed perimeter juice-groove hairline on top of oak serving board
    const gw = w - 0.17, gh = h - 0.16, gr = 0.24;
    const gPts = [];
    const corners = [
      [gw - gr, -gh + gr, -Math.PI / 2, 0],
      [gw - gr, gh - gr, 0, Math.PI / 2],
      [-gw + gr, gh - gr, Math.PI / 2, Math.PI],
      [-gw + gr, -gh + gr, Math.PI, Math.PI * 1.5]
    ];
    corners.forEach(([cx, cz, a0, a1]) => {
      for (let s = 0; s <= 5; s++) {
        const a = a0 + ((a1 - a0) * s) / 5;
        gPts.push(new THREE.Vector3(cx + Math.cos(a) * gr, 0.107, cz + Math.sin(a) * gr));
      }
    });
    const grooveCurve = new THREE.CatmullRomCurve3(gPts, true);
    const grooveMesh = new THREE.Mesh(
      new THREE.TubeGeometry(grooveCurve, 64, 0.011, 6, true),
      new THREE.MeshStandardMaterial({ color: 0x8b6236, roughness: 0.82 })
    );
    grooveMesh.receiveShadow = true;
    boardGrp.add(grooveMesh);

    if (withHandle) {
      // Natural hemp/leather hanging loop threaded through paddle hole
      const loop = new THREE.Mesh(
        new THREE.TorusGeometry(0.1, 0.016, 8, 22),
        new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.78 })
      );
      loop.rotation.x = Math.PI / 2;
      loop.position.set(w + 0.42, 0.05, 0);
      loop.castShadow = true;
      boardGrp.add(loop);

      // Flush brushed champagne-brass NourishBitfe maker inlay on front oak bevel
      const inlay = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.008, 0.076),
        new THREE.MeshPhysicalMaterial({ color: 0xc9a86a, roughness: 0.24, metalness: 0.78, clearcoat: 0.48 })
      );
      inlay.position.set(0.66, 0.108, 0.98);
      inlay.receiveShadow = true;
      boardGrp.add(inlay);
    }

    boardGrp.position.set(withHandle ? -0.02 : 0.14, 0.03, 0.14);
    boardGrp.rotation.y = -0.14;
    return boardGrp;
  }

  let _heroSession = null;
  let _heroDelayTimer = null;
  let _heroIdleId = null;

  let _heroVideoSession = null;

  function unmountHeroBgVideo() {
    if (!_heroVideoSession) return;
    const vs = _heroVideoSession;
    _heroVideoSession = null;
    if (vs.io) vs.io.disconnect();
    if (vs.onVis) document.removeEventListener("visibilitychange", vs.onVis);
    if (vs.video) {
      try { vs.video.pause(); vs.video.removeAttribute("src"); vs.video.load(); } catch (_) {}
      vs.video.remove();
    }
    if (vs.scrim) vs.scrim.remove();
    if (vs.btn) vs.btn.remove();
  }

  function mountHeroBgVideo(heroEl, videoUrl, posterUrl) {
    unmountHeroBgVideo();
    if (!heroEl || !videoUrl) return false;
    const isMobileHero = nbIsMobile3D();
    const reducedOrEco = prefersReducedMotion() || nbIsEcoMode() || isMobileHero;

    const vid = document.createElement("video");
    vid.id = "nbHeroBgVideo";
    vid.className = "nb-hero-bg-video";
    vid.muted = true;
    vid.loop = false;
    vid.playsInline = true;
    vid.setAttribute("muted", "");
    vid.setAttribute("playsinline", "");
    vid.preload = "metadata";
    vid.setAttribute("aria-hidden", "true");
    if (posterUrl) vid.poster = posterUrl;
    if (!reducedOrEco) {
      vid.src = videoUrl;
      vid.autoplay = true;
    }

    const scrim = document.createElement("div");
    scrim.className = "nb-hero-video-scrim";
    scrim.setAttribute("aria-hidden", "true");

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.id = "nbHeroVideoToggleBtn";
    toggleBtn.className = "nb-hero-video-toggle";
    let userPaused = reducedOrEco;
    const updateBtn = () => {
      const t5 = window.NBM2 && window.NBM2.tr5
        ? window.NBM2.tr5
        : (vi, en) => ((window.State && window.State.language === "en") ? en : vi);
      toggleBtn.textContent = userPaused
        ? `▶ ${t5("Phát nền", "Play bg", "播放背景", "배경 재생", "背景再生")}`
        : `⏸ ${t5("Tạm dừng nền", "Pause bg", "暂停背景", "배경 정지", "背景一時停止")}`;
    };
    updateBtn();

    const syncPlay = () => {
      if (userPaused || nbIsEcoMode() || prefersReducedMotion() || document.hidden || !session.inView) {
        try { vid.pause(); } catch (_) {}
      } else {
        if (!vid.src) vid.src = videoUrl;
        vid.play().catch(() => {});
      }
    };

    const session = { video: vid, scrim, btn: toggleBtn, inView: true, io: null, onVis: null };
    toggleBtn.onclick = () => {
      userPaused = !userPaused;
      updateBtn();
      syncPlay();
    };
    session.onVis = syncPlay;
    document.addEventListener("visibilitychange", session.onVis);
    if ("IntersectionObserver" in window) {
      session.io = new IntersectionObserver((entries) => {
        session.inView = !!(entries[0] && entries[0].isIntersecting);
        syncPlay();
      }, { threshold: 0.05 });
      session.io.observe(heroEl);
    }

    heroEl.insertBefore(scrim, heroEl.firstChild);
    heroEl.insertBefore(vid, heroEl.firstChild);
    heroEl.appendChild(toggleBtn);
    _heroVideoSession = session;
    if (!reducedOrEco) syncPlay();
    return true;
  }

  function unmountHeroShowcase() {
    unmountHeroBgVideo();
    unmountHeroCaustics();
    if (_heroIdleId && typeof window.cancelIdleCallback === "function") {
      try { window.cancelIdleCallback(_heroIdleId); } catch (_) {}
      _heroIdleId = null;
    }
    if (_heroDelayTimer) {
      clearTimeout(_heroDelayTimer);
      _heroDelayTimer = null;
    }
    if (!_heroSession) return;
    const s = _heroSession;
    _heroSession = null;
    s.destroyed = true;
    s._comboGen = (s._comboGen || 0) + 1;
    s._comboLoading = false;

    if (s.rafId) cancelAnimationFrame(s.rafId);
    if (s.io) s.io.disconnect();
    if (s.ro) s.ro.disconnect();
    if (s.onVis) document.removeEventListener("visibilitychange", s.onVis);
    if (s.onScroll) window.removeEventListener("scroll", s.onScroll);
    if (s.stageEl && s.onPointerMove) s.stageEl.removeEventListener("pointermove", s.onPointerMove);
    if (s.stageEl && s.onPointerLeave) s.stageEl.removeEventListener("pointerleave", s.onPointerLeave);
    if (s.canvas && s.onDragDown) s.canvas.removeEventListener("pointerdown", s.onDragDown);
    if (s.onDragMove) window.removeEventListener("pointermove", s.onDragMove);
    if (s.onDragUp) {
      window.removeEventListener("pointerup", s.onDragUp);
      window.removeEventListener("pointercancel", s.onDragUp);
    }
    if (s.stageEl && s.onClick) s.stageEl.removeEventListener("click", s.onClick);

    if (s.scene) disposeObject3D(s.scene);
    if (s.envRT) { try { s.envRT.dispose(); } catch (_) {} }
    if (s.renderer) { try { s.renderer.dispose(); } catch (_) {} }
  }

  function mountHeroShowcase() {
    if (nbIsEcoMode() || nbIsMobile3D()) return false;
    const heroEl = document.getElementById("nbHero3d");
    const stageEl = document.getElementById("nbHeroFoodStage");
    const canvas = document.getElementById("nbHeroFoodCanvas");
    if (!heroEl || !stageEl || !canvas) {
      unmountHeroShowcase();
      return;
    }
    if (_heroSession && _heroSession.canvas === canvas) return;
    unmountHeroShowcase();
    if (!hasWebGL()) return;

    const session = {
      heroEl,
      stageEl,
      canvas,
      destroyed: false,
      inView: true,
      tabVisible: document.visibilityState !== "hidden",
      rafId: 0,
      mx: 0,
      my: 0,
      curMx: 0,
      curMy: 0,
      targetScrollP: 0,
      curScrollP: 0,
      bounceVel: 0,
      bounceOffset: 0,
      dragSpin: 0,
      dragVel: 0,
      isDragging: false,
      dragLastX: 0,
      dragStartX: 0,
      renderer: null,
      scene: null,
      envRT: null,
      io: null,
      ro: null
    };
    _heroSession = session;

    const startHeroThree = async () => {
      _heroIdleId = null;
      _heroDelayTimer = null;
      if (session.destroyed || !canvas.isConnected) return;

      const [core, manifest] = await Promise.all([loadThreeCore(), loadMediaManifest()]);
      if (!core || session.destroyed || !canvas.isConnected) return;
      const { THREE, RoomEnvironment } = core;

      try {
        const rect = stageEl.getBoundingClientRect();
        const width = Math.max(260, Math.round(rect.width));
        const height = Math.max(240, Math.round(rect.height));

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: !isWeakDevice(),
          powerPreference: "low-power"
        });
        renderer.setPixelRatio(nbCapPixelRatio());
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x000000, 0);
        // Disable real-time shadow map pass on Mobile / weak devices (keep crisp soft contact shadow disc)
        // Stage 19: Disable shadowMap on Hero Showcase (uses soft contact shadow disc for higher FPS on iGPU)
        renderer.shadowMap.enabled = false;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
          renderer.outputColorSpace = THREE.SRGBColorSpace;
        }
        session.renderer = renderer;

        const scene = new THREE.Scene();
        session.scene = scene;

        // Stage 20: Ultra-light 64x32 Studio EnvMap (0 PMREMGenerator cost) + 3-point studio lighting
        scene.environment = getLightweightStudioEnvTex(THREE);
        if ("environmentIntensity" in scene) scene.environmentIntensity = (LIGHTING_MOODS[_lightingMood] || LIGHTING_MOODS.morning).envIntensity;
        const lighting = createStudioLighting(THREE, scene, { contactRadius: 1.95, contactOpacity: 0.48, shadowMapSize: 512 });
        session.lighting = lighting;

        // Subtle Volumetric Sunlight Glow Sprite behind Hero diorama (0 extra WebGL contexts)
        const volGlow = createVolumetricGlowPlane(THREE);
        volGlow.mesh.position.set(0.15, 1.38, -2.15);
        scene.add(volGlow.mesh);
        session.volGlow = volGlow;

        const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
        session.camera = camera;
        const camEnd = new THREE.Vector3(0.18, 2.38, 5.45);
        const camStart = prefersReducedMotion() ? camEnd.clone() : new THREE.Vector3(1.9, 3.75, 7.5);
        camera.position.copy(camStart);
        camera.lookAt(0.05, 0.85, 0.05);

        const showcaseGroup = new THREE.Group();
        scene.add(showcaseGroup);

        const oakBoard = buildOakServingBoard(THREE, true);
        showcaseGroup.add(oakBoard);

        let heroGlbCenterpiece = null;
        let heroSteam = null;
        let juiceBottle = null;
        const floatItems = [];
        if (manifest && isValidMediaUrl(manifest.heroModel, /\.(glb|gltf)(\?.*)?$/i)) {
          heroGlbCenterpiece = await loadGlbFromUrl(THREE, manifest.heroModel.trim(), 1.35);
        }
        if (heroGlbCenterpiece) {
          heroGlbCenterpiece.position.set(0, 0.14, 0.08);
          showcaseGroup.add(heroGlbCenterpiece);
          session.heroGlbModel = heroGlbCenterpiece;
          floatItems.push({ mesh: heroGlbCenterpiece, bx: 0, by: 0.14, bz: 0.08, rotY: 0, amp: 0.045, speed: 1.1, phase: 0.0, sx: 0, sy: 0.22, sz: 0.06 });
        } else {
          // Mini glazed stoneware dipping ramekin with golden olive-herb vinaigrette
        const ramGrp = new THREE.Group();
        const ramBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.19, 0.19, 28),
          new THREE.MeshPhysicalMaterial({ color: 0xf5f2e9, roughness: 0.3, clearcoat: 0.65 })
        );
        ramBody.position.y = 0.095;
        ramGrp.add(ramBody);
        const ramRim = new THREE.Mesh(
          new THREE.TorusGeometry(0.236, 0.014, 8, 28),
          new THREE.MeshPhysicalMaterial({ color: 0x234d38, roughness: 0.3, clearcoat: 0.65 })
        );
        ramRim.rotation.x = Math.PI / 2;
        ramRim.position.y = 0.19;
        ramGrp.add(ramRim);
        const dressing = new THREE.Mesh(
          new THREE.CircleGeometry(0.22, 24),
          new THREE.MeshPhysicalMaterial({ color: 0xc9a227, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.05 })
        );
        dressing.rotation.x = -Math.PI / 2;
        dressing.position.y = 0.175;
        ramGrp.add(dressing);
        // Micro-thyme herb garnish & cracked pepper flecks floating on golden olive-herb vinaigrette
        const ramHerbTex = createVeinedLeafTexture(THREE, "#2f8548", "#a7f3d0");
        [[-0.04, 0.184, 0.02, 0.4], [0.05, 0.184, -0.03, -1.1]].forEach(([hx, hy, hz, ry]) => {
          const hl = createLeafMesh(THREE, "#2f8548", 0.11, ramHerbTex);
          hl.position.set(hx, hy, hz);
          hl.rotation.set(1.48, ry, 0.12);
          ramGrp.add(hl);
        });
        const pepMesh = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.011, 6, 6),
          new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.7 }),
          6
        );
        const pepDummy = new THREE.Object3D();
        for (let pi = 0; pi < 6; pi++) {
          const pa = pi * 1.15 + 0.3;
          const pr = 0.05 + (pi % 3) * 0.04;
          pepDummy.position.set(Math.cos(pa) * pr, 0.18, Math.sin(pa) * pr);
          pepDummy.scale.set(1, 0.5, 1);
          pepDummy.updateMatrix();
          pepMesh.setMatrixAt(pi, pepDummy.matrix);
        }
        pepMesh.instanceMatrix.needsUpdate = true;
        ramGrp.add(pepMesh);
        ramGrp.position.set(-0.2, 0.14, 1.04);
        applyShadows(ramGrp);
        showcaseGroup.add(ramGrp);

        // Delicate rising GLSL aroma steam above Hero Quinoa Bowl (0 extra WebGL contexts)
        heroSteam = prefersReducedMotion()
          ? null
          : createWarmSteamFX(THREE, { width: 1.05, height: 0.95, opacity: 0.28 });
        if (heroSteam) {
          heroSteam.group.position.set(-0.56, 0.96, 0.22);
          showcaseGroup.add(heroSteam.group);
        }

        const heroBowlProduct =
          (window.State && window.State.products && window.State.products.find((p) => p.id === 1)) || null;
        const saladBowl = buildSaladBowlModel(THREE, "quinoa", heroBowlProduct);
        saladBowl.scale.setScalar(0.84);
        saladBowl.position.set(-0.56, 0.15, 0.22);
        showcaseGroup.add(saladBowl);

        const smoothieProduct =
          (window.State && window.State.products && window.State.products.find((p) => p.id === 6)) || {
            name_vi: "Sinh tố xanh nhiệt đới",
            name_en: "Tropical green smoothie",
            calories_kcal: 200,
            protein_g: 3.5
          };
        juiceBottle = buildBottleModel(THREE, smoothieProduct, "green", { lightGlass: true });
        juiceBottle.scale.setScalar(0.86);
        juiceBottle.position.set(0.96, 0.15, -0.32);
        juiceBottle.rotation.y = -0.36;
        showcaseGroup.add(juiceBottle);

        const avocado = buildAvocadoModel(THREE);
        avocado.scale.setScalar(0.6);
        avocado.position.set(0.76, 0.66, 0.64);
        avocado.rotation.set(-0.22, -0.34, 0.12);
        showcaseGroup.add(avocado);

        // Micro-storytelling garnish on oak board
        const garnishTomMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.15, clearcoat: 0.92 });
        [[-1.25, 0.21, 0.72, 0.11], [-1.02, 0.2, 0.86, 0.09]].forEach(([x, y, z, r]) => {
          const t = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 16), garnishTomMat);
          t.position.set(x, y, z);
          t.castShadow = true;
          showcaseGroup.add(t);
        });
        const almondMat = new THREE.MeshPhysicalMaterial({ color: 0x8d5524, roughness: 0.56, clearcoat: 0.16 });
        [[0.22, 0.17, 0.96, 0.3], [0.38, 0.17, 1.05, 1.1], [0.1, 0.17, 1.08, -0.5]].forEach(([x, y, z, ry]) => {
          const alm = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), almondMat);
          alm.scale.set(1.45, 0.55, 0.82);
          alm.position.set(x, y, z);
          alm.rotation.y = ry;
          alm.castShadow = true;
          showcaseGroup.add(alm);
        });

        // Natural reusable organic bamboo drinking straw resting beside Hero Smoothie Bottle
        const strawGrp = new THREE.Group();
        const bambooMat = new THREE.MeshPhysicalMaterial({ color: 0xd8b577, roughness: 0.46, clearcoat: 0.28 });
        const strawBody = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.92, 16), bambooMat);
        strawBody.rotation.z = Math.PI / 2;
        strawGrp.add(strawBody);
        const nodeMat = new THREE.MeshStandardMaterial({ color: 0xa67c46, roughness: 0.65 });
        [-0.24, 0.22].forEach((nx) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0045, 6, 16), nodeMat);
          ring.rotation.y = Math.PI / 2;
          ring.position.x = nx;
          strawGrp.add(ring);
        });
        const hollowMat = new THREE.MeshStandardMaterial({ color: 0x4a3520, roughness: 0.9 });
        [-0.461, 0.461].forEach((hx) => {
          const holeCap = new THREE.Mesh(new THREE.CircleGeometry(0.017, 12), hollowMat);
          holeCap.rotation.y = hx > 0 ? Math.PI / 2 : -Math.PI / 2;
          holeCap.position.x = hx;
          strawGrp.add(holeCap);
        });
        strawGrp.position.set(1.26, 0.165, 0.64);
        strawGrp.rotation.y = 0.76;
        applyShadows(strawGrp);
        showcaseGroup.add(strawGrp);

        // Carved dark-walnut artisan tasting spoon resting cleanly in foreground beside dipping ramekin
        const spoonGrp = new THREE.Group();
        const spoonMat = new THREE.MeshPhysicalMaterial({ color: 0x7c5332, roughness: 0.44, clearcoat: 0.34 });
        const spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.023, 0.52, 12), spoonMat);
        spoonHandle.rotation.x = Math.PI / 2;
        spoonHandle.scale.set(1.2, 1, 0.55);
        spoonHandle.position.z = 0.12;
        spoonGrp.add(spoonHandle);
        const spoonBowl = new THREE.Mesh(
          new THREE.SphereGeometry(0.115, 18, 12, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48),
          spoonMat
        );
        spoonBowl.scale.set(0.84, 0.52, 1.32);
        spoonBowl.position.set(0, 0.045, -0.2);
        spoonGrp.add(spoonBowl);
        spoonGrp.position.set(-0.78, 0.162, 1.02);
        spoonGrp.rotation.y = 1.48;
        applyShadows(spoonGrp);
        showcaseGroup.add(spoonGrp);

        // Base coords + scroll-exploded storytelling offsets (Apple-style scroll layer separation!)
        floatItems.push(
          { mesh: saladBowl, bx: -0.56, by: 0.15, bz: 0.22, rotY: 0, amp: 0.048, speed: 1.22, phase: 0.0, sx: -0.15, sy: 0.24, sz: 0.08 },
          { mesh: juiceBottle, bx: 0.96, by: 0.15, bz: -0.32, rotY: -0.36, amp: 0.068, speed: 1.04, phase: 2.1, sx: 0.14, sy: 0.34, sz: -0.1 },
          { mesh: avocado, bx: 0.76, by: 0.66, bz: 0.64, rotY: -0.34, amp: 0.058, speed: 1.42, phase: 4.2, sx: 0.1, sy: 0.28, sz: 0.18 }
        );
        }

        const instancedFX = createInstancedAmbientFX(THREE, nbIsMobile3D() ? 10 : 24, nbIsMobile3D() ? 2 : 5, 2.4);
        showcaseGroup.add(instancedFX.group);

        // Passive Scroll Storytelling tracker (rAF-throttled) + cached stage rect
        let cachedStageRect = null;
        let scrollTicking = false;
        const updateScrollProgress = () => {
          scrollTicking = false;
          if (session.destroyed) return;
          const r = heroEl.getBoundingClientRect();
          const h = Math.max(260, r.height);
          const raw = -r.top / (h * 0.95);
          session.targetScrollP = Math.max(0, Math.min(1, raw));
        };
        session.onScroll = () => {
          cachedStageRect = null;
          if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateScrollProgress);
          }
        };
        window.addEventListener("scroll", session.onScroll, { passive: true });
        updateScrollProgress();

        if (isFinePointer() && !prefersReducedMotion()) {
          session.onPointerMove = (e) => {
            const r = cachedStageRect || (cachedStageRect = stageEl.getBoundingClientRect());
            if (!r.width || !r.height) return;
            session.mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
            session.my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
          };
          session.onPointerLeave = () => { session.mx = 0; session.my = 0; };
          stageEl.addEventListener("pointermove", session.onPointerMove, { passive: true });
          stageEl.addEventListener("pointerleave", session.onPointerLeave, { passive: true });
        }

        // Interactive Drag-to-Inspect with smooth spring-return inertia on Hero 3D Diorama
        if (!prefersReducedMotion()) {
          session.onDragDown = (e) => {
            session.isDragging = true;
            session.dragStartX = e.clientX;
            session.dragLastX = e.clientX;
            session.dragVel = 0;
          };
          session.onDragMove = (e) => {
            if (!session.isDragging) return;
            const dx = e.clientX - session.dragLastX;
            session.dragLastX = e.clientX;
            session.dragSpin = Math.max(-1.45, Math.min(1.45, session.dragSpin + dx * 0.0085));
            session.dragVel = dx * 0.16;
          };
          session.onDragUp = (e) => {
            if (!session.isDragging) return;
            session.isDragging = false;
            if (Math.abs((e.clientX || session.dragLastX) - session.dragStartX) < 6) {
              session.bounceVel = 0.24;
            }
          };
          canvas.addEventListener("pointerdown", session.onDragDown, { passive: true });
          window.addEventListener("pointermove", session.onDragMove, { passive: true });
          window.addEventListener("pointerup", session.onDragUp, { passive: true });
          window.addEventListener("pointercancel", session.onDragUp, { passive: true });
        }

        session.onClick = (e) => {
          if (e.target && e.target.closest && e.target.closest("button")) return;
          if (!prefersReducedMotion() && Math.abs(session.dragSpin) < 0.08) session.bounceVel = 0.24;
        };
        stageEl.addEventListener("click", session.onClick);

        if ("ResizeObserver" in window) {
          session.ro = new ResizeObserver(() => {
            if (session.destroyed) return;
            const r = stageEl.getBoundingClientRect();
            cachedStageRect = r;
            const w = Math.max(220, Math.round(r.width));
            const h = Math.max(200, Math.round(r.height));
            renderer.setPixelRatio(nbCapPixelRatio());
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
          });
          session.ro.observe(stageEl);
        }

        const reduced = prefersReducedMotion();
        let elapsed = 0;
        let lastTime = performance.now();
        const introStart = performance.now();
        const introDur = reduced ? 1 : 950;

        const startLoop = () => {
          if (session.destroyed || session.rafId || !session.inView || !session.tabVisible || isAnyOverlayModalOpen() || reduced) return;
          lastTime = performance.now();
          session.rafId = requestAnimationFrame(tick);
        };
        const stopLoop = () => {
          if (session.rafId) { cancelAnimationFrame(session.rafId); session.rafId = 0; }
        };
        session.startLoop = startLoop;
        session.stopLoop = stopLoop;
        ensureModalPauseObserver();

        if ("IntersectionObserver" in window) {
          session.io = new IntersectionObserver(
            (entries) => {
              session.inView = !!(entries[0] && entries[0].isIntersecting);
              if (session.inView && session.tabVisible) startLoop();
              else stopLoop();
            },
            { threshold: 0.02 }
          );
          session.io.observe(heroEl);
        }

        session.onVis = () => {
          session.tabVisible = document.visibilityState !== "hidden";
          if (session.inView && session.tabVisible) startLoop();
          else stopLoop();
        };
        document.addEventListener("visibilitychange", session.onVis);

        function springOvershoot(t) {
          if (t >= 1) return 1;
          const c4 = (2 * Math.PI) / 3;
          return 1 - Math.pow(2, -8 * t) * Math.cos(t * c4 * 1.4);
        }

        const dynCamPos = new THREE.Vector3();

        function tick(now) {
          session.rafId = 0;
          if (session.destroyed || !session.inView || !session.tabVisible || isAnyOverlayModalOpen()) return;

          const introT = Math.min(1, (now - introStart) / introDur);
          const isInteracting = session.isDragging || Math.abs(session.dragVel || 0) > 0.05 || Math.abs(session.bounceVel || 0) > 0.05 || introT < 1;
          const minFrameMs = isInteracting ? 0 : 33; // ~30 FPS idle, 60 FPS interactive/intro
          if (minFrameMs > 0 && session.lastRenderAt && (now - session.lastRenderAt) < minFrameMs) {
            session.rafId = requestAnimationFrame(tick);
            return;
          }
          session.lastRenderAt = now;

          const rawFrameMs = now - lastTime;
          if (isInteracting) nbRecordFrameTime(rawFrameMs);
          const dt = Math.min(0.06, rawFrameMs / 1000);
          lastTime = now;
          elapsed += dt;

          // Smooth rAF-lerp 3D Scroll Storytelling progress (0 -> 1)
          session.curScrollP += (session.targetScrollP - session.curScrollP) * 0.085;
          const sp = session.curScrollP;

          const easeOut = 1 - Math.pow(1 - introT, 3);
          dynCamPos.lerpVectors(camStart, camEnd, easeOut);
          // Camera subtly arcs upward & sideways as user scrolls down
          dynCamPos.x += sp * 0.62;
          dynCamPos.y += sp * 0.48;
          dynCamPos.z -= sp * 0.25;
          camera.position.copy(dynCamPos);
          camera.lookAt(0.05 + sp * 0.12, 0.85 + sp * 0.14, 0.05);

          const popScale = 0.64 + 0.36 * springOvershoot(introT);
          session.bounceVel += -session.bounceOffset * 180 * dt;
          session.bounceVel *= Math.pow(0.08, dt);
          session.bounceOffset += session.bounceVel * dt * 10;
          const bounceScale = 1 + Math.max(-0.08, Math.min(0.12, session.bounceOffset * 0.45));
          showcaseGroup.scale.setScalar(popScale * bounceScale);

          session.curMx += (session.mx - session.curMx) * 0.08;
          session.curMy += (session.my - session.curMy) * 0.08;
          if (!session.isDragging) {
            // Smooth spring-return inertia back to hero presentation angle
            session.dragVel += -session.dragSpin * 16 * dt;
            session.dragVel *= Math.pow(0.06, dt);
            session.dragSpin += session.dragVel * dt;
          }
          showcaseGroup.rotation.y = Math.sin(elapsed * 0.3) * 0.13 + session.curMx * 0.32 + session.dragSpin + sp * 0.56;
          showcaseGroup.rotation.x = session.curMy * 0.13 - sp * 0.08;

          oakBoard.position.y = 0.03 - sp * 0.05;

          for (let i = 0; i < floatItems.length; i++) {
            const it = floatItems[i];
            it.mesh.position.x = it.bx + it.sx * sp;
            it.mesh.position.y = it.by + Math.sin(elapsed * it.speed + it.phase) * it.amp + it.sy * sp;
            it.mesh.position.z = it.bz + it.sz * sp;
            it.mesh.rotation.y = it.rotY + Math.sin(elapsed * it.speed * 0.55 + it.phase) * 0.1 + sp * 0.25;
          }

          const moodVal = lighting.updateMood(dt, renderer);
          volGlow.uniforms.uTime.value = elapsed;
          volGlow.uniforms.uMood.value = moodVal;
          volGlow.mesh.quaternion.copy(camera.quaternion);
          if (heroSteam) heroSteam.update(elapsed, moodVal);
          if (heroGlbCenterpiece && heroGlbCenterpiece.userData && heroGlbCenterpiece.userData.mixer) {
            heroGlbCenterpiece.userData.mixer.update(dt);
          }

          // Unified living sloshing liquid physics + refractive glass caustics on Hero Smoothie Bottle
          const heroRig = juiceBottle && juiceBottle.userData ? juiceBottle.userData.liquidRig : null;
          if (heroRig && !reduced) {
            const dragImpulse = Math.max(-0.18, Math.min(0.18, -session.dragVel * 0.085));
            const mouseRipple = Math.abs(session.mx - session.curMx) * 0.22 + Math.abs(session.bounceOffset) * 0.32;
            const targetZ = dragImpulse + Math.sin(elapsed * 2.4) * (0.032 + mouseRipple);
            const targetX = Math.max(-0.16, Math.min(0.16, session.bounceVel * 0.45)) + Math.cos(elapsed * 2.0) * (0.024 + mouseRipple * 0.7);
            const lerpK = Math.min(1, dt * 8.5);
            heroRig.pivot.rotation.z += (targetZ - heroRig.pivot.rotation.z) * lerpK;
            heroRig.pivot.rotation.x += (targetX - heroRig.pivot.rotation.x) * lerpK;
          }
          if (juiceBottle && juiceBottle.userData && juiceBottle.userData.causticUniforms) {
            juiceBottle.userData.causticUniforms.uTime.value = elapsed;
            juiceBottle.userData.causticUniforms.uMood.value = moodVal;
          }

          if (_nb3dScrolling) {
            session.rafId = requestAnimationFrame(tick);
            return;
          }
          instancedFX.update(elapsed);
          renderer.render(scene, camera);
          session.rafId = requestAnimationFrame(tick);
        }

        session.renderOnce = () => {
          if (session.destroyed || !session.renderer || !session.scene) return;
          const mv = lighting.updateMood(1, renderer, true);
          volGlow.uniforms.uMood.value = mv;
          if (juiceBottle && juiceBottle.userData && juiceBottle.userData.causticUniforms) {
            juiceBottle.userData.causticUniforms.uMood.value = mv;
          }
          renderer.render(scene, camera);
        };

        if (reduced) {
          showcaseGroup.scale.setScalar(1);
          camera.position.copy(camEnd);
          camera.lookAt(0.05, 0.85, 0.05);
        }
        renderer.render(scene, camera);
        canvas.classList.add("nb-canvas-ready");
        stageEl.classList.add("nb-food-3d-ready");
        stageEl.classList.toggle("nb-stage-golden", _lightingMood === "golden");
        if (!reduced) startLoop();
      } catch (err) {
        console.warn("[NBFood3D] Hero showcase init failed:", err && err.message ? err.message : err);
      }
    };
    if (typeof window.requestIdleCallback === "function") {
      _heroIdleId = window.requestIdleCallback(startHeroThree, { timeout: 700 });
    } else {
      _heroDelayTimer = setTimeout(startHeroThree, 250);
    }
  }

  /* ==========================================================================
   * 7. SMART COMBOS 3D INTERACTIVE RATTAN/OAK TRAY (Spring Drop-Bounce Physics)
   * ========================================================================== */
  function buildWovenRattanTray(THREE) {
    const group = new THREE.Group();
    const rattan = createWovenRattanMaps(THREE);
    const woodTex = createWoodGrainTexture(THREE, "#c79a66", "#966939");

    // Woven bamboo/rattan oval base
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.62, 0.12, 48),
      new THREE.MeshPhysicalMaterial({
        map: rattan.map,
        bumpMap: rattan.bumpMap,
        bumpScale: 0.032,
        roughness: 0.72,
        clearcoat: 0.12
      })
    );
    base.scale.set(1.12, 1, 0.72);
    base.position.y = 0.07;
    group.add(base);

    // Raised warm oak rim ring
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.74, 0.075, 14, 56),
      new THREE.MeshPhysicalMaterial({
        map: woodTex,
        roughness: 0.52,
        clearcoat: 0.24
      })
    );
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1.12, 0.72, 1);
    rim.position.y = 0.16;
    group.add(rim);

    // Twin arched woven side handles + 4 brushed champagne-brass binding ferrule collars
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a86a,
      roughness: 0.24,
      metalness: 0.78,
      clearcoat: 0.48
    });
    [-1, 1].forEach((side) => {
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.042, 10, 24, Math.PI),
        new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.55 })
      );
      handle.position.set(side * 1.94, 0.2, 0);
      handle.rotation.set(0, Math.PI / 2, 0);
      group.add(handle);

      [-0.28, 0.28].forEach((hz) => {
        const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.068, 16), brassMat);
        ferrule.position.set(side * 1.94, 0.205, hz);
        group.add(ferrule);
      });
    });

    // Subtle brushed-brass artisan maker plaque centered on front (+Z) oak tray rim
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.065, 0.03), brassMat);
    plaque.position.set(0, 0.16, 1.315);
    group.add(plaque);

    // Folded unbleached organic linen napkin with forest-green selvedge stripe tucked neatly at front-left tray corner
    const napkinGrp = new THREE.Group();
    const linenMat = new THREE.MeshPhysicalMaterial({ color: 0xf3eee2, roughness: 0.88, clearcoat: 0.04 });
    const napBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.032, 0.4), linenMat);
    napkinGrp.add(napBase);
    const napStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.564, 0.035, 0.042),
      new THREE.MeshStandardMaterial({ color: 0x234d38, roughness: 0.84 })
    );
    napStripe.position.z = 0.12;
    napkinGrp.add(napStripe);
    napkinGrp.position.set(-1.12, 0.146, 0.68);
    napkinGrp.rotation.y = 0.36;
    group.add(napkinGrp);

    // 4 Subtle dark-walnut stabilizer feet under rattan tray base
    const footMat = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.78 });
    [[-1.25, 0.018, 0.62], [1.25, 0.018, 0.62], [-1.25, 0.018, -0.62], [1.25, 0.018, -0.62]].forEach(([fx, fy, fz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.036, 12), footMat);
      foot.position.set(fx, fy, fz);
      group.add(foot);
    });

    applyShadows(group);
    return group;
  }

  let _comboSession = null;

  function unmountComboTray() {
    if (!_comboSession) return;
    const s = _comboSession;
    _comboSession = null;
    s.destroyed = true;
    s._comboGen = (s._comboGen || 0) + 1;
    s._comboLoading = false;
    if (s.rafId) cancelAnimationFrame(s.rafId);
    if (s.io) s.io.disconnect();
    if (s.ro) s.ro.disconnect();
    if (s.onVis) document.removeEventListener("visibilitychange", s.onVis);
    if (s.canvas && s.onPointerDown) s.canvas.removeEventListener("pointerdown", s.onPointerDown);
    if (s.onPointerMove) window.removeEventListener("pointermove", s.onPointerMove);
    if (s.onPointerUp) {
      window.removeEventListener("pointerup", s.onPointerUp);
      window.removeEventListener("pointercancel", s.onPointerUp);
    }
    if (s.scene) disposeObject3D(s.scene);
    if (s.envRT) { try { s.envRT.dispose(); } catch (_) {} }
    if (s.renderer) { try { s.renderer.dispose(); } catch (_) {} }
  }

  async function populateComboItems(session, items) {
    if (!session || session.destroyed || !session.THREE || !session.itemsRoot) return;
    const THREE = session.THREE;
    const gen = (session._comboGen = (session._comboGen || 0) + 1);
    session._comboLoading = true;

    const list = Array.isArray(items) && items.length ? items.slice(0, 3) : [];
    const reduced = prefersReducedMotion();

    // Load up to 3 real product .glb models in parallel (fallback to buildProceduralFood automatically)
    // Keep current tray items visible while loading so swapping combos never flashes empty.
    const loadedResults = await Promise.all(
      list.map(async (prod) => {
        try {
          const model = await buildFoodOrGLB(THREE, prod, { lightGlass: true });
          return { prod, model };
        } catch (_) {
          try {
            return { prod, model: buildProceduralFood(THREE, prod, { lightGlass: true }) };
          } catch (__) {
            return { prod, model: null };
          }
        }
      })
    );

    // Anti race-condition & GPU leak guard: discard stale async results immediately
    if (session.destroyed || !session.itemsRoot || session._comboGen !== gen) {
      loadedResults.forEach((entry) => {
        if (entry && entry.model) disposeObject3D(entry.model);
      });
      return;
    }
    session._comboLoading = false;

    // Dispose old combo models cleanly right before mounting the new ones
    while (session.itemsRoot.children.length) {
      const child = session.itemsRoot.children[0];
      session.itemsRoot.remove(child);
      disposeObject3D(child);
    }
    session.dropAnim = [];

    // Oval rattan base inner radius: X=1.865, Z=1.199, top surface Y=0.130.
    // Spaced triangle gives >= 1.24 center distance so bowls (radius ~0.55) never collide on 360° spin.
    const TRAY_SURFACE_Y = 0.132;
    const slots = [
      { x: -1.16, z: 0.02, targetRadius: 0.54, rotY: 0.24 },
      { x: 0.0, z: -0.32, targetRadius: 0.56, rotY: -0.08 },
      { x: 1.16, z: 0.02, targetRadius: 0.54, rotY: -0.26 }
    ];

    loadedResults.forEach(({ prod, model }, idx) => {
      if (!model) return;
      const slot = slots[idx] || slots[0];
      const cls = classifyFood(prod);

      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const horizMax = Math.max(size.x, size.z, 0.001);
      const vertMax = Math.max(size.y, 0.001);
      const isTallItem =
        cls.type === "bottle" ||
        cls.type === "pouch" ||
        cls.type === "canister" ||
        vertMax > horizMax * 1.25;

      // Normalize footprint cleanly onto the tray: bowls sit wide & grounded; tall bottles balance height vs width
      let fitScale = (slot.targetRadius * 2.0) / horizMax;
      if (isTallItem) {
        const targetHeight = 1.16;
        fitScale = Math.min(targetHeight / vertMax, (0.48 * 2.0) / horizMax);
      } else {
        // Slightly temper ultra-tall non-bottle items (e.g. jars/boxes) so they stay proportional to bowls
        fitScale = Math.min(fitScale, 1.06 / vertMax);
      }

      model.scale.setScalar(fitScale);
      model.position.set(
        -center.x * fitScale,
        -box.min.y * fitScale,
        -center.z * fitScale
      );

      const holder = new THREE.Group();
      holder.add(model);
      if (model.userData) {
        if (model.userData.causticUniforms) holder.userData.causticUniforms = model.userData.causticUniforms;
        if (model.userData.mixer) holder.userData.mixer = model.userData.mixer;
      }

      const targetY = TRAY_SURFACE_Y;
      const startY = reduced ? targetY : targetY + 0.44;
      holder.position.set(slot.x, startY, slot.z);
      holder.rotation.y = slot.rotY;
      session.itemsRoot.add(holder);

      session.dropAnim.push({
        mesh: holder,
        targetY,
        curY: startY,
        velY: 0,
        delay: reduced ? 0 : idx * 0.065,
        elapsed: 0,
        baseRotY: slot.rotY,
        phase: idx * 1.9
      });
    });

    session.hasWarmCombo = list.some((p) => {
      const cl = classifyFood(p);
      return cl.type === "bowl" && cl.subtype !== "herbs";
    });
    if (session.comboSteam) {
      session.comboSteam.group.visible = !!session.hasWarmCombo;
    }
    session.trayPulseVel = 0.12;
    if (session.renderOnce) session.renderOnce();
    if (session.startLoop) session.startLoop();
  }

  function setComboTray(comboId, items) {
    if (!_comboSession || _comboSession.destroyed) return;
    const alreadyLoadedOrLoading =
      (_comboSession.dropAnim && _comboSession.dropAnim.length) || _comboSession._comboLoading;
    if (_comboSession.activeComboId === comboId && alreadyLoadedOrLoading) return;
    _comboSession.activeComboId = comboId;
    if (_comboSession.ready) {
      populateComboItems(_comboSession, items);
      if (_comboSession.startLoop) _comboSession.startLoop();
    } else {
      _comboSession.pendingItems = items;
    }
  }

  function mountComboTray(initialComboId, initialItems) {
    const stageEl = document.getElementById("nbCombo3dStage");
    const canvas = document.getElementById("nbCombo3dCanvas");
    if (nbIsEcoMode() || nbIsMobile3D()) {
      if (stageEl && !nbIsMobile3D()) stageEl.classList.add("nb-combo-fallback-2d");
      return false;
    }
    if (!stageEl || !canvas) {
      unmountComboTray();
      return;
    }
    if (_comboSession && _comboSession.canvas === canvas) {
      stageEl.classList.remove("nb-combo-fallback-2d");
      if (initialComboId && initialItems) setComboTray(initialComboId, initialItems);
      return;
    }
    unmountComboTray();
    if (!hasWebGL()) {
      stageEl.classList.add("nb-combo-fallback-2d");
      return;
    }
    stageEl.classList.remove("nb-combo-fallback-2d");

    const session = {
      stageEl,
      canvas,
      destroyed: false,
      ready: false,
      inView: false,
      tabVisible: document.visibilityState !== "hidden",
      rafId: 0,
      activeComboId: initialComboId || "",
      pendingItems: initialItems || [],
      dropAnim: [],
      trayPulseVel: 0,
      trayPulseOffset: 0,
      dragSpinAngle: 0,
      dragSpinVel: 0,
      isDragging: false,
      dragLastX: 0,
      dragStartX: 0,
      THREE: null,
      renderer: null,
      scene: null,
      envRT: null,
      itemsRoot: null,
      io: null,
      ro: null
    };
    _comboSession = session;

    const bootComboWebGL = async () => {
      if (session.destroyed || session.ready || !canvas.isConnected) return;
      const core = await loadThreeCore();
      if (!core || session.destroyed || !canvas.isConnected) return;
      const { THREE, RoomEnvironment } = core;
      session.THREE = THREE;

      try {
        const rect = stageEl.getBoundingClientRect();
        const width = Math.max(260, Math.round(rect.width));
        const height = Math.max(190, Math.round(rect.height));

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: !isWeakDevice(),
          powerPreference: "low-power"
        });
        renderer.setPixelRatio(nbCapPixelRatio());
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x000000, 0);
        // Disable real-time shadow map pass on Mobile / weak devices (keep crisp soft contact shadow disc)
        // Stage 19: Disable shadowMap on Hero Showcase (uses soft contact shadow disc for higher FPS on iGPU)
        renderer.shadowMap.enabled = false;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
          renderer.outputColorSpace = THREE.SRGBColorSpace;
        }
        session.renderer = renderer;

        const scene = new THREE.Scene();
        session.scene = scene;

        // Stage 20: Ultra-light 64x32 Studio EnvMap (0 PMREMGenerator cost) + 3-point studio lighting
        scene.environment = getLightweightStudioEnvTex(THREE);
        if ("environmentIntensity" in scene) scene.environmentIntensity = (LIGHTING_MOODS[_lightingMood] || LIGHTING_MOODS.morning).envIntensity;
        const lighting = createStudioLighting(THREE, scene, { contactRadius: 2.2, contactOpacity: 0.45, shadowExtent: 4.2, shadowMapSize: 512 });
        session.lighting = lighting;

        const comboGlow = createVolumetricGlowPlane(THREE);
        comboGlow.mesh.scale.set(1.25, 0.9, 1);
        comboGlow.mesh.position.set(0, 1.15, -2.5);
        scene.add(comboGlow.mesh);

        const aspect = width / height;
        const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 40);
        session.camera = camera;
        const camZ = aspect < 1.8 ? 6.15 : 5.25;
        const camY = aspect < 1.8 ? 2.75 : 2.55;
        camera.position.set(0, camY, camZ);
        camera.lookAt(0, 0.62, 0);

        const trayPivot = new THREE.Group();
        scene.add(trayPivot);
        trayPivot.add(buildWovenRattanTray(THREE));

        const itemsRoot = new THREE.Group();
        trayPivot.add(itemsRoot);
        session.itemsRoot = itemsRoot;

        // Delicate rising GLSL warm aroma steam above Smart Combo rattan tray (0 extra WebGL contexts)
        const comboSteam = prefersReducedMotion()
          ? null
          : createWarmSteamFX(THREE, { width: 1.65, height: 0.9, opacity: 0.24 });
        if (comboSteam) {
          comboSteam.group.position.set(0, 0.96, 0);
          trayPivot.add(comboSteam.group);
        }
        session.comboSteam = comboSteam;

        // Subtle atmospheric greenhouse dew motes & floating botanical leaves (InstancedMesh, 0 extra contexts)
        const comboAmbient = prefersReducedMotion()
          ? null
          : createInstancedAmbientFX(THREE, nbIsMobile3D() ? 6 : 14, nbIsMobile3D() ? 2 : 4, 2.55, 0.028);
        if (comboAmbient) {
          comboAmbient.group.position.y = 0.25;
          scene.add(comboAmbient.group);
        }

        session.ready = true;
        populateComboItems(session, session.pendingItems);

        if ("ResizeObserver" in window) {
          session.ro = new ResizeObserver(() => {
            if (session.destroyed) return;
            const r = stageEl.getBoundingClientRect();
            const w = Math.max(240, Math.round(r.width));
            const h = Math.max(180, Math.round(r.height));
            renderer.setPixelRatio(nbCapPixelRatio());
            renderer.setSize(w, h, false);
            const a = w / h;
            camera.aspect = a;
            camera.position.set(0, a < 1.8 ? 2.75 : 2.55, a < 1.8 ? 6.15 : 5.25);
            camera.lookAt(0, 0.62, 0);
            camera.updateProjectionMatrix();
            renderer.render(scene, camera);
          });
          session.ro.observe(stageEl);
        }

        const reduced = prefersReducedMotion();
        let elapsed = 0;
        let lastTime = performance.now();

        const startLoop = () => {
          if (session.destroyed || session.rafId || !session.inView || !session.tabVisible || isAnyOverlayModalOpen()) return;
          lastTime = performance.now();
          session.rafId = requestAnimationFrame(tickCombo);
        };
        const stopLoop = () => {
          if (session.rafId) { cancelAnimationFrame(session.rafId); session.rafId = 0; }
        };
        session.startLoop = startLoop;
        session.stopLoop = stopLoop;
        ensureModalPauseObserver();

        session.onVis = () => {
          session.tabVisible = document.visibilityState !== "hidden";
          if (session.inView && session.tabVisible) startLoop();
          else stopLoop();
        };
        document.addEventListener("visibilitychange", session.onVis);

        // Interactive Drag-to-Spin + Tap-Hop on Smart Combo 3D Rattan Tray
        if (!reduced) {
          session.onPointerDown = (e) => {
            session.isDragging = true;
            session.dragStartX = e.clientX;
            session.dragLastX = e.clientX;
            session.dragSpinVel = 0;
            startLoop();
          };
          session.onPointerMove = (e) => {
            if (!session.isDragging) return;
            const dx = e.clientX - session.dragLastX;
            session.dragLastX = e.clientX;
            session.dragSpinAngle += dx * 0.011;
            session.dragSpinVel = dx * 0.28;
          };
          session.onPointerUp = (e) => {
            if (!session.isDragging) return;
            session.isDragging = false;
            if (Math.abs((e.clientX || session.dragLastX) - session.dragStartX) < 6) {
              session.trayPulseVel = 0.16;
            }
          };
          canvas.addEventListener("pointerdown", session.onPointerDown, { passive: true });
          window.addEventListener("pointermove", session.onPointerMove, { passive: true });
          window.addEventListener("pointerup", session.onPointerUp, { passive: true });
          window.addEventListener("pointercancel", session.onPointerUp, { passive: true });
        }

        function tickCombo(now) {
          session.rafId = 0;
          if (session.destroyed || !session.inView || !session.tabVisible || isAnyOverlayModalOpen()) return;

          const isInteracting = session.isDragging || Math.abs(session.dragSpinVel || 0) > 0.05 || Math.abs(session.trayPulseVel || 0) > 0.05;
          const minFrameMs = isInteracting ? 0 : 33; // ~30 FPS idle, 60 FPS interactive
          if (minFrameMs > 0 && session.lastRenderAt && (now - session.lastRenderAt) < minFrameMs) {
            session.rafId = requestAnimationFrame(tickCombo);
            return;
          }
          session.lastRenderAt = now;

          const rawFrameMs = now - lastTime;
          if (isInteracting) nbRecordFrameTime(rawFrameMs);
          const dt = Math.min(0.06, rawFrameMs / 1000);
          lastTime = now;
          elapsed += dt;

          // Subtle damped spring on tray when items land or user taps
          session.trayPulseVel += -session.trayPulseOffset * 140 * dt;
          session.trayPulseVel *= Math.pow(0.06, dt);
          session.trayPulseOffset += session.trayPulseVel * dt * 8;
          trayPivot.position.y = Math.max(-0.06, Math.min(0.06, -session.trayPulseOffset * 0.16));

          if (!reduced) {
            if (!session.isDragging) {
              session.dragSpinAngle += session.dragSpinVel * dt;
              session.dragSpinVel *= Math.pow(0.05, dt);
            }
            trayPivot.rotation.y = session.dragSpinAngle + Math.sin(elapsed * 0.42) * 0.24;
          }

          // Staggered spring drop-bounce physics for each combo dish
          for (let i = 0; i < session.dropAnim.length; i++) {
            const a = session.dropAnim[i];
            a.elapsed += dt;
            if (a.elapsed >= a.delay) {
              const force = (a.targetY - a.curY) * 230;
              a.velY += force * dt;
              a.velY *= Math.pow(0.035, dt);
              a.curY += a.velY * dt;
              if (a.curY < a.targetY - 0.006) {
                a.curY = a.targetY - 0.006;
                a.velY = Math.abs(a.velY) * 0.3;
              }
            }
            const bob = reduced ? 0 : (Math.sin(elapsed * 1.4 + a.phase) * 0.5 + 0.5) * 0.005;
            a.mesh.position.y = a.curY + bob;
            if (!reduced) a.mesh.rotation.y = a.baseRotY + Math.sin(elapsed * 0.65 + a.phase) * 0.14;
          }

          const cMoodVal = lighting.updateMood(dt, renderer);
          comboGlow.uniforms.uTime.value = elapsed;
          comboGlow.uniforms.uMood.value = cMoodVal;
          comboGlow.mesh.quaternion.copy(camera.quaternion);
          for (let i = 0; i < session.dropAnim.length; i++) {
            const cu = session.dropAnim[i].mesh && session.dropAnim[i].mesh.userData && session.dropAnim[i].mesh.userData.causticUniforms;
            if (cu) {
              cu.uTime.value = elapsed;
              cu.uMood.value = cMoodVal;
            }
          }
          if (session.comboSteam && session.hasWarmCombo) {
            session.comboSteam.update(elapsed, cMoodVal);
          }
          if (_nb3dScrolling) {
            session.rafId = requestAnimationFrame(tickCombo);
            return;
          }
          if (comboAmbient) comboAmbient.update(elapsed);

          renderer.render(scene, camera);
          if (!reduced || session.dropAnim.some((a) => Math.abs(a.curY - a.targetY) > 0.01)) {
            session.rafId = requestAnimationFrame(tickCombo);
          }
        }

        session.renderOnce = () => {
          if (session.destroyed || !session.renderer || !session.scene) return;
          const mv = lighting.updateMood(1, renderer, true);
          comboGlow.uniforms.uMood.value = mv;
          for (let i = 0; i < session.dropAnim.length; i++) {
            const cu = session.dropAnim[i].mesh && session.dropAnim[i].mesh.userData && session.dropAnim[i].mesh.userData.causticUniforms;
            if (cu) cu.uMood.value = mv;
          }
          renderer.render(scene, camera);
        };

        renderer.render(scene, camera);
        canvas.classList.add("nb-canvas-ready");
        stageEl.classList.add("nb-combo-3d-ready");
        stageEl.classList.toggle("nb-stage-golden", _lightingMood === "golden");
        startLoop();
      } catch (err) {
        console.warn("[NBFood3D] Combo tray init error:", err && err.message ? err.message : err);
      }
    };

    // Lazy-init Combo Tray WebGL only when scrolled near Smart Combos!
    if ("IntersectionObserver" in window) {
      session.io = new IntersectionObserver(
        (entries) => {
          session.inView = !!(entries[0] && entries[0].isIntersecting);
          if (session.inView) {
            if (!session.ready) bootComboWebGL();
            else if (session.startLoop) session.startLoop();
          } else if (session.stopLoop) {
            session.stopLoop();
          }
        },
        { rootMargin: "180px 0px", threshold: 0.01 }
      );
      session.io.observe(stageEl);
    } else {
      session.inView = true;
      bootComboWebGL();
    }
  }

  /* ==========================================================================
   * 8. QUICK VIEW 360° PRO INSPECT (Presets + 3D Floating Hotspots + 0 Leaks)
   * ========================================================================== */
  let _qvRenderer = null;
  let _qvEnvRT = null;
  let _qvActive = null;
  let _qvRendererCreations = 0;
  let _qvTotalMounts = 0;

  const QV_PRESETS = {
    front: { pos: [0.28, 1.92, 4.15], target: [0, 0.86, 0] },
    closeup: { pos: [0.14, 1.48, 2.52], target: [0, 0.92, 0.08] },
    top: { pos: [0.02, 3.92, 0.72], target: [0, 0.72, 0] },
    back: { pos: [-0.24, 1.88, -4.15], target: [0, 0.86, 0] }
  };

  function unmountQuickView3D() {
    if (!_qvActive) return;
    const s = _qvActive;
    _qvActive = null;
    s.destroyed = true;
    s._comboGen = (s._comboGen || 0) + 1;
    s._comboLoading = false;

    if (s.rafId) cancelAnimationFrame(s.rafId);
    if (s.ro) s.ro.disconnect();
    if (s.onVis) document.removeEventListener("visibilitychange", s.onVis);
    if (s.onKeyDown) window.removeEventListener("keydown", s.onKeyDown);
    if (s.domEl && s.onPointerDown) s.domEl.removeEventListener("pointerdown", s.onPointerDown);
    if (s.domEl && s.onPointerUp) s.domEl.removeEventListener("pointerup", s.onPointerUp);
    if (s.domEl && s.onDblClick) s.domEl.removeEventListener("dblclick", s.onDblClick);
    if (s.controls) { try { s.controls.dispose(); } catch (_) {} }
    if (s.scene) disposeObject3D(s.scene);

    if (_qvRenderer && _qvRenderer.domElement && _qvRenderer.domElement.parentNode) {
      _qvRenderer.domElement.parentNode.removeChild(_qvRenderer.domElement);
    }
    syncBackgroundLoopsForModal();
  }

  function setQuickViewPreset(presetName) {
    if (!_qvActive || _qvActive.destroyed || !_qvActive.THREE) return;
    const presetMap = _qvActive.presets || QV_PRESETS;
    const p = presetMap[presetName] || presetMap.front || QV_PRESETS.front;
    const THREE = _qvActive.THREE;
    const fromPos = _qvActive.camera.position.clone();
    const toPos = new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]);
    const fromTarget = _qvActive.controls.target.clone();
    const toTarget = new THREE.Vector3(p.target[0], p.target[1], p.target[2]);
    const fromSph = new THREE.Spherical().setFromVector3(fromPos.clone().sub(fromTarget));
    const toSph = new THREE.Spherical().setFromVector3(toPos.clone().sub(toTarget));
    let dTheta = toSph.theta - fromSph.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;
    _qvActive.camLerp = {
      active: true,
      start: performance.now(),
      dur: prefersReducedMotion() ? 1 : (Math.abs(dTheta) > 2.0 ? 740 : 540),
      fromPos,
      toPos,
      fromTarget,
      toTarget,
      fromSph,
      toSph,
      dTheta,
      tmpSph: new THREE.Spherical()
    };
    _qvActive.controls.autoRotate = false;
    syncAutoSpinButtons(false);
    if (typeof _qvActive.wakeLoop === "function") _qvActive.wakeLoop();
    // Sync active preset button state in DOM (scoped to current panel if provided)
    const scopeEl = _qvActive.panelEl || document;
    scopeEl.querySelectorAll("[data-nb-qv-preset]").forEach((btn) => {
      btn.classList.toggle("nb-preset-active", btn.getAttribute("data-nb-qv-preset") === presetName);
    });
    try {
      window.dispatchEvent(new CustomEvent("nb:3d-preset-change", { detail: { preset: presetName } }));
    } catch (_) {}
  }

  function resetQuickView3D() {
    setQuickViewPreset("front");
    if (_qvActive) _qvActive.bounceVel = 0.16;
  }

  // Interactive 3D Floating Hotspot click handler (0 -> Close-up craft inspect, 1 -> Top-down macro view)
  function focusQuickViewHotspot(idx) {
    if (!_qvActive || _qvActive.destroyed) return;
    setQuickViewPreset(idx === 1 ? "top" : "closeup");
    if (!prefersReducedMotion()) _qvActive.bounceVel = 0.22;
    if (typeof _qvActive.wakeLoop === "function") _qvActive.wakeLoop();
  }

  function syncAutoSpinButtons(isSpinning) {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-nb-qv-spin]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(!!isSpinning));
      btn.classList.toggle("nb-spin-active", !!isSpinning);
      const ic = btn.querySelector("[data-nb-spin-icon]");
      if (ic) ic.textContent = isSpinning ? "⏸" : "▶";
    });
  }

  function toggleQuickViewAutoRotate() {
    if (!_qvActive || _qvActive.destroyed || !_qvActive.controls || prefersReducedMotion()) return false;
    const next = !_qvActive.controls.autoRotate;
    _qvActive.controls.autoRotate = next;
    syncAutoSpinButtons(next);
    if (typeof _qvActive.wakeLoop === "function") _qvActive.wakeLoop();
    return next;
  }

  // Studio 3D Postcard PNG Snapshot Export (synchronous render -> 0 preserveDrawingBuffer GPU penalty)
  function captureQuickViewSnapshot() {
    if (!_qvActive || _qvActive.destroyed || !_qvRenderer || !_qvActive.scene || !_qvActive.camera) return false;
    try {
      const s = _qvActive;
      _qvRenderer.render(s.scene, s.camera);
      const srcCanvas = _qvRenderer.domElement;

      const outW = 1080, outH = 1080;
      const out = document.createElement("canvas");
      out.width = outW;
      out.height = outH;
      const ctx = out.getContext("2d");

      // Matching studio mood backdrop
      const isGolden = _lightingMood === "golden";
      const bg = ctx.createRadialGradient(outW * 0.5, outH * 0.42, 60, outW * 0.5, outH * 0.5, outW * 0.72);
      if (isGolden) {
        bg.addColorStop(0, "#fffbf0");
        bg.addColorStop(0.55, "#fcefd5");
        bg.addColorStop(1, "#f2dcb8");
      } else {
        bg.addColorStop(0, "#ffffff");
        bg.addColorStop(0.58, "#f0f7ec");
        bg.addColorStop(1, "#dcebd8");
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, outW, outH);

      // Fit live WebGL canvas cleanly centered
      const srcAspect = srcCanvas.width / Math.max(1, srcCanvas.height);
      const maxBox = 860;
      let dw = maxBox, dh = maxBox;
      if (srcAspect > 1) dh = maxBox / srcAspect;
      else dw = maxBox * srcAspect;
      ctx.drawImage(srcCanvas, (outW - dw) / 2, (outH - dh) / 2 - 22, dw, dh);

      // Top studio badge
      drawRoundedRect(ctx, 300, 44, 480, 52, 26);
      ctx.fillStyle = "rgba(35, 77, 56, 0.92)";
      ctx.fill();
      ctx.fillStyle = "#f0fdf4";
      ctx.font = "800 20px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("NOURISHBITFE ORGANICS · 3D STUDIO", outW / 2, 77);

      // Bottom glass product caption ribbon
      const prod = s.product || {};
      const title = getProductDisplayName(prod);
      const meta = prod.calories_kcal
        ? `${prod.calories_kcal} kcal  ·  ${prod.protein_g || 0}g ${getProteinUnitLabel()}  ·  100% Organic`
        : "100% Traceable Organic Studio Preview";

      drawRoundedRect(ctx, 90, 910, 900, 122, 34);
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.fill();
      ctx.strokeStyle = "rgba(35, 77, 56, 0.16)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#173727";
      ctx.font = "800 34px 'Be Vietnam Pro', Inter, sans-serif";
      ctx.fillText(title.length > 38 ? title.slice(0, 37) + "…" : title, outW / 2, 964);
      ctx.fillStyle = "#526348";
      ctx.font = "700 22px Inter, sans-serif";
      ctx.fillText(meta, outW / 2, 1006);

      const url = out.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `nourishbitfe-3d-${prod.id || "studio"}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (typeof window.showNotice === "function") {
        window.showNotice("Đã lưu ảnh Studio 3D PNG!", "Saved 3D Studio PNG snapshot!", false, true);
      }
      try {
        window.dispatchEvent(new CustomEvent("nb:3d-snapshot", { detail: { productId: prod.id || null, mood: _lightingMood } }));
      } catch (_) {}
      return true;
    } catch (err) {
      console.warn("[NBFood3D] Snapshot export failed:", err && err.message ? err.message : err);
      return false;
    }
  }

  function computeAdaptivePresets(box, cls) {
    const size = new box.min.constructor();
    const center = new box.min.constructor();
    box.getSize(size);
    box.getCenter(center);

    const isTall = cls.type === "bottle" || cls.type === "pouch" || cls.type === "canister" || cls.type === "jar";
    const isFlatDish = cls.type === "bowl" && (cls.subtype === "shrimp" || cls.subtype === "herbs" || cls.subtype === "avocado_veggie");
    const targetY = Math.max(0.32, Math.min(1.06, center.y + (isTall ? 0.03 : 0.02)));
    const fitDim = Math.max(size.x, size.z, size.y * (isTall ? 1.16 : 1.02), 1.42);
    const frontDist = Math.max(3.45, Math.min(4.75, fitDim * 1.82));

    if (isTall) {
      return {
        front: { pos: [0.3, targetY + 0.56, frontDist], target: [0, targetY, 0] },
        closeup: { pos: [0.16, targetY + 0.2, Math.max(2.45, frontDist * 0.65)], target: [0, targetY + 0.04, 0.06] },
        top: { pos: [0.06, targetY + frontDist * 0.85, 1.32], target: [0, targetY - 0.04, 0] },
        back: { pos: [-0.24, targetY + 0.42, -frontDist], target: [0, targetY, 0] }
      };
    }

    if (isFlatDish) {
      return {
        front: { pos: [0.2, targetY + 1.95, Math.max(3.15, frontDist * 0.8)], target: [0, targetY + 0.04, 0] },
        closeup: { pos: [0.12, targetY + 1.24, Math.max(2.05, frontDist * 0.52)], target: [0, targetY + 0.06, 0.06] },
        top: { pos: [0.02, targetY + 3.25, 0.42], target: [0, targetY, 0] },
        back: { pos: [-0.2, targetY + 1.88, -Math.max(3.15, frontDist * 0.8)], target: [0, targetY + 0.04, 0] }
      };
    }

    return {
      front: { pos: [0.24, targetY + 1.45, Math.max(3.45, frontDist * 0.84)], target: [0, targetY + 0.08, 0] },
      closeup: { pos: [0.14, targetY + 0.92, Math.max(2.22, frontDist * 0.55)], target: [0, targetY + 0.14, 0.08] },
      top: { pos: [0.02, targetY + 3.3, 0.54], target: [0, targetY, 0] },
      back: { pos: [-0.24, targetY + 1.45, -Math.max(3.45, frontDist * 0.84)], target: [0, targetY + 0.08, 0] }
    };
  }

  async function mountQuickView3D(containerEl, product, onReady, opts = {}) {
    unmountQuickView3D();
    if (!containerEl || !hasWebGL()) {
      if (typeof onReady === "function") onReady(false);
      return;
    }

    _qvTotalMounts++;
    const session = {
      containerEl,
      panelEl: opts.panelEl || containerEl.closest(".nb-qv-3d-panel") || null,
      hotspotLayerEl: opts.hotspotLayerEl || null,
      presets: QV_PRESETS,
      destroyed: false,
      rafId: 0,
      tabVisible: document.visibilityState !== "hidden",
      THREE: null,
      scene: null,
      camera: null,
      controls: null,
      ro: null,
      domEl: null,
      bounceVel: 0,
      bounceOffset: 0,
      camLerp: null,
      hotspots: []
    };
    _qvActive = session;
    syncBackgroundLoopsForModal();

    const [core, OrbitControls] = await Promise.all([loadThreeCore(), loadOrbitControls()]);
    if (!core || !OrbitControls || session.destroyed || !containerEl.isConnected) {
      if (typeof onReady === "function") onReady(false);
      return;
    }

    const { THREE, RoomEnvironment } = core;
    session.THREE = THREE;

    try {
      const rect = containerEl.getBoundingClientRect();
      const width = Math.max(240, Math.round(rect.width));
      const height = Math.max(240, Math.round(rect.height));
      session.viewW = width;
      session.viewH = height;

      if (!_qvRenderer) {
        _qvRendererCreations++;
        const mobileLite = nbIsMobile3D();
        const weak = mobileLite || isWeakDevice();
        _qvRenderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: !weak,
          powerPreference: "low-power"
        });
        _qvRenderer.setClearColor(0x000000, 0);
        _qvRenderer.shadowMap.enabled = !weak;
        _qvRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
        _qvRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        _qvRenderer.toneMappingExposure = 1.12;
        if ("outputColorSpace" in _qvRenderer && THREE.SRGBColorSpace) {
          _qvRenderer.outputColorSpace = THREE.SRGBColorSpace;
        }
        _qvRenderer.domElement.className = "nb-qv-3d-canvas";
        _qvRenderer.domElement.setAttribute("aria-label", "Interactive 3D Food Model");
        _qvRenderer.domElement.addEventListener("webglcontextlost", (ev) => {
          try { ev.preventDefault(); } catch (_) {}
          try {
            const p = _qvActive && _qvActive.product;
            if (typeof onReady === "function") {
              onReady(false);
            }
          } catch (_) {}
          if (_qvActive) _qvActive.destroyed = true;
          _qvRenderer = null;
        }, false);
      }

      _qvRenderer.setPixelRatio(nbCapPixelRatio());
      _qvRenderer.setSize(width, height, false);
      containerEl.innerHTML = "";
      containerEl.appendChild(_qvRenderer.domElement);
      session.domEl = _qvRenderer.domElement;

      const scene = new THREE.Scene();
      session.scene = scene;
      scene.environment = getLightweightStudioEnvTex(THREE);
      if ("environmentIntensity" in scene) {
        scene.environmentIntensity = (LIGHTING_MOODS[_lightingMood] || LIGHTING_MOODS.morning).envIntensity;
      }

      const lighting = createStudioLighting(THREE, scene, { turntable: true, contactRadius: 1.32, contactOpacity: 0.56 });
      session.lighting = lighting;

      const qvGlow = createVolumetricGlowPlane(THREE);
      qvGlow.mesh.scale.setScalar(0.95);
      qvGlow.mesh.position.set(0, 1.15, -2.35);
      scene.add(qvGlow.mesh);
      if (session.panelEl) session.panelEl.classList.toggle("nb-stage-golden", _lightingMood === "golden");

      const foodModel = await buildFoodOrGLB(THREE, product, { withGarnish: true });
      session.product = product;
      if (session.destroyed || !containerEl.isConnected) {
        disposeObject3D(foodModel);
        return;
      }

      const pivot = new THREE.Group();
      pivot.add(foodModel);
      scene.add(pivot);

      // Compute exact Box3 to auto-frame camera presets & place non-overlapping 3D hotspots
      const cls = classifyFood(product);
      const modelBox = new THREE.Box3().setFromObject(foodModel);
      const modelSize = new THREE.Vector3();
      const modelCenter = new THREE.Vector3();
      modelBox.getSize(modelSize);
      modelBox.getCenter(modelCenter);

      session.presets = computeAdaptivePresets(modelBox, cls);
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
      const defaultPos = new THREE.Vector3(...session.presets.front.pos);
      const defaultTarget = new THREE.Vector3(...session.presets.front.target);
      const swoopStart = prefersReducedMotion()
        ? defaultPos.clone()
        : new THREE.Vector3(defaultPos.x - 1.55, defaultPos.y + 0.95, defaultPos.z + 1.55);
      camera.position.copy(swoopStart);
      session.camera = camera;

      const controls = new OrbitControls(camera, _qvRenderer.domElement);
      controls.target.copy(defaultTarget);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.enablePan = false;
      controls.minDistance = 2.0;
      controls.maxDistance = 6.8;
      controls.minPolarAngle = 0.12;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.autoRotate = !prefersReducedMotion();
      controls.autoRotateSpeed = 1.1;
      controls.update();
      session.controls = controls;

      controls.addEventListener("start", () => {
        controls.autoRotate = false;
        session.camLerp = null;
        syncAutoSpinButtons(false);
      });
      const isMobileQv = nbIsMobile3D();
      if (isMobileQv) {
        controls.autoRotate = false;
      }
      syncAutoSpinButtons(controls.autoRotate);
      const instancedFX = !isMobileQv ? createInstancedAmbientFX(THREE, 16, 4, 1.72, 0.022) : null;
      if (instancedFX) scene.add(instancedFX.group);

      // Subtle rising GLSL aroma steam on warm pan-seared meals (disabled on mobile for smooth 30fps)
      const isWarmMeal =
        cls.type === "bowl" &&
        (cls.subtype === "salmon" || cls.subtype === "shrimp" || cls.subtype === "chicken" || cls.subtype === "avocado_veggie");
      const warmSteam =
        !isMobileQv && isWarmMeal && !prefersReducedMotion()
          ? createWarmSteamFX(THREE, { width: 1.25, height: 1.08, opacity: 0.31 })
          : null;
      if (warmSteam) {
        warmSteam.group.position.set(0, Math.max(0.42, modelBox.max.y - 0.14), 0);
        pivot.add(warmSteam.group);
      }

      // 3D Floating Hotspots anchored cleanly outside model silhouette
      const hotspotLayer =
        session.hotspotLayerEl ||
        (session.panelEl && session.panelEl.querySelector(".nb-qv-hotspots")) ||
        document.getElementById("nbQvHotspotsLayer");
      const halfX = Math.max(0.55, modelSize.x * 0.5);
      const anchors = [
        new THREE.Vector3(-(halfX + 0.18), Math.min(modelBox.max.y * 0.84, 1.62), 0.18),
        new THREE.Vector3(halfX + 0.22, Math.max(0.42, modelCenter.y * 0.92), 0.24)
      ];

      if (hotspotLayer) {
        const hsNodes = hotspotLayer.querySelectorAll("[data-nb-hotspot-idx]");
        hsNodes.forEach((el, idx) => {
          if (anchors[idx]) {
            session.hotspots.push({
              el,
              localPos: anchors[idx].clone(),
              worldVec: new THREE.Vector3(),
              halfW: (el.offsetWidth || 96) / 2 + 10
            });
          }
        });
      }

      let downX = 0, downY = 0;
      session.onPointerDown = (e) => { downX = e.clientX; downY = e.clientY; };
      session.onPointerUp = (e) => {
        if (!prefersReducedMotion() && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
          session.bounceVel = 0.24;
          if (typeof session.wakeLoop === "function") session.wakeLoop();
        }
      };
      session.domEl.addEventListener("pointerdown", session.onPointerDown, { passive: true });
      session.domEl.addEventListener("pointerup", session.onPointerUp, { passive: true });
      session.onDblClick = () => resetQuickView3D();
      session.domEl.addEventListener("dblclick", session.onDblClick);

      // Pro Studio Keyboard Shortcuts & A11y Turntable Controls (1/2/3/4 angles, Left/Right 30deg step, L mood, S PNG snapshot, Space spin, R reset)
      session.onKeyDown = (e) => {
        if (session.destroyed || e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
        if (e.key === "1") setQuickViewPreset("front");
        else if (e.key === "2") setQuickViewPreset("closeup");
        else if (e.key === "3") setQuickViewPreset("top");
        else if (e.key === "4") setQuickViewPreset("back");
        else if (e.key === "r" || e.key === "R") resetQuickView3D();
        else if (e.key === "l" || e.key === "L") {
          if (typeof window.toggle3dLightingMood === "function") window.toggle3dLightingMood();
          else setLightingMood(_lightingMood === "golden" ? "morning" : "golden");
        } else if (e.key === "s" || e.key === "S") {
          captureQuickViewSnapshot();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          const modal = document.getElementById("nbQuickViewModal");
          const modalOpen = modal && !modal.classList.contains("hidden");
          if (!modalOpen && !document.getElementById("nbDetail3dViewport")) return;
          e.preventDefault();
          controls.autoRotate = false;
          syncAutoSpinButtons(false);
          const curOffset = camera.position.clone().sub(controls.target);
          const fromSph = new THREE.Spherical().setFromVector3(curOffset);
          const step = e.key === "ArrowLeft" ? -Math.PI / 6 : Math.PI / 6;
          const toSph = new THREE.Spherical(fromSph.radius, fromSph.phi, fromSph.theta + step);
          session.camLerp = {
            active: true,
            start: performance.now(),
            dur: 340,
            fromPos: camera.position.clone(),
            toPos: new THREE.Vector3().setFromSpherical(toSph).add(controls.target),
            fromTarget: controls.target.clone(),
            toTarget: controls.target.clone(),
            fromSph,
            toSph,
            dTheta: step,
            tmpSph: new THREE.Spherical()
          };
          if (prefersReducedMotion()) {
            camera.position.copy(session.camLerp.toPos);
            session.camLerp.active = false;
            if (session.renderOnce) session.renderOnce();
          } else if (typeof session.wakeLoop === "function") {
            session.wakeLoop();
          }
        } else if (e.key === " ") {
          const modal = document.getElementById("nbQuickViewModal");
          if (modal && !modal.classList.contains("hidden")) {
            e.preventDefault();
            toggleQuickViewAutoRotate();
          }
        }
      };
      window.addEventListener("keydown", session.onKeyDown);

      if ("ResizeObserver" in window) {
        session.ro = new ResizeObserver(() => {
          if (session.destroyed || !_qvRenderer) return;
          const r = containerEl.getBoundingClientRect();
          const w = Math.max(200, Math.round(r.width));
          const h = Math.max(200, Math.round(r.height));
          session.viewW = w;
          session.viewH = h;
          for (let i = 0; i < session.hotspots.length; i++) {
            const hs = session.hotspots[i];
            if (hs && hs.el) hs.halfW = (hs.el.offsetWidth || 96) / 2 + 10;
          }
          _qvRenderer.setPixelRatio(nbCapPixelRatio());
          _qvRenderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        });
        session.ro.observe(containerEl);
      }

      session.onVis = () => {
        session.tabVisible = document.visibilityState !== "hidden";
        if (session.tabVisible && !session.rafId && !session.destroyed) {
          lastTime = performance.now();
          session.rafId = requestAnimationFrame(tickQv);
        }
      };
      document.addEventListener("visibilitychange", session.onVis);

      const reduced = prefersReducedMotion();
      const introStart = performance.now();
      const introDur = reduced ? 1 : 820;
      let elapsed = 0;
      let lastTime = performance.now();

      // Sloshing liquid state driven by OrbitControls angular velocity
      let prevAzimuth = controls.getAzimuthalAngle();
      let prevPolar = controls.getPolarAngle();
      let sloshX = 0, sloshZ = 0, sloshVelX = 0, sloshVelZ = 0, sloshEnergy = 0;

      function updateLiquidSlosh(dt) {
        const rig = foodModel && foodModel.userData ? foodModel.userData.liquidRig : null;
        if (!rig || reduced) return;
        const az = controls.getAzimuthalAngle();
        const pol = controls.getPolarAngle();
        let dAz = az - prevAzimuth;
        if (dAz > Math.PI) dAz -= Math.PI * 2;
        if (dAz < -Math.PI) dAz += Math.PI * 2;
        const dPol = pol - prevPolar;
        prevAzimuth = az;
        prevPolar = pol;

        const viscousMul = rig.viscous ? 0.55 : 1.0;
        const safeDt = Math.max(0.008, dt);
        const azVel = Math.max(-6, Math.min(6, dAz / safeDt));
        const polVel = Math.max(-4, Math.min(4, dPol / safeDt));

        // Inject impulse from orbiting + click bounce
        sloshVelZ += (-azVel * 0.22 * viscousMul) * dt * 16;
        sloshVelX += (polVel * 0.28 * viscousMul + session.bounceVel * 0.65) * dt * 16;

        // Damped harmonic oscillator
        const stiffness = rig.viscous ? 18 : 34;
        const damping = rig.viscous ? 0.04 : 0.14;
        sloshVelX += -sloshX * stiffness * dt;
        sloshVelZ += -sloshZ * stiffness * dt;
        sloshVelX *= Math.pow(damping, dt);
        sloshVelZ *= Math.pow(damping, dt);
        sloshX = Math.max(-0.22, Math.min(0.22, sloshX + sloshVelX * dt));
        sloshZ = Math.max(-0.22, Math.min(0.22, sloshZ + sloshVelZ * dt));

        const speedMag = Math.abs(azVel) + Math.abs(polVel) + Math.abs(session.bounceVel) * 3;
        sloshEnergy += (Math.min(1, speedMag * 0.35) - sloshEnergy) * Math.min(1, dt * 6);

        rig.pivot.rotation.x = sloshX + Math.sin(elapsed * 2.2) * 0.015;
        rig.pivot.rotation.z = sloshZ + Math.cos(elapsed * 1.9) * 0.015;

        // Subtle animated meniscus wave on top disc vertices
        const posAttr = rig.surfMesh.geometry.attributes.position;
        const waveAmp = (0.004 + sloshEnergy * 0.022) * viscousMul;
        const freq = rig.viscous ? 4.2 : 6.8;
        for (let i = 0; i < posAttr.count; i++) {
          const vx = posAttr.getX(i);
          const vz = posAttr.getZ(i);
          const rNorm = Math.hypot(vx, vz) / Math.max(0.1, rig.radius);
          const w = Math.sin(vx * 7.5 + elapsed * freq) * Math.cos(vz * 7.5 - elapsed * freq * 0.85);
          posAttr.setY(i, rig.surfBaseY[i] + w * waveAmp * (1.0 - rNorm * 0.25));
        }
        posAttr.needsUpdate = true;
      }

      function springOvershoot(t) {
        if (t >= 1) return 1;
        const c4 = (2 * Math.PI) / 3;
        return 1 - Math.pow(2, -8 * t) * Math.cos(t * c4 * 1.35);
      }

      function updateHotspots() {
        if (!session.hotspots.length) return;
        const w = session.viewW || 280;
        const h = session.viewH || 272;
        for (let i = 0; i < session.hotspots.length; i++) {
          const hs = session.hotspots[i];
          hs.worldVec.copy(hs.localPos).applyMatrix4(pivot.matrixWorld);
          hs.worldVec.project(camera);
          const visible = hs.worldVec.z > -1 && hs.worldVec.z < 1;
          const halfW = hs.halfW || 58;
          const rawX = (hs.worldVec.x * 0.5 + 0.5) * w;
          const rawY = (-hs.worldVec.y * 0.5 + 0.5) * h;
          const sx = Math.max(halfW, Math.min(w - halfW, rawX));
          const minY = rawX > w * 0.5 ? 52 : 24;
          const sy = Math.max(minY, Math.min(h - 50, rawY));
          hs.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
          hs.el.style.opacity = visible ? "1" : "0";
        }
      }

      // Live 360° Studio Compass Azimuth Degree Readout element
      const degEl =
        (session.panelEl && session.panelEl.querySelector("[data-nb-qv-deg]")) ||
        document.querySelector("#nbQuickViewModal [data-nb-qv-deg]");
      let lastDegStr = "";

      function updateCompassDeg() {
        if (!degEl) return;
        const deg = (((Math.round((controls.getAzimuthalAngle() * 180) / Math.PI) % 360) + 360) % 360);
        const s = `${deg}°`;
        if (s !== lastDegStr) {
          lastDegStr = s;
          degEl.textContent = s;
        }
      }

      let qvLastRenderMs = 0;
      let qvInteractingUntil = 0;
      let _qvInTick = false;
      session.wakeLoop = () => {
        qvInteractingUntil = performance.now() + 900;
        if (!session.rafId && !_qvInTick && !session.destroyed && session.tabVisible && containerEl.isConnected) {
          lastTime = performance.now();
          session.rafId = requestAnimationFrame(tickQv);
        }
      };
      controls.addEventListener("start", session.wakeLoop);
      controls.addEventListener("change", () => {
        if (!_qvInTick && !session.rafId) session.wakeLoop();
      });

      function tickQv(now) {
        session.rafId = 0;
        if (session.destroyed || !session.tabVisible || !containerEl.isConnected) return;
        _qvInTick = true;

        const hasActiveSlosh = sloshEnergy > 0.0008;
        const hasGlbAnim = !!(foodModel && foodModel.userData && foodModel.userData.mixer);
        const isUserActive =
          now <= qvInteractingUntil ||
          !!(session.camLerp && session.camLerp.active) ||
          Math.abs(session.bounceVel) >= 0.01 ||
          Math.abs(session.bounceOffset) >= 0.005 ||
          hasActiveSlosh;
        const isLongIdle = !controls.autoRotate && !hasGlbAnim && !isUserActive && qvInteractingUntil > 0 && now > (qvInteractingUntil + (isMobileQv ? 400 : 1200));
        if (isLongIdle && !warmSteam) {
          _qvInTick = false;
          return;
        }
        const minQvMs = isMobileQv ? 33 : (isLongIdle && warmSteam ? 50 : (!isUserActive ? 33 : 0));
        if (minQvMs > 0 && qvLastRenderMs && (now - qvLastRenderMs) < minQvMs) {
          _qvInTick = false;
          session.rafId = requestAnimationFrame(tickQv);
          return;
        }
        qvLastRenderMs = now;

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += dt;

        const introT = Math.min(1, (now - introStart) / introDur);
        if (introT < 1 && controls.autoRotate && !session.camLerp) {
          const easeOut = 1 - Math.pow(1 - introT, 3);
          camera.position.lerpVectors(swoopStart, defaultPos, easeOut);
        }

        if (session.camLerp && session.camLerp.active) {
          const cl = session.camLerp;
          const rt = Math.min(1, (now - cl.start) / cl.dur);
          const re = 1 - Math.pow(1 - rt, 3);
          controls.target.lerpVectors(cl.fromTarget, cl.toTarget, re);
          if (cl.fromSph && cl.toSph && cl.tmpSph) {
            cl.tmpSph.radius = cl.fromSph.radius + (cl.toSph.radius - cl.fromSph.radius) * re;
            cl.tmpSph.phi = cl.fromSph.phi + (cl.toSph.phi - cl.fromSph.phi) * re;
            cl.tmpSph.theta = cl.fromSph.theta + cl.dTheta * re;
            camera.position.setFromSpherical(cl.tmpSph).add(controls.target);
          } else {
            camera.position.lerpVectors(cl.fromPos, cl.toPos, re);
          }
          if (rt >= 1) cl.active = false;
        }

        const popScale = reduced ? 1 : 0.62 + 0.38 * springOvershoot(introT);
        session.bounceVel += -session.bounceOffset * 185 * dt;
        session.bounceVel *= Math.pow(0.08, dt);
        session.bounceOffset += session.bounceVel * dt * 10;
        const bounceScale = 1 + Math.max(-0.08, Math.min(0.12, session.bounceOffset * 0.45));
        pivot.scale.setScalar(popScale * bounceScale);

        if (!reduced) {
          pivot.position.y = Math.sin(elapsed * 1.45) * 0.03;
          if (instancedFX) {
            // Keep ambient particles gracefully clear of close-up camera lens
            const camDist = camera.position.distanceTo(controls.target);
            instancedFX.group.visible = camDist > 2.7;
            if (instancedFX.group.visible) instancedFX.update(elapsed);
          }
        }

        const qvMoodVal = lighting.updateMood(dt, _qvRenderer);
        qvGlow.uniforms.uTime.value = elapsed;
        qvGlow.uniforms.uMood.value = qvMoodVal;
        qvGlow.mesh.quaternion.copy(camera.quaternion);
        if (foodModel && foodModel.userData && foodModel.userData.causticUniforms) {
          foodModel.userData.causticUniforms.uTime.value = elapsed;
          foodModel.userData.causticUniforms.uMood.value = qvMoodVal;
        }
        if (warmSteam) warmSteam.update(elapsed, qvMoodVal);
        if (foodModel && foodModel.userData && foodModel.userData.mixer) {
          foodModel.userData.mixer.update(dt);
        }
        updateLiquidSlosh(dt);

        pivot.updateMatrixWorld();
        controls.update();
        _qvRenderer.render(scene, camera);
        updateHotspots();
        updateCompassDeg();

        _qvInTick = false;
        if (!session.destroyed && !session.rafId) {
          session.rafId = requestAnimationFrame(tickQv);
        }
      }

      session.renderOnce = () => {
        if (session.destroyed || !_qvRenderer || !session.scene) return;
        const mVal = lighting.updateMood(1, _qvRenderer, true);
        if (foodModel && foodModel.userData && foodModel.userData.causticUniforms) {
          foodModel.userData.causticUniforms.uMood.value = mVal;
        }
        _qvRenderer.render(scene, camera);
      };

      pivot.updateMatrixWorld();
      _qvRenderer.render(scene, camera);
      updateHotspots();
      updateCompassDeg();
      session.rafId = requestAnimationFrame(tickQv);
      if (typeof onReady === "function") onReady(true);
      try {
        window.dispatchEvent(new CustomEvent("nb:3d-ready", { detail: { scope: "quickview", productId: product && product.id ? product.id : null } }));
      } catch (_) {}
    } catch (err) {
      console.warn("[NBFood3D] QuickView 3D init error:", err && err.message ? err.message : err);
      try {
        if (containerEl) {
          const rawUrl = product && (product.image_url || product.img) ? String(product.image_url || product.img).trim() : "";
          const safeUrl = /^(https?:\/\/|\.\/|\/|data:image\/)/i.test(rawUrl) ? rawUrl : "./assets/bg/farm-meadow-bg.webp";
          const fallbackUrl = safeUrl.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          const fallbackMsg = t5(
            "Hiển thị ảnh 2D (không thể khởi tạo mô hình 3D trên thiết bị này).",
            "Showing 2D photo (3D model could not be initialized on this device).",
            "显示 2D 图片（当前设备无法初始化 3D 模型）。",
            "2D 사진 표시(이 기기에서 3D 모델을 초기화할 수 없습니다).",
            "2D写真を表示中（この端末では3Dモデルを初期化できません）。"
          );
          containerEl.innerHTML = `<div class="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center"><img src="${fallbackUrl}" alt="" class="max-h-[200px] w-auto rounded-2xl object-cover shadow-sm"><p class="text-[11px] font-medium text-[#526348]">${fallbackMsg}</p></div>`;
        }
      } catch (_) {}
      if (typeof onReady === "function") onReady(false);
    }
  }

  function setLightingMood(mood) {
    const next = mood === "golden" ? "golden" : "morning";
    _lightingMood = next;
    if (typeof document !== "undefined") {
      const isGolden = next === "golden";
      const heroEl = document.getElementById("nbHero3d");
      if (heroEl) heroEl.classList.toggle("nb-hero-golden", isGolden);
      document.querySelectorAll(".nb-hero-food-stage, .nb-combo-3d-stage, .nb-qv-3d-panel").forEach((el) => {
        el.classList.toggle("nb-stage-golden", isGolden);
      });
      document.querySelectorAll("[data-nb-mood-btn]").forEach((btn) => {
        btn.setAttribute("data-nb-mood", next);
        btn.setAttribute("aria-pressed", String(isGolden));
        btn.classList.toggle("nb-mood-golden", isGolden);
      });
    }
    if (prefersReducedMotion()) {
      if (_causticsSession && _causticsSession.renderOnce) _causticsSession.renderOnce();
      if (_heroSession && _heroSession.renderOnce) _heroSession.renderOnce();
      if (_comboSession && _comboSession.renderOnce) _comboSession.renderOnce();
      if (_qvActive && _qvActive.renderOnce) _qvActive.renderOnce();
    } else {
      if (_qvActive && typeof _qvActive.wakeLoop === "function") _qvActive.wakeLoop();
    }
    try {
      window.dispatchEvent(new CustomEvent("nb:mood-changed", { detail: { mood: next } }));
    } catch (_) {}
    return next;
  }

  window.NBFood3D = {
    hasWebGL,
    classifyFood,
    mountHeroShowcase,
    unmountHeroShowcase,
    mountComboTray,
    setComboTray,
    unmountComboTray,
    mountQuickView3D,
    unmountQuickView3D,
    setQuickViewPreset,
    resetQuickView3D,
    focusQuickViewHotspot,
    toggleQuickViewAutoRotate,
    captureQuickViewSnapshot,
    setLightingMood,
    getLightingMood,
    getMediaManifest: loadMediaManifest,
    getGlbUrlForProduct,
    getVideoUrlForProduct,
    setBackgroundPaused: (paused) => {
      _manualBgPaused = !!paused;
      syncBackgroundLoopsForModal();
    },
    setEcoMode: (on) => {
      const flag = !!on;
      ["nbHeroCanvas", "nbHeroFoodCanvas", "nbCombo3dCanvas"].forEach((id) => {
        const el = typeof document !== "undefined" ? document.getElementById(id) : null;
        if (el) el.style.display = flag ? "none" : "";
      });
      if (flag) {
        try { unmountHeroCaustics(); } catch (_) {}
        try { unmountHeroShowcase(); } catch (_) {}
        try { unmountComboTray(); } catch (_) {}
      } else if (typeof window !== "undefined" && window.State && window.State.route === "shop") {
        try { mountHeroShowcase(); } catch (_) {}
      }
    },
    getStats: () => ({
      qvRendererCreations: _qvRendererCreations,
      qvTotalMounts: _qvTotalMounts,
      hasHero: !!_heroSession,
      hasCaustics: !!_causticsSession,
      hasComboTray: !!_comboSession,
      lightingMood: _lightingMood
    })
  };

  // [M1 <-> M2 Event Bus] Gentle 3D Rattan Tray reaction when M2 personalizes Smart Combo via BMI/TDEE
  if (typeof window !== "undefined") {
    window.addEventListener("nb:combo:personalized", (e) => {
      try {
        const d = (e && e.detail) || {};
        if (!_comboSession || _comboSession.destroyed) return;
        const prods = (window.State && Array.isArray(window.State.products)) ? window.State.products : [];
        if (Array.isArray(d.itemIds) && d.itemIds.length && prods.length) {
          const items = d.itemIds.map((id) => prods.find((p) => Number(p.id) === Number(id))).filter(Boolean);
          if (items.length) setComboTray(d.comboId || ("m2_" + d.itemIds.join("_")), items);
        }
        if (!prefersReducedMotion()) {
          _comboSession.trayPulseVel = 0.22;
          _comboSession.dragSpinVel = 1.65;
          if (_comboSession.startLoop) _comboSession.startLoop();
        } else if (_comboSession.renderOnce) {
          _comboSession.renderOnce();
        }
      } catch (_) {}
    });
  }
})();
