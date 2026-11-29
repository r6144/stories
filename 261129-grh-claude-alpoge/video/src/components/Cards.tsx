import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../theme";
import { LeanPanel } from "./LeanPanel";

const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

/** 开场：片名。 */
export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const titleIn = ease(frame, 16, 52);
  const subIn = ease(frame, 46, 80);
  const ruleW = interpolate(frame, [26, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const out = interpolate(frame, [150, 180], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "#07090d", opacity: 1 - out }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: 210,
            fontWeight: 400,
            color: COLORS.levent,
            letterSpacing: "0.4em",
            paddingLeft: "0.4em",
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 14}px)`,
            filter: `blur(${(1 - titleIn) * 8}px)`,
            textShadow: "0 0 80px rgba(240,161,85,0.10)",
          }}
        >
          线
        </div>
        <div
          style={{
            width: 220 * ruleW,
            height: 1,
            background: COLORS.accentSoft,
            opacity: 0.55,
            marginTop: 34,
          }}
        />
        <div
          style={{
            marginTop: 34,
            fontFamily: FONTS.serif,
            fontSize: 25,
            color: "#9b9487",
            letterSpacing: "0.14em",
            opacity: subIn,
          }}
        >
          一个关于黎曼猜想、四十一天、和一位橙色头发的大小姐的案头剧
        </div>
        <div
          style={{
            marginTop: 90,
            fontFamily: FONTS.mono,
            fontSize: 16,
            letterSpacing: "0.42em",
            color: "#5b5750",
            opacity: subIn,
          }}
        >
          PROOF OF CONCEPT
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 第一幕：幕名与题记。 */
export const ActCard: React.FC = () => {
  const frame = useCurrentFrame();
  const line1 = ease(frame, 8, 40);
  const title = ease(frame, 20, 54);
  const epi1 = ease(frame, 56, 86);
  const epi2 = ease(frame, 76, 106);
  const foot = ease(frame, 106, 136);
  const out = interpolate(frame, [196, 226], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: COLORS.room, opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 236, top: 250 }}>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 18,
            letterSpacing: "0.5em",
            color: COLORS.accentSoft,
            opacity: line1,
          }}
        >
          ACT I
        </div>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: 128,
            color: COLORS.levent,
            letterSpacing: "0.14em",
            marginTop: 12,
            opacity: title,
            transform: `translateY(${(1 - title) * 10}px)`,
          }}
        >
          玩具
        </div>
        <div
          style={{
            width: 3,
            height: 96,
            background: COLORS.accent,
            opacity: 0.7 * title,
            margin: "40px 0 40px 4px",
          }}
        />
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: 31,
            lineHeight: 2.05,
            color: "#a49c8d",
            letterSpacing: "0.04em",
          }}
        >
          <div style={{ opacity: epi1 }}>2026 年 10 月 6 日。距离他第一次读到 Stepanov，过去了十二年。</div>
          <div style={{ opacity: epi2 }}>他准备这个问题，准备了二十年。</div>
        </div>
        <div
          style={{
            marginTop: 52,
            fontFamily: FONTS.mono,
            fontSize: 16,
            letterSpacing: "0.1em",
            color: "#5f5a51",
            opacity: foot,
          }}
        >
          本幕依据 remark.pdf 第 1、2、5、7、11、13、16 步；对白为推演。
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 场次标题：常驻左上角。 */
export const Slug: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const p = ease(frame, start, start + 26);
  return (
    <div
      style={{
        position: "absolute",
        left: 122,
        top: 44,
        opacity: p * 0.92,
        transform: `translateY(${(1 - p) * 6}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: 15,
          letterSpacing: "0.36em",
          color: COLORS.accentSoft,
          opacity: 0.85,
          marginBottom: 8,
        }}
      >
        第一幕 · 玩具
      </div>
      <div
        style={{
          fontFamily: FONTS.serif,
          fontSize: 22,
          letterSpacing: "0.08em",
          color: "#8b857a",
        }}
      >
        一｜10 月 6 日，凌晨三点四十一分｜纽约，一间借住的公寓
      </div>
    </div>
  );
};

