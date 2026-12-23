// Static canvas wave-field background for the blog hero, with hover emphasis.
export function initPatternWaves() {
  const canvas = document.querySelector("[data-pattern-waves]");
  if (!canvas) return;

  const hero = canvas.closest("[data-pattern-hero]") || canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const baseCanvas = document.createElement("canvas");
  const baseContext = baseCanvas.getContext("2d");
  if (!hero || !ctx || !baseContext) return;

  const TAU = Math.PI * 2;
  const MAX_DPR = 2;
  const TONE_LEVELS = 6;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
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
      dotScaleBase: 14,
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
      dotScaleBase: 16,
      hoverRadiusMin: 64,
      hoverRadiusMax: 108,
      hoverRadiusFactor: 0.082,
    },
  };
  const variant = VARIANTS[canvas.dataset.patternVariant] || VARIANTS.blog;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let gap = 14;
  let cols = 0;
  let rows = 0;
  let startX = 0;
  let startY = 0;

  let baseColor = "#a3a19b";
  let emphasisColor = "#232323";
  let accentColor = "#2f6feb";
  let cells = [];
  let tonePaths = [];
  let glintPath = new Path2D();
  let charge = new Float32Array(0);

  let frame = 0;
  let lastTime = 0;
  let hovering = false;
  let pointerX = 0;
  let pointerY = 0;

  const readThemeColors = () => {
    const styles = getComputedStyle(document.documentElement);
    const dark = document.documentElement.dataset.theme === "dark";
    const neutral = styles.getPropertyValue(dark ? "--color-neutral-500" : "--color-neutral-400").trim();
    const emphasis = styles.getPropertyValue(dark ? "--color-neutral-100" : "--color-neutral-900").trim();
    const accent = styles.getPropertyValue("--color-blue-500").trim();
    if (neutral) baseColor = neutral;
    if (emphasis) emphasisColor = emphasis;
    if (accent) accentColor = accent;
  };

  const fieldAt = (px, py) => {
    const nx = px * variant.fieldX;
    const ny = py * variant.fieldY;
    const a = Math.sin(nx + ny * 0.4 + variant.phase);
    const b = Math.sin(ny * 1.7 - nx * 0.55 + a * 1.25 + variant.phase * 0.6);
    const c = Math.sin((nx - ny) * 2.15 + 1.9 - variant.phase);
    return Math.min(1, Math.max(0, 0.5 + 0.5 * (a * 0.5 + b * 0.32 + c * 0.18)));
  };

  const showBase = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseCanvas, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const renderBase = () => {
    baseContext.setTransform(1, 0, 0, 1, 0, 0);
    baseContext.clearRect(0, 0, baseCanvas.width, baseCanvas.height);
    baseContext.setTransform(dpr, 0, 0, dpr, 0, 0);

    baseContext.fillStyle = baseColor;
    for (let bucket = 0; bucket < TONE_LEVELS; bucket += 1) {
      baseContext.globalAlpha = 0.1 + (bucket / (TONE_LEVELS - 1)) * 0.58;
      baseContext.fill(tonePaths[bucket]);
    }

    baseContext.fillStyle = emphasisColor;
    baseContext.globalAlpha = 0.35;
    baseContext.fill(glintPath);
    baseContext.globalAlpha = 1;
    showBase();
  };

  const addChargeAt = (px, py, strength) => {
    if (px < -20 || py < -20 || px > width + 20 || py > height + 20) return;

    const radius = Math.max(variant.hoverRadiusMin, Math.min(variant.hoverRadiusMax, width * variant.hoverRadiusFactor));
    const sigma = radius * 0.42;
    const startCol = Math.max(0, Math.floor((px - radius - startX) / gap));
    const endCol = Math.min(cols - 1, Math.ceil((px + radius - startX) / gap));
    const startRow = Math.max(0, Math.floor((py - radius - startY) / gap));
    const endRow = Math.min(rows - 1, Math.ceil((py + radius - startY) / gap));
    const twoSigmaSq = 2 * sigma * sigma;
    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        const dx = startX + col * gap - px;
        const dy = startY + row * gap - py;
        const distanceSq = dx * dx + dy * dy;
        if (distanceSq > radius * radius) continue;
        const index = row * cols + col;
        const amount = Math.exp(-distanceSq / twoSigmaSq);
        charge[index] = Math.min(1.2, charge[index] + amount * strength);
      }
    }
  };

  const drawFrame = (time) => {
    frame = 0;
    const delta = lastTime ? Math.min(2, (time - lastTime) / 16.667) : 1;
    lastTime = time;

    if (hovering && finePointer.matches && !reduceMotion.matches) {
      addChargeAt(pointerX, pointerY, 0.09 * delta);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseCanvas, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = accentColor;
    for (let index = 0; index < cells.length; index += 1) {
      const value = charge[index];
      if (value <= 0.01) continue;
      const cell = cells[index];
      ctx.globalAlpha = Math.min(0.85, value * 0.7);
      ctx.beginPath();
      ctx.arc(cell.x, cell.y, cell.radius * (1 + Math.min(0.65, value * 0.45)), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const decay = Math.pow(0.9, delta);
    let remaining = 0;
    for (let index = 0; index < charge.length; index += 1) {
      if (charge[index] <= 0.001) continue;
      charge[index] *= decay;
      if (charge[index] > 0.01) remaining = Math.max(remaining, charge[index]);
    }

    if (remaining > 0.01 || (hovering && finePointer.matches && !reduceMotion.matches)) {
      frame = requestAnimationFrame(drawFrame);
    } else {
      charge.fill(0);
      showBase();
    }
  };

  const startFrame = () => {
    if (frame || reduceMotion.matches || !finePointer.matches) return;
    lastTime = 0;
    frame = requestAnimationFrame(drawFrame);
  };

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (!nextWidth || !nextHeight) return;
    if (nextWidth === width && nextHeight === height) return;

    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    width = nextWidth;
    height = nextHeight;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    baseCanvas.width = canvas.width;
    baseCanvas.height = canvas.height;
    gap = Math.max(variant.gapMin, Math.min(variant.gapMax, width / variant.gapDivisor));
    cols = Math.ceil(width / gap) + 1;
    rows = Math.ceil(height / gap) + 1;
    startX = (width - (cols - 1) * gap) / 2;
    startY = (height - (rows - 1) * gap) / 2;

    const dotScale = gap / variant.dotScaleBase;
    cells = new Array(cols * rows);
    tonePaths = Array.from({ length: TONE_LEVELS }, () => new Path2D());
    glintPath = new Path2D();
    for (let row = 0; row < rows; row += 1) {
      const y = startY + row * gap;
      for (let col = 0; col < cols; col += 1) {
        const x = startX + col * gap;
        const level = fieldAt(x, y);
        const py = y + (level - 0.5) * gap * variant.warp;
        const radius = (1 + level * level * 2.2) * dotScale;
        const bucket = Math.min(TONE_LEVELS - 1, Math.floor(level * TONE_LEVELS));
        const index = row * cols + col;
        cells[index] = { x, y: py, radius };
        const tone = tonePaths[bucket];
        tone.moveTo(x + radius, py);
        tone.arc(x, py, radius, 0, TAU);
        if (level > variant.glintThreshold) {
          glintPath.moveTo(x + radius * 0.42, py);
          glintPath.arc(x, py, radius * 0.42, 0, TAU);
        }
      }
    }
    charge = new Float32Array(cells.length);

    renderBase();
    canvas.dataset.ready = "true";
    if (hovering && finePointer.matches && !reduceMotion.matches) startFrame();
  };

  readThemeColors();
  resize();

  new MutationObserver(() => {
    readThemeColors();
    renderBase();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  if (typeof ResizeObserver !== "undefined") {
    let resizeFrame = 0;
    new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    }).observe(hero);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  const setPointer = (event) => {
    const rect = hero.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
  };

  hero.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    setPointer(event);
    startFrame();
  });
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    setPointer(event);
    startFrame();
  });
  hero.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = false;
  });
  window.addEventListener("blur", () => {
    hovering = false;
  });
}
