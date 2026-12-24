export function initHeroShapes() {
  const canvas = document.querySelector("[data-hero-shapes]");
  if (!canvas) return;
  const hero = canvas.closest("[data-hero]") || canvas.parentElement;
  const context = canvas.getContext("2d");
  const baseCanvas = document.createElement("canvas");
  const baseContext = baseCanvas.getContext("2d");
  const measureContext = document.createElement("canvas").getContext("2d");
  if (!hero || !context || !baseContext || !measureContext) return;

  const TEXT = canvas.dataset.heroShapesText || "DangPang";
  const FONT_WEIGHT = 700;
  const DPR_CAP = 2;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const title = hero.querySelector("h1");
  const fontFamily = title
    ? getComputedStyle(title).fontFamily
    : '"Zira Serif", "Sarasa Gothic SC", ui-serif, Georgia, serif';

  const colorProbe = document.createElement("span");
  colorProbe.setAttribute("aria-hidden", "true");
  // The global theme cross-fade transitions color on every element. If this
  // probe inherits that transition, reading its computed color during a theme
  // switch returns the previous color instead of the newly resolved one.
  colorProbe.style.cssText =
    "position:absolute;visibility:hidden;pointer-events:none;transition:none!important";
  document.body.append(colorProbe);
  const resolveColor = (value) => {
    colorProbe.style.color = value;
    return getComputedStyle(colorProbe).color;
  };

  let baseColor = "#a3a19b";
  let accentColor = "#3b82f6";
  const refreshColors = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    baseColor = resolveColor(dark ? "var(--color-neutral-500)" : "var(--color-neutral-400)");
    accentColor = resolveColor("var(--color-blue-500)");
  };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cell = 12;
  let cols = 0;
  let rows = 0;
  let cells = [];
  let charge = new Float32Array(0);
  let text = { fontSize: 0, x: 0, y: 0 };
  let frame = 0;
  let lastTime = 0;
  let hovering = false;
  let pointerX = 0;
  let pointerY = 0;

  const cellHash = (x, y) => {
    let hash = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 374761393);
    hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
    return (hash ^ (hash >>> 16)) >>> 0;
  };

  const drawShape = (ctx, type, x, y, size) => {
    if (type === 0) {
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 1) {
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    } else {
      const half = size * 0.56;
      ctx.beginPath();
      ctx.moveTo(x, y - half);
      ctx.lineTo(x + half, y + half * 0.74);
      ctx.lineTo(x - half, y + half * 0.74);
      ctx.closePath();
      ctx.fill();
    }
  };

  const cutOutText = (ctx) => {
    if (!text.fontSize) return;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000";
    ctx.font = `${FONT_WEIGHT} ${text.fontSize}px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(TEXT, text.x, text.y);
    ctx.restore();
  };

  const showBase = () => {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(baseCanvas, 0, 0);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const renderBase = () => {
    baseContext.setTransform(1, 0, 0, 1, 0, 0);
    baseContext.clearRect(0, 0, baseCanvas.width, baseCanvas.height);
    baseContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseContext.fillStyle = baseColor;
    for (const item of cells) {
      baseContext.globalAlpha = item.alpha;
      drawShape(baseContext, item.type, item.x, item.y, item.size);
    }
    baseContext.globalAlpha = 1;
    cutOutText(baseContext);
    showBase();
  };

  const drawFrame = (time) => {
    frame = 0;
    const delta = lastTime ? Math.min(2, (time - lastTime) / 16.667) : 1;
    lastTime = time;

    if (hovering && finePointer.matches && !reduceMotion.matches) {
      addChargeAt(pointerX, pointerY, 0.09 * delta);
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(baseCanvas, 0, 0);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.fillStyle = accentColor;
    for (let index = 0; index < cells.length; index++) {
      const value = charge[index];
      if (value <= 0.01) continue;
      const item = cells[index];
      context.globalAlpha = Math.min(0.85, value * 0.7);
      drawShape(context, item.type, item.x, item.y, item.size * (1 + Math.min(0.65, value * 0.45)));
    }
    context.globalAlpha = 1;
    cutOutText(context);

    const decay = Math.pow(0.9, delta);
    let remaining = 0;
    for (let index = 0; index < charge.length; index++) {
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

  const addChargeAt = (px, py, strength) => {
    if (px < -20 || py < -20 || px > width + 20 || py > height + 20) return;

    const radius = Math.max(54, Math.min(96, width * 0.072));
    const sigma = radius * 0.42;
    const startCol = Math.max(0, Math.floor((px - radius) / cell));
    const endCol = Math.min(cols - 1, Math.floor((px + radius) / cell));
    const startRow = Math.max(0, Math.floor((py - radius) / cell));
    const endRow = Math.min(rows - 1, Math.floor((py + radius) / cell));
    const twoSigmaSq = 2 * sigma * sigma;
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const dx = col * cell + cell / 2 - px;
        const dy = row * cell + cell / 2 - py;
        const distanceSq = dx * dx + dy * dy;
        if (distanceSq > radius * radius) continue;
        const index = row * cols + col;
        const amount = Math.exp(-distanceSq / twoSigmaSq);
        charge[index] = Math.min(1.2, charge[index] + amount * strength);
      }
    }
  };

  const rebuild = (force = false) => {
    const rect = hero.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (!nextWidth || !nextHeight) return;
    if (!force && nextWidth === width && nextHeight === height) return;

    width = nextWidth;
    height = nextHeight;
    dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    baseCanvas.width = canvas.width;
    baseCanvas.height = canvas.height;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    cell = Math.max(9, Math.min(12, Math.round(width / 125)));
    cols = Math.ceil(width / cell);
    rows = Math.ceil(height / cell);
    cells = new Array(cols * rows);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const hash = cellHash(col, row);
        const wave =
          0.5 +
          0.5 *
            Math.sin(
              col * 0.42 +
                row * 0.68 +
                Math.sin(row * 0.37 + col * 0.19) * 1.4,
            );
        cells[row * cols + col] = {
          x: col * cell + cell / 2,
          y: row * cell + cell / 2,
          type: hash % 3,
          size: cell * (0.4 + wave * 0.18),
          alpha: (0.17 + wave * 0.28) * (0.55 + ((row + 0.5) / rows) * 0.9),
        };
      }
    }
    charge = new Float32Array(cells.length);

    measureContext.font = `${FONT_WEIGHT} 100px ${fontFamily}`;
    const measuredWidth = measureContext.measureText(TEXT).width || 1;
    const fontSize = Math.min((width * 0.94 * 100) / measuredWidth, height * 0.86);
    text = {
      fontSize,
      x: width / 2,
      y: height + fontSize * 0.04,
    };

    renderBase();
    if (hovering && finePointer.matches && !reduceMotion.matches) startFrame();
  };

  refreshColors();
  rebuild(true);

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      rebuild(true);
    });
  }

  let resizeFrame = 0;
  const resizeObserver = new ResizeObserver(() => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      rebuild();
    });
  });
  resizeObserver.observe(hero);

  const themeObserver = new MutationObserver(() => {
    refreshColors();
    renderBase();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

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
