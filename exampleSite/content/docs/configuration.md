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
- `languages`：语言、界面标签、描述与各语言菜单，详见[国际化](/docs/i18n/)
- `markup.goldmark`：Markdown 渲染与标题属性
- `markup.highlight`：Chroma 代码高亮
- `pagination.pagerSize`：列表每页文章数
- `taxonomies`：分类法
- `enableRobotsTXT`：生成 `/robots.txt`，模板由主题提供

搜索索引由主题自动生成，不需要配置 `outputs` 与 `outputFormats`；较早的 `search` 输出格式配置仍受支持，见[搜索](/docs/search/)。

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
- `jobTitle`：首页 JSON-LD 中的职位
- `knowsAbout`：首页 JSON-LD 中的领域，同时作为首页 About 的「关注」标签
- `heroImage` 与 `heroImageAlt`：首页可选侧边图片
- `heroIntro` 与 `aboutBlurb`：首页导语与首页 About 主简介；未设置时使用 i18n 中的 `hero_intro` / `about_blurb`
- `aboutNote`：首页 About 的第二段说明，可选
- `aboutNow`：首页 About 的「现在」列表，可选
- `heroShapesText`：首页 hero 背景形状文字，未设置时回退到 `brand` 或 `site.Title`
- `dividerStyle`：首页区块之间分隔线的背景，可选 `text`（重复文字纹理）或 `hatch`（斜线），默认 `text`
- 各语言的 `params.description`：站点描述与默认 meta description

所有 `params` 都是可选的。未设置时 `author` 与 `brand` 回退到 `site.Title`；`avatar` 与 `ogImage` 不输出；`favicon` 回退到 `avatar`；JSON-LD 也不写入 `jobTitle` 与 `knowsAbout`。

## 首页 About

首页 About 区块由以下配置组成：

- 主简介：`aboutBlurb`，回退到 i18n 的 `about_blurb`
- 第二段说明：`aboutNote`
- 现在在做的事情：`aboutNow` 列表
- 关注领域：`knowsAbout`，以标签形式显示
- 链接：`socials`，并自动附加 RSS

需要中英文内容不同时，把 `aboutNow` 与 `aboutNote` 写在对应语言的 `languages.<lang>.params` 下：

```yaml
languages:
  zh:
    params:
      aboutNow:
        - "维护 ferro 主题和 dsh-acp 插件"
        - "写 Go 存储引擎和小工具"
      aboutNote: "这里整理开发笔记和项目记录，也记下对工具与设计的一些想法。"
```

## 首页文章

首页文章区由「固定」和「最新」两行组成，每行内的卡片保持单行，不换行，可通过左右滚动查看其余卡片。宽屏、平板和手机分别同时显示四张、两张和一张；当文章数量超过当前可显示的数量时，左右两端会显示按钮。

在文章 front matter 中设置 `pinned: true` 可进入「固定」行；「最新」行显示未固定文章，按日期从新到旧排列。默认只显示最近 30 天（约 1 个月）内发布的 4 篇文章；可用 `params.latestCount` 和 `params.latestDays` 分别调整数量和时间范围，两个条件可单独设置或同时使用。将某个值设为 `0` 可取消对应的限制。标题右侧的入口带 `1px` 边框，文案由 i18n 的 `all_blogs` 控制；某一行没有符合条件的文章时不会显示。

## 首页热力图

热力图默认根据博客文章的更新日期统计，显示从今天往前一年的滚动区间，并可在年份下拉中切换到数据中已有的年份。要改为显示 GitHub 用户贡献或某个仓库的提交数据，请按 [GitHub 热力图](/docs/github-heatmap/) 的步骤生成 `data/githubContributions.json`；检测到该文件后会自动切换数据源，没有文件时回退到文章统计。

## Hero 波场背景

博客与项目列表页的 hero 使用 Canvas 波场背景。参数位于 `params.patternWaves`，全局值作为默认，`blog` 与 `projects` 下的同名项覆盖各自页面。

