# Ferro

English | [中文](README.md)

A personal site theme built with Hugo and Tailwind CSS v4. It supports bilingual content, dark mode, and site search, and ships blog, projects, docs, and about pages.

- Live demo: <https://dangpangch.github.io/ferro/>
- Theme documentation: <https://dangpangch.github.io/ferro/en/docs/>
- Minimum Hugo version: 0.168.0 (see `theme.toml`)

The repository root is both the theme source and the demo site. `layouts/`, `assets/`, `static/`, `i18n/`, and `archetypes/` form the theme; `content/`, `data/`, `hugo.yaml`, and `scripts/` belong to the demo; `exampleSite/` is a minimal example site.

## Features

- Home: profile, GitHub contribution heatmap, latest posts, featured projects, about
- Blog: tag filter and search, pagination, table of contents, previous/next post links
- Projects: driven by `data/projects.yaml`, with groups and localized descriptions
- Docs: chapter sidebar, on-this-page TOC, mobile drawers, `Ctrl K` search
- Chinese and English UI and content translations, language switching, and hreflang
- Light and dark themes, responsive layout
- Built-in `notice` and `details` shortcodes
- Optional: floating mini nav after scrolling, source browser on the About page, lightbox for Markdown images
- SEO: canonical, Open Graph, Twitter Card, JSON-LD, RSS, sitemap, robots

## Requirements

- Hugo 0.168.0 or newer (extended recommended)
- Node.js 22+ and npm only for rebuilding CSS, generating font subsets, generating covers, or taking screenshots; not needed to use the theme

## Installation

### As a Hugo Module (recommended)

```bash
hugo mod init github.com/<you>/<site>
hugo mod get -u github.com/dangpangch/ferro
```

Import the module in `hugo.yaml`. The repository root is also the demo site, so the `ignoreConfig` and explicit `mounts` below mount only the theme components and keep the demo config, content, and data out of your site:

```yaml
module:
  imports:
    - path: github.com/dangpangch/ferro
      ignoreConfig: true
      mounts:
        - source: layouts
          target: layouts
        - source: assets
          target: assets
        - source: static
          target: static
        - source: i18n
          target: i18n
        - source: archetypes
          target: archetypes
```

### As a git submodule

```bash
git submodule add https://github.com/dangpangch/ferro themes/ferro
```

Enable the theme in `hugo.yaml`:

```yaml
theme: ferro
```

The submodule approach treats the whole repository root as the theme, so the demo `content/`, `data/`, and `hugo.yaml` are included in the build too. Use the Module import configuration above if you do not want the demo content.

## Minimal configuration

```yaml
baseURL: "https://example.com/"
title: "My Site"

# With a Hugo Module, keep the module block from the installation step above;
# with a git submodule, use the line below instead:
# theme: ferro

defaultContentLanguage: zh
languages:
  zh:
    label: 中文
    locale: zh-cn
    weight: 1
  en:
    label: English
    locale: en-us
    weight: 2
    outputs:
      home:
        - html
        - rss
        - search

markup:
  goldmark:
    parser:
      attribute:
        block: true
        title: true
    renderer:
      unsafe: true
  highlight:
    noClasses: false
    lineNos: false
    codeFences: true

pagination:
  pagerSize: 5

taxonomies:
  tag: tags
  category: categories

outputs:
  home:
    - html
    - rss
    - robots
    - search

outputFormats:
  search:
    mediaType: application/json
    baseName: search
    isPlainText: true
    notAlternative: true

params:
  author: "Your Name"
  handle: "yourhandle"
  brand: "yourbrand"
  tagline: "Your tagline"
  avatar: "/avatar.jpg"
  avatarAlt: "Your Name"
  favicon: "/favicon.png"
  ogImage: "og.png"
  jobTitle: "Software Engineer"
  knowsAbout:
    - Go
    - Hugo
  socials:
    - id: github
      label: GitHub
      display: yourhandle
      url: https://github.com/yourhandle
  heroActions:
    - labelKey: read_blog
      url: /blog/
      style: primary
    - social: github
```

