# Ferro example site

A minimal site that uses the theme from the repository root.

## Run from the repository root

```bash
npm install
npm run build:example
# or
npx @tailwindcss/cli -i assets/css/main.css -o assets/css/main.min.css --minify
hugo server --source exampleSite --port 1318 --baseURL http://localhost:1318/
```

The local `go.mod` replaces `github.com/dangpangch/ferro` with `..`, so Hugo would resolve the
theme from this repository. The import uses `ignoreConfig: true` and explicit mounts to keep the
demo site's config, content, and data out of this example.

## Use it in your own site

Copy this directory as a starting point, then replace the `replace` directive with a real module
version or install the theme with a git submodule:

```yaml
module:
  imports:
    - path: github.com/dangpangch/ferro
```
