import katex from "katex";

const cache = new Map<string, string>();

/** 把 LaTeX 渲染成 HTML 字符串，带跨帧缓存（同一帧里同一公式只解析一次）。 */
export function texToHtml(latex: string, display: boolean): string {
  const key = `${display ? "D" : "I"}:${latex}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const html = katex.renderToString(latex, {
    displayMode: display,
    throwOnError: false,
    output: "html",
    strict: false,
    trust: false,
  });
  cache.set(key, html);
  return html;
}

export type RichSegment = { kind: "text"; value: string } | { kind: "math"; value: string };

/**
 * 把对白按 $...$ 切成文本与行内公式。
 * 剧本里的公式很少，切分只处理不跨段落的单层 $。
 */
export function parseRich(text: string): RichSegment[] {
  const out: RichSegment[] = [];
  let buf = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "$") {
      const end = text.indexOf("$", i + 1);
      if (end > i + 1) {
        if (buf) {
          out.push({ kind: "text", value: buf });
          buf = "";
        }
        out.push({ kind: "math", value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    buf += text[i];
    i += 1;
  }
  if (buf) out.push({ kind: "text", value: buf });
  return out;
}
