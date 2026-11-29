import React from "react";
import { COLORS, FONTS } from "../theme";
import { tokenizeLean, LeanTokenKind, UNICODE_TYPE } from "../lib/lean";

/** 数学黑体字母在等宽字体里常缺字，交给 Cambria Math。 */
const fontFor = (kind: LeanTokenKind, text: string): string | undefined =>
  kind === "type" && UNICODE_TYPE.has(text) ? '"Cambria Math", serif' : undefined;

const KIND_COLOR: Record<LeanTokenKind, string> = {
  kw: COLORS.leanKeyword,
  type: COLORS.leanType,
  tactic: COLORS.leanTactic,
  num: COLORS.leanNumber,
  str: COLORS.leanString,
  com: COLORS.leanComment,
  op: COLORS.leanText,
  id: COLORS.leanText,
  ws: COLORS.leanText,
};

export interface LeanPanelProps {
  lines: string[];
  file?: string;
  /** 光标：第几行（0 起）、该行第几个字符之后 */
  caret?: { line: number; after: number };
  frame: number;
  fontSize?: number;
  lineHeight?: number;
  showLineNumbers?: boolean;
  style?: React.CSSProperties;
}

const Caret: React.FC<{ on: boolean; size: number }> = ({ on, size }) => (
  <span
    style={{
      display: "inline-block",
      width: Math.round(size * 0.42),
      height: Math.round(size * 1.18),
      marginLeft: 2,
      verticalAlign: "text-bottom",
      background: COLORS.green,
      opacity: on ? 0.95 : 0,
      boxShadow: on ? `0 0 14px ${COLORS.green}` : "none",
    }}
  />
);

/** 一块“屏幕”：Lean 代码，绿底白字，左上角文件名。 */
export const LeanPanel: React.FC<LeanPanelProps> = ({
  lines,
  file,
  caret,
  frame,
  fontSize = 26,
  lineHeight = 1.72,
  showLineNumbers = true,
  style,
}) => {
  const caretOn = Math.floor(frame / 13) % 2 === 0;
  const padTop = fontSize * 0.9;

  return (
    <div
      style={{
        background: COLORS.leanBg,
        border: "1px solid #1d3326",
        borderRadius: 10,
        boxShadow: "0 40px 80px rgba(0,0,0,0.55), 0 0 60px rgba(90,200,120,0.06)",
        overflow: "hidden",
        fontFamily: FONTS.mono,
        ...style,
      }}
    >
      <div
        style={{
          height: fontSize * 2.1,
          background: COLORS.leanTop,
          borderBottom: "1px solid #17281c",
          display: "flex",
          alignItems: "center",
          padding: `0 ${fontSize * 0.9}px`,
          gap: fontSize * 0.6,
          color: COLORS.leanDim,
          fontSize: fontSize * 0.62,
          letterSpacing: "0.12em",
        }}
      >
        <span style={{ display: "inline-flex", gap: fontSize * 0.3 }}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{
                width: fontSize * 0.32,
                height: fontSize * 0.32,
                borderRadius: 999,
                background: i === 0 ? "#3a2a22" : "#22301f",
              }}
            />
          ))}
        </span>
        <span>{file ?? "Main.lean"}</span>
      </div>

      <div
        style={{
          padding: `${padTop}px ${fontSize * 1.1}px ${fontSize * 1.4}px`,
          display: "flex",
        }}
      >
        {showLineNumbers && (
          <div
            style={{
              color: "#33503a",
              fontSize,
              lineHeight,
              textAlign: "right",
              paddingRight: fontSize * 0.9,
              userSelect: "none",
            }}
          >
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
        )}
        <div style={{ fontSize, lineHeight, whiteSpace: "pre" }}>
          {lines.map((line, li) => {
            const toks = tokenizeLean(line);
            const caretHere = caret?.line === li;
            const nodes: React.ReactNode[] = [];
            let placed = !caretHere;
            let col = 0;
            toks.forEach((t, ti) => {
              if (!placed && caretHere) {
                const at = caret!.after;
                if (at <= t.start) {
                  nodes.push(<Caret key={`c${li}`} on={caretOn} size={fontSize} />);
                  placed = true;
                } else if (at < t.start + t.text.length) {
                  const cut = at - t.start;
                  nodes.push(
                    <span
                      key={`${ti}a`}
                      style={{ color: KIND_COLOR[t.kind], fontFamily: fontFor(t.kind, t.text) }}
                    >
                      {t.text.slice(0, cut)}
                    </span>,
                  );
                  nodes.push(<Caret key={`c${li}`} on={caretOn} size={fontSize} />);
                  nodes.push(
                    <span
                      key={`${ti}b`}
                      style={{ color: KIND_COLOR[t.kind], fontFamily: fontFor(t.kind, t.text) }}
                    >
                      {t.text.slice(cut)}
                    </span>,
                  );
                  placed = true;
                  col += t.text.length;
                  return;
                }
              }
              col += t.text.length;
              nodes.push(
                <span
                  key={ti}
                  style={{ color: KIND_COLOR[t.kind], fontFamily: fontFor(t.kind, t.text) }}
                >
                  {t.text}
                </span>,
              );
            });
            if (!placed) nodes.push(<Caret key={`c${li}`} on={caretOn} size={fontSize} />);
            return <div key={li}>{nodes.length ? nodes : "\u00a0"}</div>;
          })}
        </div>
      </div>
    </div>
  );
};
