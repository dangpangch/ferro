# Ferro

[English](README.en.md) | 中文

一个使用 Hugo 与 Tailwind CSS v4 构建的个人站点主题，支持中英文、深色模式与站内搜索，内置博客、项目、文档和关于页面。

- 在线 Demo：<https://dangpangch.github.io/ferro/>
- 主题文档：<https://dangpangch.github.io/ferro/docs/>
- Hugo 最低版本：0.168.0（见 `theme.toml`）

仓库根目录同时是主题源码和 Demo 站点。`layouts/`、`assets/`、`static/`、`i18n/`、`archetypes/` 构成主题本体；`content/`、`data/`、`hugo.yaml`、`scripts/` 属于 Demo 站点；`exampleSite/` 是一个使用本主题的最小示例站点。

## 特性

- 首页：个人区、GitHub 贡献热力图、最新文章、精选项目、关于
- 博客：标签筛选与搜索、分页、文章目录、上一篇/下一篇
- 项目：`data/projects.yaml` 驱动，支持分组与多语言描述
- 文档：章节侧栏、本页目录、移动端抽屉、`Ctrl K` 搜索
- 中英文界面与内容翻译，语言切换与 hreflang
- 明暗主题、响应式布局
- 内置 `notice` 与 `details` shortcodes
- 可选：滚动后的 mini 导航、关于页源码浏览器、图片点击放大
- SEO：canonical、Open Graph、Twitter Card、JSON-LD、RSS、sitemap、robots

## 环境要求

- Hugo 0.168.0 或更新版本（推荐 extended）
- Node.js 22+ 与 npm：仅在重建 CSS、生成字体子集、生成封面或截图时需要，直接使用主题不需要

## 安装

### 作为 Hugo Module（推荐）

```bash
hugo mod init github.com/<you>/<site>
hugo mod get -u github.com/dangpangch/ferro
```

在 `hugo.yaml` 中导入模块。仓库根目录同时是 Demo 站点，下面的 `ignoreConfig` 与显式 `mounts` 只挂载主题组件，不会把 Demo 的配置、内容与数据带进你的站点：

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

### 作为 git submodule

```bash
git submodule add https://github.com/dangpangch/ferro themes/ferro
```

在 `hugo.yaml` 中启用主题：

```yaml
theme: ferro
```

submodule 方式会把仓库根目录整体当作主题，Demo 的 `content/`、`data/` 与 `hugo.yaml` 也会参与构建。如果不想带入 Demo 内容，推荐使用上面的 Module 导入配置。

## 最小配置

