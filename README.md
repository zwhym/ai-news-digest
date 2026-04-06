# AI 资讯日报页面

这是一个面向分享的 AI 资讯日报项目。

它会抓取海内外 AI 相关新闻 RSS，筛选关键词，补中文摘要，并生成一个可直接打开或发布到 GitHub Pages 的静态页面。

## 现在能做什么

- 抓取海内外 AI 资讯源
- 按关键词筛选资讯
- 生成中文摘要
- 输出网页 `output/index.html`
- 输出数据 `output/news.json`
- 支持 GitHub Pages 自动发布

## 项目结构

- `src/index.ts`：入口，生成页面和数据
- `src/config.ts`：资讯源与关键词配置
- `src/fetch-news.ts`：抓取、过滤、摘要处理
- `src/render-page.ts`：页面渲染
- `.github/workflows/deploy-pages.yml`：GitHub Pages 自动发布
- `refresh.ps1`：本地一键刷新

## 本地运行

### 方式 1：系统已安装 Node.js

```bash
npm install
npm run site
```

### 方式 2：使用项目自带便携版 Node

```powershell
.\refresh.ps1
```

运行后打开：

```text
output/index.html
```

## GitHub Pages 自动发布

仓库已经准备好 GitHub Actions 工作流。你只需要把项目放到 GitHub 仓库里即可。

### 最短上传步骤

如果你本机已经装了 Git，可以在项目目录执行：

```bash
git init
git branch -M main
git add .
git commit -m "Initial AI news digest site"
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

如果你的 GitHub 仓库已经提前建好了，这几步就够了。

### 第一步：上传到 GitHub

把当前项目推到一个 GitHub 仓库，比如：

- 仓库名：`ai-news-digest`
- 默认分支：`main`

### 第二步：开启 Pages

在 GitHub 仓库里打开：

- `Settings`
- `Pages`

把 Source 设为：

- `GitHub Actions`

### 第三步：触发发布

满足任一条件都会自动发布：

- 你向 `main` 分支 push 新代码
- 你在 GitHub Actions 页面手动运行工作流
- 到了工作流里的定时执行时间

发布成功后，GitHub 会给你一个 Pages 链接，通常类似：

```text
https://你的用户名.github.io/仓库名/
```

## 自动发布是怎么工作的

工作流会自动执行这些步骤：

1. 拉取仓库代码
2. 安装 Node.js
3. 执行 `npm ci`
4. 执行 `npm run site`
5. 把 `output/` 目录发布到 GitHub Pages

补充：

- 工作流里的 `cron: "0 0 * * *"` 是 UTC 时间
- 对应中国时区是每天上午 `08:00`
- 构建时会自动生成 `output/.nojekyll`，避免 GitHub Pages 对静态文件做额外处理

## 你后面最可能会改的地方

- 想扩充资讯范围：改 `src/config.ts`
- 想优化摘要质量：改 `src/fetch-news.ts`
- 想改页面样式和交互：改 `src/render-page.ts`

## 当前限制

- 目前主要依赖 RSS，不是全网搜索
- 中文摘要目前是自动生成，质量够用但还不是编辑级精修
- 个别来源 RSS 只给标题或很短摘要，所以少数卡片内容会偏短

## 下一步建议

如果你要把这个页面长期分享给朋友，下一步最值得做的是：

1. 增加正文抓取，让摘要更完整
2. 做资讯重要性排序
3. 增加更稳定的定时策略
