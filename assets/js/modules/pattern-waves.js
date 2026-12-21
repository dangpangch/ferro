// Original canvas wave-field animation for the blog hero.
export function initPatternWaves() {
  const canvas = document.querySelector("[data-pattern-waves]");
  if (!canvas) return;

  const hero = canvas.closest("[data-pattern-hero]") || canvas.parentElement;
  const ctx = canvas.getContext("2d");
  if (!hero || !ctx) return;

  const TAU = Math.PI * 2;
  const MAX_DPR = 2;
  const TONE_LEVELS = 6;
  const MAX_RIPPLES = 40;
  const RIPPLE_LIFE = 1.5;
  const RIPPLE_GROWTH = 210;
  const RIPPLE_AMPLITUDE = 0.32;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let reduced = reduceMotion.matches;
  let visible = false;
  let rafId = 0;
  let lastFrame = 0;
  let elapsed = 0;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let gap = 14;
  let cols = 0;
  let rows = 0;
  let startX = 0;
  let startY = 0;

  let baseColor = "#a3a19b";
  let accentColor = "#2f6feb";
  const ripples = [];
  let rippleLevels = new Float32Array(0);

  const readThemeColors = () => {
    const styles = getComputedStyle(document.documentElement);
    const dark = document.documentElement.dataset.theme === "dark";
    const neutral = styles.getPropertyValue(dark ? "--color-neutral-500" : "--color-neutral-400").trim();
    const accent = styles.getPropertyValue("--color-blue-500").trim();
    if (neutral) baseColor = neutral;
    if (accent) accentColor = accent;
  };

  const fieldAt = (px, py, seconds) => {
    const t = seconds * 0.55;
    const nx = px * 0.0085;
    const ny = py * 0.012;
    const a = Math.sin(nx + ny * 0.4 + t);
    const b = Math.sin(ny * 1.7 - nx * 0.55 - t * 0.62 + a * 1.25);
    const c = Math.sin((nx - ny) * 2.15 + t * 0.31 + 1.9);
    return Math.min(1, Math.max(0, 0.5 + 0.5 * (a * 0.5 + b * 0.32 + c * 0.18)));
  };

  const draw = (seconds) => {
    if (!width || !height || !cols || !rows) return;

    for (let index = ripples.length - 1; index >= 0; index -= 1) {
      if (seconds - ripples[index].startedAt >= RIPPLE_LIFE) ripples.splice(index, 1);
    }

    rippleLevels.fill(0);
    for (const ripple of ripples) {
      const age = Math.max(0, seconds - ripple.startedAt);
      const progress = Math.min(1, age / RIPPLE_LIFE);
      const envelope = 1 - progress * progress * (3 - 2 * progress);
      const onset = Math.min(1, age / 0.1);
      const strength = ripple.strength * envelope * onset * RIPPLE_AMPLITUDE;
      if (strength <= 0.0001) continue;
      const radius = 18 + age * RIPPLE_GROWTH;
      const startCol = Math.max(0, Math.floor((ripple.x - radius - startX) / gap));
      const endCol = Math.min(cols - 1, Math.ceil((ripple.x + radius - startX) / gap));
      const startRow = Math.max(0, Math.floor((ripple.y - radius - startY) / gap));
      const endRow = Math.min(rows - 1, Math.ceil((ripple.y + radius - startY) / gap));
      for (let row = startRow; row <= endRow; row += 1) {
        const y = startY + row * gap;
        const dy = y - ripple.y;
        for (let col = startCol; col <= endCol; col += 1) {
          const x = startX + col * gap;
          const dx = x - ripple.x;
          const distanceSq = dx * dx + dy * dy;
          if (distanceSq > radius * radius) continue;
          const distance = Math.sqrt(distanceSq);
          const falloff = 1 - distance / radius;
          rippleLevels[row * cols + col] +=
            Math.sin(distance * 0.16 - age * 8.5) * falloff * falloff * strength;
        }
      }
    }

    const tones = Array.from({ length: TONE_LEVELS }, () => new Path2D());
    const glints = new Path2D();
    const dotScale = gap / 14;

    for (let row = 0; row < rows; row += 1) {
      const y = startY + row * gap;
      for (let col = 0; col < cols; col += 1) {
        const x = startX + col * gap;
        const level = Math.min(
          1,
          Math.max(0, fieldAt(x, y, seconds) + rippleLevels[row * cols + col]),
        );
        const py = y + (level - 0.5) * gap * 1.8;
        const radius = (1 + level * level * 2.2) * dotScale;
        const bucket = Math.min(TONE_LEVELS - 1, Math.floor(level * TONE_LEVELS));
        const tone = tones[bucket];
        tone.moveTo(x + radius, py);
        tone.arc(x, py, radius, 0, TAU);

        if (level > 0.79) {
          glints.moveTo(x + radius * 0.42, py);
          glints.arc(x, py, radius * 0.42, 0, TAU);
        }
      }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = baseColor;
    for (let bucket = 0; bucket < TONE_LEVELS; bucket += 1) {
      ctx.globalAlpha = 0.1 + (bucket / (TONE_LEVELS - 1)) * 0.58;
      ctx.fill(tones[bucket]);
    }

    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.5;
    ctx.fill(glints);
    ctx.globalAlpha = 1;
  };

  const tick = (now) => {
    rafId = 0;
    if (!visible || document.hidden || reduced) return;
    const delta = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
    lastFrame = now;
    elapsed += delta;
    draw(elapsed);
    rafId = requestAnimationFrame(tick);
  };

  const start = () => {
    if (rafId || reduced || document.hidden || !visible) return;
    lastFrame = 0;
    rafId = requestAnimationFrame(tick);
  };

  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (!nextWidth || !nextHeight) return;
    if (nextWidth === width && nextHeight === height) return;

    width = nextWidth;
    height = nextHeight;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    gap = Math.max(10, Math.min(16, width / 95));
    cols = Math.ceil(width / gap) + 1;
    rows = Math.ceil(height / gap) + 1;
    startX = (width - (cols - 1) * gap) / 2;
    startY = (height - (rows - 1) * gap) / 2;
    rippleLevels = new Float32Array(cols * rows);

    draw(elapsed);
    canvas.dataset.ready = "true";
  };

  const addRipple = (x, y, strength) => {
    if (ripples.length >= MAX_RIPPLES) return;
    ripples.push({ x, y, startedAt: elapsed, strength });
    start();
  };

  readThemeColors();
  resize();

  const themeObserver = new MutationObserver(() => {
    readThemeColors();
    draw(elapsed);
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  let resizeFrame = 0;
  if (typeof ResizeObserver !== "undefined") {
    const resizeObserver = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    });
    resizeObserver.observe(hero);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if (typeof IntersectionObserver !== "undefined") {
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(hero);
  } else {
    visible = true;
    start();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  const handleMotionPreference = (event) => {
    reduced = event.matches;
    if (reduced) {
      stop();
      draw(elapsed);
    } else {
      start();
    }
  };
  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", handleMotionPreference);
  } else if (typeof reduceMotion.addListener === "function") {
    reduceMotion.addListener(handleMotionPreference);
  }

  if (finePointer.matches) {
    let lastRippleAt = 0;
    let lastX = 0;
    let lastY = 0;

    hero.addEventListener(
      "pointermove",
      (event) => {
        if (reduced || event.pointerType === "touch") return;
        const rect = hero.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        if (x < 0 || y < 0 || x > width || y > height) return;
        const now = performance.now();
        const moved = Math.hypot(x - lastX, y - lastY);
        if (now - lastRippleAt < 60 || moved < 10) return;
        lastRippleAt = now;
        lastX = x;
        lastY = y;
        addRipple(x, y, Math.min(0.9, 0.35 + moved * 0.012));
      },
      { passive: true },
    );

    hero.addEventListener(
      "pointerdown",
      (event) => {
        if (reduced || event.pointerType === "touch") return;
        const rect = hero.getBoundingClientRect();
        addRipple(event.clientX - rect.left, event.clientY - rect.top, 1.1);
      },
      { passive: true },
    );
  }
}
