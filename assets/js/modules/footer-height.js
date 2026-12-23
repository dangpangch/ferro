export function initFooterHeight() {
  const footer = document.querySelector("body > footer");
  if (!footer) return;

  const root = document.documentElement;
  const update = () => {
    root.style.setProperty(
      "--site-footer-height",
      `${Math.round(footer.getBoundingClientRect().height)}px`,
    );
  };

  update();
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(update).observe(footer);
  } else {
    window.addEventListener("resize", update, { passive: true });
  }
}
