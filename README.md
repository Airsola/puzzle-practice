# 小小解题家 · 智力练习场

为小学 1～3 年级设计的公开平板练习题库。七巧板与巧移火柴棒使用 Three.js；找规律使用网页图形和触控选项。不需要登录，不限时，56 道原创或经典题型改编题目按低、中、高分组。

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

七巧板共 32 题，低、中、高分别为 10、11、11 题。所有题开局只显示目标外轮廓，不画拼缝。部分旧题仍保留不可见的吸附点；新增题都使用相同的基础吸附机制，不增加参考拼位吸附点。全库按不开提示时的起手线索和返工风险分档，不按轮廓边数或参考解的复杂度打分；分档是人工估计，仍可用试玩校准。判题按七块拼片是否完整覆盖目标、互不重叠且不越界，不要求照参考拼法摆放。参考拼法用于提示与展示答案。

**教材方向**：如果「西教版」指西师大版，[出版社的修订教材消息](https://xdcbs.swu.edu.cn/info/1013/4665.htm)称「西南大学版」。一年级下册《有趣的拼图》提供了从认识拼片到拼简单图案的教学思路；未确认出版社有授权公开、可整套转载的剪影题库，本站不转载教材插图或教辅题文。可继续核对史密森尼馆藏的公版《七巧新谱》（[卷一](https://archive.org/details/qiqiaoxinpu1chun)、[卷二](https://archive.org/details/qiqiaoxinpu2chun)），只将能与七块参考拼法对齐并验算的图形入库。

轮廓来源与改编方式：
- **经典 13 种凸形**：全库已覆盖[王、熊 1942 年论文](https://homepages.gac.edu/~jsiehler/306090/Bibliography/02-wang-hsiung-theorem-on-the-tangram.pdf)证明的 13 种凸构型（旋转、镜像不重复算题）。新增等腰梯形、长底直角梯形、斜切五边形、平顶六边形的参考拼法，转录自 Philam12 的 [13convexesTangram 图](https://commons.wikimedia.org/wiki/File:13convexesTangram.png)，[转录数据](src/tangram-convex-classics.js)以 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 提供，不使用原图素材。
- **本次另补十道象形题**：从 Jeremy English 的 [XScreenSaver 七巧板数据](https://github.com/Zygo/xscreensaver/blob/77c721d7a9d926cb1035a69a42a671dfe16494d8/hacks/glx/tangram.c#L171)选取展翅鹤、鹈鹕、跳跃者、农舍、散步者、旋转陀螺、立耳小狗、驼鹿头像、斜向箭头、古剑。转为本项目比例与朝向，收紧原始坐标缝隙并重新验算，中文提示为本项目编写。逐题出处和上游完整许可保留在[象形题数据](src/tangram-figurative-classics.js)（Copyright © 2005–2014 Jeremy English）；没有复制其游戏画面或实现。
- **升空火箭、冲刺跑者**：参照[六安市教体局发布的三年级校赛报道](https://jyj.luan.gov.cn/zwzx/xxzx/5423002.html)中的火箭、人物题材，自行重建轮廓；报道未提供原题纸，本站也不复刻其限时规则。
- **五边形小房子**：参照[第十九届香港小学数学创意解难比赛决赛](https://www.edb.gov.hk/attachment/tc/curriculum-development/major-level-of-edu/gifted/resources_and_support/competitions/local/CPS2025_Final_Pri_Q.pdf)的开放式凸多边形任务，把其中「用七块拼一个凸五边形」改成填指定剪影，采用[经典凸七巧板图示](https://commons.wikimedia.org/wiki/File:13convexesTangram.png)中的房形。
- **翘尾猫、长耳兔、昂首天鹅**：小学[七巧板活动](https://www.yijun.gov.cn/resources/site/154/html/ztzl/xjykjtyj/xydt/xx/202304/805920.html)和经典剪影图卡（[猫与兔](https://etc.usf.edu/clipart/64700/64736/64736_animals2_s.htm)、[天鹅等鸟类](https://etc.usf.edu/clipart/64700/64737/64737_birds_s.htm)）里的常见题材，轮廓和拼法由本项目重建，不标作赛题。

补题时，推荐先提供一张**拼好的俯视图**（七块都用到，拼缝清楚，注明目标朝向），再附题名、希望考察的观察点和素材来源（自制或有授权）。只有外轮廓、没有参考拼法的题先当候选，不直接入库。维护者从参考拼法录成七块的位置、45° 转向和翻面状态，提取外轮廓，写提示文字，在 [七巧板题库](src/tangram.js) 中加入稳定 ID，并跑几何验证和浏览器试玩。

火柴棒和找规律也采用经典题型骨架、自制题面和程序校验：

- 火柴棒数字使用公开的七段显示结构（[Seven-segment display](https://en.wikipedia.org/wiki/Seven-segment_display)），新增等式由程序枚举或重建后，再用题库测试验证守恒、移动根数和参考答案，不复制现代练习册图片。
- 找规律参考教育部《[义务教育课程方案和课程标准（2022年版）](https://www.moe.gov.cn/srcsite/A26/s8001/202204/t20220420_619921.html)》关于数学观察、思考和表达的要求，并借鉴 [NRICH 的低龄规律意识分类](https://nrich.maths.org/articles/developing-pattern-awareness-young-children)。具体数字、图形、选项、提示和中文表述均为本项目原创。
- 竞赛感主要来自组合两条简单规律、隔项观察、递推、周期交会和二维交叉验证，不靠超纲术语、大数或限时。

七巧板分档看轮廓提供的拼放线索，不把「边数多」当作难：

- **低**：轮廓明显限制几块拼片的候选位置，拼对一块后容易接着摆。比如升空火箭的箭头和尾翼、旋转陀螺的方柄。
- **中**：有起手点，但连接处还要比较摆法。比如单帆船的帆容易辨认，帆下和船身的拼法仍要试。
- **高**：多个摆法一开始都像对的，往往摆到后面才发现缺口补不上。比如正方形和斜放的长方形有长直边与重复的直角；沙漏虽然有缺口，两端仍能尝试不同大小的三角形。

合法拼法多不等于更难；要区分可完成的替代解和看似能接下去的死路。最终用目标年龄孩子的独立完成情况和提示依赖来修订标签，不设页面计时。

## GitHub Pages

本站是静态前端。Vite 使用相对资源路径，因此可部署在项目子路径。仓库管理员首次发布时，在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**；将代码合入 GitHub 的 main 分支后，发布工作流会执行单元测试、构建并部署。也可以从 Actions 手动运行。预计项目网址：https://airsola.github.io/puzzle-practice/ 。

练习进度仅保存在当前浏览器。题目、答案与判题代码会随网站一起公开发布，站点不用于正式计分。