```yaml
baseURL: "https://example.com/"
title: "My Site"

# 使用 Hugo Module 时保留上面安装步骤的 module 配置；
# 使用 git submodule 时改为下面这行：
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

顶部导航由各语言下的 `menus.main` 配置，每项包含 `name`、`url`、`weight`。搜索索引依赖 `outputs.home` 中的 `search` 与 `outputFormats.search`，不要省略。`/robots.txt` 是站点根路径文件，只需由默认语言生成；其他语言可在 `languages.<lang>.outputs.home` 中排除 `robots`。

## 参数

所有 `params` 都是可选的，未设置时按以下规则回退：

| 参数 | 回退值 | 说明 |
|---|---|---|
| `author` | `site.Title` | 首页标题、作者 meta、JSON-LD |
| `brand` | `site.Title` | 页头/页脚字标、源码编辑器项目名 |
| `handle` | 无 | 首页个人区的账号名 |
| `tagline` | 无 | 首页个人区第二行简介 |
| `avatar` / `avatarAlt` | 不显示头像；alt 回退 `author` | 首页与文章列表头像 |
| `favicon` | 回退 `avatar`，都没有则不输出 | 浏览器图标 |
| `ogImage` | 不输出 `og:image` | 默认分享图，文章 `cover` 会覆盖 |
| `jobTitle` / `knowsAbout` | 不写入 JSON-LD | 首页结构化数据；`knowsAbout` 同时用于 About 的 Focus 标签 |
| `heroIntro` / `aboutBlurb` | i18n 中的 `hero_intro` / `about_blurb` | 首页文案，可用参数覆盖 |
| `aboutNote` | 无 | 首页 About 第二段说明，可按语言配置 |
| `aboutNow` | 无 | 首页 About 的「现在」列表，可按语言配置 |
| `heroImage` / `heroImageAlt` | 无图片 | 首页可选侧图 |
| `heroShapesText` | `brand` 或 `site.Title` | 首页背景形状文字 |
| `heatmapWeeks` | `53` | 首页热力图周数 |
| `socials` | `[]` | 页脚、关于列表、首页按钮引用、JSON-LD `sameAs` |
| `heroActions` | `[]` | 首页按钮，支持 `url` 或 `social` 引用 |
| `projectGroups` | 从 `data/projects.yaml` 推导 | 项目页分组顺序 |
| `features.miniNav` | `false` | 页头滚出视口后的浮动导航 |
| `params.description`（各语言） | 无 | 站点描述与默认 meta description |

`socials` 条目字段：`id`（供 `heroActions` 的 `social` 引用）、`url`、`label` 或 `labelKey`（读取 i18n）、`display`（关于列表中的文字）。

## 数据文件

### 项目：`data/projects.yaml`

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

- `featured: true` 的项目出现在首页
- `group` 对应 `projectGroups` 和 i18n 中的 `project_group_<key>`
- 文件缺失或为空时，首页不显示精选项目，项目页显示「暂无项目」
- 想换分组名，在 `i18n/` 中新增 `project_group_<key>`

### 文档：`data/docs.yaml`

```yaml
chapters:
  - title: "Guide"
    title_zh: "指南"
    items:
      - title: "Getting Started"
        title_zh: "快速开始"
        url: "/docs/"
      # 外部链接加 external: true
```

- `title` 是默认标题，`title_<lang>` 覆盖当前语言
- 文件缺失时，文档侧栏回退为 `docs` 分区的页面列表
- 新增文档页：在 `content/docs/` 创建 Markdown 与 `.en.md`，再加入 `data/docs.yaml`

### 源码浏览器（可选）

关于页 front matter 设置 `source: true` 时，会显示本仓库的代码浏览器。它依赖构建脚本生成的两个文件：

- `data/siteSource.json`：分支、文件数与目录树
- `assets/site-code.json`：文件内容与语言标记

`npm run dev` / `npm run build` 会先运行 `scripts/build-site-source.mjs` 刷新它们。不需要该功能时不要设置 `source: true`，也不需要这两个文件。

## 内容约定

- **首页**：`layouts/home.html`，展示个人区、热力图、最新三篇文章、精选项目与关于
- **博客**：`content/blog/`，front matter 支持 `title`、`date`、`description`、`tags`、`categories`、`author`、`cover`；模板在 `layouts/blog/`
- **Markdown 图片**：站内图片放到 `assets/images/`，渲染钩子会输出响应式 WebP、宽高与懒加载；博客封面仍在 `static/images/covers/`
- **项目**：`content/projects/_index.md` 提供标题与说明，卡片来自 `data/projects.yaml`
- **文档**：`content/docs/`，模板在 `layouts/docs/`
- **关于**：`content/about.md`，模板在 `layouts/page.html`
- **其他分区**：未单独提供模板的 section 使用通用 `layouts/section.html`，按页列出该分区内容并分页。自定义 section 模板若不使用分页，在 `_index.md` 设置 `paginate: false`，避免 head 初始化分页输出

## Shortcodes

内置两个短代码，内容支持 Markdown 与常规 Hugo 短代码嵌套：

```markdown
{{< notice type="tip" title="提示标题" >}}
这里写正文，支持 **Markdown**。
{{< /notice >}}

