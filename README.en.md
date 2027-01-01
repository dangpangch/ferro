# Ferro

English | [中文](README.md)

A personal site theme built with Hugo and Tailwind CSS v4. It supports bilingual content, dark mode, and site search, and ships blog, projects, docs, and about pages.

- Live demo: <https://dangpangch.github.io/ferro/>
- Theme documentation: <https://dangpangch.github.io/ferro/en/docs/>
- Minimum Hugo version: 0.168.0 (see `theme.toml`)

The repository root is the theme itself, with `layouts/`, `assets/`, `static/`, `i18n/`, `archetypes/`, and build scripts; `exampleSite/` is the complete demo site for the theme and also contains the theme documentation source.

## Features

- Home: profile, GitHub heatmap (user contributions or repository commits, switchable by year), pinned and latest posts, featured projects, about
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
- Node.js 22+ and npm only for rebuilding CSS, generating font subsets, or developing the example site; not needed to use the theme

## Installation

### As a Hugo Module (recommended)

```bash
hugo mod init github.com/<you>/<site>
hugo mod get -u github.com/dangpangch/ferro
```

Import the module in `hugo.yaml`:

```yaml
module:
  imports:
    - path: github.com/dangpangch/ferro
```

### As a git submodule

```bash
git submodule add https://github.com/dangpangch/ferro themes/ferro
```

Enable the theme in `hugo.yaml`:

```yaml
theme: ferro
```

The submodule approach also treats only the repository root as the theme; `exampleSite/` is not included in the build.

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

enableRobotsTXT: true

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

Top navigation is configured under `menus.main` for each language, with `name`, `url`, and `weight` for each entry. The theme generates the search index automatically; no `outputs` or `outputFormats` configuration is required. Sites that keep the earlier `search` output format still use its index address. `/robots.txt` is generated when `enableRobotsTXT: true` is set (the theme provides the template). Because Hugo limits theme configuration to `params`, `menu`, `mediaTypes`, and `outputFormats`, settings such as `enableRobotsTXT`, `markup`, and `pagination` still belong in the site configuration.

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
| `dividerStyle` | `text` | Home section divider background: `text` (repeated type) or `hatch` (diagonal lines) |
| `latestCount` | `4` | Maximum posts in the home Latest row; `0` removes the count limit |
| `latestDays` | `30` | Only show home Latest posts published within this many days; `0` removes the time limit |
| `socials` | `[]` | Footer links, About list, home button references, JSON-LD `sameAs` |
| `heroActions` | `[]` | Home buttons; each uses a `url` or a `social` reference |
| `projectGroups` | derived from `data/projects.yaml` | Group order on the projects page |
| `projectDefaultIcon` | `code` | Lucide icon used by project cards without an `icon` |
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
  tags: ["go", "storage"]
  icon: code
```

- Projects with `featured: true` appear on the home page
- `group` maps to `projectGroups` and the `project_group_<key>` strings in i18n
- `tags` is optional and renders as compact chips on the project card
- `icon` is an optional Lucide icon name; otherwise it uses `params.projectDefaultIcon`, then falls back to `code`
- To add an icon, add it to `scripts/icons.json` and run `npm run build:icons`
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

When the About page front matter sets `source: true`, the page renders a code browser for the site repository. It relies on two files generated by a build script:

- `data/siteSource.json`: branch, file count, README text, and directory tree
- `assets/site-code.json`: file contents and language identifiers

The repository's `scripts/build-site-source.mjs` is an example script you can copy into your site and run before `dev` / `build` to refresh them. If you do not need this feature, do not set `source: true` and do not add those two files.

The example site in this repository enables the source browser on its About page. Its snapshot covers the repository root and is generated by `scripts/build-example-source.mjs`, which runs automatically before `npm run dev` and `npm run build:example`. The two generated files are not tracked.

## Content conventions

- **Home**: `layouts/home.html`, showing the profile, heatmap, pinned and latest posts in single-row horizontal carousels, featured projects, and about
- **Blog**: `content/blog/`, with front matter supporting `title`, `date`, `description`, `tags`, `categories`, `author`, `cover`, and `pinned`; posts with `pinned: true` appear in the home Pinned row; templates in `layouts/blog/`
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

`exampleSite/` is the complete demo site and contains the source for the theme documentation. Its local `go.mod` uses a `replace` directive to point at the theme in the repository root.

```bash
npm run build:example     # outputs to exampleSite/public
```

Preview the example site locally:

```bash
npm run dev
```

When copying it to your own site, remember to replace or remove the local `replace` directive in `exampleSite/go.mod`.

## Styles and scripts

- The CSS entry is `assets/css/main.css`; the built `assets/css/main.min.css` is included in the repository and `layouts/_partials/head.html` references it through Hugo Pipes with a content fingerprint
- Rebuild after changing styles: `npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --minify`
- Tailwind scans this repository's `layouts/` and `exampleSite/content/`. If your site has custom templates or content, add the matching `@source` path to `assets/css/main.css` and rebuild
- The JS entry is `assets/js/site.js`; `layouts/baseof.html` bundles `assets/js/modules/` with Hugo's `js.Build`, so no separate build is needed
- English text uses Zira Serif, Zira Sans, and Zira Mono subsets from `static/fonts/zira/`; Chinese text uses a Sarasa Gothic SC subset (`assets/css/cjk-fonts.css` and `static/fonts/sarasagothic/SarasaGothicSC-*.woff2`). If new English, symbol, or Chinese content introduces missing characters, run `npm run build:zira-fonts` or `npm run build:cjk-fonts` to rebuild the respective subset (downloads the full font from GitHub and needs network access)
- Licenses for fonts, icons, and highlight.js are in `THIRD_PARTY_NOTICES.md` and the license files

## Local development

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:1317` and previews `exampleSite/`. Build production files with:

```bash
npm run build
```

Other scripts:

- `npm run dev:css`: watch CSS only
- `npm run build:example`: build `exampleSite/` (outputs to `exampleSite/public`)
- `npm run build:source`: refresh the repository snapshot used by the example site's About page
- `npm run build:zira-fonts`: rebuild the Zira Latin subsets
- `npm run build:cjk-fonts`: rebuild the Sarasa Gothic SC Chinese subset

## Documentation

The example site docs live in `exampleSite/content/docs/`, with the sidebar generated from `exampleSite/data/docs.yaml`:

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

The generated `public/` directory can be deployed to GitHub Pages, Netlify, Vercel, or any static hosting service. The repository's workflow builds `exampleSite/` and deploys it to `/ferro/`. The theme ships with compiled CSS, so Node.js is not required to use it; if you change the styles, regenerate `assets/css/main.min.css` as described in "Styles and scripts" first.

## License

The project's own code is MIT-licensed; see [`LICENSE`](LICENSE). Licenses for third-party fonts (OFL 1.1), icons (Lucide, ISC), highlight.js (BSD 3-Clause), Tailwind CSS (MIT), and other dependencies are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and `licenses/`.
