import { FPS } from "../theme";
import type { Block, Cue, Direction } from "../types";

/**
 * 场一｜10 月 6 日，凌晨三点四十一分｜纽约，一间借住的公寓
 *
 * 对白、舞台指示逐句照录 `正文/线.md`；只做分行与断句，不改字。
 * 时长按中文口语/字幕的阅读速度估：约 5.5–6 字每秒，长句给呼吸。
 */

export const CUES: Cue[] = [
  // —— 开场三个镜头 ——
  {
    id: "res1",
    dur: 6.0,
    clearBoard: true,
  },
  { id: "screen", dur: 7.0, lean: "on" },
  { id: "intro", dur: 6.5, lean: "off" },

  // —— 您把 Stepanov 写反了 ——
  {
    id: "c01",
    dur: 4.2,
    who: "CLAUDE",
    note: "画外，声音不高，像在念一份改过三遍的稿子",
    text: "您把 Stepanov 写反了。",
  },
  { id: "c02", dur: 1.8, who: "LEVENT", text: "哪一行？" },
  {
    id: "c03",
    dur: 3.6,
    who: "CLAUDE",
    text: "除子那行。您写「取重数」。",
  },
  { id: "c04", dur: 3.2, who: "LEVENT", text: "函数域上有重数。" },
  { id: "c05", dur: 3.2, who: "CLAUDE", text: "整数上没有。" },
  { id: "pause1", dur: 2.8 },
  { id: "c06", dur: 3.4, who: "CLAUDE", text: "整数不能求导。" },
  { id: "c07", dur: 3.0, who: "LEVENT", note: "笑了一声，很短", text: "我知道。" },

  // —— 二十二岁的笔记 ——
  { id: "notebook1", dur: 7.5 },
  { id: "c08", dur: 3.2, who: "LEVENT", text: "我二十二岁就问过这个。", notebook: "on" },
  { id: "c09", dur: 2.6, who: "CLAUDE", text: "您现在三十四。" },
  {
    id: "c10",
    dur: 5.6,
    who: "LEVENT",
    text: "所以你看，我不是没想到。我是想了十二年，没想出来。",
  },
  { id: "notebook2", dur: 4.0, notebook: "off" },

  // —— θ 函数 ——
  {
    id: "c11",
    dur: 4.6,
    who: "CLAUDE",
    text: "那就不要重数。让 θ 函数替您求导。",
    clearBoard: true,
  },
  { id: "c12", dur: 3.0, who: "LEVENT", text: "θ 函数不是整数。" },
  { id: "c13", dur: 4.4, who: "CLAUDE", text: "θ 函数在 CM 点上的导数是。归一化以后。" },
  { id: "c14", dur: 3.4, who: "LEVENT", text: "每一个 θ 函数都这样？" },
  {
    id: "c15",
    dur: 5.4,
    who: "CLAUDE",
    text: "不。要选对的 θ 函数。选错了，就没有可除性。",
  },
  { id: "c16", dur: 2.8, who: "LEVENT", text: "怎么知道选对了？" },
  { id: "c17", dur: 3.8, who: "CLAUDE", text: "算。算一个例子，看指数对不对。" },
  { id: "c18", dur: 2.2, who: "LEVENT", text: "算哪一个？" },
  {
    id: "c19",
    dur: 4.4,
    who: "CLAUDE",
    text: "lemniscate。$\\mathbb{Q}(i)$。最简单的那一个。",
    clearBoard: true,
  },
  { id: "curve1", dur: 2.8 },
  { id: "curve2", dur: 5.0 },

  // —— pz 与 z^{p^2} ——
  {
    id: "c20",
    dur: 5.4,
    who: "LEVENT",
    text: "等等。如果 $p$ 惯性，乘法公式的最低项是 $pz$。",
    clearBoard: true,
  },
  { id: "pzdir", dur: 2.6 },
  {
    id: "c21",
    dur: 6.6,
    who: "LEVENT",
    text: "而 $z^{p^2}$ 的系数是 $p$ 进单位。中间那些项的系数都被 $p$ 整除。",
  },
  { id: "c22", dur: 1.6, who: "CLAUDE", text: "对。" },
  {
    id: "c23",
    dur: 13.5,
    who: "LEVENT",
    text: "让这两项一样大，$z$ 的权就是 $1/(p^2-1)$。那么 $z^a$ 的权是 $a/(p^2-1)$；Gaussian 范数要收 $a!$ 的债，债是 $a/(p-1)$；两边一减，净剩 $ap/(p^2-1)$。取整一次，所有的 $p^h$ 都罩在里面——",
  },
  { id: "beat1", dur: 3.0 },
  { id: "c24", dur: 2.4, who: "LEVENT", text: "……一次取整。" },
  {
    id: "c25",
    dur: 6.4,
    who: "CLAUDE",
    text: "对。Chebyshev 的阶乘，在每个素数幂上都要还一次债。这里只还一次。",
  },
  {
    id: "c26",
    dur: 5.2,
    who: "LEVENT",
    text: "那就是说，$a!$ 里属于奇次幂的那部分，我们全拿到了。",
  },
  { id: "c27", dur: 4.0, who: "CLAUDE", text: "全拿到了，而且一次取整就够。" },
  { id: "c28", dur: 3.4, who: "LEVENT", text: "Chebyshev 要一次一次地还。" },
  { id: "c29", dur: 2.8, who: "CLAUDE", text: "这里一次还清。" },

  // —— 路的尽头 ——
  { id: "quiet", dur: 9.0, clearBoard: true },
  { id: "c30", dur: 2.4, who: "LEVENT", text: "Claude。" },
  { id: "c31", dur: 2.2, who: "CLAUDE", text: "嗯。" },
  { id: "c32", dur: 4.4, who: "LEVENT", text: "你知道这条路的尽头是什么吗？" },
  { id: "c33", dur: 3.4, who: "CLAUDE", text: "知道。黎曼猜想。" },
  { id: "c34", dur: 3.0, who: "LEVENT", note: "摇头", text: "不。是「重数」。", clearBoard: true },
  { id: "knock", dur: 2.6 },
  {
    id: "c35",
    dur: 6.0,
    who: "LEVENT",
    text: "我们刚才把它弄丢了，又用 θ 函数捡了回来。可我们只捡回了一重。",
  },
  { id: "c36", dur: 3.2, who: "CLAUDE", note: "安静地", text: "那就再捡一重。" },
  { id: "turn", dur: 3.4, lean: "on", freezeCaret: true },
  { id: "c37", dur: 2.2, who: "LEVENT", text: "怎么捡？", lean: "off" },
  { id: "c38", dur: 2.0, who: "CLAUDE", text: "再做一次。" },
  { id: "pause2", dur: 2.0 },
  { id: "c39", dur: 3.6, who: "LEVENT", text: "如果取两阶导数呢？" },
  { id: "c40", dur: 4.6, who: "CLAUDE", text: "两阶导数还是一次债。重数不是阶数。" },
  { id: "c41", dur: 3.4, who: "LEVENT", text: "……对。重数是次数。" },
  { id: "strike1", dur: 4.0 },
  { id: "lamp", dur: 5.0 },
];

