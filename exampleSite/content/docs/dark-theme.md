---
title: "深色主题"
description: "主题切换、颜色 token 与深色模式强调色的实现方式。"
weight: 7
---

# 深色主题

主题提供「跟随系统 / 浅色 / 深色」三种模式。选择会保存到浏览器，并在页面渲染前应用到 `<html>` 的 `data-theme` 属性上。

## 预览

![深色模式下的首页](/images/docs/showcase-dark.png)

## 工作方式

`layouts/_partials/head.html` 中的内联脚本会在样式加载前执行：

```js
const stored = localStorage.getItem("dangpang-theme");
const theme = stored === "light" || stored === "dark"
  ? stored
  : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.documentElement.dataset.theme = theme;
```

这段脚本读取 `localStorage`，没有保存过选择时则使用系统偏好，因此不会出现先显示浅色再跳到深色的闪烁。主题切换按钮在 `layouts/_partials/components/navigation-menus/theme-switcher.html` 中，交互逻辑在 `assets/js/site.js`。

## Tailwind 的 dark 变体

`assets/css/main.css` 使用自定义变体，把所有 `dark:` 工具类绑定到 `data-theme`：

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

这样不需要切换 `<html>` 的 class，也不必依赖系统媒体查询；所有 `dark:` 类都会在深色模式下生效，包括嵌套在页面里的组件。

## 颜色 token

浅色模式的页面底色、正文色和边框来自 `@theme` 中的 `neutral-*` 色阶：

- 页面底色：`#f1eee7`
- 主文字：`#232323`
- 浅色强调色：Tailwind 默认的蓝色

深色模式在 `[data-theme="dark"]` 中覆盖：

```css
[data-theme="dark"] {
  color-scheme: dark;
  --site-border: var(--color-neutral-800);
  --color-blue-300: #dd8a72;
  --color-blue-400: #d9775c;
  /* 其余蓝色阶替换为锈红色 */
}
```

因此组件不需要写两套样式：链接、按钮、焦点环、选中文本和悬停状态会通过 `blue-*` 变量在深色模式下自动变成锈红色。

## 代码与编辑器

- Markdown 代码块使用 Chroma 类名，浅色与深色各有自己的 token 配色
- 关于页的源码浏览器始终使用深色面板，并在根节点写入 `data-theme="dark"`
- 文档页与普通页面共享同一套主题切换逻辑

## 自定义

- 修改浅色品牌色：编辑 `@theme` 中的 `--color-blue-*`
- 修改深色强调色：编辑 `[data-theme="dark"]` 中的 `--color-blue-*` 覆盖
- 修改页面底色与边框：编辑 `neutral-*` 色阶与 `--site-border`
- 修改存储键：同时更新 `head.html` 内联脚本与 `assets/js/site.js` 中的 `KEY`
- 保留 `@custom-variant dark`，否则所有 `dark:` 类会失效

所有颜色都通过 CSS 变量解析，因此不需要重新编译组件级的颜色样式，也不需要在 JavaScript 中切换样式表。