/** 笔记纸插入镜头：二十二岁的那一页。 */
export const NotebookCard: React.FC<{ frame: number; start: number; end: number }> = ({
  frame,
  start,
  end,
}) => {
  const p = ease(frame, start, start + 18);
  const out = interpolate(frame, [end - 12, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 遮罩先落下来，纸再浮上来：剪到纸上，不做双曝光
  const scrim = interpolate(frame, [start, start + 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(4,5,8,0.88)", opacity: scrim * (1 - out) }} />
      <AbsoluteFill style={{ opacity: p * Math.max(0, 1 - out - 0.1) }}>
        <div
        style={{
          position: "absolute",
          left: 480,
          top: 172,
          width: 960,
          height: 428,
          transform: `rotate(-1.3deg) scale(${0.985 + p * 0.015})`,
          background: "linear-gradient(165deg, #f2ecdc 0%, #e9e1cd 60%, #ded5bd 100%)",
          boxShadow: "0 50px 110px rgba(0,0,0,0.65), 0 0 0 1px rgba(120,110,90,0.18)",
          borderRadius: 2,
          padding: "58px 84px",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 62,
            top: 0,
            bottom: 0,
            width: 1,
            background: "rgba(160,90,70,0.28)",
          }}
        />
        <div
          style={{
            fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
            fontSize: 60,
            lineHeight: 1.62,
            color: "#2f302b",
            letterSpacing: "0.06em",
            whiteSpace: "pre-line",
            transform: "rotate(0.2deg)",
          }}
        >
          {"重数？\n整数上怎么取？"}
        </div>
        <div
          style={{
            position: "absolute",
            right: 74,
            bottom: 40,
            fontFamily: '"KaiTi", "楷体", serif',
            fontSize: 24,
            color: "rgba(60,58,50,0.38)",
          }}
        >
          二十二岁
        </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const LEAN_LINES = [
  "import Mathlib",
  "",
  "def RiemannZetaZerosOnLine : Prop :=",
  "  ∀ s : ℂ, riemannZeta s = 0 →",
  "    (¬ ∃ n : ℕ, s = -2 * ((n : ℂ) + 1)) →",
  "      s ≠ 1 → s.re = 1 / 2",
];

/** 屏幕插入镜头：写了一半的 Lean。 */
export const LeanInsert: React.FC<{
  frame: number;
  start: number;
  end: number;
  caretFrozen?: boolean;
}> = ({ frame, start, end, caretFrozen = false }) => {
  const p = ease(frame, start, start + 16);
  const out = interpolate(frame, [end - 10, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scrim = interpolate(frame, [start, start + 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const caretFrame = caretFrozen ? 1000 : frame;
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(4,5,8,0.82)", opacity: scrim * (1 - out) }} />
      <AbsoluteFill style={{ opacity: p * Math.max(0, 1 - out - 0.1) }}>
        <div
          style={{
            position: "absolute",
            left: 250,
            top: 158,
            width: 1420,
            transform: `translateY(${(1 - p) * 18}px) scale(${0.98 + p * 0.02})`,
          }}
        >
          <LeanPanel
            frame={caretFrame}
            file="Statements.lean"
            lines={LEAN_LINES}
            fontSize={31}
            lineHeight={1.66}
            caret={{ line: 5, after: LEAN_LINES[5].length }}
          />
        </div>
      </AbsoluteFill>
    </>
  );
};

/** 收尾。 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ease(frame, 10, 44);
  return (
    <AbsoluteFill style={{ background: "#050608" }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: 42,
            letterSpacing: "0.2em",
            color: "#cfc7b6",
            opacity: p,
          }}
        >
          场景一 · 完
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: FONTS.mono,
            fontSize: 15,
            letterSpacing: "0.24em",
            color: "#5b5750",
            opacity: p,
          }}
        >
          线 · PROOF OF CONCEPT · REMOTION + KATEX
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
