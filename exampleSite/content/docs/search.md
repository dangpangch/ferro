---
title: "搜索"
description: "站内搜索的索引生成、界面与使用方式。"
weight: 4
---

# 搜索

主题内置站内搜索，不需要外部服务。构建时 Hugo 会生成 JSON 索引，搜索框第一次打开时，浏览器读取当前语言的索引。

## 索引生成

搜索不需要任何站点配置。主题在构建时为每个语言生成一份索引资源，文件名是 `search-<lang>.json`（例如 `search-zh.json`、`search-en.json`），地址由 `layouts/_partials/components/search/search-index-url.html` 通过 `resources.FromString` 发布。索引数据来自 `layouts/_partials/components/search/search-index.json.html`。

如果站点保留较早的 `search` 自定义输出格式配置，搜索会优先使用该输出格式的地址：

```yaml
outputs:
  home:
    - html
    - rss
    - search

outputFormats:
  search:
    mediaType: application/json
    baseName: search
    isPlainText: true
    notAlternative: true
```

这时索引由 `layouts/home.search.json` 输出，文件名由 `baseName` 决定（示例中是 `search.json`），每个语言各有一份。某个语言单独定义了 `outputs.home` 时，需要把 `search` 包含进去。两种方式使用同一份索引数据和模板。

索引文件由构建生成，不需要提交到仓库；搜索框通过搜索对话框上的 `data-search-index` 属性获取当前语言的索引地址。

## 索引内容

索引收集：

- 所有常规页面（博客文章、文档、关于等）以及 `blog`、`docs`、`projects` 分区页
- `data/projects.yaml` 中的项目，链接直接指向项目地址

每条记录包含标题、链接、分区、描述、正文（截取前 4000 个字符）、标签与日期。搜索框按标题、标签、分区、描述和正文的相关度排序，结果中显示标题和一段命中附近的摘要。

## 使用方式

- 点击页头的搜索按钮，或按 `Ctrl K`（macOS 为 `Cmd K`）打开搜索框
- 多个关键词用空格分隔；上下方向键选择结果，`Enter` 打开，`Esc` 关闭
- 从结果进入站内页面时地址会带上 `?q=`，页面脚本会高亮匹配的文字；点击高亮可以清除标记

搜索框的界面文案在 `i18n/zh.yaml` 与 `i18n/en.yaml` 中，例如：

```yaml
search_placeholder: "搜索文章、文档、项目..."
search_intro: "搜索文章、文档和项目。"
search_empty: "没有匹配结果。"
```

文档页使用同一个搜索入口，没有单独的文档搜索索引。
