import React from "react";
import { Easing, interpolate } from "remotion";
import { COLORS, FONTS } from "../theme";
import { MathDisplay } from "./Math";
import type { Block, ChalkColor, MathPart } from "../types";

const CHALK: Record<ChalkColor, string> = {
  chalk: COLORS.chalk,
  soft: COLORS.chalkSoft,
  faint: COLORS.chalkFaint,
  accent: COLORS.accent,
  red: COLORS.red,
};

export interface BoardItem {
  block: Block;
  atFrame: number;
}

const enter = (frame: number, at: number) => {
  const t = interpolate(frame, [at, at + 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return {
    opacity: t,
    transform: `translateY(${(1 - t) * 12}px)`,
  } as React.CSSProperties;
};

const Strike: React.FC<{ at: number; frame: number; color?: string }> = ({
  at,
  frame,
  color = COLORS.red,
}) => {
  const p = interpolate(frame, [at, at + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <span
      style={{
        position: "absolute",
        left: -4,
        top: "54%",
        width: `${p * 104}%`,
        height: 3,
        background: color,
        opacity: 0.82,
        borderRadius: 2,
        transform: "rotate(-0.7deg)",
      }}
    />
  );
};

/** 双纽线：两个环在原点交错（lemniscate of Bernoulli）。 */
const LEMNISCATE: string = (() => {
  const pts: string[] = [];
  const N = 260;
  for (let i = 0; i <= N; i += 1) {
    const t = -Math.PI / 2 + (i / N) * 2 * Math.PI;
    const s = Math.sin(t);
    const c = Math.cos(t);
    const d = 1 + s * s;
    const x = c / d;
    const y = (s * c) / d;
    pts.push(`${i === 0 ? "M" : "L"}${(x * 150).toFixed(2)},${(-y * 150).toFixed(2)}`);
  }
  return `${pts.join(" ")} Z`;
})();

const Curve: React.FC<{ frame: number; at: number; size?: number; label?: string }> = ({
  frame,
  at,
  size = 132,
  label,
}) => {
  const p = interpolate(frame, [at + 4, at + 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const len = 760;
  const stroke = COLORS.chalk;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
      <svg width={size * 2.3} height={size * 1.15} viewBox="-180 -92 360 184">
        <path
          d={LEMNISCATE}
          fill="none"
          stroke={stroke}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - p)}
          opacity={0.92}
        />
        <path
          d={LEMNISCATE}
          fill="none"
          stroke={stroke}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - p)}
          opacity={0.07}
        />
        <path d="M-8,-4 L8,4 M8,-4 L-8,4" stroke={stroke} strokeWidth={1.4} opacity={0.5 * p} />
      </svg>
      {label && (
        <MathDisplay latex={label} size={44} color={COLORS.chalkSoft} />
      )}
    </div>
  );
};

const PartView: React.FC<{
  part: MathPart;
  frame: number;
  defaultAt: number;
  frameOf: Record<string, number>;
}> = ({ part, frame, defaultAt, frameOf }) => {
  const at = (part.at !== undefined ? frameOf[part.at] : undefined) ?? defaultAt;
  const anim = enter(frame, at + (part.delay ?? 0));
  return (
    <span style={{ position: "relative", display: "inline-block", ...anim }}>
      <MathDisplay latex={part.latex} size={part.size ?? 40} color={CHALK[part.color ?? "chalk"]} />
      {part.strike && <Strike at={at + (part.delay ?? 0) + 8} frame={frame} />}
    </span>
  );
};

const alignSelfFor = (align?: "left" | "right" | "center"): React.CSSProperties["alignSelf"] =>
  align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";

