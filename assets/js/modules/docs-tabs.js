export function initDocsTabs() {
  const docsTabs = document.querySelector("[data-docs-tabs]");
  if (docsTabs) {
    const closeDocsTabs = () => {
      docsTabs.querySelectorAll("details[open]").forEach((details) => {
        details.open = false;
      });
    };
    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-docs-tabs]")) {
        closeDocsTabs();
        return;
      }
      const link = event.target.closest("details a");
      if (link) link.closest("details").open = false;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && docsTabs.querySelector("details[open]")) {
        event.preventDefault();
        closeDocsTabs();
      }
    });
  }
}
