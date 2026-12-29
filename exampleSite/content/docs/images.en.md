---
title: "Images"
description: "Markdown image rendering, click-to-zoom, and related files."
weight: 10
---

# Images

Images in Markdown content are rendered by `layouts/_markup/render-image.html`. Site paths starting with `/` are first resolved as resources under `assets/`; images found there are emitted as responsive WebP variants with `width`, `height`, `loading="lazy"`, and `decoding="async"`. If no resource is found, the render hook falls back to `static/` and passes the path through `url-path.html` for subpath deployments; `alt` and the optional `title` are output unchanged.

```markdown
![Home: profile, heatmap, and latest posts](/images/docs/showcase-home.png)
```

## Click to zoom

Markdown images in articles, docs, and the About page support click-to-zoom:

- Click an image, or focus it and press Enter / Space, to open the lightbox
- Click the backdrop, click the close button, or press Esc to close
- The image `alt` text is used for the lightbox accessible label; give every image meaningful `alt` text
- Images inside links keep their link behavior instead of opening the lightbox

Related files:

- `layouts/_partials/image-zoom.html`: lightbox dialog
- `assets/js/modules/image-zoom.js`: image click and keyboard interaction
- `assets/css/prose.css`: `zoom-in` cursor and heading-link color
- `i18n/zh.yaml`, `i18n/en.yaml`: `image_zoom_open`, `image_zoom_close`

## Covers and layout images

Blog covers come from the `cover` front-matter field and appear in the post list and at the top of article pages. Project-card, home-avatar, and hero images belong to page layout and are not part of the Markdown image lightbox.

## Updating showcase images

Documentation showcase images live in `assets/images/docs/`. Replace a file with the same name to update it, and Hugo regenerates content-fingerprinted WebP variants; check whether the `alt` text in the docs is still accurate.
