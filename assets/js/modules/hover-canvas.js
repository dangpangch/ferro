// Shared plumbing for the two canvas hero backgrounds: DPR sizing, theme
// colors, pointer hover charge and the animation loop.
export function initHoverCanvas({ canvas, hero, layout, drawBase, drawCharge, radius }) {
  const context = canvas.getContext("2d");
  const baseCanvas = document.createElement("canvas");
  const baseContext = baseCanvas.getContext("2d");
  if (!hero || !context || !baseContext) return null;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const colors = { base: "#a3a19b", emphasis: "#232323", accent: "#3b82f6" };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let step = 0;
  let originX = 0;
  let originY = 0;
  let cells = [];
  let charge = new Float32Array(0);
  let frame = 0;
  let lastTime = 0;
  let hovering = false;
  let pointerX = 0;
  let pointerY = 0;

  const readColors = () => {
    const styles = getComputedStyle(document.documentElement);
    const dark = document.documentElement.dataset.theme === "dark";
    colors.base =
      styles.getPropertyValue(dark ? "--color-neutral-500" : "--color-neutral-400").trim() ||
      colors.base;
    colors.emphasis =
      styles.getPropertyValue(dark ? "--color-neutral-100" : "--color-neutral-900").trim() ||
      colors.emphasis;
    colors.accent = styles.getPropertyValue("--color-blue-500").trim() || colors.accent;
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
    drawBase(baseContext, colors);
    showBase();
  };

  const addChargeAt = (px, py, strength) => {
    if (px < -20 || py < -20 || px > width + 20 || py > height + 20) return;

    const hoverRadius = Math.max(radius.min, Math.min(radius.max, width * radius.factor));
    const sigma = hoverRadius * 0.42;
    const twoSigmaSq = 2 * sigma * sigma;
    const startCol = Math.max(0, Math.floor((px - hoverRadius - originX) / step));
    const endCol = Math.min(cols - 1, Math.floor((px + hoverRadius - originX) / step));
    const startRow = Math.max(0, Math.floor((py - hoverRadius - originY) / step));
    const endRow = Math.min(rows - 1, Math.floor((py + hoverRadius - originY) / step));
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const dx = originX + col * step - px;
        const dy = originY + row * step - py;
        const distanceSq = dx * dx + dy * dy;
        if (distanceSq > hoverRadius * hoverRadius) continue;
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

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(baseCanvas, 0, 0);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCharge(context, charge, colors);
    context.globalAlpha = 1;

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

  const rebuild = (force = false) => {
    const rect = hero.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (!nextWidth || !nextHeight) return;
    if (!force && nextWidth === width && nextHeight === height) return;

    width = nextWidth;
    height = nextHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    baseCanvas.width = canvas.width;
    baseCanvas.height = canvas.height;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grid = layout({ width, height });
    cells = grid.cells;
    cols = grid.cols;
    rows = grid.rows;
    step = grid.step;
    originX = grid.originX;
    originY = grid.originY;
    charge = new Float32Array(cells.length);
    renderBase();
    if (hovering && finePointer.matches && !reduceMotion.matches) startFrame();
  };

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

  let resizeFrame = 0;
  const onResize = () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      rebuild();
    });
  };
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(onResize).observe(hero);
  } else {
    window.addEventListener("resize", onResize, { passive: true });
  }

  new MutationObserver(() => {
    readColors();
    renderBase();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  readColors();
  rebuild(true);

  return { rebuild };
}
