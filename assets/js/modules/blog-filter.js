export function initBlogFilter() {
  const root = document.querySelector("[data-blog-filter]");
  const list = document.querySelector("[data-blog-list]");
  if (!root || !list) return;

  const search = root.querySelector("[data-blog-search]");
  const tagToggle = root.querySelector("[data-blog-tag-toggle]");
  const tagLabel = root.querySelector("[data-blog-tag-label]");
  const tagMenu = root.querySelector("[data-blog-tag-menu]");
  const tagOptions = [...root.querySelectorAll("[data-blog-tag-option]")];
  const status = root.querySelector("[data-blog-status]");
  const posts = [...list.querySelectorAll("[data-blog-post]")];
  const empty = list.querySelector("[data-blog-empty]");
  const nav = document.querySelector("[data-blog-pager]");
  const pageSize = Number(list.dataset.blogPageSize || 0);
  const prevIcon = nav?.querySelector("[data-pager-prev]")?.innerHTML || "";
  const nextIcon = nav?.querySelector("[data-pager-next]")?.innerHTML || "";
  if (!search || !tagToggle || !tagLabel || !tagMenu || !tagOptions.length) return;

  const statusTemplate = root.dataset.blogStatusTemplate || "%d";
  const emptyLabel = root.dataset.blogEmptyLabel || "";
  const pageFormat = nav?.dataset.pageFormat || "%d / %d";
  const prevLabel = nav?.dataset.prevLabel || "";
  const nextLabel = nav?.dataset.nextLabel || "";
  let tag = "";
  let page = Math.max(1, Number(list.dataset.blogPage || 1));
  let rowHeightFrame = 0;

  const toPixels = (value) => {
    const raw = value.trim();
    if (raw.endsWith("rem")) {
      return parseFloat(raw) * parseFloat(getComputedStyle(document.documentElement).fontSize);
    }
    return parseFloat(raw) || 0;
  };

  const syncRowHeight = () => {
    if (!pageSize) return;
    const style = getComputedStyle(list);
    const gap = toPixels(style.getPropertyValue("--blog-separator-height"));
    const border = parseFloat(style.borderBottomWidth) || 0;
    const available =
      list.parentElement.clientHeight -
      border -
      Math.max(0, pageSize - 1) * gap;
    list.style.setProperty("--blog-page-row-height", `${Math.max(0, available / pageSize)}px`);
  };

  const scheduleRowHeightSync = () => {
    if (rowHeightFrame) return;
    rowHeightFrame = requestAnimationFrame(() => {
      rowHeightFrame = 0;
      syncRowHeight();
    });
  };

  const renderPager = (totalPages) => {
    if (!nav) return;
    const arrow = (step, enabled, icon, label) => {
      const control = document.createElement("button");
      control.type = "button";
      control.dataset.pagerStep = String(step);
      control.setAttribute("aria-label", label);
      control.disabled = !enabled;
      const border = step < 0 ? "border-r" : "border-l";
      control.className = enabled
        ? `flex w-12 shrink-0 cursor-pointer items-center justify-center ${border} text-neutral-700 transition-colors hover:bg-neutral-200/70 dark:text-neutral-300 dark:hover:bg-neutral-800/70`
        : `flex w-12 shrink-0 items-center justify-center ${border} text-neutral-400 dark:text-neutral-600`;
      control.innerHTML = icon;
      return control;
    };

    nav.replaceChildren();
    if (totalPages > 1) nav.append(arrow(-1, page > 1, prevIcon, prevLabel));
    const label = document.createElement("span");
    label.className =
      "flex flex-1 items-center justify-center font-mono text-xs text-neutral-500 dark:text-neutral-400";
    label.textContent = pageFormat.replace("%d", String(page)).replace("%d", String(totalPages));
    nav.append(label);
    if (totalPages > 1) nav.append(arrow(1, page < totalPages, nextIcon, nextLabel));
  };

  const matches = () => {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return posts.filter((post) => {
      const haystack = post.dataset.blogText || "";
      const tags = (post.dataset.blogTags || "").split("|").filter(Boolean);
      return terms.every((term) => haystack.includes(term)) && (!tag || tags.includes(tag));
    });
  };

  const render = (animate = false) => {
    if (animate) list.dataset.filtering = "true";
    const found = matches();
    const perPage = pageSize > 0 ? pageSize : Math.max(1, found.length);
    const totalPages = Math.max(1, Math.ceil(found.length / perPage));
    page = Math.min(Math.max(page, 1), totalPages);
    const start = (page - 1) * perPage;
    const shown = new Set(found.slice(start, start + perPage));

    found.forEach((post, index) => {
      const number = post.querySelector("[data-blog-number]");
      if (number) number.textContent = `(${String(index + 1).padStart(2, "0")})`;
    });
    for (const post of posts) post.hidden = !shown.has(post);

    if (empty) empty.hidden = found.length !== 0;
    const full = pageSize > 0 && shown.size === pageSize;
    list.toggleAttribute("data-blog-list-full", full);
    if (status) {
      status.textContent = found.length
        ? statusTemplate.replace("%d", String(found.length))
        : emptyLabel;
    }
    renderPager(totalPages);
    scheduleRowHeightSync();
  };

  const closeTagMenu = (restoreFocus = false) => {
    tagMenu.hidden = true;
    tagToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) tagToggle.focus();
  };

  const selectTag = (value, close = false, animate = false, resetPage = true) => {
    tag = value;
    let selected = tagOptions[0];
    for (const option of tagOptions) {
      const active = (option.dataset.blogTagOption || "") === value;
      option.setAttribute("aria-checked", String(active));
      if (active) selected = option;
    }
    const label = selected?.querySelector("span")?.textContent || "";
    tagLabel.textContent = label.trim();
    if (resetPage) page = 1;
    render(animate);
    if (close) closeTagMenu(true);
  };

  search.addEventListener("input", () => {
    page = 1;
    render(true);
  });
  for (const option of tagOptions) {
    option.addEventListener("click", () => {
      selectTag(option.dataset.blogTagOption || "", true, true);
    });
  }
  nav?.addEventListener("click", (event) => {
    const control = event.target.closest("[data-pager-step]");
    if (!control || control.disabled) return;
    page += Number(control.dataset.pagerStep);
    render();
  });
  if ("ResizeObserver" in window) {
    new ResizeObserver(scheduleRowHeightSync).observe(list.parentElement);
  }
  window.addEventListener("resize", scheduleRowHeightSync, { passive: true });
  document.fonts?.ready.then(scheduleRowHeightSync);
  selectTag("", false, false, false);
}
