export function initMiniHeader() {
  // Mini header ------------------------------------------------------------
  const siteHeader = document.querySelector("[data-site-header]");
  const miniHeader = document.querySelector("[data-mini-header]");
  if (siteHeader && miniHeader && "IntersectionObserver" in window) {
    const headerObserver = new IntersectionObserver(
      ([entry]) => {
        const visible = !entry.isIntersecting;
        miniHeader.dataset.visible = String(visible);
        if (!visible) {
          miniHeader.querySelectorAll("details[open]").forEach((details) => {
            details.open = false;
          });
        }
      },
      { threshold: 0 },
    );
    headerObserver.observe(siteHeader);
  }
}
