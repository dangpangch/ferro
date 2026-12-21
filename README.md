# dangpang/

ChenHang 的个人站点，使用 Hugo 与 Tailwind CSS v4 构建，支持中英文。

## 目录

```text
content/      文章、项目、关于与文档页面
layouts/      Hugo 模板和局部组件
assets/css/   Tailwind CSS v4 样式入口与模块
assets/js/    ES 模块脚本（site.js 为入口）
data/         项目清单与文档导航
i18n/         中英文界面文案
scripts/      封面、截图与源码快照脚本
```

CSS 以 `assets/css/main.css` 为入口，按基础、排版、代码和组件拆分；JS 以 `assets/js/site.js`
为入口，按功能拆在 `assets/js/modules/`。Hugo 构建时通过 `js.Build` 自动打包 JS 模块。

## 配置

个人信息和链接集中在 `hugo.yaml` 的 `params` 中：

- `author`、`handle`、`brand`、`tagline`、头像与站点图标
- `socials`：首页“关于”链接、页脚链接和结构化数据
- `heroActions`：首页按钮，可用 `url` 或引用 `social` 的 `id`
- `projectGroups`：项目页的分组顺序
- `features.miniNav`：页头滚出视口后的浮动 mini 导航开关

界面文案在 `i18n/`，文章、页面与项目内容分别在 `content/` 和 `data/projects.yaml`。

## 文档

文档页面在 `content/docs/`，侧栏导航在 `data/docs.yaml`，每个页面都有对应的 `.en.md` 英文版本。文档布局提供章节侧栏、本页目录、移动端抽屉与 `Ctrl K` 搜索，内容涵盖 Getting Started、Configuration、Showcase、About、Dark Theme 和 i18n。

## 本地运行

```bash
npm install
npm run dev
```

开发服务器运行在 `http://localhost:1317`。构建生产文件：

```bash
npm run build
```

## 关于源码

`about` 页面里的代码浏览器展示的就是这个仓库。构建前，`scripts/build-site-source.mjs`
会扫描项目源码，生成 `assets/site-code.json` 与 `data/siteSource.json`，因此无需外部服务即可浏览当前代码。

## 发布

GitHub Actions 在推送到 `main` 时构建站点并部署到 GitHub Pages：
`https://dangpangch.github.io/ferro/`。`hugo.yaml` 中的 `baseURL` 指向该地址；
本地开发时 `npm run dev` 会临时使用 `http://localhost:1317/`。

## 许可

本项目自有代码采用 MIT 许可，见 [`LICENSE`](LICENSE)。随项目分发的第三方字体（OFL 1.1）、
图标（Lucide，ISC）、highlight.js 等依赖的许可，详见
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) 和 `licenses/`。
