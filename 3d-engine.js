/* ============================================================================
 * NourishBitfe Organics — Spatial 3D UI Motion Engine (3d-engine.js)
 * - Event-delegated rAF-lerp Interactive 3D Tilt Cards (zero memory leaks)
 * - Magnetic 3D Buttons (fine-pointer desktop subtle pull + specular cursor glow)
 * - Quick View 2D Depth Inspect Stage & lazy <model-viewer> AR loader
 * - 3D Parabolic Fly-to-Cart animation + ripple + 8 sparkles
 * - 3D Organic Confetti Canvas Celebration (auto-cleaned after 3s)
 * - Living 2.5D/3D Cart Tote spring feedback
 * - Smooth nbAnimateNumber utility for KPI / BMI / TDEE metrics
 * ============================================================================ */

(function () {
  "use strict";

  const MODEL_VIEWER_CDN_URL = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";

  const isEcoMode = () =>
    (typeof document !== "undefined" && document.documentElement && document.documentElement.classList.contains("nb-eco-mode")) ||
    (typeof localStorage !== "undefined" && localStorage.getItem("nb_eco_mode_v1") === "1");

  const prefersReducedMotion = () =>
    isEcoMode() ||
    (typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const isFinePointer = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let _modelViewerLoaded = false;
  function ensureModelViewerLoaded() {
    if (_modelViewerLoaded || typeof customElements === "undefined" || customElements.get("model-viewer")) {
      _modelViewerLoaded = true;
      return;
    }
    _modelViewerLoaded = true;
    const script = document.createElement("script");
    script.type = "module";
    script.src = MODEL_VIEWER_CDN_URL;
    document.head.appendChild(script);
  }

  /* ==========================================================================
   * 1. HERO CSS 3D FALLBACK PARALLAX (food-3d-viewer.js owns WebGL & GLSL Shaders)
   * ========================================================================== */
  let _heroParallaxSession = null;

  function unmountHero() {
    if (!_heroParallaxSession) return;
    const s = _heroParallaxSession;
    _heroParallaxSession = null;
    if (s.heroEl && s.onPointerMove) s.heroEl.removeEventListener("pointermove", s.onPointerMove);
    if (s.heroEl && s.onPointerLeave) s.heroEl.removeEventListener("pointerleave", s.onPointerLeave);
    if (s.onInvalidateRect) {
      window.removeEventListener("scroll", s.onInvalidateRect);
      window.removeEventListener("resize", s.onInvalidateRect);
    }
  }

  let _nbIsScrolling = false;
  let _nbScrollIdleTimer = null;
  if (typeof window !== "undefined") {
    window.addEventListener("scroll", () => {
      _nbIsScrolling = true;
      if (_nbScrollIdleTimer) clearTimeout(_nbScrollIdleTimer);
      _nbScrollIdleTimer = setTimeout(() => { _nbIsScrolling = false; }, 150);
    }, { passive: true });
  }

  function mountHero() {
    const heroEl = document.getElementById("nbHero3d");
    if (!heroEl) {
      unmountHero();
      return;
    }
    if (_heroParallaxSession && _heroParallaxSession.heroEl === heroEl) return;
    unmountHero();
    if (window.innerWidth < 768 || !isFinePointer() || prefersReducedMotion()) return;

    const session = { heroEl };
    let cachedHeroRect = null;
    session.onInvalidateRect = () => { cachedHeroRect = null; };
    window.addEventListener("scroll", session.onInvalidateRect, { passive: true });
    window.addEventListener("resize", session.onInvalidateRect, { passive: true });
    session.onPointerMove = (e) => {
      if (_nbIsScrolling) return;
      const rect = cachedHeroRect || (cachedHeroRect = heroEl.getBoundingClientRect());
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      heroEl.style.setProperty("--nb-px", nx.toFixed(3));
      heroEl.style.setProperty("--nb-py", ny.toFixed(3));
    };
    session.onPointerLeave = () => {
      heroEl.style.setProperty("--nb-px", "0");
      heroEl.style.setProperty("--nb-py", "0");
    };
    heroEl.addEventListener("pointermove", session.onPointerMove, { passive: true });
    heroEl.addEventListener("pointerleave", session.onPointerLeave, { passive: true });
    _heroParallaxSession = session;
  }

  /* ==========================================================================
   * 2. INTERACTIVE 3D TILT CARDS (Event Delegation + rAF Lerp, 0 Memory Leaks)
   * ========================================================================== */
  const _tiltStates = new Map();
  let _tiltRafId = 0;
  let _currentHoveredCard = null;
  let _tiltDelegated = false;

  function ensureCardState(el) {
    let st = _tiltStates.get(el);
    if (!st) {
      st = {
        rx: 0, ry: 0, tz: 0, scale: 1,
        gx: 50, gy: 50, go: 0,
        shX: 0, shY: 12,
        tRx: 0, tRy: 0, tTz: 0, tScale: 1,
        tGx: 50, tGy: 50, tGo: 0,
        tShX: 0, tShY: 12,
        active: false
      };
      _tiltStates.set(el, st);
    }
    return st;
  }

  function releaseCard(el) {
    if (!el) return;
    const st = _tiltStates.get(el);
    if (!st) return;
    st.active = false;
    st.tRx = 0;
    st.tRy = 0;
    st.tTz = 0;
    st.tScale = 1;
    st.tGo = 0;
    st.tShX = 0;
    st.tShY = 12;
    el.classList.remove("nb-tilting");
    startTiltLoop();
  }

  function startTiltLoop() {
    if (_tiltRafId) return;
    _tiltRafId = requestAnimationFrame(stepTiltLoop);
  }

  function stepTiltLoop() {
    _tiltRafId = 0;
    const lerp = 0.14;
    let needsMore = false;

    _tiltStates.forEach((st, el) => {
      if (!el.isConnected) {
        _tiltStates.delete(el);
        return;
      }
      const pRx = st.rx, pRy = st.ry, pTz = st.tz, pScale = st.scale;
      const pGx = st.gx, pGy = st.gy, pGo = st.go, pShX = st.shX, pShY = st.shY;

      st.rx += (st.tRx - st.rx) * lerp;
      st.ry += (st.tRy - st.ry) * lerp;
      st.tz += (st.tTz - st.tz) * lerp;
      st.scale += (st.tScale - st.scale) * lerp;
      st.gx += (st.tGx - st.gx) * 0.2;
      st.gy += (st.tGy - st.gy) * 0.2;
      st.go += (st.tGo - st.go) * 0.16;
      st.shX += (st.tShX - st.shX) * lerp;
      st.shY += (st.tShY - st.shY) * lerp;

      const changed =
        Math.abs(st.rx - pRx) > 0.005 ||
        Math.abs(st.ry - pRy) > 0.005 ||
        Math.abs(st.tz - pTz) > 0.005 ||
        Math.abs(st.scale - pScale) > 0.0002 ||
        Math.abs(st.gx - pGx) > 0.05 ||
        Math.abs(st.gy - pGy) > 0.05 ||
        Math.abs(st.go - pGo) > 0.001 ||
        Math.abs(st.shX - pShX) > 0.05 ||
        Math.abs(st.shY - pShY) > 0.05;

      if (changed) {
        el.style.setProperty("--nb-rx", st.rx.toFixed(2) + "deg");
        el.style.setProperty("--nb-ry", st.ry.toFixed(2) + "deg");
        el.style.setProperty("--nb-tz", st.tz.toFixed(2) + "px");
        el.style.setProperty("--nb-scale", st.scale.toFixed(4));
        el.style.setProperty("--nb-glare-x", st.gx.toFixed(1) + "%");
        el.style.setProperty("--nb-glare-y", st.gy.toFixed(1) + "%");
        el.style.setProperty("--nb-glare-o", st.go.toFixed(3));
        el.style.setProperty("--nb-sh-x", st.shX.toFixed(1) + "px");
        el.style.setProperty("--nb-sh-y", st.shY.toFixed(1) + "px");
      }

      const settled =
        !st.active &&
        Math.abs(st.rx) < 0.03 &&
        Math.abs(st.ry) < 0.03 &&
        Math.abs(st.tz) < 0.05 &&
        Math.abs(st.scale - 1) < 0.0008 &&
        Math.abs(st.go) < 0.008;

      if (settled) {
        el.style.setProperty("--nb-rx", "0deg");
        el.style.setProperty("--nb-ry", "0deg");
        el.style.setProperty("--nb-tz", "0px");
        el.style.setProperty("--nb-scale", "1");
        el.style.setProperty("--nb-glare-o", "0");
        el.style.setProperty("--nb-sh-x", "0px");
        el.style.setProperty("--nb-sh-y", "12px");
        _tiltStates.delete(el);
      } else {
        needsMore = true;
      }
    });

    if (needsMore) {
      _tiltRafId = requestAnimationFrame(stepTiltLoop);
    }
  }

  let _cachedCardRect = null;
  let _cachedMagRect = null;
  let _pointerDelegated = false;

  function initInteractivePointerDelegation() {
    if (_pointerDelegated || typeof document === "undefined") return;
    _pointerDelegated = true;
    _tiltDelegated = true;
    _magDelegated = true;

    const releaseHover = () => {
      if (_currentHoveredCard) {
        releaseCard(_currentHoveredCard);
        _currentHoveredCard = null;
        _cachedCardRect = null;
      }
      if (_activeMagBtn) {
        releaseMag(_activeMagBtn);
        _activeMagBtn = null;
        _cachedMagRect = null;
      }
    };

    let _pointerMoveRaf = 0;
    let _pendingMoveEvent = null;
    const processPointerMove = () => {
      _pointerMoveRaf = 0;
      const e = _pendingMoveEvent;
      if (!e) return;
      _pendingMoveEvent = null;
      if (e.pointerType !== "mouse" || !isFinePointer() || prefersReducedMotion()) {
        releaseHover();
        return;
      }
      const target = e.target;
      const card = target && target.closest ? target.closest("[data-nb-tilt]") : null;
      if (_currentHoveredCard && _currentHoveredCard !== card) {
        releaseCard(_currentHoveredCard);
        _currentHoveredCard = null;
        _cachedCardRect = null;
      }
      if (card) {
        if (!_cachedCardRect || _currentHoveredCard !== card) {
          _currentHoveredCard = card;
          _cachedCardRect = card.getBoundingClientRect();
        }
        const rect = _cachedCardRect;
        if (rect && rect.width && rect.height) {
          const maxDeg = Number(card.getAttribute("data-nb-tilt-max")) || 8.5;
          const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          const nx = (px - 0.5) * 2;
          const ny = (py - 0.5) * 2;

          const st = ensureCardState(card);
          st.active = true;
          st.tRx = -ny * maxDeg;
          st.tRy = nx * maxDeg;
          st.tTz = -5;
          st.tScale = 1.015;
          st.tGx = px * 100;
          st.tGy = py * 100;
          st.tGo = 0.85;
          st.tShX = -nx * 14;
          st.tShY = -ny * 10 + 18;

          card.classList.add("nb-tilting");
          startTiltLoop();
        }
      }

      const btn = target && target.closest ? target.closest("[data-nb-magnetic]") : null;
      if (_activeMagBtn && _activeMagBtn !== btn) {
        releaseMag(_activeMagBtn);
        _activeMagBtn = null;
        _cachedMagRect = null;
      }
      if (btn && !btn.disabled) {
        if (!_cachedMagRect || _activeMagBtn !== btn) {
          _activeMagBtn = btn;
          _cachedMagRect = btn.getBoundingClientRect();
        }
        const r = _cachedMagRect;
        if (r && r.width && r.height) {
          const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          let mst = _magStates.get(btn);
          if (!mst) {
            mst = { x: 0, y: 0, tx: 0, ty: 0, gx: 50, gy: 50, o: 0, to: 0, active: false };
            _magStates.set(btn, mst);
          }
          mst.active = true;
          mst.tx = (px - 0.5) * 9;
          mst.ty = (py - 0.5) * 6;
          mst.gx = px * 100;
          mst.gy = py * 100;
          mst.to = 1;
          if (!_magRafId) _magRafId = requestAnimationFrame(stepMagLoop);
        }
      }
    };

    if (window.innerWidth < 768 || !isFinePointer()) return;

    document.addEventListener(
      "pointermove",
      (e) => {
        if (_nbIsScrolling || e.pointerType !== "mouse" || isEcoMode() || !isFinePointer() || prefersReducedMotion()) {
          if (_currentHoveredCard || _activeMagBtn) releaseHover();
          return;
        }
        _pendingMoveEvent = e;
        if (!_pointerMoveRaf) {
          _pointerMoveRaf = requestAnimationFrame(processPointerMove);
        }
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", releaseHover, { passive: true });
    window.addEventListener("scroll", releaseHover, { passive: true });
    window.addEventListener(
      "resize",
      () => {
        _cachedCardRect = null;
        _cachedMagRect = null;
      },
      { passive: true }
    );
  }

  function initTiltDelegation() {
    initInteractivePointerDelegation();
  }

  /* ==========================================================================
   * 3. QUICK VIEW 3D INSPECT STAGE (+ Automatic <model-viewer> for .glb/.gltf)
   * ========================================================================== */
  let _qvSession = null;

  function unmountQuickViewStage() {
    if (!_qvSession) return;
    const s = _qvSession;
    _qvSession = null;
    s.destroyed = true;
    if (s.rafId) cancelAnimationFrame(s.rafId);
    if (s.stageEl) {
      s.stageEl.removeEventListener("pointerdown", s.onPointerDown);
      s.stageEl.removeEventListener("pointermove", s.onPointerMove);
      s.stageEl.removeEventListener("pointerleave", s.onPointerLeave);
    }
    if (s.onPointerUp) {
      window.removeEventListener("pointerup", s.onPointerUp);
      window.removeEventListener("pointercancel", s.onPointerUp);
    }
    if (s.resetBtn && s.onReset) {
      s.resetBtn.removeEventListener("click", s.onReset);
    }
  }

  function mountQuickViewStage(stageEl, product) {
    unmountQuickViewStage();
    if (!stageEl) return;

    const cardEl = stageEl.querySelector("#nbQvCard3d");
    const pedestalEl = stageEl.querySelector("#nbQvPedestal");
    const resetBtn = stageEl.querySelector("#nbQvReset3d");
    if (!cardEl) return;

    if (prefersReducedMotion()) return;

    const session = {
      stageEl,
      cardEl,
      pedestalEl,
      resetBtn,
      destroyed: false,
      rafId: 0,
      dragging: false,
      lockedAngle: false,
      startX: 0,
      startY: 0,
      baseRx: 0,
      baseRy: 0,
      rx: 0,
      ry: 0,
      tRx: 3,
      tRy: -6,
      gx: 42,
      gy: 38,
      tGx: 42,
      tGy: 38,
      go: 0.22,
      tGo: 0.22
    };
    _qvSession = session;

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    function startQvLoop() {
      if (session.destroyed || session.rafId) return;
      session.rafId = requestAnimationFrame(stepQv);
    }

    function stepQv() {
      session.rafId = 0;
      if (session.destroyed || !cardEl.isConnected) {
        unmountQuickViewStage();
        return;
      }
      const lerp = session.dragging ? 0.28 : 0.12;
      session.rx += (session.tRx - session.rx) * lerp;
      session.ry += (session.tRy - session.ry) * lerp;
      session.gx += (session.tGx - session.gx) * 0.18;
      session.gy += (session.tGy - session.gy) * 0.18;
      session.go += (session.tGo - session.go) * 0.15;

      cardEl.style.setProperty("--nb-qv-rx", session.rx.toFixed(2) + "deg");
      cardEl.style.setProperty("--nb-qv-ry", session.ry.toFixed(2) + "deg");
      cardEl.style.setProperty("--nb-qv-gx", session.gx.toFixed(1) + "%");
      cardEl.style.setProperty("--nb-qv-gy", session.gy.toFixed(1) + "%");
      cardEl.style.setProperty("--nb-qv-go", session.go.toFixed(3));

      if (pedestalEl) {
        const pedX = (-session.ry * 0.75).toFixed(1) + "px";
        const pedScale = clamp(1 - Math.abs(session.ry) * 0.005, 0.84, 1.06).toFixed(3);
        pedestalEl.style.setProperty("--nb-qv-ped-x", pedX);
        pedestalEl.style.setProperty("--nb-qv-ped-s", pedScale);
      }

      const moving =
        session.dragging ||
        Math.abs(session.tRx - session.rx) > 0.04 ||
        Math.abs(session.tRy - session.ry) > 0.04 ||
        Math.abs(session.tGo - session.go) > 0.008;

      if (moving) {
        session.rafId = requestAnimationFrame(stepQv);
      }
    }

    session.onPointerDown = (e) => {
      if (e.target && e.target.closest && e.target.closest("button")) return;
      session.dragging = true;
      session.lockedAngle = true;
      session.startX = e.clientX;
      session.startY = e.clientY;
      session.baseRx = session.tRx;
      session.baseRy = session.tRy;
      stageEl.classList.add("nb-qv-dragging");
      session.tGo = 0.65;
      startQvLoop();
    };

    session.onPointerMove = (e) => {
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (session.dragging) {
        const dx = e.clientX - session.startX;
        const dy = e.clientY - session.startY;
        session.tRy = clamp(session.baseRy + dx * 0.22, -24, 24);
        session.tRx = clamp(session.baseRx - dy * 0.16, -15, 15);
        session.tGx = clamp(50 + session.tRy * 1.8, 10, 90);
        session.tGy = clamp(50 - session.tRx * 2.2, 10, 90);
        session.tGo = 0.72;
        startQvLoop();
        return;
      }

      if (e.pointerType === "mouse" && isFinePointer() && !session.lockedAngle) {
        const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
        session.tRy = (px - 0.5) * 20;
        session.tRx = -(py - 0.5) * 14;
        session.tGx = px * 100;
        session.tGy = py * 100;
        session.tGo = 0.62;
        startQvLoop();
      }
    };

    session.onPointerUp = () => {
      if (!session.dragging) return;
      session.dragging = false;
      stageEl.classList.remove("nb-qv-dragging");
      session.tGo = 0.32;
      startQvLoop();
    };

    session.onPointerLeave = () => {
      if (session.dragging || session.lockedAngle) return;
      session.tRx = 0;
      session.tRy = 0;
      session.tGx = 50;
      session.tGy = 45;
      session.tGo = 0.15;
      startQvLoop();
    };

    session.onReset = (e) => {
      e.stopPropagation();
      session.lockedAngle = false;
      session.tRx = 0;
      session.tRy = 0;
      session.tGx = 50;
      session.tGy = 45;
      session.tGo = 0.18;
      startQvLoop();
    };

    stageEl.addEventListener("pointerdown", session.onPointerDown);
    stageEl.addEventListener("pointermove", session.onPointerMove, { passive: true });
    stageEl.addEventListener("pointerleave", session.onPointerLeave, { passive: true });
    window.addEventListener("pointerup", session.onPointerUp, { passive: true });
    window.addEventListener("pointercancel", session.onPointerUp, { passive: true });
    if (resetBtn) resetBtn.addEventListener("click", session.onReset);

    // Subtle welcome 3D presentation tilt then settle smoothly
    startQvLoop();
    setTimeout(() => {
      if (!session.destroyed && !session.dragging && !session.lockedAngle) {
        session.tRx = 0;
        session.tRy = 0;
        session.tGo = 0.16;
        startQvLoop();
      }
    }, 650);
  }

  /* ==========================================================================
   * 4. 3D PARABOLIC FLY-TO-CART ANIMATION
   * ========================================================================== */
  function flyToCart3D(sourceEl, imgUrl, onLand) {
    if (typeof window === "undefined" || !sourceEl) {
      if (typeof onLand === "function") onLand();
      return;
    }
    if (prefersReducedMotion()) {
      if (typeof onLand === "function") onLand();
      return;
    }

    const cartBtn = document.getElementById("headerCartButton");
    if (!cartBtn) {
      if (typeof onLand === "function") onLand();
      return;
    }

    const sourceRect = sourceEl.getBoundingClientRect();
    const targetRect = cartBtn.getBoundingClientRect();
    if (!targetRect.width && !targetRect.height) {
      if (typeof onLand === "function") onLand();
      return;
    }

    const flyer = document.createElement("img");
    flyer.src = imgUrl || "";
    flyer.alt = "";
    flyer.className = "nb-flyer-3d";
    flyer.style.width = "48px";
    flyer.style.height = "48px";

    const startX = sourceRect.left + sourceRect.width / 2 - 24;
    const startY = sourceRect.top + sourceRect.height / 2 - 24;
    const endX = targetRect.left + targetRect.width / 2 - 24;
    const endY = targetRect.top + targetRect.height / 2 - 24;

    const dist = Math.hypot(endX - startX, endY - startY);
    const arcLift = Math.max(90, Math.min(210, dist * 0.32));
    // Parabolic Bézier control point elevated in Y and slightly arched horizontally
    const ctrlX = (startX + endX) * 0.5 + (endX >= startX ? -36 : 36);
    const ctrlY = Math.min(startY, endY) - arcLift;

    flyer.style.left = "0px";
    flyer.style.top = "0px";
    flyer.style.transform = `perspective(800px) translate3d(${startX}px, ${startY}px, 0px) scale(1)`;
    document.body.appendChild(flyer);

    const duration = 620;
    const t0 = performance.now();
    const trailMarks = [0.35, 0.7];
    const trailColors = ["#234d38", "#ea580c"];
    let trailIdx = 0;

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 3.2);
    }

    function spawnTrailDot(px, py, color) {
      try {
        const dot = document.createElement("span");
        dot.className = "nb-fly-trail-dot";
        dot.style.left = (px + 24) + "px";
        dot.style.top = (py + 24) + "px";
        dot.style.backgroundColor = color;
        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 380);
      } catch (_) {}
    }

    function spawnCartRipple(btn) {
      if (!btn || prefersReducedMotion()) return;
      try {
        btn.classList.remove("nb-cart-land-bump");
        void btn.offsetWidth;
        btn.classList.add("nb-cart-land-bump");
        setTimeout(() => btn.classList.remove("nb-cart-land-bump"), 440);

        const r = btn.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        // Expanding concentric ripple ring
        const ring = document.createElement("div");
        ring.className = "nb-cart-ripple-ring";
        ring.style.left = cx + "px";
        ring.style.top = cy + "px";
        document.body.appendChild(ring);
        setTimeout(() => ring.remove(), 660);

        // Rising organic "+1" emerald pop badge above cart button
        const plusOne = document.createElement("span");
        plusOne.className = "nb-cart-plus-one";
        plusOne.textContent = "+1";
        plusOne.style.left = cx + "px";
        plusOne.style.top = (cy - 10) + "px";
        document.body.appendChild(plusOne);
        setTimeout(() => plusOne.remove(), 740);

        // 4 Organic glowing micro-sparkle particles bursting outward
        const sparkColors = ["#234d38", "#ea580c", "#16a34a", "#ca8a04"];
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2 + 0.25;
          const dist = 26 + (i % 2) * 14;
          const dot = document.createElement("span");
          dot.className = "nb-cart-sparkle-dot";
          dot.style.left = cx + "px";
          dot.style.top = cy + "px";
          dot.style.backgroundColor = sparkColors[i % sparkColors.length];
          dot.style.color = sparkColors[i % sparkColors.length];
          dot.style.setProperty("--nb-sx", (Math.cos(ang) * dist).toFixed(1) + "px");
          dot.style.setProperty("--nb-sy", (Math.sin(ang) * dist).toFixed(1) + "px");
          document.body.appendChild(dot);
          setTimeout(() => dot.remove(), 620);
        }
      } catch (_) {}
    }

    function stepFly(now) {
      const raw = Math.min(1, (now - t0) / duration);
      const t = easeOutQuart(raw);
      const inv = 1 - t;

      // Quadratic Bézier position
      const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
      const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
      // 3D depth bulge along Z peaking mid-arc
      const z = Math.sin(raw * Math.PI) * 115;
      // Dynamic 3D tumble rotation & scale curve (pop slightly larger at apex, shrink into cart)
      const scale = 1 + Math.sin(raw * Math.PI) * 0.22 - raw * 0.78;
      const rotZ = raw * 380;
      const rotY = Math.sin(raw * Math.PI * 1.5) * 42;
      const rotX = Math.sin(raw * Math.PI) * -28;
      const opacity = raw < 0.78 ? 1 : Math.max(0.12, 1 - (raw - 0.78) / 0.22);

      flyer.style.transform = `perspective(850px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${Math.max(0.2, scale).toFixed(3)})`;
      flyer.style.opacity = opacity.toFixed(3);

      if (trailIdx < trailMarks.length && raw >= trailMarks[trailIdx]) {
        spawnTrailDot(x, y, trailColors[trailIdx % trailColors.length]);
        trailIdx++;
      }

      if (raw < 1) {
        requestAnimationFrame(stepFly);
      } else {
        flyer.remove();
        spawnCartRipple(cartBtn);
        if (typeof onLand === "function") onLand();
      }
    }

    requestAnimationFrame(stepFly);
  }

  /* ==========================================================================
   * 5. SMOOTH NUMBER COUNTER (nbAnimateNumber) FOR BMI / TDEE / KPI CARDS
   * ========================================================================== */
  function nbAnimateNumber(el, targetVal, opts = {}) {
    if (!el) return;
    const end = Number(targetVal);
    if (!Number.isFinite(end)) return;

    const decimals = Number.isInteger(opts.decimals) ? opts.decimals : (String(targetVal).includes(".") ? 1 : 0);
    const duration = Number(opts.duration) || 560;
    const prefix = opts.prefix || "";
    const suffix = opts.suffix || "";
    const locale = opts.locale || false;

    const format = (v) => {
      const formatted = locale
        ? Number(v.toFixed(decimals)).toLocaleString("vi-VN")
        : v.toFixed(decimals);
      return prefix + formatted + suffix;
    };

    if (prefersReducedMotion()) {
      el.textContent = format(end);
      return;
    }

    const start = Number(opts.from ?? 0);
    const t0 = performance.now();

    function frame(now) {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / duration);
      // Smooth cubic-bezier-like ease-out matching --nb-ease
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + (end - start) * eased;
      el.textContent = format(val);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = format(end);
    }

    requestAnimationFrame(frame);
  }

  function animateMarkedNumbers() {
    const nodes = document.querySelectorAll("[data-nb-animate-num]");
    if (!nodes.length) return;
    nodes.forEach((el) => {
      const raw = el.getAttribute("data-nb-animate-num");
      const dec = el.hasAttribute("data-nb-decimals")
        ? Number(el.getAttribute("data-nb-decimals"))
        : (String(raw).includes(".") ? 1 : 0);
      const suffix = el.getAttribute("data-nb-suffix") || "";
      const locale = el.getAttribute("data-nb-locale") === "true";
      nbAnimateNumber(el, Number(raw), { decimals: dec, suffix, locale, duration: 600 });
    });
  }

  /* ==========================================================================
   * 6. SCROLL-TRIGGERED 3D REVEAL & HERO SCROLL PARALLAX
   * ========================================================================== */
  let _revealObserver = null;

  function initScrollReveal3D() {
    if (_revealObserver) {
      _revealObserver.disconnect();
      _revealObserver = null;
    }
    const items = document.querySelectorAll(".nb-reveal-3d:not(.nb-revealed)");
    if (!items.length) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      items.forEach((el) => el.classList.add("nb-revealed", "nb-reveal-settled"));
      return;
    }

    _revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          target.classList.add("nb-revealed");
          obs.unobserve(target);
          setTimeout(() => {
            if (target.isConnected) target.classList.add("nb-reveal-settled");
          }, 720);
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    const thresholdY = window.innerHeight * 0.98;
    const aboveFold = [];
    const belowFold = [];
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < thresholdY) aboveFold.push(el);
      else belowFold.push(el);
    });
    aboveFold.forEach((el) => {
      el.classList.add("nb-revealed");
      setTimeout(() => {
        if (el.isConnected) el.classList.add("nb-reveal-settled");
      }, 720);
    });
    belowFold.forEach((el) => _revealObserver.observe(el));
  }

  let _heroScrollBound = false;
  let _heroScrollTicking = false;

  function updateHeroScrollParallax() {
    _heroScrollTicking = false;

    // Sticky glass header dynamic depth (#nbScrollProgress already handles progress bar in index.html)
    const headerEl = document.querySelector("header");
    if (headerEl) {
      headerEl.classList.toggle("nb-header-scrolled", window.scrollY > 24);
      const dupProg = headerEl.querySelector(".nb-scroll-progress-bar");
      if (dupProg) dupProg.remove();
    }

    const heroEl = document.getElementById("nbHero3d");
    if (!heroEl) return;
    if (prefersReducedMotion()) {
      heroEl.style.setProperty("--nb-hero-scroll", "0px");
      return;
    }
    const clamped = Math.max(0, Math.min(180, window.scrollY));
    heroEl.style.setProperty("--nb-hero-scroll", clamped.toFixed(1) + "px");
  }

  function initHeroScrollParallax() {
    if (_heroScrollBound || typeof window === "undefined") return;
    _heroScrollBound = true;
    const syncHeaderMood = (mood) => {
      const isGolden = mood === "golden";
      const headerEl = document.querySelector("header");
      if (!headerEl) return;
      headerEl.classList.toggle("nb-header-golden", isGolden);
    };
    window.addEventListener("nb:mood-changed", (e) => {
      syncHeaderMood(e && e.detail ? e.detail.mood : "morning");
    });
    if (window.NBFood3D && typeof window.NBFood3D.getLightingMood === "function") {
      syncHeaderMood(window.NBFood3D.getLightingMood());
    }
    window.addEventListener(
      "scroll",
      () => {
        if (!_heroScrollTicking) {
          _heroScrollTicking = true;
          requestAnimationFrame(updateHeroScrollParallax);
        }
      },
      { passive: true }
    );
  }

  /* ==========================================================================
   * 6B. MAGNETIC 3D BUTTONS (Event Delegation + rAF Lerp, Desktop Fine Pointer)
   * ========================================================================== */
  const _magStates = new Map();
  let _magRafId = 0;
  let _activeMagBtn = null;
  let _magDelegated = false;

  function stepMagLoop() {
    _magRafId = 0;
    let more = false;
    _magStates.forEach((st, el) => {
      if (!el.isConnected) {
        _magStates.delete(el);
        return;
      }
      st.x += (st.tx - st.x) * 0.18;
      st.y += (st.ty - st.y) * 0.18;
      st.o += (st.to - st.o) * 0.18;
      el.style.setProperty("--nb-mx", st.x.toFixed(2) + "px");
      el.style.setProperty("--nb-my", st.y.toFixed(2) + "px");
      el.style.setProperty("--nb-mag-x", st.gx.toFixed(1) + "%");
      el.style.setProperty("--nb-mag-y", st.gy.toFixed(1) + "%");
      el.style.setProperty("--nb-mag-o", st.o.toFixed(3));

      if (!st.active && Math.abs(st.x) < 0.06 && Math.abs(st.y) < 0.06 && st.o < 0.01) {
        el.style.setProperty("--nb-mx", "0px");
        el.style.setProperty("--nb-my", "0px");
        el.style.setProperty("--nb-mag-o", "0");
        _magStates.delete(el);
      } else {
        more = true;
      }
    });
    if (more) _magRafId = requestAnimationFrame(stepMagLoop);
  }

  function releaseMag(el) {
    if (!el) return;
    const st = _magStates.get(el);
    if (!st) return;
    st.active = false;
    st.tx = 0;
    st.ty = 0;
    st.to = 0;
    if (!_magRafId) _magRafId = requestAnimationFrame(stepMagLoop);
  }

  function initMagneticButtons() {
    initInteractivePointerDelegation();
  }

  /* ==========================================================================
   * 6C. 3D ORGANIC CONFETTI CELEBRATION (2D Canvas 3D-Tumbling Leaves & Motes, Auto-cleaned in 3s)
   * ========================================================================== */
  let _confettiCleanup = null;

  function spawnOrganicConfetti3D() {
    if (typeof window === "undefined" || typeof document === "undefined" || prefersReducedMotion()) return;
    if (_confettiCleanup) _confettiCleanup();

    const canvas = document.createElement("canvas");
    canvas.className = "fixed inset-0 pointer-events-none z-[99999]";
    canvas.setAttribute("aria-hidden", "true");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }
    ctx.scale(dpr, dpr);

    const palette = ["#234d38", "#3b8c47", "#86efac", "#ea580c", "#f59e0b", "#fcd34d", "#15803d"];
    const count = w < 640 ? 48 : 74;
    const particles = [];

    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const spread = (Math.random() - 0.5) * Math.PI * 0.72;
      const baseAngle = fromLeft ? -Math.PI * 0.34 : -Math.PI * 0.66;
      const speed = 6.5 + Math.random() * 9.5;
      particles.push({
        x: fromLeft ? w * 0.14 : w * 0.86,
        y: h * (0.58 + Math.random() * 0.18),
        vx: Math.cos(baseAngle + spread * 0.5) * speed + (Math.random() - 0.5) * 3,
        vy: Math.sin(baseAngle + spread * 0.4) * speed - 4.2 - Math.random() * 3.5,
        size: 6 + Math.random() * 7,
        kind: i % 3 === 0 ? "leaf" : (i % 3 === 1 ? "ribbon" : "mote"),
        color: palette[i % palette.length],
        rotZ: Math.random() * Math.PI * 2,
        rotX: Math.random() * Math.PI * 2,
        vRotZ: (Math.random() - 0.5) * 0.18,
        vRotX: 0.09 + Math.random() * 0.16,
        swayPhase: Math.random() * Math.PI * 2
      });
    }

    const start = performance.now();
    const duration = 2900;
    let rafId = 0;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (canvas.parentNode) canvas.remove();
      if (_confettiCleanup === cleanup) _confettiCleanup = null;
    };
    _confettiCleanup = cleanup;

    function drawFrame(now) {
      const elapsed = now - start;
      if (elapsed >= duration || !canvas.isConnected) {
        cleanup();
        return;
      }
      const progress = elapsed / duration;
      const fade = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vy += 0.22;
        p.vx *= 0.992;
        p.x += p.vx + Math.sin(elapsed * 0.005 + p.swayPhase) * 0.65;
        p.y += p.vy;
        p.rotZ += p.vRotZ;
        p.rotX += p.vRotX;

        const flipScale = Math.cos(p.rotX);
        ctx.save();
        ctx.globalAlpha = fade * (p.kind === "mote" ? 0.9 : 0.94);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotZ);
        ctx.scale(1, Math.max(0.18, Math.abs(flipScale)));
        ctx.fillStyle = p.color;

        if (p.kind === "leaf") {
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(s * 0.85, -s * 0.15, 0, s);
          ctx.quadraticCurveTo(-s * 0.85, -s * 0.15, 0, -s);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.7);
          ctx.lineTo(0, s * 0.7);
          ctx.stroke();
        } else if (p.kind === "mote") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.34, p.size * 1.2, p.size * 0.68);
        }
        ctx.restore();
      }
      rafId = requestAnimationFrame(drawFrame);
    }

    rafId = requestAnimationFrame(drawFrame);
    setTimeout(cleanup, duration + 150);
  }

  function pulseCartVisual(delta = 1) {
    if (prefersReducedMotion()) return;
    const el = document.getElementById("nbCartVisual3d");
    if (!el) return;
    el.classList.remove("nb-cart-tote-bounce", "nb-cart-tote-shrink");
    void el.offsetWidth;
    el.classList.add(delta >= 0 ? "nb-cart-tote-bounce" : "nb-cart-tote-shrink");
    setTimeout(() => {
      if (el.isConnected) el.classList.remove("nb-cart-tote-bounce", "nb-cart-tote-shrink");
    }, 520);
  }

  /* ==========================================================================
   * 7. ROUTE LIFECYCLE SYNC & PUBLIC API
   * ========================================================================== */
  function onRouteRender(route) {
    initTiltDelegation();
    initMagneticButtons();
    initHeroScrollParallax();

    // Release any detached tilt/magnetic states from previous render
    _tiltStates.forEach((_, el) => {
      if (!el.isConnected) _tiltStates.delete(el);
    });
    _magStates.forEach((_, el) => {
      if (!el.isConnected) _magStates.delete(el);
    });
    if (_currentHoveredCard && !_currentHoveredCard.isConnected) {
      _currentHoveredCard = null;
    }
    if (_activeMagBtn && !_activeMagBtn.isConnected) {
      _activeMagBtn = null;
    }

    const isBootLoading = !!(window.State && window.State.loading);
    const hasHero = !isBootLoading && route === "shop" && !!document.getElementById("nbHero3d");
    const hasHeroFoodStage = hasHero && !!document.getElementById("nbHeroFoodStage");

    if (hasHeroFoodStage && window.NBFood3D && typeof window.NBFood3D.mountHeroShowcase === "function") {
      unmountHero();
      const scheduleHero3d = typeof window.requestIdleCallback === "function"
        ? (fn) => window.requestIdleCallback(fn, { timeout: 600 })
        : (fn) => setTimeout(fn, 350);
      scheduleHero3d(() => {
        if (window.State && window.State.route === "shop" && document.getElementById("nbHeroFoodStage") && window.NBFood3D && typeof window.NBFood3D.mountHeroShowcase === "function") {
          window.NBFood3D.mountHeroShowcase();
        }
      });
    } else if (hasHero) {
      if (window.NBFood3D && typeof window.NBFood3D.unmountHeroShowcase === "function") {
        window.NBFood3D.unmountHeroShowcase();
      }
      mountHero();
      if (hasHeroFoodStage && !window.NBFood3D && typeof window.nbEnsure3dViewer === "function") {
        const heroStageEl = document.getElementById("nbHeroFoodStage");
        if (heroStageEl && !heroStageEl.dataset.nbLazy3dBound) {
          heroStageEl.dataset.nbLazy3dBound = "1";
          const loadHero3d = () => {
            window.nbEnsure3dViewer().then(() => {
              if (window.State && window.State.route === "shop" && window.NBFood3D && typeof window.NBFood3D.mountHeroShowcase === "function") {
                unmountHero();
                window.NBFood3D.mountHeroShowcase();
              }
            }).catch(() => {});
          };
          heroStageEl.addEventListener("pointerdown", loadHero3d, { once: true, passive: true });
        }
      }
    } else {
      unmountHero();
      if (window.NBFood3D && typeof window.NBFood3D.unmountHeroShowcase === "function") {
        window.NBFood3D.unmountHeroShowcase();
      }
    }

    // Sync Smart Combo Interactive 3D Tray lifecycle (lazy-load food-3d-viewer.js on scroll)
    const hasComboStage = route === "shop" && !!document.getElementById("nbCombo3dStage");
    if (hasComboStage && window.NBFood3D && typeof window.NBFood3D.mountComboTray === "function") {
      const def = window._nbActiveComboPayload || null;
      window.NBFood3D.mountComboTray(def ? def.id : "", def ? def.items : []);
    } else if (hasComboStage && !window.NBFood3D && typeof window.nbEnsure3dViewer === "function") {
      const comboStageEl = document.getElementById("nbCombo3dStage");
      if (comboStageEl && !comboStageEl.dataset.nbLazy3dBound) {
        comboStageEl.dataset.nbLazy3dBound = "1";
        const triggerCombo3d = () => {
          window.nbEnsure3dViewer().then(() => {
            if (window.State && window.State.route === "shop" && window.NBFood3D && typeof window.NBFood3D.mountComboTray === "function") {
              const def = window._nbActiveComboPayload || null;
              window.NBFood3D.mountComboTray(def ? def.id : "", def ? def.items : []);
            }
          }).catch(() => {});
        };
        if ("IntersectionObserver" in window) {
          const io = new IntersectionObserver((entries) => {
            if (entries.some(en => en.isIntersecting)) {
              io.disconnect();
              triggerCombo3d();
            }
          }, { rootMargin: "120px 0px" });
          io.observe(comboStageEl);
        } else {
          comboStageEl.addEventListener("pointerdown", triggerCombo3d, { once: true, passive: true });
        }
      }
    } else if (window.NBFood3D && typeof window.NBFood3D.unmountComboTray === "function") {
      window.NBFood3D.unmountComboTray();
    }

    // Sync Product Detail 3D Studio Stage lifecycle (reuses singleton _qvRenderer, 0 extra WebGL contexts)
    const detail3dViewport = route === "detail" ? document.getElementById("nbDetail3dViewport") : null;
    if (detail3dViewport && window.State && window.State.detailViewMode === "3d" && typeof window.switchDetailViewMode === "function") {
      window.switchDetailViewMode("3d");
    } else {
      const qvModal = document.getElementById("nbQuickViewModal");
      const qvOpen = qvModal && !qvModal.classList.contains("hidden");
      if (!qvOpen && window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
        window.NBFood3D.unmountQuickView3D();
      }
    }

    initScrollReveal3D();
    updateHeroScrollParallax();
    animateMarkedNumbers();
    syncAllSlidingPills();
    injectBotanicalAccents();
    triggerSpaMorph();
  }

  // ---- Chặng 28: GPU Sliding Pill Morph, Botanical Accents & SPA Morph ------
  const NB_BOTANICAL_SVG = `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M98 16C70 18 44 38 28 70c-6 12-10 24-12 34"/><path d="M98 16c-6 26-24 50-54 66-10 5-20 8-28 10"/><path d="M74 36c-12-2-22 2-30 10"/><path d="M56 54c-12-2-22 2-30 10"/><path d="M74 36c4 10 2 20-4 30"/><path d="M56 54c4 10 2 20-4 28"/></svg>`;

  function updatePillIndicator(container, activeSelector) {
    if (!container || prefersReducedMotion() || window.innerWidth < 768) return;
    container.classList.add("nb-morph-pill-track");
    let ind = container.querySelector(":scope > .nb-morph-indicator");
    if (!ind) {
      ind = document.createElement("span");
      ind.className = "nb-morph-indicator";
      ind.setAttribute("aria-hidden", "true");
      container.insertBefore(ind, container.firstChild);
    }
    const active = container.querySelector(activeSelector);
    if (!active) {
      ind.classList.remove("nb-morph-ready");
      return;
    }
    const cRect = container.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    if (!aRect.width || !aRect.height) return;
    const x = Math.round((aRect.left - cRect.left + container.scrollLeft) * 10) / 10;
    const y = Math.round((aRect.top - cRect.top + container.scrollTop) * 10) / 10;
    ind.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${aRect.width}, ${aRect.height})`;
    ind.classList.add("nb-morph-ready");
  }

  function syncAllSlidingPills() {
    if (prefersReducedMotion() || window.innerWidth < 768) return;
    requestAnimationFrame(() => {
      const mainNav = document.getElementById("mainNav");
      if (mainNav) {
        updatePillIndicator(mainNav, 'button[aria-current="page"], a[aria-current="page"], button.bg-\\[\\#234d38\\], a.bg-\\[\\#234d38\\]');
      }
      const showcaseTabs = document.querySelector('#nbShowcaseCarouselSection [role="tablist"]');
      if (showcaseTabs) {
        updatePillIndicator(showcaseTabs, '[role="tab"][aria-selected="true"]');
      }
    });
  }

  function injectBotanicalAccents() {
    if (prefersReducedMotion() || window.innerWidth < 768) return;
    const hero = document.getElementById("nbHero3d");
    if (hero && !hero.querySelector(":scope > .nb-botanical-accent")) {
      const tr = document.createElement("div");
      tr.className = "nb-botanical-accent nb-botanical-accent--tr";
      tr.setAttribute("aria-hidden", "true");
      tr.innerHTML = NB_BOTANICAL_SVG;
      hero.appendChild(tr);
    }
    const combo = document.getElementById("nbSmartComboSection");
    if (combo && !combo.querySelector(":scope > .nb-botanical-accent")) {
      const tr = document.createElement("div");
      tr.className = "nb-botanical-accent nb-botanical-accent--tr";
      tr.setAttribute("aria-hidden", "true");
      tr.innerHTML = NB_BOTANICAL_SVG;
      combo.appendChild(tr);
    }
  }

  function triggerSpaMorph() {
    if (prefersReducedMotion() || window.scrollY > 40) return;
    const appEl = document.getElementById("app");
    if (!appEl) return;
    appEl.classList.remove("nb-spa-morph-in");
    void appEl.offsetWidth;
    appEl.classList.add("nb-spa-morph-in");
  }

  window.addEventListener("click", (e) => {
    const tab = e.target && e.target.closest ? e.target.closest("#mainNav button, #mainNav a, [data-nb-showcase-tab]") : null;
    if (tab) setTimeout(syncAllSlidingPills, 20);
  }, { passive: true });
  window.addEventListener("resize", syncAllSlidingPills, { passive: true });

  window.nbAnimateNumber = nbAnimateNumber;
  window.NB3D = {
    mountHero,
    unmountHero,
    mountQuickViewStage,
    unmountQuickViewStage,
    ensureModelViewerLoaded,
    flyToCart3D,
    spawnOrganicConfetti3D,
    pulseCartVisual,
    initScrollReveal3D,
    syncSlidingPills: syncAllSlidingPills,
    animateNumber: nbAnimateNumber,
    onRouteRender,
    setBackgroundPaused: (paused) => {
      if (window.NBFood3D && typeof window.NBFood3D.setBackgroundPaused === "function") {
        window.NBFood3D.setBackgroundPaused(!!paused);
      }
    },
    setEcoMode: (on) => {
      if (window.NBFood3D && typeof window.NBFood3D.setEcoMode === "function") {
        window.NBFood3D.setEcoMode(on);
      }
      if (!on && window.State && window.State.route === "shop") {
        onRouteRender("shop");
      }
    }
  };

  // [M1 <-> M2 Event Bus] Tactile 3D Cart feedback on M2 smart-reorder & multi-tab cart sync
  if (typeof window !== "undefined") {
    const triggerM2CartPulse = () => {
      pulseCartVisual();
      if (prefersReducedMotion()) return;
      const btn = document.getElementById("headerCartButton");
      if (!btn) return;
      btn.classList.remove("nb-cart-land-bump");
      void btn.offsetWidth;
      btn.classList.add("nb-cart-land-bump");
      setTimeout(() => btn.classList.remove("nb-cart-land-bump"), 440);
    };
    window.addEventListener("nb:cart:smart-reorder", triggerM2CartPulse);
    window.addEventListener("nb:cart:synced", (e) => {
      const src = e && e.detail && e.detail.source;
      if (src && src !== "self") triggerM2CartPulse();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initTiltDelegation();
      initHeroScrollParallax();
      if (document.getElementById("nbHero3d")) onRouteRender("shop");
    });
  } else {
    initTiltDelegation();
    initHeroScrollParallax();
    if (document.getElementById("nbHero3d")) onRouteRender("shop");
  }
})();