Top navigation is configured under `menus.main` for each language, with `name`, `url`, and `weight` for each entry. The search index depends on the `search` entry in `outputs.home` and on `outputFormats.search`; do not omit them. `/robots.txt` is a site-root file, so only the default language needs to generate it; other languages can omit `robots` from `languages.<lang>.outputs.home`.

## Parameters

All `params` are optional. When a value is omitted, the fallback below applies:

| Parameter | Fallback | Description |
|---|---|---|
| `author` | `site.Title` | Home title, author meta, JSON-LD |
| `brand` | `site.Title` | Header/footer wordmark, source editor project name |
| `handle` | none | Account name in the home profile |
| `tagline` | none | Second line of the home profile |
| `avatar` / `avatarAlt` | avatar hidden; alt falls back to `author` | Home and post list avatar |
| `favicon` | falls back to `avatar`; omitted if neither is set | Browser icon |
| `ogImage` | no `og:image` output | Default share image; post `cover` overrides it |
| `jobTitle` / `knowsAbout` | omitted from JSON-LD | Home structured data; `knowsAbout` also drives the About Focus tags |
| `heroIntro` / `aboutBlurb` | `hero_intro` / `about_blurb` from i18n | Home copy; can be overridden with params |
| `aboutNote` | none | Secondary About paragraph, configurable per language |
| `aboutNow` | none | About "Now" list, configurable per language |
| `heroImage` / `heroImageAlt` | no image | Optional home side image |
| `heroShapesText` | `brand` or `site.Title` | Background shape text on the home page |
| `heatmapWeeks` | `53` | Number of weeks shown in the home heatmap |
| `socials` | `[]` | Footer links, About list, home button references, JSON-LD `sameAs` |
| `heroActions` | `[]` | Home buttons; each uses a `url` or a `social` reference |
| `projectGroups` | derived from `data/projects.yaml` | Group order on the projects page |
| `features.miniNav` | `false` | Floating nav after the header leaves the viewport |
| `params.description` (per language) | none | Site description and default meta description |

Fields for `socials` entries: `id` (referenced by `heroActions` as `social`), `url`, `label` or `labelKey` (reads from i18n), and `display` (text in the About list).

## Data files

### Projects: `data/projects.yaml`

```yaml
- name: my-project
  description: "中文描述"
  description_en: "English description"
  language: Go
  group: storage
  color: "#00ADD8"
  url: https://github.com/you/my-project
  featured: true
```

- Projects with `featured: true` appear on the home page
- `group` maps to `projectGroups` and the `project_group_<key>` strings in i18n
- When the file is missing or empty, the home page hides featured projects and the projects page shows "No projects yet"
- To rename a group, add `project_group_<key>` to `i18n/`

### Docs: `data/docs.yaml`

```yaml
chapters:
  - title: "Guide"
    title_zh: "指南"
    items:
      - title: "Getting Started"
        title_zh: "快速开始"
        url: "/docs/"
      # Add external: true for external links
```

- `title` is the default title; `title_<lang>` overrides it for a language
- When the file is missing, the docs sidebar falls back to the pages of the `docs` section
- To add a docs page, create a Markdown file and its `.en.md` translation under `content/docs/`, then add an entry to `data/docs.yaml`

### Source browser (optional)

When the About page front matter sets `source: true`, the page renders a code browser for this repository. It relies on two files generated by the build script:

- `data/siteSource.json`: branch, file count, and directory tree
- `assets/site-code.json`: file contents and language identifiers

`npm run dev` / `npm run build` run `scripts/build-site-source.mjs` first to refresh them. If you do not need this feature, do not set `source: true` and do not add those two files.

## Content conventions

- **Home**: `layouts/home.html`, showing the profile, heatmap, latest three posts, featured projects, and about
- **Blog**: `content/blog/`, with front matter supporting `title`, `date`, `description`, `tags`, `categories`, `author`, and `cover`; templates in `layouts/blog/`
- **Markdown images**: site images live in `assets/images/`; the render hook emits responsive WebP with dimensions and lazy loading. Blog covers remain in `static/images/covers/`
- **Projects**: `content/projects/_index.md` provides the title and description; cards come from `data/projects.yaml`
- **Docs**: `content/docs/`, with templates in `layouts/docs/`
- **About**: `content/about.md`, with the template in `layouts/page.html`
- **Other sections**: sections without a dedicated template use the generic `layouts/section.html`, which lists the section's pages with pagination. Custom section layouts that do not paginate should set `paginate: false` in `_index.md` so the head partial does not initialize pagination outputs

