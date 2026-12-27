import React from "react";
import { Composition } from "remotion";
import { DailyWord } from "./DailyWord";
import { WordPeel } from "./WordPeel";
import { DAILY_WORDS } from "../data/daily-words";
import { PEEL_REELS } from "../data/peel-reels";
import { FPS, H, W } from "./theme";

export const Root: React.FC = () => (
  <>
    {DAILY_WORDS.map((entry) => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={DailyWord}
        durationInFrames={210}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={entry}
      />
    ))}
    {PEEL_REELS.map((entry) => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={WordPeel}
        durationInFrames={900}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={entry}
      />
    ))}
  </>
);