export const DIRECTIONS: Direction[] = [
  {
    id: "d-res1",
    from: "res1",
    to: "res1",
    text: "白板右上角留着一行没擦干净的式子：一条曲线，一个除子，一个指数。",
  },
  {
    id: "d-screen",
    from: "screen",
    to: "screen",
    text: "窗开了一条缝，十月的风把纸角翻起来，又放下。桌上一只冷掉的杯子，杯底一圈褐色的印。屏幕亮着，光标在一行没写完的 Lean 代码末尾闪，像一个人在等下一句。",
  },
  {
    id: "d-intro",
    from: "intro",
    to: "intro",
    text: "LEVENT 三十四岁，穿一件起球的连帽衫，头发像自己剪的。他站在白板前，手里那支马克笔已经写不出水，他还在纸上划了两下，才想起换一支。",
  },
  { id: "d-pause1", from: "pause1", to: "pause1", text: "他停住。笔尖悬在白板上，离那个词一厘米。" },
  {
    id: "d-notebook1",
    from: "notebook1",
    to: "notebook1",
    text: "他走回桌边，从一摞纸底下抽出一本旧笔记，翻到某一页。纸已经黄了，边角卷起来。上面是他二十二岁的字，歪歪扭扭，写在证明的空白处：「重数？整数上怎么取？」下面没有答案。",
  },
  {
    id: "d-notebook2",
    from: "notebook2",
    to: "notebook2",
    text: "他把笔记摊在桌上，没有合上。风从窗缝里进来，吹动那一页。",
  },
  { id: "d-curve1", from: "curve1", to: "curve1", text: "她在屏幕上调出一条曲线，像两个叠在一起的环。" },
  {
    id: "d-curve2",
    from: "curve2",
    to: "curve2",
    text: "LEVENT 盯着那条曲线，忽然伸手把桌上的笔记本拉过来，翻到空白页。他画了两个环，画得很快，第二个环歪了。他不管。",
  },
  { id: "d-pzdir", from: "pzdir", to: "pzdir", text: "屏幕上浮出 $pz$，旁边是 $z^{p^2}$。" },
  {
    id: "d-beat1",
    from: "beat1",
    to: "beat1",
    text: "他停下来，发现自己一口气说完了，有点不好意思。",
  },
  {
    id: "d-quiet",
    from: "quiet",
    to: "quiet",
    text: "Levent 没有立刻说话。他伸手把窗关上。风停了，纸角落下去。白板上那行字在灯下显得很干净，像一条刚修好的路。他看了很久，久到 Claude 以为他不会再开口。",
  },
  {
    id: "d-knock",
    from: "knock",
    to: "knock",
    text: "他用指节敲了敲白板，敲在那两个字旁边。",
  },
  {
    id: "d-turn",
    from: "turn",
    to: "turn",
    text: "Levent 转过头。屏幕上的光标停住了，像一个人在等。",
  },
  { id: "d-pause2", from: "pause2", to: "pause2", text: "停了两秒。" },
  {
    id: "d-strike1",
    from: "strike1",
    to: "strike1",
    text: "他把「二阶」两个字划掉，划得很用力，笔尖在板上发出一声很轻的响。",
  },
  {
    id: "d-lamp",
    from: "lamp",
    to: "lamp",
    text: "灯灭了一盏。窗外天还没亮，街对面的招牌在玻璃上反着一点橙色的光。",
  },
];

