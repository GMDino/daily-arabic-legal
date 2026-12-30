import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AnimatedBackdrop, DarkBackdrop, LightWatermark, Watermark} from '../components/BrandFrame';
import {WhipPan} from '../components/WhipPan';
import {WordCaptions} from '../components/WordCaptions';
import {StoryProps} from '../types';
import {SceneView} from './StoryScenes';

export const StoryReel: React.FC<StoryProps> = ({scenes, timing, theme, captions}) => {
  const dark = theme === 'dark';
  return (
    <AbsoluteFill>
      {dark ? <DarkBackdrop /> : <AnimatedBackdrop />}
      {dark ? <LightWatermark /> : <Watermark />}
      {scenes.map((scene, i) => {
        const t = timing.scenes[i];
        if (!t) {
          return null;
        }
        return (
          <Sequence key={scene.id} from={t.from} durationInFrames={t.durationInFrames} name={scene.id}>
            <WhipPan duration={t.durationInFrames} direction={i % 2 === 0 ? 1 : -1} first={i === 0}>
              <SceneView scene={scene} timing={t} />
            </WhipPan>
            {captions ? <WordCaptions timing={t} /> : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
