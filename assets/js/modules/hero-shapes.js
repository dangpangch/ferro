import { initHoverCanvas } from "./hover-canvas.js";

export function initHeroShapes() {
  const canvas = document.querySelector("[data-hero-shapes]");
  if (!canvas) return;
  const hero = canvas.closest("[data-hero]") || canvas.parentElement;
  const measureContext = document.createElement("canvas").getContext("2d");
  if (!hero || !measureContext) return;

  const TEXT = canvas.dataset.heroShapesText || "DangPang";
  const FONT_WEIGHT = 700;
  const title = hero.querySelector("h1");
  const fontFamily = title
    ? getComputedStyle(title).fontFamily
    : '"Zira Serif", "Sarasa Gothic SC", ui-serif, Georgia, serif';

  let cells = [];
  let text = { fontSize: 0, x: 0, y: 0 };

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

  const drawBase = (ctx, colors) => {
    ctx.fillStyle = colors.base;
    for (const item of cells) {
      ctx.globalAlpha = item.alpha;
      drawShape(ctx, item.type, item.x, item.y, item.size);
    }
    ctx.globalAlpha = 1;
    cutOutText(ctx);
  };

  const drawCharge = (ctx, charge, colors) => {
    ctx.fillStyle = colors.accent;
    for (let index = 0; index < cells.length; index++) {
      const value = charge[index];
      if (value <= 0.01) continue;
      const item = cells[index];
      ctx.globalAlpha = Math.min(0.85, value * 0.7);
      drawShape(ctx, item.type, item.x, item.y, item.size * (1 + Math.min(0.65, value * 0.45)));
    }
    ctx.globalAlpha = 1;
    cutOutText(ctx);
  };

  const layout = ({ width, height }) => {
    const cell = Math.max(9, Math.min(12, Math.round(width / 125)));
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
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

    measureContext.font = `${FONT_WEIGHT} 100px ${fontFamily}`;
    const measuredWidth = measureContext.measureText(TEXT).width || 1;
    const fontSize = Math.min((width * 0.94 * 100) / measuredWidth, height * 0.86);
    text = {
      fontSize,
      x: width / 2,
      y: height + fontSize * 0.04,
    };

    return { cells, cols, rows, step: cell, originX: cell / 2, originY: cell / 2 };
  };

  const field = initHoverCanvas({
    canvas,
    hero,
    layout,
    drawBase,
    drawCharge,
    radius: { min: 54, max: 96, factor: 0.072 },
  });

  if (field && document.fonts?.ready) {
    document.fonts.ready.then(() => field.rebuild(true));
  }
}
