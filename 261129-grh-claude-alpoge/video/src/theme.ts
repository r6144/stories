/**
 * 《线》视觉基调
 * 夜里的屋子：几乎是黑的，唯一亮着的是那块白板。
 * 对白用衬线（书、纸、案头剧），标注用等宽（时间、日期、代码）。
 */

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const COLORS = {
  // 房间
  room: "#07090d",
  roomMid: "#0c1017",
  roomLift: "#141a26",
  // 白板
  paper: "#e9e4d8",
  paperEdge: "#d6d0c1",
  paperShade: "#cfc8b6",
  // 粉笔字
  chalk: "#23262b",
  chalkSoft: "#55585c",
  chalkFaint: "#8c8b83",
  // 光
  accent: "#b9772b",
  accentSoft: "#d89a54",
  amberGlow: "rgba(214, 150, 74, 0.5)",
  // 人物
  claude: "#f0a155",
  levent: "#efe9dc",
  other: "#c9c2b2",
  // 旁白 / 舞台指示
  direction: "#8f8a7f",
  // 代码（绿底白字）
  leanBg: "#0a1710",
  leanTop: "#0d1f16",
  leanLine: "#17281c",
  leanText: "#d7e6d6",
  leanDim: "#6e8a70",
  leanComment: "#5d7a60",
  leanKeyword: "#f0c674",
  leanType: "#8fe3c0",
  leanTactic: "#b5d98f",
  leanNumber: "#e8b87a",
  leanString: "#d9a05b",
  green: "#7be38b",
  red: "#a8402f",
} as const;

export const FONTS = {
  // Windows 上已安装 Noto Serif CJK SC；KaTeX 自带 Computer Modern 类字体。
  serif: '"Noto Serif CJK SC", "Source Han Serif SC", "Songti SC", serif',
  sans: '"Noto Sans CJK SC", "Microsoft YaHei", sans-serif',
  mono: '"Noto Sans Mono CJK SC", Consolas, "Courier New", monospace',
  math: 'KaTeX_Main, "Times New Roman", serif',
} as const;

/** 秒 → 帧 */
export const sec = (s: number) => Math.round(s * FPS);
