export type LeanTokenKind = "kw" | "type" | "tactic" | "num" | "str" | "com" | "op" | "id" | "ws";

export interface LeanToken {
  text: string;
  kind: LeanTokenKind;
  start: number;
}

const KEYWORDS = new Set([
  "import",
  "open",
  "namespace",
  "end",
  "def",
  "theorem",
  "lemma",
  "example",
  "by",
  "fun",
  "let",
  "in",
  "have",
  "show",
  "from",
  "at",
  "if",
  "then",
  "else",
  "match",
  "with",
  "deriving",
  "instance",
  "class",
  "structure",
  "variable",
  "universe",
  "noncomputable",
  "private",
  "protected",
  "section",
  "omit",
  "include",
  "set_option",
  "attribute",
  "where",
  "do",
  "return",
  "sorry",
  "admit",
  "Type",
  "Prop",
  "Sort",
]);

const TACTICS = new Set([
  "intro",
  "intros",
  "exact",
  "apply",
  "simp",
  "simpa",
  "rw",
  "rwa",
  "ring",
  "norm_num",
  "linarith",
  "nlinarith",
  "calc",
  "haveI",
  "constructor",
  "cases",
  "rcases",
  "obtain",
  "use",
  "refine",
  "convert",
  "field_simp",
  "positivity",
  "norm_cast",
  "push_cast",
  "ext",
  "funext",
  "induction",
  "revert",
  "specialize",
  "trans",
  "assumption",
  "contradiction",
  "exfalso",
  "by_contra",
  "decide",
  "native_decide",
  "omega",
  "aesop",
  "grind",
  "sorry",
]);

const TYPE_LATIN = new Set(["Nat", "Int", "Real", "Complex", "Set", "List", "Finset", "Function", "Option", "Subtype"]);

export const UNICODE_TYPE = new Set(["ℂ", "ℕ", "ℤ", "ℚ", "ℝ", "𝔽"]);

const classify = (w: string): LeanTokenKind => {
  if (TACTICS.has(w)) return "tactic";
  if (KEYWORDS.has(w)) return "kw";
  if (TYPE_LATIN.has(w)) return "type";
  if (/^[A-Z]/.test(w)) return "type";
  return "id";
};

/**
 * 极简 Lean 4 词法着色。
 * 只为画面服务：不做语法分析，认得关键字、策略、类型名、数字、字符串、注释即可。
 */
export function tokenizeLean(line: string): LeanToken[] {
  const toks: LeanToken[] = [];
  const push = (text: string, kind: LeanTokenKind, start: number) => toks.push({ text, kind, start });
  let i = 0;
  while (i < line.length) {
    const ch = line[i];
    if (ch === "-" && line[i + 1] === "-") {
      push(line.slice(i), "com", i);
      break;
    }
    if (/\s/.test(ch)) {
      let j = i;
      while (j < line.length && /\s/.test(line[j])) j += 1;
      push(line.slice(i, j), "ws", i);
      i = j;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') j += 1;
      j = Math.min(j + 1, line.length);
      push(line.slice(i, j), "str", i);
      i = j;
      continue;
    }
    if (/[A-Za-z_\u00C0-\u024F]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_'!?\u00C0-\u024F]/.test(line[j])) j += 1;
      const w = line.slice(i, j);
      push(w, classify(w), i);
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < line.length && /[0-9]/.test(line[j])) j += 1;
      push(line.slice(i, j), "num", i);
      i = j;
      continue;
    }
    if (UNICODE_TYPE.has(ch)) {
      push(ch, "type", i);
      i += 1;
      continue;
    }
    const two = line.slice(i, i + 2);
    if ([":=", "->", "<-", "=>", "..", "∷", "⟨⟩"].includes(two)) {
      push(two, "op", i);
      i += 2;
      continue;
    }
    push(ch, "op", i);
    i += 1;
  }
  return toks;
}
