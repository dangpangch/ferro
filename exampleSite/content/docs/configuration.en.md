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
- `languages`: languages, interface labels, descriptions, and per-language menus; see [Internationalization](/en/docs/i18n/)
- `markup.goldmark`: Markdown rendering and heading attributes
- `markup.highlight`: Chroma code highlighting
- `pagination.pagerSize`: number of posts per page
- `taxonomies`: taxonomies
- `enableRobotsTXT`: generates `/robots.txt`; the theme provides the template

The theme generates the search index automatically; no `outputs` or `outputFormats` configuration is needed. The earlier `search` output format is still supported; see [Search](/en/docs/search/).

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
- `jobTitle`: role in the home-page JSON-LD
- `knowsAbout`: topics in the home-page JSON-LD and the Focus tags in the home About block
- `heroImage` and `heroImageAlt`: optional side image on the home page
- `heroIntro` and `aboutBlurb`: home intro and main About blurb; they fall back to the `hero_intro` / `about_blurb` i18n strings
- `aboutNote`: optional secondary paragraph in the home About block
- `aboutNow`: optional list of current work shown as Now in the home About block
- `heroShapesText`: background shape text on the home hero; falls back to `brand` or `site.Title`
- `dividerStyle`: background of the dividers between home sections; `text` (repeated type) or `hatch` (diagonal lines), default `text`
- `params.description` per language: site description and default meta description

All `params` are optional. When omitted, `author` and `brand` fall back to `site.Title`; `avatar` and `ogImage` are not output; `favicon` falls back to `avatar`; and the JSON-LD omits `jobTitle` and `knowsAbout`.

## Home About

The home About block combines:

- Main blurb: `aboutBlurb`, falling back to the `about_blurb` i18n string
- Secondary paragraph: `aboutNote`
- Current work: the `aboutNow` list
- Topics: `knowsAbout`, shown as tags
- Links: `socials`, with RSS appended

When the Chinese and English copy should differ, put `aboutNow` and `aboutNote` under the matching language's `params`:

```yaml
languages:
  zh:
    params:
      aboutNow:
        - "维护 ferro 主题和 dsh-acp 插件"
        - "写 Go 存储引擎和小工具"
      aboutNote: "这里整理开发笔记和项目记录，也记下对工具与设计的一些想法。"
```

## Home posts

The home posts block has "Pinned" and "Latest" rows, each kept on a single line and scrolled horizontally. Desktop, tablet, and mobile widths show four, two, and one card at a time respectively; left and right buttons appear only when a row contains more cards than the current viewport can show.

Set `pinned: true` in a post's front matter to place it in the Pinned row; Latest shows unpinned posts in reverse date order. By default it shows up to four posts published in the last 30 days (about one month). Adjust the count with `params.latestCount` and the time window with `params.latestDays`; either option can be used on its own or combined with the other. Set either value to `0` to remove that limit. The link at the right of the heading has a 1px border and uses the `all_blogs` i18n string; a row is omitted when it has no matching posts.

## Home heatmap

The heatmap counts post update dates by default, shows a rolling one-year window ending today, and lets you switch to other years present in the data with the year selector. To show GitHub user contributions or repository commits instead, follow [GitHub Heatmap](/en/docs/github-heatmap/) to generate `data/githubContributions.json`; the page switches to it automatically and falls back to post statistics when the file is missing.

## Hero pattern waves

The blog and project index heroes use a Canvas wave field. Configure it with `params.patternWaves`; shared values apply as defaults, and entries under `blog` and `projects` override the corresponding page.

```yaml
params:
  patternWaves:
    enabled: true
    animated: true      # false renders a static field
    pattern: "dot"      # dot | square | plus | line
    wave: "silk"        # silk | swell | ripple
    speed: 0.18         # 0 freezes the field
    scale: 1            # larger values make broader, calmer waves
    spacing: 0          # 0 uses the responsive spacing; otherwise CSS px
    markSize: 0         # 0 uses the variant default; largest mark as a fraction of spacing
    depth: 1            # crest lift / surface relief
    contrast: 1         # light/dark spread
    shine: 1            # highlight strength; 0 turns glints off
    opacity: 1
    interactive: true
    cursorSize: 1
    cursorStrength: 1
    color: ""           # empty follows the theme
    accent: ""          # empty follows the theme accent
```

- `animated`: master animation switch; `false` keeps the field static and disables the pointer highlight
- `pattern`: mark shape, one of `dot`, `square`, `plus`, `line`
- `wave`: surface shape, one of `silk`, `swell`, `ripple`
- `speed`: surface motion speed; `0` only freezes the waves while pointer highlights still work
- `scale`: spatial wave size; larger values broaden the waves
- `spacing`: mark spacing; `0` uses the viewport-responsive default
- `markSize`: largest mark as a fraction of spacing; `0` uses the blog / projects default
- `depth`: how far marks lift along the crests
- `contrast`, `shine`: light/dark spread and highlight strength
- `opacity`: overall background opacity
- `interactive`: enables the pointer highlight; `cursorSize` and `cursorStrength` adjust its reach and intensity
- `color` / `accent`: override the mark colour and pointer highlight; empty values read the current theme

You can configure only one page, for example:

```yaml
params:
  patternWaves:
    speed: 0.2
    blog:
      pattern: "line"
      depth: 1.2
```

The field stays still under `prefers-reduced-motion: reduce` and pauses drawing while off screen.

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
  tags: ["go", "storage"]
  icon: package
```

- `description` is the default; `description_<lang>` overrides it per language
- Projects with `featured: true` appear on the home page
- `group` maps to `projectGroups` and the `project_group_<key>` strings in i18n
- `tags` is optional and renders as compact chips on the project card
- `icon` is an optional Lucide icon name; otherwise it uses `params.projectDefaultIcon`, then falls back to `code`
- To add an icon, add it to `scripts/icons.json` and run `npm run build:icons`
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

See [Markdown Example](/en/docs/markdown/) for more Markdown and shortcode examples.

```markdown
{{</* notice type="tip" */>}}
Markdown is supported here.
{{</* /notice */>}}

{{</* details title="More" */>}}
Hidden content.
{{</* /details */>}}
```

## Colors and dark mode

Color tokens live in the `@theme` block in `assets/css/theme.css`, with dark overrides in `assets/css/base.css`; `assets/css/main.css` imports them in order. See [Dark Theme](/en/docs/dark-theme/) for switching, the dark-mode accent, and customization.

## Source browser

The source browser on the About page is generated by the site's `scripts/build-site-source.mjs` (the theme repository ships an example under `scripts/`) into two local files:

- `data/siteSource.json`: current branch, file count, README text, and directory tree
- `assets/site-code.json`: file contents and language identifiers

Run the script in your site's `dev` / `build` flow to refresh the snapshot before starting. If you do not need this feature, omit the source-browser templates and script, or remove `source: true` from the About page front matter.

The About source browser in this example site uses `scripts/build-example-source.mjs` at the repository root to snapshot the repository, and runs it automatically before `npm run dev` / `npm run build:example`.
