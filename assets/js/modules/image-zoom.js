export function initImageZoom() {
  const dialog = document.querySelector("[data-image-zoom-dialog]");
  const preview = dialog?.querySelector("[data-image-zoom-image]");
  if (!dialog || !preview) return;

  const closeButton = dialog.querySelector("[data-image-zoom-close]");
  const zoomLabel = dialog.dataset.imageZoomLabel || "View larger image";
  let closeTimer = 0;

  const open = (source) => {
    window.clearTimeout(closeTimer);
    preview.src = source.dataset.zoomSrc || source.currentSrc || source.src;
    preview.alt = source.alt || "";
    dialog.showModal();
  };

  for (const image of document.querySelectorAll("[data-markdown-prose] img")) {
    if (image.closest("a")) continue;
    image.classList.add("image-zoomable");
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    const alt = (image.getAttribute("alt") || "").trim();
    image.setAttribute("aria-label", alt ? `${zoomLabel}: ${alt}` : zoomLabel);
    image.addEventListener("click", () => open(image));
    image.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open(image);
    });
  }

  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (dialog.open) return;
      preview.removeAttribute("src");
      preview.alt = "";
    }, 240);
  });
}
