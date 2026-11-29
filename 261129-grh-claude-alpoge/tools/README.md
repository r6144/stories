# 把 Markdown 排成手机可读的 PDF

一句话：**pandoc 只负责把 Markdown 翻成 LaTeX，排版交给 xelatex，版面/字体由 `tools/tex/` 里的几个头文件控制。**

```
pandoc  →  .tex  →  （改公式、补断点）  →  xelatex × 2/3  →  pdf/
```

## 为什么单用 pandoc 不够

1. pandoc 自己不会排版，输出 PDF 时要调用 LaTeX 引擎。默认的 `pdflatex` 不吃 UTF-8 中文，也不认 `\mathbb`、`\tfrac` 之外的 Unicode 数学符号。
2. 中文要用 `xelatex` + `xeCJK` + 一个中文字体；粗体还得真有对应字重，否则标题层级会看不出来。
3. 公式本身跑得通（pandoc 的 texmath 会转成标准 LaTeX），真正的问题是**字体**（数学要 `unicode-math` + 一个数学字体，中文要 CJK 字体）和**窄页**上的长公式、长标识符、长表格。
4. 手机阅读还牵涉开本：A4 整页塞进 6 寸屏，字会小到看不清；所以正文用 108×185mm、附注用 A5 这类“手机开本”。

## 用法

```powershell
# 两个都编（正文 + 数学附注）
pwsh -File tools/build-pdf.ps1

# 只编一个
pwsh -File tools/build-pdf.ps1 -Doc body
pwsh -File tools/build-pdf.ps1 -Doc notes

# 换中文字体（默认 simsun）
pwsh -File tools/build-pdf.ps1 -CJKFont fandol

# 诊断：不缩放超宽公式，看哪些公式本身就超出行宽
pwsh -File tools/build-pdf.ps1 -NoShrink
```

产物：

| 文件 | 开本 | 页数 |
|---|---|---|
| `pdf/线.pdf` | 108 × 185 mm，11 pt | 73 |
| `pdf/03-数学附注.pdf` | A5（148 × 210 mm），10 pt | 23 |

中间文件在 `build/`（`.tex`、`.aux`、`.log`），可以随时删掉。

## 脚本做了什么

1. **pandoc**：`-t latex -s`，指定 `mainfont`（TeX Gyre Termes）、`mathfont`（TeX Gyre Termes Math）、`CJKmainfont`、`geometry`、`fontsize`，再 `-H` 挂三个头文件。正文还加 `--toc`（目录）与 `--wrap=none`（一行一段，便于后面按行改）。
2. **改 `.tex`**：
   - 把 pandoc 输出的独立公式改写成 `\shrinkmath{...}`，由 `adjustbox` 在超出行宽时**等比缩小**（宁可小，也不裁掉内容）；
   - 在顿号后补 `\penalty0`（xeCJK 不给“拉丁词 + 、”断点，一排人名会整个顶出右边距）；
   - 有目录的文档：书名改成 `\section*`（不进目录），目录后 `\clearpage`。
3. **xelatex**：跑 2 遍（有目录 3 遍），生成 `pdf/*.pdf`。

## 头文件（`tools/tex/`）

| 文件 | 管什么 |
|---|---|
| `common.tex` | 公式缩放、`nospace`（汉字间不吃空格）、`\texttt` 可断行、顿号/人名、表格字号、页脚页码、无链接颜色 |
| `body.tex` | 剧本：22 pt 书名、每幕另起一页、场标题、段间留白 |
| `notes.tex` | 附注：A5、首行缩进 2em、目录、节/小节字号、`longtable` 降字号 |
| `build/font-choice.tex` | 由脚本生成：选哪个中文字体、粗体/斜体怎么合成 |

## 这台机器上踩过的坑

1. **Noto Serif CJK 是可变字体**（`NotoSerifCJKsc-VF.ttf`）。XeTeX 不读可变字体的 weight 轴，只能拿到默认实例（ExtraLight），正文偏细，也没有真正的 Bold。所以默认改用系统自带的 **SimSun**，粗体用 `FakeBold=2` 合成。想换 FandolSong（TeX Live 自带、有真粗体）用 `-CJKFont fandol`。
2. **pandoc 会给 xeCJK 传 `space`**，即保留汉字之间的空格；而 Markdown 段内的换行会被 pandoc 变成空格，于是“。”后面会多出小空隙。`common.tex` 里用 `\xeCJKsetup{nospace}` 关掉。
3. **`\texttt` 里的 Lean 标识符**（`LFunction_eq_zero_re_of_isPrimitive` 这种）没有断点，窄页上会顶出去。用 `seqsplit` 允许在任意字符间断行。
4. **`parskip` 包会在 `\begin{document}` 时把 `\parindent` 重置为 0**，附注的二字符缩进必须用 `\AtBeginDocument` 再设一次。
5. **附录表格**（3–4 列中文）在 A5 上自然宽度超出行宽，所以 `longtable` 里降成 `\footnotesize` + `\tabcolsep=3pt`。
6. **`\[ ... \]` 出现在注释里也会被正则改写**，所以头文件注释不要写字面的 `\[ ... \]`。
7. **`titlesec` 会让 hyperref 的锚点失效**：目录和书签会全部指向第 1 页。标题样式因此改用标准 `\@startsection`（见 `body.tex` / `notes.tex`）。“每一幕另起一页”也不能塞进标题命令里，否则锚点落到上一页——现在是脚本在 `\hypertarget` 之前插 `\clearpage`。
8. **含公式的标题**：pandoc 会生成 `\texorpdfstring{排版用}{书签用}`，书签那一份把 `\zeta` 写成 `\textbackslash zeta`。脚本把常见记号换回 ζ、θ、⇒（见 `build-pdf.ps1`）。

## 输出里有什么

- 每幕/每节都有 PDF 书签（`hyperref` + `bookmark`），手机上可以直接跳转；`03-数学附注.pdf` 还有目录页。
- 页脚是页码；没有页眉。
- 文本层：字体是嵌入子集，Acrobat/iOS 预览这类阅读器可以正常选中、搜索。本机 TeX Live 自带的 `pdftotext` 少了 Adobe-GB1 的 CMap 表，提取中文会报 `Unknown character collection`——那是工具缺数据，不是 PDF 的问题。

## 加一个新文档

在 `tools/build-pdf.ps1` 的 `$docs` 数组里加一项，写清 `Name`（输出文件名）、`Src`、`Header`、`FontSize`、`Geometry`、`Toc` 即可；一般直接复用 `notes.tex` 的头文件，改一下开本和字号。

## 已知局限

- 特别宽的独立公式会被缩到行宽内（页面上会显得比正文小一号）。想更好看，就在 md 里把它拆成多行，例如用 `\begin{aligned} … \\ … \end{aligned}`，缩放的触发就少了。
- 脚本只管这两份文档；正文里没有图片，所以没处理图片宽度。若以后加图，pandoc 会生成 `\includegraphics`，宽图需要 `max width=\linewidth`。
- `build/` 是中间产物，已在 `.gitignore` 里；`pdf/` 里的成品随提交入库（重新编译会覆盖）。