```yaml
params:
  patternWaves:
    enabled: true
    animated: true      # false 时呈静态波场
    pattern: "dot"      # dot | square | plus | line
    wave: "silk"        # silk | swell | ripple
    speed: 0.18         # 0 冻结波场
    scale: 1            # 越大，波越宽、越平缓
    spacing: 0          # 0 使用响应式间距；否则为 CSS 像素
    markSize: 0         # 0 使用变体默认；最大标记占间距的比例
    depth: 1            # 波峰抬升/起伏幅度
    contrast: 1         # 明暗对比
    shine: 1            # 高光强度；0 关闭
    opacity: 1
    interactive: true
    cursorSize: 1
    cursorStrength: 1
    color: ""           # 留空跟随主题
    accent: ""          # 留空跟随主题强调色
```

- `animated`：波场动画总开关；设为 `false` 时保持静态并关闭鼠标高光
- `pattern`：标记形状，可选 `dot`、`square`、`plus`、`line`
- `wave`：波面形态，可选 `silk`、`swell`、`ripple`
- `speed`：波面运动速度；`0` 仅冻结波动，鼠标高光仍可用
- `scale`：波的空间尺度，值越大波越宽
- `spacing`：标记间距；`0` 使用随视口变化的默认间距
- `markSize`：最大标记与间距的比例；`0` 分别使用 blog / projects 的默认值
- `depth`：标记沿波峰抬升的幅度
- `contrast`、`shine`：明暗对比与高光强度
- `opacity`：背景整体透明度
- `interactive`：是否启用鼠标高光；`cursorSize` 与 `cursorStrength` 调整作用范围与强度
- `color` / `accent`：覆盖标记颜色与鼠标高光颜色，留空时读取当前主题变量

可以只配置 `blog` 或 `projects`，例如：

```yaml
params:
  patternWaves:
    speed: 0.2
    blog:
      pattern: "line"
      depth: 1.2
```

背景启用 `prefers-reduced-motion: reduce` 时保持静止；离开视口时会暂停绘制。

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
  tags: ["go", "storage"]
  icon: package
```

- `description` 是默认描述，`description_<lang>` 用于其他语言
- `featured: true` 的项目会出现在首页
- `group` 对应 `projectGroups` 与 i18n 中的 `project_group_<key>`
- `tags` 是可选的项目标签，会以紧凑的标签形式显示在卡片上
- `icon` 是可选的 Lucide 图标名；未设置时使用 `params.projectDefaultIcon`，再回退到 `code`
- 新增图标时把它加入 `scripts/icons.json`，再运行 `npm run build:icons`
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

更多 Markdown 与 shortcode 示例见 [Markdown 示例](/docs/markdown/)。

```markdown
{{</* notice type="tip" */>}}
这里写正文，支持 **Markdown**。
{{</* /notice */>}}

{{</* details title="更多" */>}}
折叠区域的内容。
{{</* /details */>}}
```

## 颜色与深色模式

颜色 token 在 `assets/css/theme.css` 的 `@theme` 中定义，深色覆盖在 `assets/css/base.css` 中，`assets/css/main.css` 负责按顺序导入它们。主题切换、深色强调色和自定义方式见[深色主题](/docs/dark-theme/)。

## 源码浏览器

关于页的源码浏览器由站点的 `scripts/build-site-source.mjs`（主题仓库 `scripts/` 中提供了示例脚本）生成两个本地文件：

- `data/siteSource.json`：当前分支、文件数量、README 文本和目录树
- `assets/site-code.json`：文件内容与语言标记

在站点的 `dev` / `build` 流程中运行该脚本即可在启动前刷新快照。如果不需要这个功能，可以不复制源码浏览器模板与脚本，或移除关于页 front matter 中的 `source: true`。

本示例站点的关于页源码浏览器由仓库根目录的 `scripts/build-example-source.mjs` 生成仓库快照，并在 `npm run dev` / `npm run build:example` 前自动运行。
