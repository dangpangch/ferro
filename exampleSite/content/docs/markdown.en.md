---
title: "Markdown Example"
description: "Common Markdown syntax, images, and built-in shortcodes."
weight: 11
---

# Markdown Example

This page is a copyable Markdown example covering common syntax, images, code blocks, tables, and the theme's built-in shortcodes.

## Front matter

Example document front matter:

```yaml
---
title: "Example page"
description: "Page description"
weight: 10
---
```

The body usually starts with `# Title`. Hugo generates heading anchors, and the heading render hook adds a clickable link to each heading.

## Headings and text

## This is a level-two heading

### This is a level-three heading

**Bold text**, *italic text*, ~~strikethrough~~, `inline code`, and a [regular link](/en/blog/).

## Lists

- Unordered item
- Second item
  - Nested item

1. Ordered item
2. Second item

## Quote and divider

> This is a block quote.

---

## Links and images

[Internal link](/en/docs/configuration/)

![Home page: profile, heatmap, featured projects, and latest posts](/images/docs/showcase-home.png)

Images support click-to-zoom; see [Images](/en/docs/images/).

## Code blocks

```go
package main

import "fmt"

func main() {
    fmt.Println("hello, ferro")
}
```

```json
{
  "name": "ferro",
  "language": "Go"
}
```

## Tables

| Feature | Configuration |
|---|---|
| Site profile | `hugo.yaml` |
| Project cards | `data/projects.yaml` |
| Docs sidebar | `data/docs.yaml` |

## Built-in shortcodes

### notice

{{< notice type="tip" title="Tip" >}}
Markdown is supported inside, including **bold** text, links, and lists.
{{< /notice >}}

{{< notice type="warning" title="Warning" >}}
`type` accepts `note`, `tip`, `warning`, and `danger`.
{{< /notice >}}

### details

{{< details title="Show more" >}}
Collapsible content, with **Markdown** support.
{{< /details >}}

## Escaping shortcode examples

Use a shortcode directly in Markdown. To show shortcode source inside a code block, use Hugo's escaped form:

```markdown
{{</* notice type="tip" title="Tip" */>}}
The notice content.
{{</* /notice */>}}

{{</* details title="Show more" */>}}
Collapsible content.
{{</* /details */>}}
```