## Shortcodes

Two shortcodes are built in. Their content supports Markdown and regular nesting of Hugo shortcodes:

```markdown
{{< notice type="tip" title="Tip title" >}}
Markdown is supported here, including **bold text**.
{{< /notice >}}

{{< details title="Show more" >}}
The content of the collapsible block.
{{< /details >}}
```

- `notice`: `type` accepts `note` (default), `tip`, `warning`, and `danger`; `title` is optional and falls back to the default title from i18n
- `details`: `title` is optional and falls back to the "Details" string from i18n

## Example site

`exampleSite/` is a minimal site without demo content. Its local `go.mod` uses a `replace` directive to point at the theme in the repository root, and it isolates the demo config, content, and data with `ignoreConfig` and explicit `mounts`.

```bash
npm run build:example     # outputs to exampleSite/public
```

Preview the example site locally:

```bash
npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --minify
hugo server --source exampleSite --port 1318 --baseURL http://localhost:1318/
```

When copying it to your own site, remember to replace or remove the local `replace` directive in `exampleSite/go.mod`.

## Styles and scripts

- The CSS entry is `assets/css/main.css`; the built `assets/css/main.min.css` is included in the repository and `layouts/_partials/head.html` references it through Hugo Pipes with a content fingerprint
- Rebuild after changing styles: `npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --minify`
- Tailwind scans this repository's `layouts/`, `content/`, and `exampleSite/content/`. If you use new Tailwind classes in your own templates or content, add the matching `@source` path to `assets/css/main.css` and rebuild
- The JS entry is `assets/js/site.js`; `layouts/baseof.html` bundles `assets/js/modules/` with Hugo's `js.Build`, so no separate build is needed
- English text uses Zira Serif, Zira Sans, and Zira Mono subsets from `static/fonts/zira/`; Chinese text uses a Sarasa Gothic SC subset (`assets/css/cjk-fonts.css` and `static/fonts/sarasagothic/SarasaGothicSC-*.woff2`). If new English, symbol, or Chinese content introduces missing characters, run `npm run build:zira-fonts` or `npm run build:cjk-fonts` to rebuild the respective subset (downloads the full font from GitHub and needs network access)
- Licenses for fonts, icons, and highlight.js are in `THIRD_PARTY_NOTICES.md` and the license files

## Local development

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:1317`. Build production files with:

```bash
npm run build
```

Other scripts:

- `npm run dev:css`: watch CSS only
- `npm run build:example`: build `exampleSite/`
- `npm run build:zira-fonts`: rebuild the Zira Latin subsets
- `npm run build:cjk-fonts`: rebuild the Sarasa Gothic SC Chinese subset
- `npm run fetch:contributions`: fetch GitHub contribution data into `data/githubContributions.json`
- `node scripts/make-covers.mjs`: regenerate post covers with Playwright
- `node scripts/shoot-local.mjs / /blog/`: take local page screenshots (start the dev server first)

## Documentation

The site docs live in `content/docs/`, with the sidebar generated from `data/docs.yaml`:

- Getting Started
- Configuration
- Showcase
- Dark Theme
- i18n
- GitHub Heatmap
- Images
- Markdown Example
- About

## Deployment

Set `baseURL` to your site's address, then build:

```bash
hugo --minify
```

The generated `public/` directory can be deployed to GitHub Pages, Netlify, Vercel, or any static hosting service. The theme ships with compiled CSS, so Node.js is not required to use it; if you change the styles, regenerate `assets/css/main.min.css` as described in "Styles and scripts" first.

## License

The project's own code is MIT-licensed; see [`LICENSE`](LICENSE). Licenses for third-party fonts (OFL 1.1), icons (Lucide, ISC), highlight.js (BSD 3-Clause), Tailwind CSS (MIT), and other dependencies are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and `licenses/`.
