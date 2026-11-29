import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Stage } from "../components/Stage";
import { Board, BoardItem } from "../components/Board";
import { DialogueLine, DirectionLine } from "../components/Dialogue";
import { TitleCard, ActCard, Slug, NotebookCard, LeanInsert, EndCard } from "../components/Cards";
import { BLOCKS, CUES, CUE_FRAME, CLEAR_FRAMES, DIRECTIONS, SCENE_FRAMES } from "../data/scene01";
import { FPS } from "../theme";

export const TITLE_FRAMES = 190;
export const ACT_FRAMES = 230;
export const SCENE_START = TITLE_FRAMES + ACT_FRAMES;
export const END_FRAMES = 130;
export const TOTAL_FRAMES = SCENE_START + SCENE_FRAMES + END_FRAMES;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const cueAt = (frame: number) => {
  let idx = 0;
  for (let i = 0; i < CUES.length; i += 1) {
    if (CUE_FRAME[CUES[i].id] <= frame) idx = i;
  }
  return idx;
};

const cueEnd = (id: string) => {
  const cue = CUES.find((c) => c.id === id)!;
  return CUE_FRAME[id] + Math.max(1, Math.round(cue.dur * FPS));
};

/** 找出某类开关（lean / notebook）当前所在的区间 */
const segmentsOf = (key: "lean" | "notebook") => {
  const segs: { start: number; end: number; frozen: boolean }[] = [];
  for (let i = 0; i < CUES.length; i += 1) {
    const cue = CUES[i];
    if (cue[key] !== "on") continue;
    let end = SCENE_FRAMES;
    for (let j = i + 1; j < CUES.length; j += 1) {
      if (CUES[j][key] === "off") {
        end = CUE_FRAME[CUES[j].id];
        break;
      }
    }
    segs.push({ start: CUE_FRAME[cue.id], end, frozen: !!cue.freezeCaret });
  }
  return segs;
};

const LEAN_SEGS = segmentsOf("lean");
const NOTEBOOK_SEGS = segmentsOf("notebook");

const SceneStage: React.FC = () => {
  const frame = useCurrentFrame();

  const idx = cueAt(frame);
  const cur = CUES[idx];
  const prevCue = idx > 0 ? CUES[idx - 1] : undefined;
  const start = CUE_FRAME[cur.id];
  const end = start + Math.max(1, Math.round(cur.dur * FPS));

  const items: BoardItem[] = BLOCKS.filter((b) => {
    const at = CUE_FRAME[b.at];
    if (at === undefined || at > frame) return false;
    const cleared = CLEAR_FRAMES.some((cf) => cf > at && cf <= frame);
    return !cleared;
  }).map((block) => ({ block, atFrame: CUE_FRAME[block.at] }));

  const activeDirection = DIRECTIONS.find((d) => {
    const from = CUE_FRAME[d.from];
    const to = cueEnd(d.to);
    return frame >= from && frame < to;
  });

  const leanSeg = LEAN_SEGS.find((s) => frame >= s.start && frame < s.end);
  const notebookSeg = NOTEBOOK_SEGS.find((s) => frame >= s.start && frame < s.end);

  const fadeInAt = (f: number, a: number) => interpolate(f, [a, a + 14], [0, 1], clamp);
  const fadeOutAt = (f: number, b: number) => interpolate(f, [b - 10, b], [1, 0], clamp);
  const leanI = leanSeg ? Math.min(fadeInAt(frame, leanSeg.start), fadeOutAt(frame, leanSeg.end)) : 0;
  const noteI = notebookSeg
    ? Math.min(fadeInAt(frame, notebookSeg.start), fadeOutAt(frame, notebookSeg.end))
    : 0;

  const dimLean = 1 - 0.88 * Math.min(1, leanI * 3);
  const dimNote = 1 - 0.96 * Math.min(1, noteI * 3);
  const dim = Math.min(dimLean, dimNote);
  const push = 1 + 0.014 * (frame / SCENE_FRAMES);

  const lampFrame = CUE_FRAME["lamp"];
  const lamp = interpolate(frame, [lampFrame, lampFrame + 18], [1, 0.6], clamp);
  const dawn = interpolate(frame, [lampFrame + 24, SCENE_FRAMES - 12], [0, 1], clamp);
  const fade =
    Math.max(
      interpolate(frame, [SCENE_FRAMES - 26, SCENE_FRAMES], [0, 1], clamp),
      1 - interpolate(frame, [0, 14], [0, 1], clamp),
    ) || 0;

  return (
    <AbsoluteFill>
      <Stage lamp={lamp} dawn={dawn} fade={fade} />
      <Board items={items} frame={frame} frameOf={CUE_FRAME} dim={dim} push={push} />
      <Slug frame={frame} start={0} />

      {leanSeg && (
        <LeanInsert
          frame={frame}
          start={leanSeg.start}
          end={leanSeg.end}
          caretFrozen={leanSeg.frozen}
        />
      )}
      {notebookSeg && (
        <NotebookCard frame={frame} start={notebookSeg.start} end={notebookSeg.end} />
      )}

      {activeDirection && (
        <DirectionLine
          text={activeDirection.text}
          frame={frame}
          start={CUE_FRAME[activeDirection.from]}
          end={cueEnd(activeDirection.to)}
        />
      )}

      {/* 对白：当前一句淡入，上一句在切口处快速淡出，避免硬切 */}
      <div style={{ position: "absolute", left: 140, width: 1640, bottom: 56, height: 0 }}>
        {prevCue && prevCue.who && prevCue.text && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
            <DialogueLine
              who={prevCue.who}
              note={prevCue.note}
              text={prevCue.text}
              frame={frame}
              start={CUE_FRAME[prevCue.id]}
              end={start + 5}
            />
          </div>
        )}
        {cur.who && cur.text && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
            <DialogueLine
              who={cur.who}
              note={cur.note}
              text={cur.text}
              frame={frame}
              start={start}
              end={end}
            />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const Scene01: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={0} durationInFrames={TITLE_FRAMES}>
      <TitleCard />
    </Sequence>
    <Sequence from={TITLE_FRAMES} durationInFrames={ACT_FRAMES}>
      <ActCard />
    </Sequence>
    <Sequence from={SCENE_START} durationInFrames={SCENE_FRAMES}>
      <SceneStage />
    </Sequence>
    <Sequence from={SCENE_START + SCENE_FRAMES} durationInFrames={END_FRAMES}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
