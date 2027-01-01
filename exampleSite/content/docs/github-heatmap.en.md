---
title: "GitHub Heatmap"
description: "Make the home-page heatmap read GitHub user contributions or repository commits, with a year switcher."
weight: 9
---

# GitHub Heatmap

The home-page heatmap uses post update dates by default. It switches to GitHub data automatically when `data/githubContributions.json` exists, and falls back to post statistics when the file is missing or invalid.

The default view is a rolling one-year window ending today, with a year selector next to the legend. The other options come from the years present in the data; selecting a year shows that calendar year (dates after today are hidden). To offer multiple years, the fetch script needs to cover multiple years.

## Data flow

- The site's `scripts/fetch-github-contributions.mjs` (the theme repository ships an example under `scripts/`) fetches GitHub data and writes `data/githubContributions.json`
- The site's deployment workflow runs this script before the build
- `layouts/_partials/home/heatmap.html` reads `hugo.Data.githubContributions` and passes every date to the page
- `assets/js/modules/heatmap.js` selects GitHub mode or post mode from `data-heatmap-source` and handles the year switcher
- `i18n/zh.yaml` and `i18n/en.yaml` provide the GitHub-mode title, summary, day labels, and year-switcher copy

## Fetch user contributions

Without a token the script uses the public contribution-data endpoint:

```bash
GITHUB_LOGIN=dangpangch node scripts/fetch-github-contributions.mjs
```

With a token it uses the GitHub GraphQL API and keeps the public endpoint as a fallback:

```bash
GITHUB_TOKEN=ghp_xxx GITHUB_LOGIN=dangpangch node scripts/fetch-github-contributions.mjs
```

## Fetch repository commits

With `GITHUB_REPO=owner/repo`, the script counts commits on the repository's default branch per day, computes `level` from the daily-count quartiles, and writes a `repo` field to the output file.

```bash
GITHUB_REPO=dangpangch/ferro node scripts/fetch-github-contributions.mjs
```

- `GITHUB_TOKEN` is optional; unauthenticated GitHub API requests are limited to 60 per hour, so use a token for large repositories or several years
- Private repositories require a token with repository read access
- When both `GITHUB_REPO` and `GITHUB_LOGIN` are set, repository mode wins

## Year range

`GITHUB_YEARS` selects the calendar years to fetch; when unset the last three calendar years (including the current year) are fetched:

```bash
GITHUB_YEARS=2024,2025,2026 node scripts/fetch-github-contributions.mjs
GITHUB_YEARS=all node scripts/fetch-github-contributions.mjs
```

- `all` starts from the user's or repository's creation year and ends at the current year
- Each year is requested separately; the days are merged and written in ascending date order
- The year selector on the page only lists years that appear in the data

## Refresh on deploy

Add this step before the build in the site's deployment workflow (keep either the repository or the user target):

```yaml
- name: Fetch GitHub heatmap data
  run: node scripts/fetch-github-contributions.mjs
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    GITHUB_REPO: ${{ github.repository }}
    # Or fetch user contributions:
    # GITHUB_LOGIN: ${{ github.repository_owner }}
    # GITHUB_YEARS: "2024,2025,2026"
```

- `GITHUB_TOKEN` is the built-in Actions token; no additional Secret is required
- If the repository to show is not the deployed repository, set `GITHUB_REPO` to the target `owner/repo`
- A failed fetch does not break the build; the script keeps the existing `data/githubContributions.json`
- Never commit a token

## Data format

`data/githubContributions.json` has this shape; `level` is `0–4` and `days` is sorted by date ascending:

```json
{
  "login": "dangpangch",
  "total": 261,
  "days": [
    { "date": "2024-01-01", "count": 0, "level": 0 },
    { "date": "2025-12-23", "count": 1, "level": 1 }
  ]
}
```

Repository mode uses `"repo": "owner/repo"` instead of `"login"`. Commit the snapshot so local builds without network or a token can still show data; deployments refresh it before each build.

## Fallback and customization

- Delete `data/githubContributions.json` to switch back to the post heatmap
- The default view is fixed to the last year; year options come from the years present in the data. `params.heatmapWeeks` is no longer used
- GitHub mode uses `heatmap_title_contributions`, `heatmap_summary_contributions`, `heatmap_empty_contributions`, and `heatmap_day_contributions`; the year switcher uses `heatmap_year` and `heatmap_recent`
- Heatmap data is generated at build time; the browser never calls GitHub or third-party APIs, and the year switcher only re-renders local data

## Notes

GitHub does not offer an unauthenticated public REST endpoint for contribution calendars, so the official user path uses the authenticated GraphQL API; the public endpoint is only a local/failure fallback. Repository mode pages through REST commit lists, which can take more requests for large repositories.
