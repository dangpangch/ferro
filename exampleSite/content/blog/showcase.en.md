---
title: "Showcase"
date: 2026-12-30
description: "A Markdown tour: headings, lists, tables, code, images, and quotes."
tags: ["example"]
categories: ["Notes"]
cover: "/images/covers/showcase.png"
---

This page shows how Ferro renders common Markdown syntax. The full, copyable version lives in the [Markdown docs](/en/docs/markdown/).

## Headings

Headings are larger text intended for section titles. The page title is the first-level heading; Ferro styles four more levels:

### A third-level heading
#### A fourth-level heading
##### A fifth-level heading

## Paragraphs

Paragraphs contain the standard page content. Their font and spacing come from the prose styles in `assets/css/prose.css`.

## Lists

### Ordered

1. First item
2. Second item
3. Third item

### Unordered

- Unordered item
- Another item
- Yet another

## Tables

| Id | Keys | Data |
|:---|:---|:---:|
| 1 | Key 1 | Value 1 |
| 2 | Key 2 | Value 2 |
| 3 | Key 3 | Value 3 |

## Code

Inline code looks like this: `inline-code-example`. It uses the monospace font and a subtle background.

```yaml
yaml:
  syntax:
    highlighted:
      so: cool!
```

## Media

Images may be inserted with `![alt](/images/file.png)`:

![The Ferro home page](/images/docs/showcase-home.png)

Markdown images open in a lightbox; see [Images](/en/docs/images/).

## Blockquotes

> Blockquotes support Markdown such as **bold text**, ~~strikethrough~~, [links](/en/blog/), and *italics*.
> — Someone, somewhere
