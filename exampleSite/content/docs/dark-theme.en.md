---
title: "Dark Theme"
description: "Theme switching, color tokens, and the dark-mode accent."
weight: 7
---

# Dark Theme

The theme offers System, Light, and Dark modes. The selection is stored in the browser and applied to the `<html>` element's `data-theme` attribute before the page renders.

## Preview

![Home page in dark mode](/images/docs/showcase-dark.png)

## How it works

An inline script in `layouts/_partials/head.html` runs before the stylesheet:

```js
const stored = localStorage.getItem("dangpang-theme");
const theme = stored === "light" || stored === "dark"
  ? stored
  : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.documentElement.dataset.theme = theme;
```

It reads `localStorage` and falls back to the system preference when no choice has been saved, so there is no flash of light mode before switching to dark. The theme-switcher button lives in `layouts/_partials/components/navigation-menus/theme-switcher.html`, with interaction handled in `assets/js/site.js`.

## Tailwind dark variant

`assets/css/main.css` binds every `dark:` utility to `data-theme` with a custom variant:

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

This avoids toggling a class on `<html>` and does not depend on the system media query; all `dark:` utilities work in dark mode, including components nested inside the page.

## Color tokens

In light mode, the page background, body text, and borders come from the `neutral-*` scale in `@theme`:

- Page background: `#f1eee7`
- Primary text: `#232323`
- Light-mode accent: Tailwind's original blue

Dark mode overrides them in `[data-theme="dark"]`:

```css
[data-theme="dark"] {
  color-scheme: dark;
  --site-border: var(--color-neutral-800);
  --color-blue-300: #dd8a72;
  --color-blue-400: #d9775c;
  /* The remaining blue shades are replaced with rust red */
}
```

Components therefore need only one set of styles: links, buttons, focus rings, selection, and hover states automatically turn rust red through the `blue-*` variables in dark mode.

## Code and editors

- Markdown code blocks use Chroma classes with separate light and dark palettes
- The About source browser is always a dark panel and sets `data-theme="dark"` on its root
- Docs pages share the same theme-switching logic as other pages

## Customizing

- Light brand color: edit `--color-blue-*` in `@theme`
- Dark accent: edit the `--color-blue-*` overrides under `[data-theme="dark"]`
- Page backgrounds and borders: edit the `neutral-*` scale and `--site-border`
- Storage key: update both the inline script in `head.html` and `KEY` in `assets/js/site.js`
- Keep `@custom-variant dark`; removing it disables every `dark:` utility

All colors resolve through CSS variables, so component-level color styles do not need to be rebuilt and JavaScript does not need to swap stylesheets.
