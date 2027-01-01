---
title: "展示"
date: 2026-12-30
description: "Markdown 展示：标题、列表、表格、代码、图片与引用。"
tags: ["example"]
categories: ["笔记"]
cover: "/images/covers/showcase.png"
---

这个页面展示 Ferro 对常见 Markdown 语法的渲染效果。完整可复制的版本在 [Markdown 示例](/docs/markdown/)文档里。

## 标题

标题是用于分节的大号文字。页面标题是一级标题，Ferro 还会为下面几级标题设置样式：

### 三级标题
#### 四级标题
##### 五级标题

## 段落

段落承载正文。字体与间距由 `assets/css/prose.css` 中的排版样式控制。

## 列表

### 有序列表

1. 第一项
2. 第二项
3. 第三项

### 无序列表

- 无序列表项
- 另一项
- 还有一项

## 表格

| 编号 | 键 | 值 |
|:---|:---|:---:|
| 1 | 键 1 | 值 1 |
| 2 | 键 2 | 值 2 |
| 3 | 键 3 | 值 3 |

## 代码

行内代码看起来像这样：`inline-code-example`。它使用等宽字体和一层浅色背景。

```yaml
yaml:
  syntax:
    highlighted:
      so: cool!
```

## 媒体

可以用 `![alt](/images/file.png)` 插入图片：

![Ferro 首页](/images/docs/showcase-home.png)

Markdown 图片支持点击放大，详见[图片](/docs/images/)。

## 引用

> 引用里同样支持 **粗体文本**、~~删除线~~、[链接](/blog/)和 *斜体*。
> —— 某个作者
