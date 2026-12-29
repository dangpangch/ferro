---
title: "静态内容"
description: "首页文案与 data/ 列表数据的来源。"
weight: 6
---

# 静态内容

主题没有数据库或后台，首页文案、项目卡片和文档导航都来自站点里的静态文件。修改后重新构建即可生效。

## 首页文案

首页的个人资料和文案在 `hugo.yaml` 的 `params` 中设置。需要中英文不同时，把对应字段写在 `languages.<lang>.params` 下：

```yaml
params:
  author: "Your Name"
  brand: "your-site"
  knowsAbout:
    - Hugo
    - Go

languages:
  zh:
    params:
      description: "站点描述"
      tagline: "一句简介"
      heroIntro: "首页导语"
      aboutBlurb: "首页 About 主简介"
      aboutNote: "首页 About 第二段"
      aboutNow:
        - "正在维护的项目"
        - "最近在写的话题"
```

这些字段分别出现在首页个人区、首页 About 和 SEO meta 中。`heroIntro` 与 `aboutBlurb` 未设置时回退到 `i18n` 中的默认文案；`description` 同时用作默认 meta description。完整字段见[配置](/docs/configuration/)。

## 列表数据

`data/` 下的 YAML 文件负责列表：

- `data/projects.yaml`：项目卡片与分组；`featured: true` 的项目出现在首页，`description_<lang>` 提供各语言描述
- `data/docs.yaml`：文档侧栏的章节、标题和链接；`title_<lang>` 提供各语言标题
- `data/githubContributions.json`：可选的 GitHub 贡献数据，存在时首页热力图自动改用该数据

`data/` 中的文件缺失时，对应区块会回退或隐藏：没有 `projects.yaml` 时项目页显示空状态，没有 `docs.yaml` 时文档侧栏按页面列出。

## 页面内容

文章、文档、项目页和关于页的正文仍然放在 `content/` 中，使用 Markdown 与 front matter。`content/blog/` 下的文件生成博客文章，`content/docs/` 下的文件生成文档页；语言翻译使用同名的 `.en.md` 文件。

## 主题静态资源

字体、`highlight.js` 和图像都随站点提供：

- 字体在 `static/fonts/`
- 关于页源码浏览器使用的 `highlight.js` 在 `assets/vendor/`
- 站点图片可以放在 `assets/images/`（由 Markdown 渲染钩子生成响应式 WebP）或 `static/`（按原路径输出）
