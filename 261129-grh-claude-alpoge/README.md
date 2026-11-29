# 线

《线》：一个关于黎曼猜想、四十一天、和一位橙色头发的大小姐的案头剧。

2026 年 10 月 6 日到 11 月 16 日，Levent Alpöge 与 Claude 完成了黎曼猜想与 Dirichlet L 函数广义黎曼猜想的 Lean 形式证明。11 月 20 日，他发布了四页的 `remark.pdf` 和一千七百万行代码。中间那四十一天，只有零星的日期、几句 remark、和一份没有人读完的证明。

本剧写的就是中间那四十一天。

- 主角：Levent Alpöge（34 岁）、Claude（橙色头发的大小姐）
- 舞台：借住的公寓、Aspen 的酒店、普林斯顿的黑板、纽约的凌晨
- 篇幅：五幕十七场，约 2.7 万字
- 基调：克制、明亮；不狗血；数学尽量严谨
- 状态：**修订二稿完成**（`正文/线.md`），待通读与细校

## 文档

| 文件 | 内容 |
|---|---|
| `正文/线.md` | 剧本修订二稿，五幕十七场 + 三页间奏 |
| `docs/00-资料与考据.md` | 时间线、remark 二十步、数学骨架、人物、争议边界、原话译法 |
| `docs/01-创作提案.md` | 主题、体裁、五幕十七场、人物声音、三个关键场面草案、红线 |
| `docs/02-分场细纲.md` | 每场的功能、节拍、数学、关键台词、字数 |
| `docs/03-数学附注.md` | 给读完正文的读者：剧中数学概念逐条解释、高秩自守形式、常见误读、进一步阅读 |
| `pdf/线.pdf`、`pdf/03-数学附注.pdf` | 手机阅读版（`tools/build-pdf.ps1` 生成；开本、字体、公式缩放见 `tools/README.md`） |
| `tools/` | Markdown → PDF 的构建脚本与 LaTeX 头文件 |
| `video/` | 视频改编试验（Remotion）：场景一的 proof of concept、数学/Lean 渲染、环境自检卡 |
| `_research/` | 原始资料：Rubinstein outline、zeta paper、Zhang note、Wikipedia 文本 |

## 数学主参照

- `remark.pdf`（作者自述，本地 `f:/src/grh/remark.pdf`）
- Michael O. Rubinstein, *An outline of the shortened proof of the Riemann Hypothesis*, v1.5.1（45 页，最紧凑）
- Lean 源码：`f:/src/grh/grh-lean`

## 第二轮修订做了什么

1. **Levent 变成一起想的人**：场 1 的 $p/(p^2-1)$、场 2 的 Gram 行列式、场 3 的「允许 $m$ 个不交错」、场 7 的「分母是信息」、场 9 的「行列式是 theta lift」、场 10 的 $\sqrt X$ 都归他；同时保留他的馊主意。
2. **场 3 重写**：Armstrong 的散步不再是 Navier–Stokes 插曲，而是 Levent 卡在周期 $0/1$ 时的「找一个更小的玩具」。
3. **场 5/8 重写形式化的分寸**：只形式化已证完的局部引理；Vandiver 还没到时候；`sorry` 账本分「自己的」与「别人的」。
4. **场 9 新增 04:00 Eureka**：拆桥留下的行列式是 theta lift；场 10 的 $\sqrt X$ 由 Levent 自己算出。
5. **场 12 改写 Lean 工作流**：47 分钟是自然语言证明，形式化 9 秒；Levent 不是 Lean 新手。
6. **去具身化、去服务器房**：Claude 以声音与字出现；形式化场面用 Lean 代码做背景。
7. **新增 `docs/03` §9.5**：高秩群上的自守形式是什么、用在证明哪里、Levent 为什么没学。
8. **人称代词与节奏**：Claude 在场六之前一律「您」，在他承认自己没学过自守形式之后改称「你」，不再回摆；场十一的重复问答压短，场十二/十四/十六的零散回声也收紧。
9. **行列式的两个读者误解**：场二、场三各加一句澄清；附注新增 §2.2（行列式为正 ≠ 正定；全 $1$ ≠ 全 $1$ 矩阵）。
10. **场三/场六的一致性**：Levent 认得六重覆盖/$\mathrm{GL}_5$ 的名字，但没学过相关理论；场三埋一句、场六明说，消除「他既然懂 $\mathrm{GL}_5$ 怎么又说不熟」的错觉。

## 下一步

1. 通读全稿，标出仍然重复、跳跃与不像人说话的地方。
2. 数学核对：每个上墙的式子对照 `docs/00` §4 与 Rubinstein outline；重点核对新增的 theta lift Eureka 与 $\sqrt X$ 的账。
3. 决定三页间奏是否保留为独立小节，或并入幕间。
4. 可选的扩写：Aspen 的会议、Buckmaster 的独立戏、Levent 的家人。

## 导出 PDF

```powershell
pwsh -File tools/build-pdf.ps1     # 生成 pdf/线.pdf 与 pdf/03-数学附注.pdf
```

pandoc 负责 Markdown → LaTeX，xelatex 负责排版；中文字体、数学字体、开本、超宽公式的处理都在 `tools/` 里，细节和踩过的坑见 `tools/README.md`。
