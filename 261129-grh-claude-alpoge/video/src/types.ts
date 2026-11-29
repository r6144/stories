export type Speaker = "CLAUDE" | "LEVENT" | "ARMSTRONG" | "SARNAK" | "BHARGAVA" | "BUCKMASTER" | "DARIO" | "同行";

export type ChalkColor = "chalk" | "soft" | "faint" | "accent" | "red";

export interface Cue {
  id: string;
  /** 时长（秒） */
  dur: number;
  who?: Speaker;
  /** 说话方式，剧本里的括号，如「画外，声音不高」 */
  note?: string;
  /** 对白，可含 $...$ 行内公式 */
  text?: string;
  /** 本 cue 是否开启/关闭屏幕（Lean）插入镜头 */
  lean?: "on" | "off";
  /** 本 cue 是否开启/关闭笔记纸插入镜头 */
  notebook?: "on" | "off";
  /** 本 cue 起清空白板 */
  clearBoard?: boolean;
  /** 光标是否冻结（「光标停住了」） */
  freezeCaret?: boolean;
}

export interface Direction {
  id: string;
  text: string;
  /** 从哪个 cue 开始（含） */
  from: string;
  /** 到哪个 cue 结束（含） */
  to: string;
}

interface BlockBase {
  /** 在哪个 cue 出现 */
  at: string;
  /** 额外延迟帧数 */
  delay?: number;
  align?: "left" | "right" | "center";
  /** 划掉的动作发生在哪个 cue */
  strikeAt?: string;
  /** 钉在白板的固定位置（不参与竖排） */
  pin?: "top-right";
}

export interface MathPart {
  latex: string;
  size?: number;
  color?: ChalkColor;
  at?: string;
  delay?: number;
  strike?: boolean;
}

export type Block =
  | (BlockBase & { kind: "math"; latex: string; size?: number; color?: ChalkColor; strike?: boolean })
  | (BlockBase & {
      kind: "note";
      text: string;
      size?: number;
      color?: ChalkColor;
      strike?: boolean;
      font?: "serif" | "hand";
      tracking?: number;
    })
  | (BlockBase & { kind: "row"; parts: MathPart[]; gap?: number })
  | (BlockBase & { kind: "curve"; size?: number; label?: string })
  | (BlockBase & { kind: "big"; text: string; size?: number; underline?: boolean })
  | (BlockBase & { kind: "gap"; h: number });

export interface SceneData {
  cues: Cue[];
  directions: Direction[];
  blocks: Block[];
  clears: string[];
}