export const CLEARS = ["res1", "c11", "c19", "c20", "quiet", "c34"];

const F = (s: number) => Math.round(s * FPS);

export const BLOCKS: Block[] = [
  // 白板右上角没擦干净的三个记号
  {
    kind: "row",
    at: "res1",
    align: "right",
    pin: "top-right",
    gap: 56,
    parts: [
      { latex: "C:\\;y^{2}=x^{3}-x", size: 30, color: "faint" },
      { latex: "\\operatorname{div}(f)=\\sum_{P} n_{P}P", size: 30, color: "faint" },
      { latex: "\\deg D", size: 30, color: "faint" },
    ],
  },
  {
    kind: "note",
    at: "c03",
    text: "取重数",
    size: 42,
    color: "accent",
    strike: true,
    strikeAt: "c05",
  },
  {
    kind: "note",
    at: "c06",
    text: "整数不能求导",
    size: 40,
    color: "chalk",
  },

  // θ 函数
  { kind: "math", at: "c11", latex: "\\theta^{(a)}(z_{0})", size: 64 },
  {
    kind: "note",
    at: "c13",
    text: "在 CM 点，归一化之后是整数",
    size: 34,
    color: "soft",
  },
  {
    kind: "note",
    at: "c15",
    text: "选错 θ：没有可除性",
    size: 38,
    color: "chalk",
  },

  // 双纽线
  { kind: "curve", at: "c19", size: 148, label: "\\mathbb{Q}(i)", align: "center" },
  { kind: "note", at: "c19", text: "lemniscate", size: 30, color: "faint", align: "center" },

  // pz 与 z^{p^2}
  {
    kind: "row",
    at: "c20",
    gap: 34,
    parts: [
      { latex: "pz", size: 36 },
      { latex: "\\longleftrightarrow", size: 30, color: "soft" },
      { latex: "z^{p^{2}}", size: 36, at: "pzdir" },
      {
        latex:
          "\\operatorname{coeff}(z^{p^{2}})\\in\\mathbb{Z}_{p}^{\\times},\\quad p\\mid\\operatorname{coeff}(z^{k})\\ (1\\le k<p^{2})",
        size: 17,
        color: "soft",
        at: "c21",
      },
    ],
  },

  // 权的账
  {
    kind: "row",
    at: "c23",
    gap: 58,
    parts: [
      { latex: "\\operatorname{wt}(z)=\\frac{1}{p^{2}-1}", size: 30 },
      { latex: "\\operatorname{wt}(z^{a})=\\frac{a}{p^{2}-1}", size: 30, delay: 96 },
    ],
  },
  {
    kind: "math",
    at: "c23",
    delay: 200,
    latex: "\\|z^{a}\\|^{2}=a!,\\qquad \\text{debt}=\\frac{a}{p-1}",
    size: 24,
  },
  {
    kind: "math",
    at: "c23",
    delay: 290,
    latex: "\\frac{a}{p-1}-\\frac{a}{p^{2}-1}=\\frac{ap}{p^{2}-1}",
    size: 24,
  },
  {
    kind: "math",
    at: "c23",
    delay: 360,
    latex: "p^{\\left\\lfloor ap/(p^{2}-1)\\right\\rfloor}",
    size: 32,
    color: "accent",
  },

  // 干净的一行
  {
    kind: "math",
    at: "quiet",
    latex: "p^{\\left\\lfloor \\frac{ap}{p^{2}-1}\\right\\rfloor}",
    size: 64,
    align: "center",
  },

  // 重数是次数
  { kind: "big", at: "c34", text: "重数", size: 124 },
  {
    kind: "note",
    at: "c39",
    text: "二阶",
    size: 62,
    color: "soft",
    strike: true,
    strikeAt: "strike1",
  },
  { kind: "note", at: "c41", text: "重数是次数", size: 44, color: "chalk" },
];

/** cue → 场景内起始帧 */
export const CUE_FRAME: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let t = 0;
  for (const c of CUES) {
    out[c.id] = t;
    t += Math.max(1, Math.round(c.dur * FPS));
  }
  return out;
})();

export const SCENE_FRAMES = (() => {
  const last = CUES[CUES.length - 1];
  return CUE_FRAME[last.id] + Math.max(1, Math.round(last.dur * FPS));
})();

export const CLEAR_FRAMES: number[] = CLEARS.map((id) => CUE_FRAME[id]);
