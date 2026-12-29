// Original 2D-canvas halftone wave field. The visual language is inspired by
// "Pattern Waves", but this implementation and its wave math are local to Ferro.

const TAU = Math.PI * 2;
const TONE_LEVELS = 6;
const PATTERNS = ["dot", "square", "plus", "line"];
const WAVES = ["silk", "swell", "ripple"];

const VARIANTS = {
  blog: {
    gapDivisor: 100,
    gapMin: 9.5,
    gapMax: 15,
    fieldX: 0.0085,
    fieldY: 0.012,
    phase: 0,
    warp: 1.8,
    glintThreshold: 0.79,
    markSize: 6.4 / 14,
    hoverRadiusMin: 54,
    hoverRadiusMax: 96,
    hoverRadiusFactor: 0.072,
  },
  projects: {
    gapDivisor: 84,
    gapMin: 11,
    gapMax: 17,
    fieldX: 0.0068,
    fieldY: 0.0098,
    phase: 1.6,
    warp: 1.55,
    glintThreshold: 0.82,
    markSize: 6.4 / 16,
    hoverRadiusMin: 64,
    hoverRadiusMax: 108,
    hoverRadiusFactor: 0.082,
  },
};

const DEFAULTS = {
  enabled: true,
  animated: true,
  pattern: "dot",
  wave: "silk",
  speed: 0.18,
  scale: 1,
  spacing: 0,
  markSize: 0,
  depth: 1,
  contrast: 1,
  shine: 1,
  opacity: 1,
  color: "",
  accent: "",
  interactive: true,
  cursorSize: 1,
  cursorStrength: 1,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const lowerKeys = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key.toLowerCase(), item]));
};

const readNumber = (value, fallback, min, max) => {
  const parsed = typeof value === "number" ? value : Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return fallback;
  return clamp(parsed, min, max);
};

const readBoolean = (value, fallback) => {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "string") return value.toLowerCase() !== "false";
  return Boolean(value);
};

const resolveConfig = (raw, variantName) => {
  const base = VARIANTS[variantName] || VARIANTS.blog;
  const rawLower = lowerKeys(raw);
  const variantLower = lowerKeys(rawLower[variantName]);
  delete rawLower.blog;
  delete rawLower.projects;
  const merged = { ...DEFAULTS, ...rawLower, ...variantLower };

  const pattern = String(merged.pattern || "dot").toLowerCase();
  const patternAliases = { dots: "dot", squares: "square", pluses: "plus", lines: "line" };
  const wave = String(merged.wave || "silk").toLowerCase();
  const markSize = readNumber(merged.marksize, 0, 0, 1.2);
  const spacing = readNumber(merged.spacing, DEFAULTS.spacing, 0, 64);

  return {
    enabled: readBoolean(merged.enabled, true),
    animated: readBoolean(merged.animated, true),
    pattern: PATTERNS.includes(pattern) ? pattern : patternAliases[pattern] || "dot",
    wave: WAVES.includes(wave) ? wave : "silk",
    speed: readNumber(merged.speed, DEFAULTS.speed, 0, 3),
    scale: readNumber(merged.scale, DEFAULTS.scale, 0.25, 4),
    spacing: spacing > 0 ? Math.max(6, spacing) : 0,
    markSize: markSize > 0 ? markSize : base.markSize,
    depth: readNumber(merged.depth, DEFAULTS.depth, 0, 3),
    contrast: readNumber(merged.contrast, DEFAULTS.contrast, 0.4, 2.5),
    shine: readNumber(merged.shine, DEFAULTS.shine, 0, 2),
    opacity: readNumber(merged.opacity, DEFAULTS.opacity, 0, 1),
    color: typeof merged.color === "string" ? merged.color.trim() : "",
    accent: typeof merged.accent === "string" ? merged.accent.trim() : "",
    interactive: readBoolean(merged.interactive, true),
    cursorSize: readNumber(merged.cursorsize, DEFAULTS.cursorSize, 0.2, 3),
    cursorStrength: readNumber(merged.cursorstrength, DEFAULTS.cursorStrength, 0, 2),
  };
};

const readConfig = (hero) => {
  const script = hero.querySelector("[data-pattern-config]");
  if (!script) return {};
  try {
    return JSON.parse(script.textContent || "{}");
  } catch {
    return {};
  }
};

