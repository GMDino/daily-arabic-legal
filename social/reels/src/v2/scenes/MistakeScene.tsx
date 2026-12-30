import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Flock, FlightSpec, StandingPigeon} from '../art/Pigeon';
import {HandUnderline} from '../art/Props';
import {SkyStage} from '../art/Sky';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, easeOut, pop, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {ArabicWord, cueFrame, Kicker, SceneProps} from './shared';

const SWEEP: FlightSpec[] = [
  {from: [1020, 660], to: [80, 430], scale: 0.78, phase: 0.3, delay: 0, facing: -1},
  {from: [1060, 760], to: [210, 290], scale: 0.56, phase: 1.4, delay: 4, facing: -1, variant: 'dove'},
  {from: [980, 840], to: [60, 700], scale: 0.66, phase: 2.2, delay: 8, facing: -1, variant: 'white'},
];

export const MistakeScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const arabic = String(data.arabic ?? 'حَمَام');
  const translit = String(data.transliteration ?? 'ḥamām');
  const gloss = String(data.gloss ?? 'pigeons');
  const arabicCue = cueFrame(timing, arabic, 0.9);
  const glossCue = cueFrame(timing, gloss, 1.7);

  const wordIn = scaleIn(frame, arabicCue, 13, 2.1);
  const translitIn = pop(frame, arabicCue + 5, 12, 1.4);
  const glossIn = scaleIn(frame, glossCue, 12, 2.2);
  const underlineP = ramp(frame, glossCue + 4, 10);
  const flockCue = glossCue + 6;

  return (
    <AbsoluteFill style={{background: v2.skyTop}}>
      <SkyStage frame={frame} id="mistake" variant="dusk" sunX={250} sunY={540} sunR={96} parapetY={1500}>
        <Flock frame={frame} cue={flockCue} specs={SWEEP} duration={36} />
        <g opacity={clamp(wordIn * 3)}>
          <StandingPigeon x={272} y={528} scale={0.86} frame={frame} phase={0.6} />
          <StandingPigeon x={540} y={512} scale={0.92} frame={frame} phase={2.2} facing={-1} variant="dove" />
          <StandingPigeon x={800} y={530} scale={0.88} frame={frame} phase={3.4} />
        </g>
        <g opacity={clamp(underlineP * 1.2)}>
          <HandUnderline x={250} y={1128} w={580} progress={underlineP} color={v2.gold} thickness={13} />
        </g>
      </SkyStage>

      <HalftoneLayer opacity={0.2} mask="linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 46%)" blend="overlay" />

      <Kicker text="YOU ACTUALLY SAID" x={64} y={182} bar={v2.gold} />

      <ArabicWord
        word={arabic}
        size={336}
        x={540}
        y={640}
        colour={v2.cream}
        scale={wordIn}
        rotate={(1 - clamp(wordIn)) * -8}
        opacity={clamp(wordIn * 2.2)}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 846,
          textAlign: 'center',
          fontFamily: v2Fonts.mono,
          fontWeight: 500,
          fontSize: 68,
          letterSpacing: '0.04em',
          color: v2.goldLight,
          transform: `translateY(${(1 - translitIn) * 26}px)`,
          opacity: clamp(translitIn),
        }}
      >
        {translit}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 962,
          textAlign: 'center',
          fontFamily: v2Fonts.display,
          fontWeight: 700,
          fontSize: 156,
          letterSpacing: '-0.01em',
          color: v2.coral,
          textShadow: `7px 9px 0 ${v2.ink}`,
          transform: `scale(${0.72 + 0.28 * glossIn}) rotate(${(1 - clamp(glossIn)) * -4}deg)`,
          opacity: clamp(glossIn * 2),
        }}
      >
        {gloss.toUpperCase()}
      </div>

      <SpeckleOverlay opacity={0.5} />
      <GrainOverlay opacity={0.4} />
      <Vignette strength={0.52} />
    </AbsoluteFill>
  );
};
