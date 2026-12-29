---
title: "搜索"
description: "站内搜索的索引、界面与配置。"
weight: 4
---

# 搜索

主题内置站内搜索，不需要外部服务。构建时 Hugo 会生成 JSON 索引，浏览器在第一次打开搜索框时读取当前语言的索引。

## 启用

搜索依赖首页输出和自定义输出格式，示例配置如下：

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

默认语言使用根级的 `outputs`；如果某个语言单独定义了 `outputs.home`，也要把 `search` 包含进去。索引由 `layouts/home.search.json` 生成，文件名由 `baseName` 决定，示例中是 `search.json`，每个语言各有一份。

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