export function initPatternWaves() {
  const canvas = document.querySelector("[data-pattern-waves]");
  if (!canvas) return;
  const hero = canvas.closest("[data-pattern-hero]") || canvas.parentElement;
  if (!hero) return;

  const variantName = canvas.dataset.patternVariant === "projects" ? "projects" : "blog";
  const base = VARIANTS[variantName] || VARIANTS.blog;
  const config = resolveConfig(readConfig(hero), variantName);
  if (!config.enabled) return;
  const interactive = config.animated && config.interactive;

  const context = canvas.getContext("2d");
  if (!context) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const colors = { base: "#a3a19b", emphasis: "#232323", accent: "#3b82f6" };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let gap = 0;
  let startX = 0;
  let startY = 0;
  let cells = [];
  let levels = new Float32Array(0);
  let markY = new Float32Array(0);
  let markRadius = new Float32Array(0);
  let markAngle = new Float32Array(0);
  let charge = new Float32Array(0);
  let frame = 0;
  let lastPaint = 0;
  let motionTime = 0;
  let maxCharge = 0;
  let hovering = false;
  let pointerX = 0;
  let pointerY = 0;
  let inView = true;
  let resizeFrame = 0;
  let ready = false;

  const fieldAt = (x, y, phase) => {
    const nx = x * (base.fieldX / config.scale);
    const ny = y * (base.fieldY / config.scale);

    if (config.wave === "swell") {
      const a = Math.sin(
        nx * 1.05 + ny * 0.22 + phase + Math.sin(ny * 1.45 + phase * 0.35) * 0.75,
      );
      const b = Math.sin(nx * 1.8 + ny * 0.31 + phase * 0.55 + 1.4);
      return clamp(0.5 + 0.5 * (a * 0.68 + b * 0.32), 0, 1);
    }

    if (config.wave === "ripple") {
      const originX = width * 0.5;
      const originY = -height * 0.35;
      const dx = x - originX;
      const dy = y - originY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);
      const a = Math.sin(
        distance * base.fieldX * (1 / config.scale) * 1.2 -
          phase * 1.8 +
          Math.sin(angle * 3 + phase * 0.25) * 0.55,
      );
      const b = Math.sin(
        distance * base.fieldX * (1 / config.scale) * 0.55 - phase * 0.85 + 1.7,
      );
      return clamp(0.5 + 0.5 * (a * 0.68 + b * 0.32), 0, 1);
    }

    const a = Math.sin(nx + ny * 0.4 + phase);
    const b = Math.sin(ny * 1.7 - nx * 0.55 + a * 1.25 + phase * 0.6);
    const c = Math.sin((nx - ny) * 2.15 + 1.9 - phase);
    return clamp(0.5 + 0.5 * (a * 0.5 + b * 0.32 + c * 0.18), 0, 1);
  };

  const readColors = () => {
    const styles = getComputedStyle(document.documentElement);
    const dark = document.documentElement.dataset.theme === "dark";
    const baseColor = styles
      .getPropertyValue(dark ? "--color-neutral-500" : "--color-neutral-400")
      .trim();
    const emphasisColor = styles
      .getPropertyValue(dark ? "--color-neutral-100" : "--color-neutral-900")
      .trim();
    const accentColor = styles.getPropertyValue("--color-blue-500").trim();
    colors.base = config.color || baseColor || colors.base;
    colors.emphasis = config.color || emphasisColor || colors.emphasis;
    colors.accent = config.accent || accentColor || colors.accent;
  };

  const addMark = (path, shape, x, y, radius, angle) => {
    if (shape === "square") {
      path.rect(x - radius, y - radius, radius * 2, radius * 2);
      return;
    }

    if (shape === "plus") {
      const thickness = Math.max(0.6, radius * 0.5);
      path.rect(x - radius, y - thickness / 2, radius * 2, thickness);
      path.rect(x - thickness / 2, y - radius, thickness, radius * 2);
      return;
    }

    if (shape === "line") {
      const halfLength = Math.max(0.9, radius * 1.15);
      const halfThickness = Math.max(0.55, radius * 0.36);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const hx = cos * halfLength;
      const hy = sin * halfLength;
      const nx = -sin * halfThickness;
      const ny = cos * halfThickness;
      path.moveTo(x - hx + nx, y - hy + ny);
      path.lineTo(x + hx + nx, y + hy + ny);
      path.lineTo(x + hx - nx, y + hy - ny);
      path.lineTo(x - hx - nx, y - hy - ny);
      path.closePath();
      return;
    }

    path.moveTo(x + radius, y);
    path.arc(x, y, radius, 0, TAU);
  };

  const buildMarks = (phase) => {
    const tonePaths = Array.from({ length: TONE_LEVELS }, () => new Path2D());
    const glintPath = config.shine > 0 ? new Path2D() : null;
    const glintThreshold = clamp(base.glintThreshold - (config.shine - 1) * 0.15, 0.45, 0.95);

    for (let index = 0; index < cells.length; index += 1) {
      const level = fieldAt(cells[index].x, cells[index].y, phase);
      levels[index] = clamp(0.5 + (level - 0.5) * config.contrast, 0, 1);
    }

    for (let index = 0; index < cells.length; index += 1) {
      const cell = cells[index];
      const level = levels[index];
      const radius = ((1 + level * level * 2.2) * gap * config.markSize) / 6.4;
      const y = cell.y + (level - 0.5) * gap * base.warp * config.depth;
      let angle = 0;

      if (config.pattern === "line") {
        const row = Math.floor(index / cols);
        const col = index % cols;
        const left = col > 0 ? levels[index - 1] : level;
        const right = col < cols - 1 ? levels[index + 1] : level;
        const up = row > 0 ? levels[index - cols] : level;
        const down = row < rows - 1 ? levels[index + cols] : level;
        const gx = right - left;
        const gy = down - up;
        angle = Math.abs(gx) + Math.abs(gy) < 1e-5 ? 0 : Math.atan2(gy, gx) + Math.PI / 2;
      }

      markY[index] = y;
      markRadius[index] = radius;
      markAngle[index] = angle;

      const bucket = Math.min(TONE_LEVELS - 1, Math.floor(level * TONE_LEVELS));
      addMark(tonePaths[bucket], config.pattern, cell.x, y, radius, angle);

      if (glintPath && level > glintThreshold) {
        const inner = radius * 0.42;
        glintPath.moveTo(cell.x + inner, y);
        glintPath.arc(cell.x, y, inner, 0, TAU);
      }
    }

    return { tonePaths, glintPath };
  };

  const drawCharge = () => {
    if (!interactive) return;
    context.fillStyle = colors.accent;
    for (let index = 0; index < charge.length; index += 1) {
      const value = charge[index];
      if (value <= 0.01) continue;
      const radius = markRadius[index] * (1 + Math.min(0.65, value * 0.45));
      const path = new Path2D();
      addMark(path, config.pattern, cells[index].x, markY[index], radius, markAngle[index]);
      context.globalAlpha = Math.min(0.85, value * 0.7);
      context.fill(path);
    }
  };

  const drawScene = () => {
    const phase = base.phase + motionTime * config.speed;
    const { tonePaths, glintPath } = buildMarks(phase);

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    context.fillStyle = colors.base;
    for (let bucket = 0; bucket < TONE_LEVELS; bucket += 1) {
      context.globalAlpha = 0.1 + (bucket / (TONE_LEVELS - 1)) * 0.58;
      context.fill(tonePaths[bucket]);
    }

    if (glintPath) {
      context.fillStyle = colors.emphasis;
      context.globalAlpha = Math.min(0.85, 0.35 * config.shine);
      context.fill(glintPath);
    }

    drawCharge();
    context.globalAlpha = 1;
  };

  const addChargeAt = (px, py, strength) => {
    if (px < -20 || py < -20 || px > width + 20 || py > height + 20) return;
    const hoverRadius =
      Math.max(
        base.hoverRadiusMin * config.cursorSize,
        Math.min(
          base.hoverRadiusMax * config.cursorSize,
          width * base.hoverRadiusFactor * config.cursorSize,
        ),
      ) || 1;
    const sigma = hoverRadius * 0.42;
    const twoSigmaSq = 2 * sigma * sigma;
    const startCol = Math.max(0, Math.floor((px - hoverRadius - startX) / gap));
    const endCol = Math.min(cols - 1, Math.floor((px + hoverRadius - startX) / gap));
    const startRow = Math.max(0, Math.floor((py - hoverRadius - startY) / gap));
    const endRow = Math.min(rows - 1, Math.floor((py + hoverRadius - startY) / gap));

    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        const dx = startX + col * gap - px;
        const dy = startY + row * gap - py;
        const distanceSq = dx * dx + dy * dy;
        if (distanceSq > hoverRadius * hoverRadius) continue;
        const index = row * cols + col;
        const amount = Math.exp(-distanceSq / twoSigmaSq);
        charge[index] = Math.min(1.2, charge[index] + amount * strength);
      }
    }
  };

  const decayCharge = (deltaSeconds) => {
    const decay = Math.pow(0.9, deltaSeconds * 60);
    let peak = 0;
    for (let index = 0; index < charge.length; index += 1) {
      if (charge[index] <= 0.001) continue;
      charge[index] *= decay;
      if (charge[index] > 0.01) peak = Math.max(peak, charge[index]);
      else charge[index] = 0;
    }
    maxCharge = peak;
  };

  const shouldRun = () =>
    !reduceMotion.matches &&
    inView &&
    config.animated &&
    (config.speed > 0 ||
      (interactive && finePointer.matches && (hovering || maxCharge > 0.01)));

  const stopLoop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastPaint = 0;
  };

  const paint = (now) => {
    frame = 0;
    if (!shouldRun()) {
      lastPaint = 0;
      return;
    }
    if (lastPaint && now - lastPaint < 1000 / 30) {
      frame = requestAnimationFrame(paint);
      return;
    }

    const delta = lastPaint ? Math.min(0.1, (now - lastPaint) / 1000) : 1 / 60;
    lastPaint = now;
    if (config.speed > 0) motionTime += delta;

    if (
      interactive &&
      hovering &&
      finePointer.matches &&
      !reduceMotion.matches
    ) {
      addChargeAt(pointerX, pointerY, 0.09 * config.cursorStrength * delta * 60);
    }

    drawScene();
    decayCharge(delta);

    if (shouldRun()) {
      frame = requestAnimationFrame(paint);
    } else {
      lastPaint = 0;
    }
  };

  const startLoop = () => {
    if (frame || !shouldRun()) return;
    lastPaint = 0;
    frame = requestAnimationFrame(paint);
  };

  const rebuild = (force = false) => {
    const rect = hero.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (!nextWidth || !nextHeight) return;
    if (!force && nextWidth === width && nextHeight === height) return;

    stopLoop();
    width = nextWidth;
    height = nextHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const responsiveGap = clamp(width / base.gapDivisor, base.gapMin, base.gapMax);
    gap = config.spacing > 0 ? config.spacing : responsiveGap;
    cols = Math.ceil(width / gap) + 1;
    rows = Math.ceil(height / gap) + 1;
    startX = (width - (cols - 1) * gap) / 2;
    startY = (height - (rows - 1) * gap) / 2;

    cells = new Array(cols * rows);
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        cells[row * cols + col] = {
          x: startX + col * gap,
          y: startY + row * gap,
        };
      }
    }

    levels = new Float32Array(cells.length);
    markY = new Float32Array(cells.length);
    markRadius = new Float32Array(cells.length);
    markAngle = new Float32Array(cells.length);
    charge = new Float32Array(cells.length);
    maxCharge = 0;

    drawScene();
    if (!ready) {
      canvas.dataset.ready = "true";
      ready = true;
    }
    startLoop();
  };

  const setPointer = (event) => {
    const rect = hero.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
  };

  if (interactive) {
    hero.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      setPointer(event);
      startLoop();
    });
    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      setPointer(event);
      startLoop();
    });
    hero.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      hovering = false;
    });
    window.addEventListener("blur", () => {
      hovering = false;
    });
  }

  const scheduleResize = () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      rebuild();
    });
  };

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(scheduleResize).observe(hero);
  } else {
    window.addEventListener("resize", scheduleResize, { passive: true });
  }

  new MutationObserver(() => {
    readColors();
    drawScene();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  if (typeof IntersectionObserver !== "undefined") {
    new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0 },
    ).observe(hero);
  }

  const handleMotionPreference = () => {
    if (reduceMotion.matches) {
      stopLoop();
      drawScene();
    } else {
      startLoop();
    }
  };
  reduceMotion.addEventListener?.("change", handleMotionPreference);

  canvas.style.setProperty("--pattern-waves-opacity", String(config.opacity));
  readColors();
  rebuild(true);
}
