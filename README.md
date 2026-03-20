# Baby Care Log

一个手机优先的宝宝护理记录网页，用来快速记录：

- 宝宝吃奶
- 宝宝拉屎
- 妈妈吸奶

当前版本是前端 MVP，数据保存在浏览器 `localStorage`，支持：

- 今日摘要
- 快速新增记录
- 编辑和删除记录
- 导出分享今日汇总
- 多标签页同步

## 本地开发

```bash
npm install
npm run dev
```

默认开发地址：

```text
http://localhost:5173
```

## 测试与构建

```bash
npm test
npm run lint
npm run build
```

## 部署到 Vercel

这个项目已经补好了 `vercel.json`，按默认方式就能部署。

### 方式一：网页部署

1. 把项目推到 GitHub
2. 打开 [Vercel New Project](https://vercel.com/new)
3. 导入这个仓库
4. 确认配置：
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. 点击 `Deploy`

### 方式二：CLI 部署

先安装 Vercel CLI：

```bash
npm i -g vercel
```

然后在项目目录执行：

```bash
vercel
vercel --prod
```

## 推 GitHub 的最短流程

如果你还没初始化远程仓库，可以这样做：

```bash
git init
git add .
git commit -m "feat: initial baby care log app"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## 当前技术栈

- React 19
- TypeScript
- Vite
- Vitest
- Testing Library
