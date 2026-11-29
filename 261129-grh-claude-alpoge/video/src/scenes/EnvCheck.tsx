import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../theme";
import { MathDisplay } from "../components/Math";
import { LeanPanel } from "../components/LeanPanel";

/**
 * 环境自检：字体、公式、Lean 代码、配色。
 * 用 `npm run still` 渲染成一张 1920×1080 的静帧检查。
 */
export const EnvCheck: React.FC = () => {
  const frame = useCurrentFrame();
  const label: React.CSSProperties = {
    fontFamily: FONTS.mono,
    fontSize: 18,
    letterSpacing: "0.24em",
    color: "#6f6a5e",
    marginBottom: 10,
    textTransform: "uppercase",
  };

  return (
    <AbsoluteFill style={{ background: COLORS.room, color: COLORS.levent, padding: 64 }}>
      <div style={{ ...label, color: COLORS.accentSoft }}>env check · 环境自检</div>

      <div style={{ display: "flex", gap: 48 }}>
        <div style={{ flex: 1.1 }}>
          <div style={label}>对白 · serif</div>
          <div style={{ fontFamily: FONTS.serif, fontSize: 46, lineHeight: 1.6 }}>
            整数不能求导。张量积、自守形式、Chebyshev 的债。
          </div>
          <div style={{ ...label, marginTop: 28 }}>舞台指示 · serif, dim</div>
          <div style={{ fontFamily: FONTS.serif, fontSize: 26, color: COLORS.direction, lineHeight: 1.8 }}>
            （笔尖悬在白板上，离那个词一厘米。窗开了一条缝。）
          </div>
          <div style={{ ...label, marginTop: 28 }}>标注 · mono</div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 22, color: COLORS.chalkFaint, letterSpacing: "0.16em" }}>
            03:41 · NEW YORK · 纽约，一间借住的公寓
          </div>

          <div style={{ ...label, marginTop: 18 }}>数学黑体：Cambria Math / mono fallback</div>
          <div style={{ fontFamily: '"Cambria Math", serif', fontSize: 56, color: COLORS.levent }}>
            ℂ ℕ ℤ ℚ ℝ ∀ ∃ → ≠ ⟨⟩
          </div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 56, color: COLORS.levent }}>
            ℂ ℕ ℤ ℚ ℝ ∀ ∃ → ≠
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            <div style={{ fontFamily: '"Segoe UI Symbol"', fontSize: 120, color: COLORS.levent }}>
              ℂℕℤ
            </div>
            <div style={{ fontFamily: '"Cambria Math"', fontSize: 120, color: COLORS.levent }}>
              ℂℕℤ
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 120, color: COLORS.levent }}>ℂℕℤ</div>
          </div>

          <div style={{ ...label, marginTop: 36 }}>行间公式 · KaTeX display</div>
          <MathDisplay
            latex="G(X)=\sum_{n\le X}\Lambda(n)\left(\frac{X}{n}-1\right)-X\log X+(1+\gamma)X"
            size={38}
            color={COLORS.chalk}
          />
          <div style={{ marginTop: 18, display: "flex", gap: 34, alignItems: "baseline" }}>
            <MathDisplay latex="p^{\left\lfloor \frac{ap}{p^{2}-1}\right\rfloor}" size={34} color={COLORS.accent} />
            <MathDisplay latex="\mathbb{Q}(i),\ z^{p^{2}},\ a!\,/\,(p-1)" size={34} color={COLORS.chalkSoft} />
          </div>
        </div>

        <div style={{ flex: 0.9 }}>
          <div style={label}>Lean 4 · green on dark</div>
          <LeanPanel
            frame={frame}
            file="Statements.lean"
            fontSize={22}
            lines={[
              "import Mathlib",
              "",
              "def RiemannZetaZerosOnLine : Prop :=",
              "  ∀ s : ℂ, riemannZeta s = 0 →",
              "    s.re = 1 / 2",
            ]}
            caret={{ line: 4, after: 15 }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
