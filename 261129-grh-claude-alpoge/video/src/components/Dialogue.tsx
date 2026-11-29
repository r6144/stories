import React from "react";
import { Easing, interpolate } from "remotion";
import { COLORS, FONTS } from "../theme";
import { RichText } from "./Math";
import type { Speaker } from "../types";

const SPEAKER_COLOR: Record<Speaker, string> = {
  CLAUDE: COLORS.claude,
  LEVENT: COLORS.levent,
  ARMSTRONG: COLORS.other,
  SARNAK: COLORS.other,
  BHARGAVA: COLORS.other,
  BUCKMASTER: COLORS.other,
  DARIO: COLORS.other,
  同行: COLORS.other,
};

const ramp = (frame: number, start: number, end: number) => {
  const inP = interpolate(frame, [start, start + 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const outP = interpolate(frame, [end - 9, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { inP, outP };
};

/** 一句对白。 */
export const DialogueLine: React.FC<{
  who: Speaker;
  note?: string;
  text: string;
  frame: number;
  start: number;
  end: number;
}> = ({ who, note, text, frame, start, end }) => {
  const { inP, outP } = ramp(frame, start, end);
  const color = SPEAKER_COLOR[who];
  // 长句压字号，保证整段留在画面里
  const plain = text.replace(/\$[^$]*\$/g, "00");
  const size = plain.length > 78 ? 45 : plain.length > 48 ? 49 : 54;
  return (
    <div
      style={{
        opacity: inP * (1 - outP),
        transform: `translateY(${(1 - inP) * 16 - outP * 6}px)`,
        display: "flex",
        gap: 26,
      }}
    >
      <div
        style={{
          width: 3,
          flex: "0 0 3px",
          background: color,
          opacity: 0.75,
          marginTop: 8,
          marginBottom: 8,
          borderRadius: 2,
        }}
      />
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginBottom: 12 }}>
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: 19,
              letterSpacing: "0.3em",
              color,
              opacity: 0.72,
            }}
          >
            {who}
          </span>
          {note && (
            <span
              style={{
                fontFamily: FONTS.serif,
                fontSize: 22,
                color,
                opacity: 0.42,
                letterSpacing: "0.03em",
              }}
            >
              （{note}）
            </span>
          )}
        </div>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: size,
            lineHeight: 1.52,
            color,
            letterSpacing: "0.012em",
            textShadow: `0 0 16px ${color}1a`,
          }}
        >
          <RichText text={text} size={size} />
        </div>
      </div>
    </div>
  );
};

/** 舞台指示：比对白更暗、更小，居中，像旁白。 */
export const DirectionLine: React.FC<{
  text: string;
  frame: number;
  start: number;
  end: number;
}> = ({ text, frame, start, end }) => {
  const { inP, outP } = ramp(frame, start, end);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 732,
        display: "flex",
        justifyContent: "center",
        opacity: inP * (1 - outP) * 0.95,
        transform: `translateY(${(1 - inP) * 8}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 1560,
          textAlign: "center",
          fontFamily: FONTS.serif,
          fontSize: 27,
          lineHeight: 1.68,
          color: COLORS.direction,
          letterSpacing: "0.055em",
        }}
      >
        （<RichText text={text} size={27} />）
      </div>
    </div>
  );
};
