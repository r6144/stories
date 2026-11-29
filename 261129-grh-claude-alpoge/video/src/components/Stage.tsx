import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "../theme";

/**
 * 屋子。几乎全黑，光只从两处来：白板，和窗外。
 * lamp: 灯的亮度（「灯灭了一盏」时压到 0.55）
 * dawn: 天亮前的橙光（「街对面的招牌反着一点橙色的光」）
 * fade: 整帧压黑
 */
export const Stage: React.FC<{ lamp?: number; dawn?: number; fade?: number }> = ({
  lamp = 1,
  dawn = 0,
  fade = 0,
}) => (
  <>
    <AbsoluteFill
      style={{
        background: `linear-gradient(158deg, ${COLORS.roomMid} 0%, ${COLORS.room} 58%, #090b10 100%)`,
      }}
    />

    {/* 屋里那盏灯在墙上打出的暖色 */}
    <AbsoluteFill
      style={{
        background: `radial-gradient(1150px 760px at 62% 4%, rgba(196,134,66,${0.16 * lamp}) 0%, rgba(160,110,60,${0.05 * lamp}) 45%, transparent 72%)`,
      }}
    />

    {/* 地面方向的冷光 */}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(900px 520px at 8% 108%, rgba(72,92,132,0.13) 0%, transparent 70%)",
      }}
    />

    {/* 左缘：窗缝漏进来的夜光 */}
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, rgba(96,120,164,0.20) 0px, rgba(80,100,140,0.06) 42px, transparent 92px)",
        opacity: 0.9,
      }}
    />

    {/* 街对面招牌的橙色反光 */}
    {dawn > 0.001 && (
      <AbsoluteFill style={{ opacity: dawn }}>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 120,
            width: 210,
            height: 640,
            background:
              "linear-gradient(270deg, rgba(232,150,70,0.34) 0%, rgba(210,130,58,0.13) 45%, transparent 100%)",
            filter: "blur(14px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 74,
            top: 210,
            width: 26,
            height: 380,
            borderRadius: 3,
            background: "rgba(255,176,96,0.5)",
            filter: "blur(10px)",
          }}
        />
      </AbsoluteFill>
    )}

    {/* 暗角 */}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 78% 68% at 50% 44%, transparent 38%, rgba(0,0,0,0.42) 78%, rgba(0,0,0,0.72) 100%)",
      }}
    />

    {/* 极轻的胶片颗粒（静态图案，逐帧不变，避免混合模式带来的合成开销） */}
    <AbsoluteFill
      style={{
        background:
          "repeating-linear-gradient(0deg, rgba(255,255,255,0.011) 0px, rgba(255,255,255,0.011) 1px, transparent 1px, transparent 3px)",
      }}
    />

    {fade > 0 && <AbsoluteFill style={{ background: "#000", opacity: fade }} />}
  </>
);
