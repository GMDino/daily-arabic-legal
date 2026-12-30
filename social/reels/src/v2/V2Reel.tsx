import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {IllustratedProps, IllustratedSceneData, SceneTiming} from '../types';
import {clamp, easeOut, ramp} from './anim';
import {Captions, WatermarkLayer} from './Captions';
import {CtaScene} from './scenes/CtaScene';
import {HookScene} from './scenes/HookScene';
import {MistakeScene} from './scenes/MistakeScene';
import {ReframeScene} from './scenes/ReframeScene';
import {SayItScene} from './scenes/SayItScene';
import {ShaddaScene} from './scenes/ShaddaScene';
import {SpotItScene} from './scenes/SpotItScene';
import {TwinsScene} from './scenes/TwinsScene';
import {SceneProps} from './scenes/shared';
import {v2} from './illustratedTheme';

const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: HookScene,
  mistake: MistakeScene,
  twins: TwinsScene,
  shadda: ShaddaScene,
  sayit: SayItScene,
  spotit: SpotItScene,
  reframe: ReframeScene,
  cta: CtaScene,
};

const SceneShell: React.FC<{index: number; children: React.ReactNode}> = ({index, children}) => {
  const frame = useCurrentFrame();
  const first = index === 0;
  const p = first ? 1 : easeOut(ramp(frame, 0, 7));
  const dir = index % 2 === 0 ? 1 : -1;
  return (
    <AbsoluteFill
      style={{
        opacity: first ? 1 : clamp(p * 1.8),
        transform: first ? undefined : `scale(${1.05 - 0.05 * p}) translateX(${(1 - p) * 70 * dir}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{scene: IllustratedSceneData; timing: SceneTiming}> = ({scene, timing}) => {
  const Component = SCENES[scene.art] ?? HookScene;
  return <Component data={scene} timing={timing} />;
};

export const V2Reel: React.FC<IllustratedProps> = ({scenes, timing}) => {
  return (
    <AbsoluteFill style={{background: v2.skyTop}}>
      {scenes.map((scene, i) => {
        const t = timing.scenes[i];
        if (!t) return null;
        return (
          <Sequence key={scene.id} from={t.from} durationInFrames={t.durationInFrames} name={scene.id}>
            <SceneShell index={i}>
              <SceneView scene={scene} timing={t} />
            </SceneShell>
          </Sequence>
        );
      })}
      <WatermarkLayer timing={timing} scenes={scenes.map((s) => ({art: s.art}))} />
      <Captions timing={timing} />
    </AbsoluteFill>
  );
};
