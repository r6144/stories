# 本目录的 agent 须知（视频子项目）

## 渲染一律走守护进程，不要在沙箱里直接调 Remotion CLI

Remotion 要起 esbuild / Chromium / ffmpeg 子进程，DSH 的 `workspace-write` 下会 `spawn EPERM`。

- 守护进程：`npm run daemon`（监听 `http://127.0.0.1:8787`）。
  由**用户在自己的终端里启动一次**；如果没在跑，先请用户启动，或者用一次
  `danger-full-access` 批准启动它，之后本会话内的渲染都不再需要提权。
- agent 侧调用：`web_fetch http://127.0.0.1:8787/health`，或 `node tools/req.cjs ...`
  （纯本机 HTTP，沙箱内允许）。

常用：

```
node tools/req.cjs health
node tools/req.cjs still  comp=Scene01 frame=4650 out=look.png
node tools/req.cjs render comp=Scene01 frames=5400-5519 scale=0.5 preset=ultrafast --wait
node tools/req.cjs render comp=Scene01 scale=1 crf=18 preset=medium out=scene01.mp4 --wait
node tools/req.cjs studio port=3001          # 浏览器预览，0 渲染
```

## 迭代节奏

- 改版式 → `still`（3–6 秒一张）。
- 看节奏/转场 → 只渲出问题的那一段 `frames=起-止`，`scale=0.5`。
- 看整体 → Studio（`http://127.0.0.1:3001`），不消耗渲染时间。
- 只有要交付时才渲全片 1080p（约 45–55 分钟；瓶颈是 Chromium，不是编码）。

## 不要做的事

- 不要在 `pwsh` 里直接跑 `remotion render` / `remotion still`——会失败或需要提权。
- 不要把 `danger-full-access` 当默认权限；只有启动守护进程这一次需要。
- 不要把 `out/`、`.tmp/`、`node_modules/`、`.npm-cache/` 提交进 git。

## 提交

沿用仓库约定：`[ds]` 开头的说明性提交信息；`git` 命令带
`-c core.hooksPath=.git/no-hooks -c core.fsmonitor=false`。
