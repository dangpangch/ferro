export function initHomeBlog() {
  const rows = Array.from(document.querySelectorAll("[data-home-blog]"));
  if (!rows.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const getVisibleCount = (row) => {
    const value = Number.parseFloat(
      window.getComputedStyle(row).getPropertyValue("--home-blog-visible"),
    );
    return Number.isFinite(value) && value > 0 ? value : 1;
  };

  rows.forEach((row) => {
    const track = row.querySelector("[data-home-blog-track]");
    const prev = row.querySelector("[data-home-blog-prev]");
    const next = row.querySelector("[data-home-blog-next]");
    if (!track || !prev || !next) return;

    const cards = Array.from(track.children).filter((child) =>
      child.classList.contains("home-blog__card"),
    );
    if (!cards.length) return;

    const getPositions = () => {
      const trackRect = track.getBoundingClientRect();
      const paddingLeft = Number.parseFloat(
        window.getComputedStyle(track).paddingLeft,
      );
      return cards.map(
        (card) =>
          card.getBoundingClientRect().left -
          trackRect.left +
          track.scrollLeft -
          (paddingLeft || 0),
      );
    };

    const getCurrentIndex = (positions) =>
      positions.reduce(
        (best, position, index) =>
          Math.abs(position - track.scrollLeft) < best.distance
            ? { index, distance: Math.abs(position - track.scrollLeft) }
            : best,
        { index: 0, distance: Number.POSITIVE_INFINITY },
      ).index;

    const updateButtons = () => {
      const hasOverflow = cards.length > getVisibleCount(row);
      prev.hidden = !hasOverflow;
      next.hidden = !hasOverflow;

      if (!hasOverflow) {
        prev.disabled = true;
        next.disabled = true;
        track.removeAttribute("tabindex");
        return;
      }

      track.setAttribute("tabindex", "0");
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= maxScroll - 1;
    };

    const scrollByCard = (direction) => {
      const positions = getPositions();
      const currentIndex = getCurrentIndex(positions);
      const targetIndex = Math.min(
        positions.length - 1,
        Math.max(0, currentIndex + direction),
      );
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      track.scrollTo({
        left: Math.min(positions[targetIndex], maxScroll),
        behavior: reduceMotion.matches ? "auto" : "smooth",
      });
    };

    prev.addEventListener("click", () => scrollByCard(-1));
    next.addEventListener("click", () => scrollByCard(1));
    track.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);

    if ("ResizeObserver" in window) {
      new ResizeObserver(updateButtons).observe(track);
    }

    updateButtons();
  });
}
