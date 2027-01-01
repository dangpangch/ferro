// Shared theme color lookup for the canvas hero backgrounds.
export const readThemeCanvasColors = () => {
  const styles = getComputedStyle(document.documentElement);
  const dark = document.documentElement.dataset.theme === "dark";
  return {
    base: styles.getPropertyValue(dark ? "--color-neutral-500" : "--color-neutral-400").trim(),
    emphasis: styles.getPropertyValue(dark ? "--color-neutral-100" : "--color-neutral-900").trim(),
    accent: styles.getPropertyValue("--color-blue-500").trim(),
  };
};
