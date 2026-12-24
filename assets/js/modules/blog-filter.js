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
  if (!search || !tagToggle || !tagLabel || !tagMenu || !tagOptions.length) return;

  const statusTemplate = root.dataset.blogStatusTemplate || "%d";
  const emptyLabel = root.dataset.blogEmptyLabel || "";
  let tag = "";

  const apply = (animate = false) => {
    if (animate) list.dataset.filtering = "true";
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;

    for (const post of posts) {
      const haystack = post.dataset.blogText || "";
      const tags = (post.dataset.blogTags || "").split("|").filter(Boolean);
      const matchesQuery = terms.every((term) => haystack.includes(term));
      const matchesTag = !tag || tags.includes(tag);
      const show = matchesQuery && matchesTag;
      post.hidden = !show;
      if (show) visible += 1;
    }

    if (empty) empty.hidden = visible !== 0;
    if (status) {
      status.textContent = visible
        ? statusTemplate.replace("%d", String(visible))
        : emptyLabel;
    }
  };

  const closeTagMenu = (restoreFocus = false) => {
    tagMenu.hidden = true;
    tagToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) tagToggle.focus();
  };

  const selectTag = (value, close = false, animate = false) => {
    tag = value;
    let selected = tagOptions[0];
    for (const option of tagOptions) {
      const active = (option.dataset.blogTagOption || "") === value;
      option.setAttribute("aria-checked", String(active));
      if (active) selected = option;
    }
    const label = selected?.querySelector("span")?.textContent || "";
    tagLabel.textContent = label.trim();
    apply(animate);
    if (close) closeTagMenu(true);
  };

  search.addEventListener("input", () => apply(true));
  for (const option of tagOptions) {
    option.addEventListener("click", () => {
      selectTag(option.dataset.blogTagOption || "", true, true);
    });
  }
  selectTag("");
}
