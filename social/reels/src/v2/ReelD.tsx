import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {V2Props} from '../types';
import {Backdrop, CaptionScrim, Captions, SceneShell, TopGrade, Watermark} from './stage';
import {V2SceneView} from './scenes';

export const ReelD: React.FC<V2Props> = ({scenes, timing}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#07060B'}}>
      <Backdrop />
      <CaptionScrim />
      {scenes.map((scene, i) => {
        const t = timing.scenes[i];
        if (!t) return null;
        return (
          <Sequence key={scene.id} from={t.from} durationInFrames={t.durationInFrames} name={scene.id}>
            <SceneShell duration={t.durationInFrames} first={i === 0}>
              <V2SceneView scene={scene} timing={t} first={i === 0} />
              <Captions timing={t} />
            </SceneShell>
          </Sequence>
        );
      })}
      <Watermark />
      <TopGrade />
    </AbsoluteFill>
  );
};
