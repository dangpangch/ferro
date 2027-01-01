---
title: "关于"
description: "本主题的设计目标、技术栈与文件结构。"
weight: 12
---

# 关于

本主题是一个以阅读体验为中心的个人站点模板：内容优先、排版克制，同时保留少量有意义的交互。它以 `exampleSite/` 作为参考实现，使用 Hugo 生成静态页面、Tailwind CSS v4 管理样式、原生 JavaScript 处理交互。

## 设计目标

- **内容优先**：文章、项目与文档是页面的主体，导航、按钮与装饰不抢注意力
- **统一的视觉语言**：暖纸色背景、近黑色正文、克制的强调色；浅色使用蓝色，深色切换为锈红色
- **本地优先**：字体与 `highlight.js` 都放在站点内，页面不依赖外部字体或 CDN
- **可配置**：个人资料、链接、首页按钮与项目分组都从 `hugo.yaml` 和 `data/` 读取
- **渐进增强**：主题切换、语言切换、搜索、源码浏览等交互由小型原生脚本完成

## 技术栈

- **Hugo**：模板、Markdown 渲染、Chroma 代码高亮、多语言与 RSS
- **Tailwind CSS v4**：CSS-first 配置，颜色 token 直接用 `@theme` 定义
- **原生 JavaScript**：下拉菜单、主题切换、文档搜索、源码浏览器和移动端抽屉
- **highlight.js**：仅用于关于页源码浏览器的客户端高亮
- **本地字体**：Zira Serif、Zira Sans、Zira Mono，以及 Sarasa Gothic SC 中文子集

## 文件结构

```text
layouts/          Hugo 页面与 partial（主题）
assets/css/       Tailwind 入口和颜色 token（主题）
assets/js/        交互脚本（主题）
i18n/             界面文案（主题）
archetypes/       新建文章时的 front matter 模板（主题）
scripts/          字体、图标与开发脚本（主题）
static/fonts/     本地字体（主题）
exampleSite/      完整 Demo 站点：内容、数据、配置与主题文档
```

## 主要部分

- 首页：`layouts/home.html`（组合 `layouts/_partials/home/` 下的区域）
- 首页热力图与 About：`layouts/_partials/home/heatmap.html`、`layouts/_partials/home/about.html`、`assets/js/modules/heatmap.js`
- 博客：`layouts/blog/`、`layouts/_partials/blog/`
- 项目：`layouts/projects/`、`layouts/_partials/projects/`
- 关于与源码浏览器：`layouts/page.html`、`layouts/_partials/page/code-reader.html`
- 文档：`layouts/docs/`、`layouts/_partials/docs/`
- 共享组件：`layouts/_partials/components/`
- 颜色与 Markdown 排版：`assets/css/main.css`、`assets/css/theme.css`

## Partial 组织

- `_partials/` 根目录放全站通用部分：`head.html`、`header.html`、`footer.html`、`icon.html`、`icon-sprite.html`、`image-zoom.html`、`search-dialog.html`、`label.html`、`social.html`、`url-path.html`
- `_partials/components/` 放跨页面组件，按用途分为 `navigation-menus/`、`card/`、`hero/`、`pagination/`、`backgrounds/`、`icons/`、`search/`
- `_partials/home/`、`_partials/blog/`、`_partials/docs/`、`_partials/projects/`、`_partials/page/`、`_partials/section/`、`_partials/not-found/` 放对应页面的区域 partial
- 页面入口模板只负责组合这些 partial；修改首页区域时直接编辑 `_partials/home/` 下对应文件

## 源码与参考

主题通过根目录的 `go.mod` 提供 Hugo Module 安装方式，也可以直接复制所需目录到自己的项目；`exampleSite/` 是完整参考实现。主题支持在关于页嵌入只读源码浏览器，需要在页 front matter 设置 `source: true` 并生成快照；本示例站点已在关于页启用，快照由 `scripts/build-example-source.mjs` 从仓库根目录生成。

第三方字体与库仍遵循各自项目的许可。
