---
title: "GitHub 热力图"
description: "让首页热力图读取 GitHub 贡献数据，并在没有数据时回退到文章更新。"
weight: 7
---

# GitHub 热力图

首页热力图默认按博客文章的更新日期生成。也可以改为显示 GitHub 贡献日历：构建时先把贡献数据写入 `data/githubContributions.json`，热力图检测到文件后自动切换数据源；文件不存在或无效时继续使用文章数据。

## 数据流

- `scripts/fetch-github-contributions.mjs` 获取 GitHub 提交贡献数据，写入 `data/githubContributions.json`
- `.github/workflows/deploy-site.yml` 在部署构建前执行这个脚本
- `layouts/home.html` 读取 `hugo.Data.githubContributions`，生成热力图所需的日期数据
- `assets/js/modules/heatmap.js` 根据 `data-heatmap-source` 选择 GitHub 模式或文章模式
- `i18n/zh.yaml`、`i18n/en.yaml` 提供 GitHub 模式下的标题、摘要和日期提示文案

## 在部署时刷新

示例站点的 workflow 已经包含这一步：

```yaml
- name: Fetch GitHub contributions
  run: node scripts/fetch-github-contributions.mjs
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    GITHUB_LOGIN: ${{ github.repository_owner }}
```

- `GITHUB_TOKEN` 使用 Actions 自带的 Token，不需要额外创建 Secret
- `GITHUB_LOGIN` 默认取仓库所有者；如果部署仓库的所有者和要展示贡献的账号不同，把它改成目标 GitHub 用户名
- 脚本优先调用 GitHub GraphQL API；Token 不可用或 GraphQL 请求失败时，会尝试公开的贡献数据接口
- 请求失败不会中断构建，脚本会保留已有的 `data/githubContributions.json`

## 本地刷新

在没有 Token 的情况下，可以使用公开贡献数据接口生成快照：

```bash
GITHUB_LOGIN=dangpangch npm run fetch:contributions
```

如果本地有 Token，可以显式传入，让脚本走 GitHub GraphQL：

```bash
GITHUB_TOKEN=ghp_xxx GITHUB_LOGIN=dangpangch npm run fetch:contributions
```

不要把 Token 写入仓库或提交到 Git。脚本会输出：

```text
wrote data/githubContributions.json: 368 days, 261 contributions
```

## 数据格式

`data/githubContributions.json` 的结构如下，`level` 的范围是 `0–4`：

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

建议把这份快照一起提交到仓库，这样没有网络或 Token 的本地构建也能显示数据；部署构建会在每次发布前刷新它。

## 回退与自定义

- 删除 `data/githubContributions.json` 即可切回博客文章热力图
- `params.heatmapWeeks` 控制热力图显示多少周，默认 `53`
- GitHub 模式的界面文案使用 `heatmap_title_contributions`、`heatmap_summary_contributions`、`heatmap_empty_contributions`、`heatmap_day_contributions`
- 热力图数据在构建时生成，浏览器不会直接请求 GitHub 或第三方接口

## 注意事项

GitHub 没有提供免认证的公开 REST 接口来获取贡献日历，因此官方路径使用需要认证的 GraphQL API；公开数据接口只作为本地和请求失败时的备用方案。如果贡献数据暂时获取失败，页面会继续使用上一次生成的数据文件，或回退到博客文章统计。
