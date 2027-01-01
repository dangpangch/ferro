import {
  normalizeSearchText,
  uniqueSearchTerms,
  searchMatchRanges,
  searchHighlightClass,
} from "./search-utils.js";

export function initSearchDialog() {
  // Site search --------------------------------------------------------------
  const searchDialog = document.querySelector("[data-search-dialog]");
  if (searchDialog) {
    const input = searchDialog.querySelector("[data-search-input]");
    const results = searchDialog.querySelector("[data-search-results]");
    const status = searchDialog.querySelector("[data-search-status]");
    const labels = {
      intro: searchDialog.dataset.searchIntro || "Search the site.",
      empty: searchDialog.dataset.searchEmpty || "No results.",
      loading: searchDialog.dataset.searchLoading || "Loading...",
      error: searchDialog.dataset.searchError || "Search is unavailable.",
      count: searchDialog.dataset.searchResultsLabel || "%d results",
    };
    const indexURL = searchDialog.dataset.searchIndex || "";
    const sectionOrder = ["blog", "docs", "projects", "page"];
    const resultLimit = 30;
    let entries = null;
    let loadingIndex = null;
    let matches = [];
    let activeIndex = -1;
    let opener = null;

    const prepare = (row) => {
      const entry = {
        title: String(row.title || ""),
        url: String(row.url || ""),
        section: String(row.section || "page"),
        sectionLabel: String(row.sectionLabel || ""),
        description: String(row.description || ""),
        content: String(row.content || ""),
        tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
        date: String(row.date || ""),
        external: Boolean(row.external),
      };
      entry._title = normalizeSearchText(entry.title);
      entry._description = normalizeSearchText(entry.description);
      entry._content = normalizeSearchText(entry.content);
      entry._tags = normalizeSearchText(entry.tags.join(" "));
      entry._section = normalizeSearchText(entry.sectionLabel);
      return entry;
    };

    const loadIndex = () => {
      if (entries) return Promise.resolve(entries);
      if (loadingIndex) return loadingIndex;
      loadingIndex = fetch(indexURL)
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then((data) => {
          if (!Array.isArray(data)) throw new Error("Invalid search index");
          entries = data.map(prepare);
          return entries;
        })
        .catch((error) => {
          loadingIndex = null;
          throw error;
        });
      return loadingIndex;
    };

    const scoreEntry = (entry, terms) => {
      let score = 0;
      let any = false;
      let all = true;
      for (const term of terms) {
        let hit = 0;
        if (entry._title.includes(term)) hit += entry._title.startsWith(term) ? 18 : 12;
        if (entry._tags.includes(term)) hit += 5;
        if (entry._section.includes(term)) hit += 4;
        if (entry._description.includes(term)) hit += 3;
        if (entry._content.includes(term)) hit += 1;
        if (hit) {
          any = true;
          score += hit;
        } else {
          all = false;
        }
      }
      return any ? { all, score } : null;
    };

    const compareEntries = (a, b) => {
      const sectionA = sectionOrder.indexOf(a.section);
      const sectionB = sectionOrder.indexOf(b.section);
      if (sectionA !== sectionB) return sectionA - sectionB;
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.title.localeCompare(b.title);
    };

    const queryEntries = (query) => {
      const terms = uniqueSearchTerms(query);
      if (!terms.length) return [];
      const whole = normalizeSearchText(query).trim();
      const scored = [];
      for (const entry of entries) {
        const result = scoreEntry(entry, terms);
        if (!result) continue;
        if (whole && entry._title.includes(whole)) result.score += 8;
        scored.push({ entry, ...result });
      }
      const all = scored.filter((item) => item.all);
      return (all.length ? all : scored)
        .sort((a, b) => b.score - a.score || compareEntries(a.entry, b.entry))
        .slice(0, resultLimit)
        .map((item) => item.entry);
    };

    const hrefWithQuery = (entry, query) => {
      if (entry.external) return entry.url;
      const target = new URL(entry.url, location.href);
      target.searchParams.set("q", query);
      return target.href;
    };

    const appendHighlighted = (parent, text, terms) => {
      if (!text) return;
      const ranges = searchMatchRanges(text, terms);
      if (!ranges.length) {
        parent.append(text);
        return;
      }
      let cursor = 0;
      for (const [start, end] of ranges) {
        if (start > cursor) parent.append(text.slice(cursor, start));
        const mark = document.createElement("mark");
        mark.className = searchHighlightClass;
        mark.textContent = text.slice(start, end);
        parent.append(mark);
        cursor = end;
      }
      if (cursor < text.length) parent.append(text.slice(cursor));
    };

    const snippetFor = (entry, terms) => {
      if (!terms.length) {
        return entry.description || entry.content.slice(0, 120);
      }
      let source = "";
      if (entry._description && terms.some((term) => entry._description.includes(term))) {
        source = entry.description;
      } else if (entry._content && terms.some((term) => entry._content.includes(term))) {
        source = entry.content;
      } else {
        source = entry.description || entry.content;
      }
      source = source.trim();
      if (!source) return "";
      const lower = source.toLowerCase();
      let position = -1;
      for (const term of terms) {
        const index = lower.indexOf(term);
        if (index !== -1 && (position === -1 || index < position)) position = index;
      }
      if (position === -1) {
        return source.length > 120 ? `${source.slice(0, 120)}…` : source;
      }
      const start = Math.max(0, position - 40);
      const end = Math.min(source.length, position + 80);
      return `${start > 0 ? "…" : ""}${source.slice(start, end)}${end < source.length ? "…" : ""}`;
    };

    const setActive = (index) => {
      activeIndex = index;
      const links = results.querySelectorAll("[data-search-result]");
      links.forEach((link, linkIndex) => {
        link.setAttribute("aria-selected", String(linkIndex === index));
      });
      const active = links[index];
      if (active) {
        input.setAttribute("aria-activedescendant", active.id);
        active.scrollIntoView({ block: "nearest" });
      } else {
        input.removeAttribute("aria-activedescendant");
      }
    };

    const updateStatus = (text, hidden = false) => {
      if (!status) return;
      status.textContent = text;
      status.classList.toggle("sr-only", hidden);
    };

    const showMessage = (text) => {
      matches = [];
      activeIndex = -1;
      results.replaceChildren();
      results.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      updateStatus(text);
    };

    const render = () => {
      if (!entries) return;
      const query = input.value.trim();
      const terms = uniqueSearchTerms(query);
      if (!terms.length) {
        showMessage(labels.intro);
        return;
      }
      matches = queryEntries(query);
      activeIndex = -1;
      if (!matches.length) {
        showMessage(labels.empty);
        return;
      }
      const fragment = document.createDocumentFragment();
      matches.forEach((entry, index) => {
        const link = document.createElement("a");
        link.id = `site-search-result-${index}`;
        link.href = hrefWithQuery(entry, query);
        link.dataset.searchResult = "";
        link.setAttribute("role", "option");
        link.setAttribute("aria-selected", "false");
        link.className =
          "block px-4 py-2.5 text-left hover:bg-black/5 focus:bg-black/10 focus:outline-none aria-selected:bg-black/10 dark:hover:bg-white/5 dark:focus:bg-white/10 dark:aria-selected:bg-white/10";
        if (entry.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        const title = document.createElement("span");
        title.className = "block font-mono text-[13px] leading-snug text-neutral-900 dark:text-white";
        if (entry.sectionLabel) {
          const section = document.createElement("span");
          section.className = "uppercase tracking-[0.12em] text-neutral-500 dark:text-white/40";
          section.textContent = `${entry.sectionLabel} · `;
          title.append(section);
        }
        appendHighlighted(title, entry.title, terms);
        if (entry.external) {
          const external = document.createElement("span");
          external.className = "ml-1 text-neutral-500 dark:text-white/40";
          external.textContent = "↗";
          external.setAttribute("aria-hidden", "true");
          title.append(external);
        }
        const snippet = document.createElement("span");
        snippet.className =
          "mt-1 block line-clamp-2 font-mono text-[11px] leading-relaxed text-neutral-600 dark:text-white/50";
        appendHighlighted(snippet, snippetFor(entry, terms), terms);
        link.append(title);
        if (snippet.textContent) link.append(snippet);
        link.addEventListener("mousemove", () => {
          if (activeIndex !== index) setActive(index);
        });
        fragment.append(link);
      });
      results.replaceChildren(fragment);
      results.hidden = false;
      input.setAttribute("aria-expanded", "true");
      updateStatus(labels.count.replace("%d", String(matches.length)), true);
      setActive(0);
    };

    const open = (trigger) => {
      opener = trigger || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      input.value = "";
      if (!searchDialog.open) searchDialog.showModal();
      input.focus();
      if (entries) {
        render();
        return;
      }
      showMessage(labels.loading);
      loadIndex()
        .then(() => {
          if (searchDialog.open) render();
        })
        .catch(() => {
          if (searchDialog.open) showMessage(labels.error);
        });
    };

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-search-open]");
      if (trigger) {
        open(trigger);
        return;
      }
      if (!searchDialog.open) return;
      if (event.target.closest("[data-search-close]") || event.target === searchDialog) {
        searchDialog.close();
        return;
      }
      if (event.target.closest("[data-search-result]")) searchDialog.close();
    });

    input.addEventListener("input", () => {
      if (entries) render();
    });
    input.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!matches.length) return;
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive((activeIndex + step + matches.length) % matches.length);
      } else if (event.key === "Enter") {
        if (activeIndex < 0) return;
        const link = results.querySelectorAll("[data-search-result]")[activeIndex];
        if (!link) return;
        event.preventDefault();
        searchDialog.close();
        link.click();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "Escape" && searchDialog.open) {
        event.preventDefault();
        event.stopImmediatePropagation();
        searchDialog.close();
        return;
      }
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "k") return;
      if (event.defaultPrevented) return;
      if (searchDialog.open) {
        event.preventDefault();
        event.stopImmediatePropagation();
        input.focus();
        return;
      }
      const projectEditor = document.querySelector("[data-project-editor]");
      if (
        projectEditor?.querySelector("[data-editor-search]") &&
        projectEditor.querySelector("[data-editor-search-input]") &&
        projectEditor.querySelector("[data-editor-search-results]")
      ) {
        return;
      }
      event.preventDefault();
      open(null);
    });

    searchDialog.addEventListener("close", () => {
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      if (opener && document.contains(opener)) opener.focus();
      opener = null;
    });
  }
}
