---
title: "GitHub Heatmap"
description: "Make the home-page heatmap read GitHub contribution data, with a fallback to post updates."
weight: 7
---

# GitHub Heatmap

The home-page heatmap uses post update dates by default. It can also show your GitHub contribution calendar: a build-time script writes the contribution data to `data/githubContributions.json`, and the heatmap switches to it automatically when the file exists. If the file is missing or invalid, the post-based heatmap is used.

## Data flow

- `scripts/fetch-github-contributions.mjs` fetches contribution data and writes `data/githubContributions.json`
- `.github/workflows/deploy-site.yml` runs the script before the deployment build
- `layouts/home.html` reads `hugo.Data.githubContributions` and prepares the heatmap dates
- `assets/js/modules/heatmap.js` selects GitHub mode or post mode from `data-heatmap-source`
- `i18n/zh.yaml` and `i18n/en.yaml` provide the GitHub-mode title, summary, and day labels

## Refresh on deploy

The example site workflow already includes this step:

```yaml
- name: Fetch GitHub contributions
  run: node scripts/fetch-github-contributions.mjs
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    GITHUB_LOGIN: ${{ github.repository_owner }}
```

- `GITHUB_TOKEN` is the built-in Actions token; no additional Secret is required
- `GITHUB_LOGIN` defaults to the repository owner; change it to the GitHub username whose contributions you want to show if they differ
- The script prefers the GitHub GraphQL API and falls back to a public contribution-data endpoint when the token is unavailable or the GraphQL request fails
- A failed fetch does not break the build; the script keeps the existing `data/githubContributions.json`

## Refresh locally

Without a token, use the public endpoint to create a snapshot:

```bash
GITHUB_LOGIN=dangpangch npm run fetch:contributions
```

With a token, the script uses the GitHub GraphQL path:

```bash
GITHUB_TOKEN=ghp_xxx GITHUB_LOGIN=dangpangch npm run fetch:contributions
```

Never commit a token. The script prints:

```text
wrote data/githubContributions.json: 368 days, 261 contributions
```

## Data format

`data/githubContributions.json` has this shape; `level` is `0–4`:

```json
{
  "login": "dangpangch",
  "total": 261,
  "days": [
    { "date": "2025-12-21", "count": 0, "level": 0 },
    { "date": "2026-12-23", "count": 1, "level": 1 }
  ]
}
```

Commit the snapshot so local builds without network or a token can still show data; deployments refresh it before each build.

## Fallback and customization

- Delete `data/githubContributions.json` to switch back to the post heatmap
- `params.heatmapWeeks` controls the number of weeks shown, default `53`
- GitHub mode uses `heatmap_title_contributions`, `heatmap_summary_contributions`, `heatmap_empty_contributions`, and `heatmap_day_contributions`
- Contribution data is generated at build time; the browser never calls GitHub or third-party APIs directly

## Notes

GitHub does not offer an unauthenticated public REST endpoint for contribution calendars, so the official path uses the authenticated GraphQL API; the public endpoint is only a local/failure fallback. If fetching fails, the site keeps the previous data file or falls back to post statistics.
