---
title: "快速开始"
description: "在 Hugo 项目中使用本主题的步骤。"
weight: 1
paginate: false
---

# 快速开始

本主题是一个基于 Hugo 与 Tailwind CSS v4 的个人站点模板，包含首页、博客、项目、关于、文档和深色模式。`exampleSite/` 是完整的参考实现，主题根目录的 `go.mod` 提供 Hugo Module 入口；可以按仓库 README 通过 Hugo Module 引入，也可以直接复制模板、样式、脚本和静态资源到自己的项目。

## 环境要求

- Hugo 0.168 或更新版本（本站使用 Hugo 0.168.0 验证）
- Node.js 22 或更新版本
- Tailwind CSS v4 CLI 与 Typography 插件
- `static/fonts/` 中的本地字体：Zira Serif、Zira Sans、Zira Mono，以及 Sarasa Gothic SC 中文子集

## 复制主题文件

从本仓库复制下面的目录到你的 Hugo 项目：

```text
layouts/          页面、partial 与渲染钩子
assets/css/       Tailwind CSS v4 入口与颜色 token
assets/js/        主题切换、语言切换、文档搜索等交互
i18n/             中文与英文界面文案
archetypes/       新建文章时的 front matter 模板
static/fonts/     本地字体
```

如果希望使用关于页里的源码浏览器，还需要复制 `assets/vendor/highlight.min.js`、`scripts/build-site-source.mjs` 以及对应模板。

## 安装依赖

在主题仓库根目录运行以下命令，可以预览 `exampleSite/`：

```bash
npm install
npm run dev
```

如果只是把主题文件复制到现有 Hugo 项目，至少需要安装 Tailwind CSS CLI 与 Typography 插件：

```bash
npm install -D tailwindcss @tailwindcss/cli @tailwindcss/typography
```

开发时在一个终端监听样式，在另一个终端启动 Hugo：

```bash
npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --watch --minify
hugo server --port 1317
```

构建生产文件：

```bash
npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --minify
hugo --minify
```

如果站点使用源码浏览器，请在 `dev` / `build` 前运行站点自己的 `scripts/build-site-source.mjs`（主题仓库的 `scripts/` 提供了可复制的示例脚本），刷新关于页使用的本地快照。

## 最小配置

在 `hugo.yaml` 中设置站点信息。个人资料、首页按钮和社交链接都放在 `params` 中，完整字段见[配置](/docs/configuration/)。

```yaml
baseURL: "https://example.com/"
title: "My Site"

params:
  author: "Your Name"
  brand: "my-site"
  tagline: "Notes on code and design"
  avatar: "/avatar.jpg"
```

至少配置 `author` 与 `avatar` 后，首页就能正常显示个人区。`brand` 同时用于页头和页脚的字标。

## 检查页面

打开 `http://localhost:1317`，依次检查：

- 首页：个人区、热力图、精选项目、最新文章、关于区块
- 博客：列表、文章页、标签与分类
- 项目：按 `projectGroups` 分组展示
- 关于：正文以及可选的源码浏览器
- 文档：章节侧栏、本页目录和搜索

如果页面没有样式，先确认 `assets/css/main.min.css` 已由 Tailwind 生成。

## 下一步

- [配置](/docs/configuration/)：站点参数、内容结构与数据文件
- [展示](/docs/showcase/)：主题包含的页面与功能
- [搜索](/docs/search/)：站内搜索、生成的索引与快捷键
- [分类法](/docs/taxonomies/)：标签、分类与博客筛选
- [静态内容](/docs/static-content/)：首页文案与 `data/` 列表数据
- [深色主题](/docs/dark-theme/)：主题切换与颜色 token
- [国际化](/docs/i18n/)：多语言配置与内容翻译
- [GitHub 热力图](/docs/github-heatmap/)：接入 GitHub 用户或仓库数据，并支持年份切换
- [图片](/docs/images/)：Markdown 图片与点击放大
