---
title: "Configuration"
date: 2026-03-23
description: "A tour of Ferro's configuration: site params, navigation, content, and data files."
tags: ["guide"]
categories: ["Notes"]
cover: "/images/covers/configuration.png"
---

Ferro is configured through `hugo.yaml`, the files under `data/`, and the front matter of each page. This post is a tour of the settings you are most likely to change; the [configuration docs](/en/docs/configuration/) cover every field.

## Site identity

Most of the profile lives under `params`:

```yaml
params:
  author: "Your Name"
  handle: "yourhandle"
  brand: "your-site"
  tagline: "Notes on code and design"
  avatar: "/avatar.jpg"
  socials:
    - id: github
      label: GitHub
      url: https://github.com/yourhandle
```

The author and brand appear throughout the site, including the header, footer, meta tags, and structured data; the tagline appears in the home profile. `socials` also drives the footer links and the home page's About list. For language-specific copy, put `description`, `tagline`, `heroIntro`, `aboutBlurb`, `aboutNote`, and `aboutNow` under the matching `languages.<lang>.params` block.

## Navigation and home page

- Main navigation is per language under `languages.<lang>.menus.main`
- Home-page buttons come from `params.heroActions`; use a direct `url` or a `social` id
- Project groups are listed in `params.projectGroups`
- Optional features are toggled under `params.features`

See the [configuration docs](/en/docs/configuration/) for the complete list of options and fallbacks.

## Content and taxonomies

Post front matter accepts:

```yaml
title: "Post title"
date: 2026-03-23
description: "A short summary"
tags: ["hugo", "theme"]
categories: ["Notes"]
author: "Your Name"
cover: "/images/covers/example.png"
```

Article pages show the date, reading time, author, categories, and tags. Tags also drive the filter menu on the blog list; the [taxonomy guide](/en/docs/taxonomies/) explains how both taxonomies work.

## Data files

- `data/projects.yaml` — project cards and their descriptions
- `data/docs.yaml` — the documentation sidebar
- `data/githubContributions.json` — optional GitHub data for the home heatmap

The [static content guide](/en/docs/static-content/) describes these files and the copy that comes from `hugo.yaml`.

## Per-page settings

Front matter can also change behavior for one page or section. For example, `source: true` on the About page enables the optional source browser (after the source snapshot has been generated), and `paginate: false` on a section's `_index.md` disables pagination for that section.
