---
title: "配置"
date: 2026-03-23
description: "Ferro 配置速览：站点参数、导航、内容与数据文件。"
tags: ["guide"]
categories: ["笔记"]
cover: "/images/covers/configuration.png"
---

Ferro 的配置分布在 `hugo.yaml`、`data/` 下的文件以及每个页面的 front matter 中。这篇文章介绍最常改动的设置；完整的字段说明在[配置](/docs/configuration/)文档里。

## 站点身份

大部分个人资料放在 `params` 下：

```yaml
params:
  author: "Your Name"
  handle: "yourhandle"
  brand: "your-site"
  tagline: "Notes on code and design"
  avatar: "/avatar.jpg"
  socials:
    - id: github
      label: GitHub
      url: https://github.com/yourhandle
```

作者、品牌和简介会出现在页头、页脚、首页、meta 与结构化数据中。`socials` 同时决定页脚链接和首页 About 的链接列表。需要中英文不同时，把 `description`、`tagline`、`heroIntro`、`aboutBlurb`、`aboutNote` 与 `aboutNow` 写在对应的 `languages.<lang>.params` 下。

## 导航与首页

- 主导航按语言配置在 `languages.<lang>.menus.main`
- 首页按钮来自 `params.heroActions`，可以直接写 `url` 或引用 `social` 的 id
- 项目分组由 `params.projectGroups` 控制
- 可选功能通过 `params.features` 开关

全部字段与回退规则见[配置](/docs/configuration/)。

## 内容与分类法

文章的 front matter 支持：

```yaml
title: "文章标题"
date: 2026-03-23
description: "一句摘要"
tags: ["hugo", "theme"]
categories: ["笔记"]
author: "Your Name"
cover: "/images/covers/example.png"
```

文章页会显示日期、阅读时间、作者、分类和标签。标签还会用于博客列表的筛选菜单；两者的具体用法见[分类法](/docs/taxonomies/)。

## 数据文件

- `data/projects.yaml` — 项目卡片与描述
- `data/docs.yaml` — 文档侧栏
- `data/githubContributions.json` — 可选的首页热力图 GitHub 数据

这些文件以及来自 `hugo.yaml` 的首页文案见[静态内容](/docs/static-content/)。

## 单页设置

front matter 也可以改变单个页面或分区的行为。例如，关于页的 `source: true` 会启用可选的源码浏览器（需要先生成源码快照），分区 `_index.md` 中的 `paginate: false` 会关闭该分区的分页。
