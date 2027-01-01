---
title: "快速开始"
date: 2026-12-30
description: "在 Hugo 站点中安装并运行 Ferro，然后决定下一步。"
tags: ["guide", "starter"]
categories: ["笔记"]
cover: "/images/covers/getting-started.png"
---

这篇文章是 [Hugo 快速开始](https://gohugo.io/getting-started/quick-start/) 的精简版，并按 Ferro 的安装方式做了调整。它覆盖三件事：安装、基本用法和下一步。更完整的说明在[文档](/docs/)里。

## 安装

### 环境要求

- 基本了解 Hugo（可以从 [Hugo 文档](https://gohugo.io/documentation/) 开始）
- 已安装 [Hugo CLI](https://gohugo.io/installation/)（0.168 或更新版本）
- 已安装 [Git](https://git-scm.com/)
- Node.js 22 或更新版本，仅当需要重新生成主题的 CSS 或字体子集时需要

### 在本地运行

1. 创建一个新的 Hugo 站点：

   ```sh
   hugo new site my-site
   ```

2. 进入目录：

   ```sh
   cd my-site
   ```

3. 以 Hugo Module 方式引入 Ferro：

   ```sh
   hugo mod init github.com/<you>/my-site
   hugo mod get -u github.com/dangpangch/ferro
   ```

   然后在 `hugo.yaml` 中导入：

   ```yaml
   module:
     imports:
       - path: github.com/dangpangch/ferro
   ```

   如果更习惯 submodule，也可以把主题克隆到 `themes/ferro`，再设置 `theme: ferro`。

4. 创建一篇文章：

   ```sh
   hugo new content blog/first-post.md
   ```

5. 启动站点：

   ```sh
   hugo server -D
   ```

   然后访问 `http://localhost:1313/`。Ferro 的演示站使用 1317 端口，普通站点保持 Hugo 的默认端口即可。

### 发布

构建结果是普通的 HTML、CSS 和 JavaScript 文件，可以托管在任何地方。Hugo 的[托管与部署](https://gohugo.io/hosting-and-deployment/)文档列出了常见方案。Ferro 的演示站发布在 GitHub Pages 上。

## 基本用法

日常写作流程和任何 Hugo 站点一样：

1. 用 `hugo new content blog/post-name.md` 创建页面
2. 编辑 Markdown
3. 运行或构建站点

front matter 控制标题、日期、摘要、标签、分类和封面。[配置](/docs/configuration/)页列出了全部字段，[使用 Hugo 写作](/blog/writing-with-hugo/)介绍了内容工作流。

## 下一步

- 阅读[配置](/docs/configuration/)，设置你的名字、品牌与菜单
- 阅读[展示](/blog/showcase/)，看看 Markdown 的渲染效果
- 浏览[文档](/docs/)，了解深色模式、搜索、分类法等
