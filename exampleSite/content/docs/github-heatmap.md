---
title: "GitHub 热力图"
description: "让首页热力图读取 GitHub 用户贡献或仓库提交数据，并支持按年份切换。"
weight: 9
---

# GitHub 热力图

首页热力图默认根据博客文章的更新日期统计。把 GitHub 数据写入 `data/githubContributions.json` 后会自动切换到 GitHub 数据源；文件不存在或无效时继续使用文章数据。

热力图默认展示今天往前一年的滚动区间，并提供年份下拉；下拉中的其他年份来自数据里出现的年份，点击后显示对应自然年的数据（晚于今天的日期隐藏）。要获得多个年份，抓取脚本需要覆盖多个年份。

## 数据流

- 站点的 `scripts/fetch-github-contributions.mjs`（主题仓库 `scripts/` 中提供了示例脚本）抓取 GitHub 数据并写入 `data/githubContributions.json`
- 站点的部署 workflow 在构建前执行这个脚本
- `layouts/_partials/home/heatmap.html` 读取 `hugo.Data.githubContributions` 并把全部日期数据交给页面
- `assets/js/modules/heatmap.js` 根据 `data-heatmap-source` 选择 GitHub 模式或文章模式，并处理年份切换
- `i18n/zh.yaml`、`i18n/en.yaml` 提供 GitHub 模式下的标题、摘要、日期提示和年份切换文案

## 抓取用户贡献

不带 Token 时使用公开贡献数据接口：

```bash
GITHUB_LOGIN=dangpangch node scripts/fetch-github-contributions.mjs
```

带 Token 时走 GitHub GraphQL，公开接口只作为失败时的回退：

```bash
GITHUB_TOKEN=ghp_xxx GITHUB_LOGIN=dangpangch node scripts/fetch-github-contributions.mjs
```

## 抓取仓库提交

使用 `GITHUB_REPO=owner/repo` 时，脚本会按天统计该仓库默认分支的提交数，`level` 根据每天的提交数分位计算，输出文件使用 `repo` 字段。

```bash
GITHUB_REPO=dangpangch/ferro node scripts/fetch-github-contributions.mjs
```

- `GITHUB_TOKEN` 可选；未认证的 GitHub API 每小时只有 60 次请求，较大的仓库或需要抓取多年时建议提供 Token
- 私有仓库必须提供有仓库读取权限的 Token
- 同时设置 `GITHUB_REPO` 和 `GITHUB_LOGIN` 时使用仓库模式

## 年份范围

`GITHUB_YEARS` 控制抓取哪些自然年，未设置时默认最近 3 个自然年（含当前年份）：

```bash
GITHUB_YEARS=2024,2025,2026 node scripts/fetch-github-contributions.mjs
GITHUB_YEARS=all node scripts/fetch-github-contributions.mjs
```

- `all` 从用户或仓库的创建年份抓取到当前年份
- 每个年份单独请求，合并后按日期升序写入
- 页面上的年份下拉只列出数据中实际出现的年份

## 在部署时刷新

在站点的部署 workflow 中，构建步骤前加入（按需保留仓库或用户其中一种）：

```yaml
- name: Fetch GitHub heatmap data
  run: node scripts/fetch-github-contributions.mjs
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    GITHUB_REPO: ${{ github.repository }}
    # 或者抓取用户贡献：
    # GITHUB_LOGIN: ${{ github.repository_owner }}
    # GITHUB_YEARS: "2024,2025,2026"
```

- `GITHUB_TOKEN` 使用 Actions 自带的 Token，不需要额外创建 Secret
- 要展示的仓库不是当前部署仓库时，把 `GITHUB_REPO` 改成目标仓库的 `owner/repo`
- 请求失败不会中断构建，脚本会保留已有的 `data/githubContributions.json`
- 不要把 Token 写入仓库或提交到 Git

## 数据格式

`data/githubContributions.json` 的结构如下，`level` 的范围是 `0–4`，`days` 按日期升序排列：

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

仓库模式使用 `"repo": "owner/repo"` 代替 `"login"`。建议把这份快照一起提交到仓库，这样没有网络或 Token 的本地构建也能显示数据；部署构建会在每次发布前刷新它。

## 回退与自定义

- 删除 `data/githubContributions.json` 即可切回博客文章热力图
- 默认视图固定为最近一年，年份下拉的选项来自数据中出现的年份；不再使用 `params.heatmapWeeks`
- GitHub 模式的界面文案使用 `heatmap_title_contributions`、`heatmap_summary_contributions`、`heatmap_empty_contributions`、`heatmap_day_contributions`；年份切换使用 `heatmap_year`、`heatmap_recent`
- 热力图数据在构建时生成，浏览器不会直接请求 GitHub 或第三方接口；年份切换只重新渲染本地数据

## 注意事项

GitHub 没有提供免认证的公开 REST 接口来获取贡献日历，因此用户贡献的官方路径使用需要认证的 GraphQL API；公开数据接口只作为本地和请求失败时的备用方案。仓库模式通过 REST 提交列表分页统计，仓库较大时会发出更多请求。
