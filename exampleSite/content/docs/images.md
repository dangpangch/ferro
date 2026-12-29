---
title: "图片"
description: "Markdown 图片的渲染、点击放大与相关文件。"
weight: 10
---

# 图片

Markdown 正文里的图片通过 `layouts/_markup/render-image.html` 渲染。以 `/` 开头的站内路径会优先从 `assets/` 按资源读取；找到图片时会生成 WebP 响应式版本，并输出 `width`、`height`、`loading="lazy"` 与 `decoding="async"`。找不到资源时回退到 `static/` 并用 `url-path.html` 处理子路径部署；`alt` 和可选的 `title` 会原样输出。

```markdown
![首页：个人区、热力图与最新文章](/images/docs/showcase-home.png)
```

## 点击放大

文章、文档和关于页的 Markdown 图片支持点击放大：

- 点击图片，或聚焦图片后按 Enter / 空格，会打开灯箱
- 点击背景、关闭按钮或按 Esc 可以关闭
- 图片的 `alt` 文案会用于灯箱的无障碍标签，请为每张图片提供有意义的 `alt`
- 位于链接中的图片会保留原链接行为，不打开灯箱

相关文件：

- `layouts/_partials/image-zoom.html`：灯箱 dialog
- `assets/js/modules/image-zoom.js`：图片点击与键盘交互
- `assets/css/prose.css`：`zoom-in` 光标与标题链接颜色
- `i18n/zh.yaml`、`i18n/en.yaml`：`image_zoom_open`、`image_zoom_close`

## 封面与布局图片

博客封面由 front matter 的 `cover` 控制，用于文章列表与文章页顶部；项目卡片、首页头像和 hero 图片属于页面布局图片，不在 Markdown 正文图片的灯箱范围内。

## 更新展示图片

文档展示页的图片位于 `assets/images/docs/`。替换同名文件即可更新，Hugo 会重新生成带内容指纹的 WebP 版本；建议同时检查正文中的 `alt` 文案是否仍然准确。
