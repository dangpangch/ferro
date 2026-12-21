import { searchTermsOf, searchHighlightClass, searchMatchRanges } from "./search-utils.js";

export function initSearchHighlights() {
  const query = new URLSearchParams(location.search).get("q");
  if (!query) return;
  const terms = [...new Set(searchTermsOf(query))];
  if (!terms.length) return;
  const containers = [...document.querySelectorAll("#main-content")];
  const prose = containers.length ? [] : [...document.querySelectorAll("[data-markdown-prose]")];
  containers.push(...prose);
  if (!containers.length) return;
  const textNodes = [];
  for (const container of containers) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (
          parent.closest(
            "script, style, textarea, noscript, [hidden], [aria-hidden='true'], [data-project-editor]",
          )
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    while (walker.nextNode()) textNodes.push(walker.currentNode);
  }
  let hasHighlights = false;
  for (const node of textNodes) {
    const text = node.nodeValue;
    const ranges = searchMatchRanges(text, terms);
    if (!ranges.length) continue;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const [start, end] of ranges) {
      if (start > cursor) fragment.append(text.slice(cursor, start));
      const mark = document.createElement("mark");
      mark.className = `${searchHighlightClass} cursor-pointer`;
      mark.dataset.searchHighlight = "";
      mark.textContent = text.slice(start, end);
      fragment.append(mark);
      cursor = end;
      hasHighlights = true;
    }
    if (cursor < text.length) fragment.append(text.slice(cursor));
    node.replaceWith(fragment);
  }
  if (!hasHighlights) return;
  document.addEventListener("click", (event) => {
    const mark = event.target.closest("[data-search-highlight]");
    if (!mark) return;
    event.preventDefault();
    event.stopPropagation();
    document.querySelectorAll("[data-search-highlight]").forEach((highlight) => {
      highlight.replaceWith(document.createTextNode(highlight.textContent));
    });
    containers.forEach((container) => container.normalize());
    const url = new URL(location.href);
    url.searchParams.delete("q");
    history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
  });
}
