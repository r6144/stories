import React from "react";
import { COLORS, FONTS } from "../theme";
import { texToHtml } from "../lib/latex";

/** 行间公式（KaTeX display mode）。外层 fontSize 决定缩放。 */
export const MathDisplay: React.FC<{
  latex: string;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ latex, size = 44, color = COLORS.chalk, style }) => (
  <span
    style={{
      display: "inline-block",
      fontSize: size,
      color,
      fontFamily: FONTS.math,
      lineHeight: 1.2,
      ...style,
    }}
    dangerouslySetInnerHTML={{ __html: texToHtml(latex, true) }}
  />
);

/** 行内公式（随对白字号缩放）。 */
export const MathInline: React.FC<{ latex: string; size?: number }> = ({ latex, size }) => (
  <span
    style={{
      display: "inline-block",
      fontSize: size,
      fontFamily: FONTS.math,
      verticalAlign: "baseline",
      padding: "0 0.08em",
    }}
    dangerouslySetInnerHTML={{ __html: texToHtml(latex, false) }}
  />
);

/** 句末标点跟随公式，避免「。」被挤到行首。 */
const CLOSING_PUNCT = "，。；：、）」』】！？,.;:)%";

/** 一段可能含 $公式$ 的文本。 */
export const RichText: React.FC<{ text: string; size?: number }> = ({ text, size }) => {
  const parts: React.ReactNode[] = [];
  let buf = "";
  let key = 0;
  let i = 0;
  const flush = () => {
    if (buf) {
      parts.push(<React.Fragment key={key++}>{buf}</React.Fragment>);
      buf = "";
    }
  };
  while (i < text.length) {
    if (text[i] === "$") {
      const end = text.indexOf("$", i + 1);
      if (end > i + 1) {
        flush();
        let after = "";
        let next = end + 1;
        if (next < text.length && CLOSING_PUNCT.includes(text[next])) {
          after = text[next];
          next += 1;
        }
        parts.push(
          <span key={key++} style={{ whiteSpace: "nowrap" }}>
            <MathInline latex={text.slice(i + 1, end)} size={size} />
            {after}
          </span>,
        );
        i = next;
        continue;
      }
    }
    buf += text[i];
    i += 1;
  }
  flush();
  return <>{parts}</>;
};
