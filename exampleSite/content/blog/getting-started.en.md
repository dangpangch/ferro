---
title: "Getting Started"
date: 2026-03-24
description: "Set up a Hugo site with Ferro, run it locally, and choose your next step."
tags: ["guide", "starter"]
categories: ["Notes"]
cover: "/images/covers/getting-started.png"
---

This post is the short version of [Hugo's quick start](https://gohugo.io/getting-started/quick-start/), updated for Ferro. It covers the essentials: install, basic usage, and a few next steps. The [documentation](/en/docs/) goes into more detail.

## Install

### Requirements

- A basic understanding of Hugo (the [Hugo docs](https://gohugo.io/documentation/) are the place to start)
- The [Hugo CLI](https://gohugo.io/installation/) (version 0.168 or newer)
- [Git](https://git-scm.com/)
- Node.js 22 or newer, only if you want to rebuild the theme's CSS or font subsets

### Set up locally

1. Create a new Hugo site:

   ```sh
   hugo new site my-site
   ```

2. Change into it:

   ```sh
   cd my-site
   ```

3. Add Ferro as a Hugo Module:

   ```sh
   hugo mod init github.com/<you>/my-site
   hugo mod get -u github.com/dangpangch/ferro
   ```

   Then import it in `hugo.yaml`:

   ```yaml
   module:
     imports:
       - path: github.com/dangpangch/ferro
   ```

   If you prefer a submodule, clone the theme into `themes/ferro` and set `theme: ferro` instead.

4. Create a post:

   ```sh
   hugo new content blog/first-post.md
   ```

5. Run the site:

   ```sh
   hugo server -D
   ```

   Visit `http://localhost:1313/`. The Ferro demo runs on port 1317, but a normal site can stay on Hugo's default port.

### Going public

The build output is plain HTML, CSS, and JavaScript, so it can be hosted anywhere. Hugo's [hosting and deployment](https://gohugo.io/hosting-and-deployment/) docs list the common options. The Ferro demo is published to GitHub Pages.

## Basic usage

The day-to-day workflow is the same as any Hugo site:

1. Create a page with `hugo new content blog/post-name.md`
2. Edit the Markdown
3. Run or build the site

Front matter controls the title, date, description, tags, categories, and cover. The [configuration](/en/docs/configuration/) page lists every option; [Writing with Hugo](/en/blog/writing-with-hugo/) walks through the content workflow.

## Next steps

- Read the [configuration](/en/docs/configuration/) page and set your name, brand, and menus
- Read the [showcase](/en/blog/showcase/) post to see how Markdown renders
- Browse the [documentation](/en/docs/) for dark mode, search, taxonomies, and more
