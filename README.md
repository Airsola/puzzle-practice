# 小小解题家 · 智力练习场

为小学 1～3 年级设计的公开平板练习题库。七巧板与巧移火柴棒使用 Three.js；找规律使用网页图形和触控选项。不需要登录，不限时，36 道原创或经典玩法改编题目按低、中、高分组。

## 本地验证

需要 Node.js 20 或 22。

```sh
npm ci
npm test
npm run dev
# 验证静态发布产物
npm run build
npm run preview
```

平板触控模拟验收（含项目子路径及 WebGL 画面检查）：

```sh
npx playwright install --only-shell chromium
npm run test:e2e
# 额外验证 Safari 所用的 WebKit 引擎
npx playwright install webkit
PW_WEBKIT=1 npm run test:e2e
```

## GitHub Pages

本站是静态前端。Vite 使用相对资源路径，因此可部署在项目子路径。仓库管理员首次发布时，在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**；将代码合入 GitHub 的 main 分支后，发布工作流会执行单元测试、构建并部署。也可以从 Actions 手动运行。预计项目网址：https://airsola.github.io/puzzle-practice/ 。

练习进度仅保存在当前浏览器。题目、答案与判题代码会随网站一起公开发布，站点不用于正式计分。