{{< details title="展开查看" >}}
折叠区域的内容。
{{< /details >}}
```

- `notice`：`type` 支持 `note`（默认）、`tip`、`warning`、`danger`；`title` 可选，未设置时使用 i18n 中的默认标题
- `details`：`title` 可选，未设置时使用 i18n 中的「详情」

## 示例站点

`exampleSite/` 是一个不包含 Demo 内容的最小站点，使用本地 `go.mod` 的 `replace` 指向仓库根目录的主题，并通过 `ignoreConfig` 与显式 `mounts` 隔离 Demo 配置、内容与数据。

```bash
npm run build:example     # 输出到 exampleSite/public
```

本地预览示例站点：

```bash
npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --minify
hugo server --source exampleSite --port 1318 --baseURL http://localhost:1318/
```

复制到自己的站点时，记得替换或删除 `exampleSite/go.mod` 中的本地 `replace`。

## 样式与脚本

- CSS 入口为 `assets/css/main.css`；编译产物 `assets/css/main.min.css` 已随仓库提供，`layouts/_partials/head.html` 通过 Hugo Pipes 加内容指纹后引用，直接安装主题即可使用
- 修改样式后重新生成：`npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --minify`
- Tailwind 当前扫描本仓库的 `layouts/`、`content/` 与 `exampleSite/content/`。如果在你自己的模板或内容中使用新的 Tailwind class，请在 `assets/css/main.css` 中补充对应的 `@source` 路径后重建
- JS 入口为 `assets/js/site.js`，`layouts/baseof.html` 用 Hugo `js.Build` 打包 `assets/js/modules/`，无需单独构建
- 英文使用 `static/fonts/zira/` 中的 Zira Serif、Zira Sans、Zira Mono 子集；中文使用 Sarasa Gothic SC 子集（`assets/css/cjk-fonts.css` 与 `static/fonts/sarasagothic/SarasaGothicSC-*.woff2`）。新增英文、符号或中文内容后如出现缺字，分别运行 `npm run build:zira-fonts` 或 `npm run build:cjk-fonts` 重新生成子集（会从 GitHub 下载完整字体，需要网络）
- 字体、图标与 highlight.js 的许可见 `THIRD_PARTY_NOTICES.md` 与各许可文件

## 本地开发

```bash
npm install
npm run dev
```

开发服务器运行在 `http://localhost:1317`。构建生产文件：

```bash
npm run build
```

其他脚本：

- `npm run dev:css`：只监听 CSS
- `npm run build:example`：构建 `exampleSite/`
- `npm run build:zira-fonts`：重新生成 Zira 拉丁字体子集
- `npm run build:cjk-fonts`：重新生成 Sarasa Gothic SC 中文子集
- `npm run fetch:contributions`：获取 GitHub 贡献数据并写入 `data/githubContributions.json`
- `node scripts/make-covers.mjs`：用 Playwright 重新生成文章封面
- `node scripts/shoot-local.mjs / /blog/`：生成本地页面截图（需先启动开发服务器）

## 文档

站点文档位于 `content/docs/`，侧栏由 `data/docs.yaml` 生成：

- Getting Started
- Configuration
- Showcase
- Dark Theme
- i18n
- GitHub Heatmap
- Images
- Markdown Example
- About

## 部署

先把 `baseURL` 设为你的站点地址，然后构建：

```bash
hugo --minify
```

生成的 `public/` 目录可以直接部署到 GitHub Pages、Netlify、Vercel 或任意静态托管服务。主题已包含编译好的 CSS，使用主题时不需要 Node.js；如果修改了样式，请先按「样式与脚本」重新生成 `assets/css/main.min.css`。

## 许可

项目自有代码采用 MIT 许可，见 [`LICENSE`](LICENSE)。第三方字体（OFL 1.1）、图标（Lucide，ISC）、highlight.js（BSD 3-Clause）、Tailwind CSS（MIT）等依赖的许可详见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) 和 `licenses/`。
