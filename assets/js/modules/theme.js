export function initTheme() {
  const KEY = "ferro-theme";
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  let themeTransitionTimer = 0;
  const effective = (mode) =>
    mode === "light" || mode === "dark" ? mode : media.matches ? "dark" : "light";

  const closeDropdown = (root, restoreFocus = false) => {
    const menu = root.querySelector("[data-dropdown-menu]");
    const toggle = root.querySelector("[data-dropdown-toggle]");
    if (!menu || !toggle) return;
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus();
  };

  const closeAllDropdowns = (except) => {
    document.querySelectorAll("[data-dropdown]").forEach((root) => {
      if (root !== except) closeDropdown(root);
    });
  };

  const openDropdown = (root) => {
    const menu = root.querySelector("[data-dropdown-menu]");
    const toggle = root.querySelector("[data-dropdown-toggle]");
    if (!menu || !toggle) return;
    closeAllDropdowns(root);
    menu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    const selected = menu.querySelector('[aria-checked="true"]') || menu.querySelector('[role="menuitemradio"]');
    if (selected) selected.focus();
  };

  const apply = (mode, animate = false) => {
    const nextTheme = effective(mode);
    if (animate && root.dataset.theme !== nextTheme) {
      root.classList.add("theme-transition");
      window.clearTimeout(themeTransitionTimer);
      themeTransitionTimer = window.setTimeout(() => {
        root.classList.remove("theme-transition");
      }, 240);
    }
    root.dataset.theme = nextTheme;
    document.querySelectorAll("[data-theme-switcher]").forEach((switcher) => {
      const label = switcher.querySelector("[data-theme-label]");
      const options = [...switcher.querySelectorAll("[data-theme-value]")];
      const active = options.find((el) => el.dataset.themeValue === mode);
      if (label && active) label.textContent = active.textContent.trim();
      options.forEach((el) => {
        el.setAttribute("aria-checked", String(el.dataset.themeValue === mode));
      });
    });
  };

  let mode = "system";
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "light" || stored === "dark") mode = stored;
  } catch {}
  apply(mode);

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-dropdown-toggle]");
    if (toggle) {
      const dropdown = toggle.closest("[data-dropdown]");
      const menu = dropdown?.querySelector("[data-dropdown-menu]");
      if (!dropdown || !menu) return;
      if (menu.hidden) openDropdown(dropdown);
      else closeDropdown(dropdown);
      return;
    }

    const option = event.target.closest("[data-theme-value]");
    if (option) {
      mode = option.dataset.themeValue;
      try {
        if (mode === "system") localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, mode);
      } catch {}
      apply(mode, true);
      closeDropdown(option.closest("[data-dropdown]"), true);
      return;
    }

    if (!event.target.closest("[data-dropdown-menu]")) closeAllDropdowns();
  });

  document.addEventListener("keydown", (event) => {
    const openDropdownRoot = [...document.querySelectorAll("[data-dropdown]")].find((root) => {
      const menu = root.querySelector("[data-dropdown-menu]");
      return menu && !menu.hidden;
    });
    if (!openDropdownRoot) return;

    const menu = openDropdownRoot.querySelector("[data-dropdown-menu]");
    const options = [...menu.querySelectorAll('[role="menuitemradio"]')];
    if (!options.length) return;
    const index = options.indexOf(document.activeElement);

    if (event.key === "Escape") {
      event.preventDefault();
      closeDropdown(openDropdownRoot, true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const dir = event.key === "ArrowDown" ? 1 : -1;
      options[(index + dir + options.length) % options.length].focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      options[0].focus();
    } else if (event.key === "End") {
      event.preventDefault();
      options[options.length - 1].focus();
    } else if (event.key === "Tab") {
      closeDropdown(openDropdownRoot);
    }
  });

  media.addEventListener("change", () => {
    if (mode === "system") apply("system", true);
  });
}
