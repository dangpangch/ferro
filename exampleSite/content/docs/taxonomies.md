---
title: "分类法"
description: "用标签与分类组织文章，并在博客列表中筛选。"
weight: 5
---

# 分类法

主题内置两套分类法：`tags`（标签）与 `categories`（分类）。它们在 `hugo.yaml` 中声明：

```yaml
taxonomies:
  tag: tags
  category: categories
```

文章的 front matter 可以同时使用两者：

```yaml
tags: ["golang", "map"]
categories: ["笔记"]
```

## 显示位置

- 文章页标题下方会显示分类和标签；标签以 `#` 开头，二者都可以点击并进入词条页面
- 博客列表提供按标签筛选的下拉菜单，菜单项来自 `site.Taxonomies.tags.ByCount`，按文章数排序
- 博客列表页头有「全部标签」链接，进入 `/tags/`；词条页由 `layouts/taxonomy.html` 与 `layouts/term.html` 渲染
- 首页的文章卡片会显示分类；分类没有单独的筛选菜单

## 标签筛选

博客列表的标签筛选在浏览器中完成，并与搜索框同时生效。筛选时文章按标题、摘要、标签和分类匹配，结果会重新编号并分页；修改关键词或标签后回到第一页。标签筛选比较的是小写后的值，示例站点也统一使用小写标签。

## 添加分类法

可以按需增加新的分类法：

```yaml
taxonomies:
  tag: tags
  category: categories
  topic: topics
```

Hugo 会为新分类法生成词条页面，但主题模板只在文章页渲染 `tags` 与 `categories`，博客筛选也只读取 `tags`。如果要让新分类法出现在界面中，需要修改 `layouts/blog/page.html` 或相应的 partial，并通过 `.GetTerms` 渲染；同时检查 `layouts/_partials/components/search/search-index.json.html` 是否要把该字段加入搜索索引。
