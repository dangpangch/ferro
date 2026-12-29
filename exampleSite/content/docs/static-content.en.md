---
title: "Static Content"
description: "Home-page copy and data-driven lists."
weight: 6
---

# Static Content

The theme has no database or admin panel. Home-page copy, project cards, and docs navigation all come from static files in the site; rebuild after editing them.

## Home-page copy

The home-page profile and copy live under `params` in `hugo.yaml`. When Chinese and English need different text, put the fields under the matching `languages.<lang>.params` block:

```yaml
params:
  author: "Your Name"
  brand: "your-site"
  knowsAbout:
    - Hugo
    - Go

languages:
  en:
    params:
      description: "Site description"
      tagline: "A short tagline"
      heroIntro: "Home-page intro"
      aboutBlurb: "Home-page About blurb"
      aboutNote: "Second About paragraph"
      aboutNow:
        - "A project I am maintaining"
        - "A topic I am writing about"
```

Depending on the field, this copy appears in the home profile, the home About block, and SEO meta tags. `heroIntro` and `aboutBlurb` fall back to the default strings in `i18n/` when unset; `description` also serves as the default meta description. See [Configuration](/en/docs/configuration/) for every field.

## List data

The YAML files under `data/` drive the lists:

- `data/projects.yaml`: project cards and groups; items with `featured: true` appear on the home page, and `description_<lang>` supplies localized descriptions
- `data/docs.yaml`: docs sidebar chapters, titles, and links; `title_<lang>` supplies localized titles
- `data/githubContributions.json`: optional GitHub contribution data; when present, the home heatmap uses it automatically

When a file under `data/` is missing, the matching block falls back or hides: without `projects.yaml` the projects page shows an empty state, and without `docs.yaml` the docs sidebar lists pages directly.

## Page content

The body of posts, docs, project pages, and the About page still lives in `content/` as Markdown with front matter. Files under `content/blog/` become blog posts, and files under `content/docs/` become docs pages; translations use matching `.en.md` files.

## Theme assets

Fonts, `highlight.js`, and images are served with the site:

- Fonts live in `static/fonts/`
- The `highlight.js` used by the About source browser lives in `assets/vendor/`
- Site images may live in `assets/images/` (rendered as responsive WebP by the Markdown render hook) or `static/` (served at the original path)
