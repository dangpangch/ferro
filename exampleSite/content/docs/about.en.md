---
title: "About"
description: "Design goals, technology stack, and file layout of the theme."
weight: 12
---

# About

This theme is a reading-focused personal-site template: content first, restrained typography, and a small set of meaningful interactions. `exampleSite/` is the reference implementation, built with Hugo for static output, Tailwind CSS v4 for styling, and vanilla JavaScript for interaction.

## Design goals

- **Content first**: articles, projects, and docs stay in front; navigation and decoration do not compete for attention
- **One visual language**: warm paper background, near-black body text, restrained accents; light mode uses blue, while dark mode switches to rust red
- **Local first**: fonts and `highlight.js` ship with the site, with no external font or CDN dependency
- **Configurable**: profile details, links, home buttons, and project groups come from `hugo.yaml` and `data/`
- **Progressive enhancement**: theme switching, language switching, search, and source browsing use small vanilla scripts

## Stack

- **Hugo**: templates, Markdown rendering, Chroma code highlighting, multilingual content, and RSS
- **Tailwind CSS v4**: CSS-first configuration, with color tokens defined in `@theme`
- **Vanilla JavaScript**: dropdowns, theme switching, docs search, source browser, and mobile drawers
- **highlight.js**: client-side highlighting for the About source browser only
- **Local fonts**: Zira Serif, Zira Sans, Zira Mono, and a Sarasa Gothic SC subset for Chinese

## File layout

```text
layouts/          Hugo pages and partials (theme)
assets/css/       Tailwind entry point and color tokens (theme)
assets/js/        Interaction scripts (theme)
i18n/             Interface strings (theme)
archetypes/       Front matter templates for new posts (theme)
scripts/          Font, icon, and helper scripts (theme)
static/fonts/     Local fonts (theme)
exampleSite/      Complete demo site: content, data, config, and theme docs
```

## Main parts

- Home: `layouts/home.html`
- Home heatmap and About: `layouts/home.html`, `assets/js/modules/heatmap.js`
- Blog: `layouts/blog/`
- Projects: `layouts/projects/`
- About and source browser: `layouts/page.html`, `layouts/_partials/site-code-editor.html`
- Docs: `layouts/docs/`, `layouts/_partials/docs/`
- Colors and Markdown typography: `assets/css/main.css`

## Source and reference

The theme provides a Hugo Module entry point through the root `go.mod` and can also be used by copying the relevant directories into your project; `exampleSite/` is the full reference implementation. The theme supports an optional read-only source browser on the About page; enable it by setting `source: true` in the page front matter and generating the snapshot. The example site does not enable it by default.

Third-party fonts and libraries remain under their respective licenses.
