---
title: "Taxonomies"
description: "Organize posts with tags and categories, and filter the blog list."
weight: 5
---

# Taxonomies

The theme ships with two taxonomies: `tags` and `categories`. They are declared in `hugo.yaml`:

```yaml
taxonomies:
  tag: tags
  category: categories
```

Post front matter can use both:

```yaml
tags: ["golang", "map"]
categories: ["Notes"]
```

## Where they appear

- Article pages show categories and tags below the title; tags are prefixed with `#`, and both link to their term pages
- The blog list has a tag filter menu whose options come from `site.Taxonomies.tags.ByCount`, ordered by post count
- The blog list header links to `/tags/`; term pages are rendered by `layouts/taxonomy.html` and `layouts/term.html`
- Home-page article cards show categories; categories do not have a separate filter menu

## Tag filtering

The blog list filters tags in the browser, together with the search field. Matching posts are checked against the title, description, tags, and categories, then renumbered and paginated; changing the query or tag returns to the first page. Tag comparisons use lowercased values, and the example site uses lowercase tags throughout.

## Add a taxonomy

You can add another taxonomy when needed:

```yaml
taxonomies:
  tag: tags
  category: categories
  topic: topics
```

Hugo will generate term pages for the new taxonomy, but the theme's templates only render `tags` and `categories` on article pages, and the blog filter only reads `tags`. To show the new taxonomy in the interface, render it with `.GetTerms` in `layouts/blog/page.html` or the relevant partial, and check whether `layouts/_partials/components/search/search-index.json.html` should include the field in the search index.
