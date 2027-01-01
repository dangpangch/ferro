---
title: "Writing with Hugo"
date: 2026-12-30
description: "Create, edit, and publish posts with Hugo's content workflow."
tags: ["guide"]
categories: ["Notes"]
cover: "/images/covers/writing-with-hugo.png"
---

Content in Ferro is plain Markdown. The theme adds the layout, typography, table of contents, and navigation between posts.

## Create a page

```sh
hugo new content blog/my-post.md
```

The generated file uses `archetypes/blog.md` for its front matter. The fields you will use most are:

- `title` and `date` — the post title and publication date
- `description` — the summary shown on listing pages
- `tags` and `categories` — tags drive the blog filter; both create term pages
- `cover` — optional image in `static/images/covers/`
- `author` — optional override of the site author

## Edit

Write the body in Markdown. A cover image is optional; when it exists, it appears in the blog list hover preview and at the top of the article. Set `draft: true` to keep a page out of a normal build; `hugo server -D` includes drafts.

## Publish

Run `hugo --minify` to build the static site, then deploy the generated files anywhere. The Ferro demo is published to GitHub Pages. For the complete workflow, see [Getting Started](/en/docs/) and [Configuration](/en/docs/configuration/).
