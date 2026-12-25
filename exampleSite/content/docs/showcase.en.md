---
title: "Showcase"
description: "Pages, interactions, and responsive layout included in the theme."
weight: 3
---

# Showcase

This site is the reference showcase for the theme. It keeps the page types a personal site commonly needs in one Hugo project, connected by a shared set of color tokens, typography, and navigation.

## Screenshots

![Home page: profile, heatmap, featured projects, and latest posts](/images/docs/showcase-home.png)

![Docs page: chapter sidebar, article, and table of contents](/images/docs/showcase-docs.png)

Click an image to enlarge it; see [Images](/en/docs/images/).

## Pages

- [Home](/en/): profile, heatmap, featured projects, latest posts, and the about block
- [Blog](/en/blog/): post list, covers, tags, categories, reading time, and table of contents
- [Projects](/en/projects/): repository cards grouped by category
- [About](/en/about/): profile (the theme supports an optional source browser)
- [Docs](/en/docs/): chapter sidebar, on-this-page navigation, search, and mobile drawers

The home profile and buttons are driven entirely by `params`; project cards come from `data/projects.yaml`; posts live in `content/blog/`, with optional covers and translations.

## Layout and interactions

- The home page uses a centered reading column with vertical side rails on wide screens and collapses to one column on narrow screens
- The home heatmap shows the last year by default with a year selector; it can display GitHub user contributions or repository commits and falls back to post updates when data is missing; see [GitHub Heatmap](/en/docs/github-heatmap/)
- The home About block uses two columns: intro and Now on the left, Focus tags and links on the right; data comes from `params` and `socials`
- Home buttons are configured by `heroActions` and support primary, secondary, and external-link styles
- Blog and projects heroes use a static dot-field background with local accent emphasis on hover
- After the full header leaves the viewport, a floating mini nav that follows the site theme appears at the top with the main menu and current-page marker (disable it with `params.features.miniNav` in `hugo.yaml`)
- Theme switching supports System, Light, and Dark and writes `data-theme` before rendering to avoid a flash
- The language switcher follows content translations and falls back to the language home page
- Docs pages show a chapter sidebar and table of contents on wide screens and collapse them into drawers on narrow screens
- The About source browser supports a file tree, search, and a mobile file drawer
- Local fonts and `highlight.js` ship with the site, with no external CDN dependency

## Content types

- **Personal site**: home, blog, projects, about
- **Theme documentation**: sidebar navigation and Markdown content
- **Code presentation**: a read-only source browser on the About page

Every page shares the same [hugo.yaml](/en/docs/configuration/) configuration. Changing `params.brand`, `params.tagline`, `params.socials`, or the color tokens updates the home page, header, footer, and docs together.

## Typical uses

The theme works well for:

- Personal sites with a blog and project list
- Documentation for a Hugo theme or tool
- Static sites that need lightweight interactions such as theme switching, language switching, search, and code browsing

Add your own projects in `data/projects.yaml`, and add a new docs topic by creating a page in `content/docs/` and updating `data/docs.yaml`.