const BlockView: React.FC<{
  block: Block;
  at: number;
  frame: number;
  frameOf: Record<string, number>;
}> = ({ block, at, frame, frameOf }) => {
  const at0 = at + (block.delay ?? 0);
  const anim = enter(frame, at0);
  const strikeFrame = block.strikeAt ? (frameOf[block.strikeAt] ?? at0 + 8) : at0 + 8;

  if (block.kind === "gap") return <div style={{ height: block.h }} />;

  if (block.kind === "curve") {
    return (
      <div style={{ ...anim, alignSelf: alignSelfFor(block.align) }}>
        <Curve frame={frame} at={at0} size={block.size} label={block.label} />
      </div>
    );
  }

  if (block.kind === "big") {
    const p = interpolate(frame, [at0 + 8, at0 + 26], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          ...anim,
          position: "relative",
          display: "inline-block",
          alignSelf: alignSelfFor(block.align),
          transform: `translateY(${(1 - p) * 12}px) scale(${0.965 + p * 0.035})`,
          transformOrigin: "left center",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.serif,
            fontSize: block.size ?? 148,
            fontWeight: 500,
            letterSpacing: "0.08em",
            color: COLORS.chalk,
            lineHeight: 1.1,
          }}
        >
          {block.text}
        </span>
        {block.underline !== false && (
          <span
            style={{
              position: "absolute",
              left: -6,
              bottom: -10,
              width: `${p * 106}%`,
              height: 5,
              background: COLORS.chalk,
              opacity: 0.85,
              transform: "rotate(-0.5deg)",
              borderRadius: 3,
            }}
          />
        )}
      </div>
    );
  }

  if (block.kind === "row") {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: block.gap ?? 46,
          alignSelf: alignSelfFor(block.align),
          ...anim,
        }}
      >
        {block.parts.map((part, i) => (
          <PartView key={i} part={part} frame={frame} defaultAt={at0} frameOf={frameOf} />
        ))}
      </div>
    );
  }

  if (block.kind === "note") {
    const color = CHALK[block.color ?? "chalk"];
    return (
      <div
        style={{
          ...anim,
          position: "relative",
          display: "inline-block",
          alignSelf: alignSelfFor(block.align),
          fontFamily: block.font === "hand" ? '"KaiTi", "楷体", "STKaiti", serif' : FONTS.serif,
          fontSize: block.size ?? 34,
          color,
          letterSpacing: block.tracking ?? "0.02em",
          lineHeight: 1.55,
          whiteSpace: "pre",
        }}
      >
        {block.text}
        {block.strike && <Strike at={strikeFrame} frame={frame} />}
      </div>
    );
  }

  // math
  const color = CHALK[block.color ?? "chalk"];
  return (
    <div
      style={{
        ...anim,
        position: "relative",
        display: "inline-block",
        alignSelf: alignSelfFor(block.align),
      }}
    >
      <MathDisplay latex={block.latex} size={block.size ?? 40} color={color} />
      {block.strike && <Strike at={strikeFrame} frame={frame} />}
    </div>
  );
};

export const Board: React.FC<{
  items: BoardItem[];
  frame: number;
  frameOf: Record<string, number>;
  dim?: number;
  push?: number;
}> = ({ items, frame, frameOf, dim = 1, push = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 120,
      top: 146,
      width: 1680,
      height: 580,
      transform: `rotate(-0.4deg) scale(${push})`,
      transformOrigin: "50% 60%",
      borderRadius: 5,
      background: "linear-gradient(158deg, #ece7db 0%, #e7e1d3 52%, #ded7c6 100%)",
      boxShadow:
        "0 0 0 1px rgba(255,255,255,0.35), 0 0 0 7px rgba(24,22,18,0.55), 0 26px 60px rgba(0,0,0,0.6)",
      overflow: "hidden",
      opacity: dim,
    }}
  >
    {/* 擦过的痕迹 */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(560px 260px at 78% 6%, rgba(120,116,104,0.10) 0%, transparent 68%), radial-gradient(700px 300px at 26% 96%, rgba(120,116,104,0.08) 0%, transparent 70%)",
      }}
    />
    {/* 高光 */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(112deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.14) 18%, transparent 42%)",
        opacity: 0.7,
      }}
    />
    {/* 白板槽 */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 9,
        background: "linear-gradient(180deg, rgba(120,114,100,0.35), rgba(90,86,76,0.15))",
      }}
    />

    <div
      style={{
        position: "relative",
        height: "100%",
        padding: "20px 56px 18px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        justifyContent: "center",
      }}
    >
      {items
        .filter((item) => !item.block.pin)
        .map((item, i) => (
          <BlockView
            key={i}
            block={item.block}
            at={item.atFrame}
            frame={frame}
            frameOf={frameOf}
          />
        ))}
    </div>

    {/* 钉在角上的旧式子 */}
    <div
      style={{
        position: "absolute",
        top: 30,
        right: 54,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 10,
      }}
    >
      {items
        .filter((item) => item.block.pin)
        .map((item, i) => (
          <BlockView
            key={i}
            block={item.block}
            at={item.atFrame}
            frame={frame}
            frameOf={frameOf}
          />
        ))}
    </div>
  </div>
);
