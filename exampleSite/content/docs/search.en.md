---
title: "Search"
description: "Search index generation, dialog, and usage."
weight: 4
---

# Search

The theme includes site search with no external service. Hugo generates a JSON index at build time, and the browser fetches the index for the current language the first time the search dialog opens.

## Index generation

Search requires no site configuration. At build time the theme generates one index resource per language named `search-<lang>.json` (for example `search-zh.json` and `search-en.json`); `layouts/_partials/components/search/search-index-url.html` publishes it with `resources.FromString`. The index data comes from `layouts/_partials/components/search/search-index.json.html`.

If the site still defines the earlier `search` custom output format, search prefers that address instead:

```yaml
outputs:
  home:
    - html
    - rss
    - search

outputFormats:
  search:
    mediaType: application/json
    baseName: search
    isPlainText: true
    notAlternative: true
```

In that case `layouts/home.search.json` renders the index, its filename comes from `baseName` (here `search.json`), and each language gets one. If a language defines its own `outputs.home`, include `search` there as well. Both paths use the same index data and template.

Index files are build output and do not need to be committed. The dialog reads the current language's index URL from its `data-search-index` attribute.

## Index contents

The index collects:

- Every regular page (blog posts, docs, About, and others) plus the `blog`, `docs`, and `projects` section pages
- Projects from `data/projects.yaml`, linked to their project URLs

Each entry stores the title, URL, section, description, body text (first 4,000 characters), tags, and date. Search ranks results by relevance across the title, tags, section, description, and body, and shows a snippet around the match.

## Usage

- Click the search button in the header, or press `Ctrl K` (`Cmd K` on macOS) to open the dialog
- Separate multiple keywords with spaces; use the arrow keys to select a result, `Enter` to open it, and `Esc` to close
- Opening an internal result adds `?q=` to the URL and the page script highlights matching text; click a highlight to clear the marks

Search interface copy lives in `i18n/zh.yaml` and `i18n/en.yaml`, for example:

```yaml
search_placeholder: "Search posts, docs, projects..."
search_intro: "Search posts, docs, and projects."
search_empty: "No results."
```

Docs use the same search entry; there is no separate docs search index.
