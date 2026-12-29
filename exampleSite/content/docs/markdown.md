---
title: "Markdown 示例"
description: "常用 Markdown 语法、图片和内置 shortcode 的使用示例。"
weight: 11
---

# Markdown 示例

本文是一份可直接复制的 Markdown 使用示例，覆盖常用语法、图片、代码块、表格和本站内置 shortcode。

## Front matter

文档页的 front matter 示例：

```yaml
---
title: "示例页面"
description: "页面说明"
weight: 10
---
```

正文第一行通常使用 `# 标题`。Hugo 会为标题生成锚点，渲染钩子会给标题添加可点击的定位链接。

## 标题与文本

## 这是二级标题

### 这是三级标题

**粗体文本**、*斜体文本*、~~删除线~~、`行内代码`，以及[普通链接](/blog/)。

## 列表

- 无序列表项
- 第二项
  - 嵌套项

1. 有序列表
2. 第二项

## 引用与分隔线

> 这是一段引用文字。

---

## 链接与图片

[站内链接](/docs/configuration/)

![首页：个人区、热力图与最新文章](/images/docs/showcase-home.png)

图片支持点击放大，详见 [图片](/docs/images/)。

## 代码块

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

## 表格

| 功能 | 配置位置 |
|---|---|
| 站点资料 | `hugo.yaml` |
| 项目卡片 | `data/projects.yaml` |
| 文档侧栏 | `data/docs.yaml` |

## 内置 shortcode

### notice

{{< notice type="tip" title="提示" >}}
这里的正文支持 **Markdown**，也支持链接和列表。
{{< /notice >}}

{{< notice type="warning" title="注意" >}}
`type` 支持 `note`、`tip`、`warning` 和 `danger`。
{{< /notice >}}

### details

{{< details title="展开查看" >}}
折叠区域里的内容，同样支持 **Markdown**。
{{< /details >}}

## 嵌入 shortcode 的源文件写法

在 Markdown 文件中直接写 shortcode 即可；如果要在代码块中展示 shortcode 源码，使用 Hugo 的转义写法：

```markdown
{{</* notice type="tip" title="提示" */>}}
这里是提示内容。
{{</* /notice */>}}

{{</* details title="展开查看" */>}}
这里是折叠内容。
{{</* /details */>}}
```
