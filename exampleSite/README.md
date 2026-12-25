# Ferro example site

The demo site for the Ferro theme, served at <https://dangpangch.github.io/ferro/>. It contains
sample content for the blog, projects, notes, and about pages, plus the theme documentation under
`content/docs/`.

## Run from the repository root

```bash
npm install
npm run dev              # http://localhost:1317
npm run build:example    # outputs to exampleSite/public
```

The local `go.mod` replaces `github.com/dangpangch/ferro` with `..`, so Hugo resolves the theme
from this repository. The site imports the theme with a plain module import; the theme repository
root contains only the theme and does not leak demo content.

## Use it in your own site

Copy this directory as a starting point, then replace the `replace` directive with a real module
version or install the theme with a git submodule:

```yaml
module:
  imports:
    - path: github.com/dangpangch/ferro
```
