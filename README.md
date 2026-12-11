# 小小解题家 · 智力练习场

为小学 1～3 年级设计的公开平板练习题库。七巧板与巧移火柴棒使用 Three.js；找规律使用网页图形和触控选项。不需要登录，不限时，42 道原创或经典题型改编题目按低、中、高分组。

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

## 七巧板题库与补题

七巧板共 18 题，每档 6 题。所有题开局只显示目标外轮廓，不画拼缝。部分旧题仍保留不可见的吸附点；新增题都使用相同的基础吸附机制，不增加参考拼位吸附点。新增题难度按外轮廓的起手线索、拼片之间的配合和试错成本粗分，尚未经学生试玩校准。判题按七块拼片是否完整覆盖目标、互不重叠且不越界，不要求照参考拼法摆放。参考拼法用于提示与展示答案。

新增轮廓的出处与改编方式：
- **升空火箭、冲刺跑者**：参照[六安市教体局发布的三年级校赛报道](https://jyj.luan.gov.cn/zwzx/xxzx/5423002.html)中的火箭、人物题材，自行重建轮廓；报道未提供原题纸，本站也不复刻其限时规则。
- **五边形小房子**：参照[第十九届香港小学数学创意解难比赛决赛](https://www.edb.gov.hk/attachment/tc/curriculum-development/major-level-of-edu/gifted/resources_and_support/competitions/local/CPS2025_Final_Pri_Q.pdf)的开放式凸多边形任务，把其中「用七块拼一个凸五边形」改成填指定剪影，采用[经典凸七巧板图示](https://commons.wikimedia.org/wiki/File:13convexesTangram.png)中的房形。
- **翘尾猫、长耳兔、昂首天鹅**：小学[七巧板活动](https://www.yijun.gov.cn/resources/site/154/html/ztzl/xjykjtyj/xydt/xx/202304/805920.html)和经典剪影图卡（[猫与兔](https://etc.usf.edu/clipart/64700/64736/64736_animals2_s.htm)、[天鹅等鸟类](https://etc.usf.edu/clipart/64700/64737/64737_birds_s.htm)）里的常见题材，轮廓和拼法由本项目重建，不标作赛题。

补题时，推荐先提供一张**拼好的俯视图**（七块都用到，拼缝清楚，注明目标朝向），再附题名、希望考察的观察点和素材来源（自制或有授权）。只有外轮廓、没有参考拼法的题先当候选，不直接入库。维护者从参考拼法录成七块的位置、45° 转向和翻面状态，提取外轮廓，写提示文字，在 [七巧板题库](src/tangram.js) 中加入稳定 ID，并跑几何验证和浏览器试玩。

建议把「给几条引导线」和「题目本身多难」分开：大块位置明显的是入门；需要比较不同摆法、调整小块的是进阶；首块有多个看似合理的位置、选错会在后面留下难补缺口的，才是挑战候选。凹角、翻面、参考答案的复杂度都只是线索：凹角有时反而泄露起手，存在更简单的替代拼法也应降级。最终用目标年龄孩子的独立完成情况和提示依赖来修订标签，不设页面计时。

## GitHub Pages

本站是静态前端。Vite 使用相对资源路径，因此可部署在项目子路径。仓库管理员首次发布时，在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**；将代码合入 GitHub 的 main 分支后，发布工作流会执行单元测试、构建并部署。也可以从 Actions 手动运行。预计项目网址：https://airsola.github.io/puzzle-practice/ 。

练习进度仅保存在当前浏览器。题目、答案与判题代码会随网站一起公开发布，站点不用于正式计分。
