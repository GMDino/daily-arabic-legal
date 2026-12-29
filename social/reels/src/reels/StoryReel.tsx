import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AnimatedBackdrop, TopBar, Watermark} from '../components/BrandFrame';
import {WhipPan} from '../components/WhipPan';
import {StoryProps} from '../types';
import {SceneView} from './StoryScenes';

export const StoryReel: React.FC<StoryProps> = ({scenes, timing, chrome}) => {
  return (
    <AbsoluteFill>
      <AnimatedBackdrop />
      {chrome?.watermark ? <Watermark text={chrome.watermark} /> : <TopBar />}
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
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
