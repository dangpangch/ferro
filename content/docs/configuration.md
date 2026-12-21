---
title: "配置"
description: "站点身份、首页按钮、项目数据与文档导航的配置方式。"
weight: 2
---

# 配置

站点配置分为三层：`hugo.yaml` 保存站点设置与个人资料，`data/` 保存列表数据，`content/` 保存页面正文。界面文案在 `i18n/` 中。

## 站点基础设置

`hugo.yaml` 中常用的顶层字段：

- `baseURL` 与 `title`：站点地址和名称
- `languages`：语言、界面标签、描述与各语言菜单，详见 [i18n](/docs/i18n/)
- `markup.goldmark`：Markdown 渲染与标题属性
- `markup.highlight`：Chroma 代码高亮
- `pagination.pagerSize`：列表每页文章数
- `taxonomies` 与 `outputs`：分类法和输出格式

顶部导航由 `menus.main` 控制，可以按语言分别配置。页脚链接不使用 `menus.footer`，而是读取 `params.socials`，因此只需要维护一份链接数据。

## 个人资料

`params` 中的个人资料会出现在首页、页头、页脚、SEO 与结构化数据中：

- `author`：姓名，用于首页标题占位、文章默认作者、作者 meta 与 JSON-LD
- `handle`：首页个人区的账号名，显示为「`author · handle`」
- `brand`：页头与页脚的字标，也是源码编辑器中的项目名
- `tagline`：首页个人区第二行简介
- `avatar` 与 `avatarAlt`：首页头像和替代文本
- `favicon`：浏览器图标与 Apple Touch Icon
- `ogImage`：默认分享图，文章封面会覆盖它
- `jobTitle` 与 `knowsAbout`：首页 JSON-LD 中的职位与领域
- `heroImage` 与 `heroImageAlt`：首页可选侧边图片
- `heroIntro` 与 `aboutBlurb`：首页导语与「关于」简介，未设置时使用 i18n 中的 `hero_intro` / `about_blurb`
- 各语言的 `params.description`：站点描述与默认 meta description

所有 `params` 都是可选的。未设置时 `author` 与 `brand` 回退到 `site.Title`，`avatar`、`favicon`、`ogImage` 不输出，JSON-LD 也不写入 `jobTitle` 与 `knowsAbout`。

## 开发特性

`params.features` 用于控制可选的功能：

- `miniNav: true`：页头滚出视口后显示一个跟随站点浅色/深色主题的浮动 mini 导航；设为 `false` 可完全关闭

## 社交链接

`params.socials` 是站外链接的统一来源，用于首页「关于」列表、页脚链接、首页按钮引用和 JSON-LD 的 `sameAs`。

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

每个条目的字段：

- `id`：供首页按钮通过 `social: <id>` 引用
- `url`：链接地址
- `label`：直接写出的文案；省略时使用 `labelKey`
- `labelKey`：读取 `i18n/` 中的翻译
- `display`：首页「关于」列表中链接右侧显示的文字

## 首页按钮

`params.heroActions` 控制首页个人区的按钮。每一项可以直接写 `url`，也可以引用一个 `social`：

```yaml
params:
  heroActions:
    - labelKey: read_blog
      url: /blog/
      style: primary
    - social: github
    - social: website
```

- 不写 `style: primary` 时使用次级按钮样式
- `label` 与 `labelKey` 可以覆盖引用项的文案
- 站内地址会经过 `relLangURL`，外链自动显示外链图标

## 项目数据

`data/projects.yaml` 是项目卡片的数据源：

```yaml
- name: bitcask-go
  description: "基于 Bitcask 的 Go 键值存储引擎。"
  description_en: "A log-structured key/value engine in Go."
  language: Go
  group: storage
  color: "#00ADD8"
  url: https://github.com/dangpangch/bitcask-go
  featured: true
```

- `description` 是默认描述，`description_<lang>` 用于其他语言
- `featured: true` 的项目会出现在首页
- `group` 对应 `projectGroups` 与 i18n 中的 `project_group_<key>`
- `params.projectGroups` 控制项目页分组顺序
- 文件缺失或为空时，首页不显示精选项目，项目页显示「暂无项目」

## 文档导航

文档侧栏读取 `data/docs.yaml`，章节与条目都支持多语言标题：

```yaml
chapters:
  - title: "Theme Guide"
    title_zh: "主题指南"
    items:
      - title: "Getting Started"
        title_zh: "快速开始"
        url: "/docs/"
```

`title` 是默认标题，`title_<lang>` 覆盖当前语言。`url` 使用语言无关的站内路径，模板会通过 `relLangURL` 生成实际地址；外部链接可以加 `external: true`。

新增文档页面时，在 `content/docs/` 下创建 Markdown 文件（以及对应的 `.en.md`），再把它加入 `data/docs.yaml`。

`data/docs.yaml` 是可选的；缺少它时，文档侧栏回退为 `docs` 分区下的页面列表。

## 页面与内容

- **博客**：`content/blog/` 下的 Markdown，front matter 包含 `title`、`date`、`description`、`tags`、`categories`、`author` 与 `cover`
- **项目页**：`content/projects/_index.md` 提供标题与说明，项目来自 `data/projects.yaml`
- **关于页**：`content/about.md` 中的正文；当 front matter 设置 `source: true` 时，页面底部显示源码浏览器
- **文档**：`content/docs/` 下的页面，正文首行通常写 `# 标题`
- **其他分区**：未单独提供模板的 section 使用通用模板 `layouts/section.html`，按页列出该分区内容并分页

## 短代码

- `notice`：提示块，`type` 支持 `note`（默认）、`tip`、`warning`、`danger`，`title` 可选
- `details`：折叠块，`title` 可选

```markdown
{{< notice type="tip" >}}
这里写正文，支持 **Markdown**。
{{< /notice >}}

{{< details title="更多" >}}
折叠区域的内容。
{{< /details >}}
```

## 颜色与深色模式

颜色 token 在 `assets/css/main.css` 的 `@theme` 与 `[data-theme="dark"]` 中定义。主题切换、深色强调色和自定义方式见[深色主题](/docs/dark-theme/)。

## 源码浏览器

关于页的源码浏览器由 `scripts/build-site-source.mjs` 生成两个本地文件：

- `data/siteSource.json`：当前分支、文件数量和目录树
- `assets/site-code.json`：文件内容与语言标记

`npm run dev` 与 `npm run build` 会在启动前刷新快照。如果不需要这个功能，可以不复制源码浏览器模板与脚本，或移除关于页 front matter 中的 `source: true`。
