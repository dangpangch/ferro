---
title: "Configuration"
description: "Site identity, home-page buttons, project data, and docs navigation."
weight: 2
---

# Configuration

Configuration is split into three layers: `hugo.yaml` holds site settings and the personal profile, `data/` holds list data, and `content/` holds page content. Interface strings live in `i18n/`.

## Site settings

Common top-level fields in `hugo.yaml`:

- `baseURL` and `title`: site address and name
- `languages`: languages, interface labels, descriptions, and per-language menus; see [i18n](/en/docs/i18n/)
- `markup.goldmark`: Markdown rendering and heading attributes
- `markup.highlight`: Chroma code highlighting
- `pagination.pagerSize`: number of posts per page
- `taxonomies` and `outputs`: taxonomies and output formats

The top navigation is controlled by `menus.main` and can be configured per language. Footer links are not configured through `menus.footer`; they are generated from `params.socials`, so there is only one link list to maintain.

## Profile

The profile fields under `params` appear on the home page, in the header and footer, and in SEO and structured data:

- `author`: name used for home title placeholders, default post author, author meta, and JSON-LD
- `handle`: account name in the home profile line, shown as `author · handle`
- `brand`: wordmark in the header and footer, and the project name in the source editor
- `tagline`: second line of the home profile
- `avatar` and `avatarAlt`: home avatar and alt text
- `favicon`: browser icon and Apple Touch Icon
- `ogImage`: default share image; post covers override it
- `jobTitle` and `knowsAbout`: role and topics in the home-page JSON-LD
- `heroImage` and `heroImageAlt`: optional side image on the home page
- `heroIntro` and `aboutBlurb`: optional overrides for the home intro and About blurb; they fall back to the `hero_intro` / `about_blurb` i18n strings
- `params.description` per language: site description and default meta description

All `params` are optional. When omitted, `author` and `brand` fall back to `site.Title`, `avatar`, `favicon`, and `ogImage` are not output, and the JSON-LD omits `jobTitle` and `knowsAbout`.

## Feature flags

`params.features` controls optional features:

- `miniNav: true`: shows a floating mini nav after the full header leaves the viewport; it follows the site's light/dark theme. Set it to `false` to disable it.

## Social links

`params.socials` is the single source of external links. It is used by the home-page About list, footer links, home-page button references, and the `sameAs` field in JSON-LD.

```yaml
params:
  socials:
    - id: github
      label: GitHub
      display: dangpangch
      url: https://github.com/dangpangch
    - id: website
      labelKey: website
      display: example.com
      url: https://example.com
```

Fields for each entry:

- `id`: referenced by home buttons as `social: <id>`
- `url`: link target
- `label`: literal label; when omitted, `labelKey` is used
- `labelKey`: looks up a string in `i18n/`
- `display`: text shown on the right side of the home-page About list

## Home-page buttons

`params.heroActions` controls the buttons in the home profile. Each entry can use a direct `url` or reference a `social`:

```yaml
params:
  heroActions:
    - labelKey: read_blog
      url: /blog/
      style: primary
    - social: github
    - social: website
```

- Omit `style: primary` to use the secondary button style
- `label` and `labelKey` can override the label of a referenced entry
- Internal URLs pass through `relLangURL`; external links show the external-link icon

## Project data

`data/projects.yaml` is the source for project cards:

```yaml
- name: bitcask-go
  description: "中文描述"
  description_en: "A log-structured key/value engine in Go."
  language: Go
  group: storage
  color: "#00ADD8"
  url: https://github.com/dangpangch/bitcask-go
  featured: true
```

- `description` is the default; `description_<lang>` overrides it per language
- Projects with `featured: true` appear on the home page
- `group` maps to `projectGroups` and the `project_group_<key>` strings in i18n
- `params.projectGroups` controls the group order on the projects page
- When the file is missing or empty, the home page hides featured projects and the projects page shows an empty-state message

## Docs navigation

The docs sidebar reads `data/docs.yaml`. Both chapters and items support localized titles:

```yaml
chapters:
  - title: "Theme Guide"
    title_zh: "主题指南"
    items:
      - title: "Getting Started"
        title_zh: "快速开始"
        url: "/docs/"
```

`title` is the default and `title_<lang>` overrides it for a language. `url` is a language-neutral site path; templates turn it into the correct URL with `relLangURL`. Mark external links with `external: true`.

To add a docs page, create a Markdown file under `content/docs/` (plus its `.en.md` translation) and add an entry to `data/docs.yaml`.

`data/docs.yaml` is optional; without it, the docs sidebar falls back to the pages of the `docs` section.

## Pages and content

- **Blog**: Markdown under `content/blog/`; front matter supports `title`, `date`, `description`, `tags`, `categories`, `author`, and `cover`
- **Projects**: `content/projects/_index.md` provides the title and description; project items come from `data/projects.yaml`
- **About**: Markdown in `content/about.md`; setting `source: true` in front matter adds the source browser at the bottom
- **Docs**: pages under `content/docs/`, usually beginning with `# Title`
- **Other sections**: sections without a dedicated template use `layouts/section.html`, which lists the section's pages with pagination

## Shortcodes

- `notice`: callout block; `type` accepts `note` (default), `tip`, `warning`, and `danger`; `title` is optional
- `details`: collapsible block; `title` is optional

```markdown
{{< notice type="tip" >}}
Markdown is supported here.
{{< /notice >}}

{{< details title="More" >}}
Hidden content.
{{< /details >}}
```

## Colors and dark mode

Color tokens live in the `@theme` block and the `[data-theme="dark"]` overrides in `assets/css/main.css`. See [Dark Theme](/en/docs/dark-theme/) for switching, the dark-mode accent, and customization.

## Source browser

The source browser on the About page is generated by `scripts/build-site-source.mjs` into two local files:

- `data/siteSource.json`: current branch, file count, and directory tree
- `assets/site-code.json`: file contents and language identifiers

`npm run dev` and `npm run build` refresh the snapshot before starting. If you do not need this feature, omit the source-browser templates and script, or remove `source: true` from the About page front matter.
