---
title: "使用 Hugo 写作"
date: 2026-02-02
description: "用 Hugo 的内容工作流创建、编辑和发布文章。"
tags: ["guide"]
categories: ["笔记"]
cover: "/images/covers/writing-with-hugo.png"
---

Ferro 的内容就是普通 Markdown。主题负责布局、排版、目录，以及文章之间的导航。

## 创建页面

```sh
hugo new content blog/my-post.md
```

生成的文件使用 `archetypes/blog.md` 作为 front matter 模板。最常用的字段有：

- `title` 与 `date` — 标题与发布日期
- `description` — 列表页显示的摘要
- `tags` 与 `categories` — 标签用于博客筛选，两者都会生成词条页面
- `cover` — 可选封面，图片放在 `static/images/covers/`
- `author` — 可选的作者覆盖

## 编辑

正文直接用 Markdown 写。封面是可选的；设置后，它会出现在博客列表的悬停预览和文章页顶部。设置 `draft: true` 可以让页面在普通构建中不输出；`hugo server -D` 会包含草稿。

## 发布

运行 `hugo --minify` 生成静态站点，然后把生成的文件部署到任意位置。Ferro 的演示站发布在 GitHub Pages 上。完整工作流见[快速开始](/docs/)与[配置](/docs/configuration/)。
