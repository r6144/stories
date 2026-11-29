import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./theme";
import { EnvCheck } from "./scenes/EnvCheck";
import { Scene01, TOTAL_FRAMES } from "./scenes/Scene01";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="EnvCheck"
      component={EnvCheck}
      durationInFrames={1}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="Scene01"
      component={Scene01}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
  </>
);
