import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Flock, HERO_FLOCK, StandingPigeon} from '../art/Pigeon';
import {HandArrow, WaiterArm} from '../art/Props';
import {SkyStage} from '../art/Sky';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {cueFrame, Kicker, SceneProps, Stamp} from './shared';

export const HookScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const waiterCue = cueFrame(timing, 'waiter', 0.55);
  const pointsCue = cueFrame(timing, 'points', 1.15);
  const skyCue = cueFrame(timing, 'sky', 1.9);

  const breathe = Math.sin(frame * 0.09) * 0.012;
  const stampIn = scaleIn(frame, skyCue, 11, 2.4);
  const arrowP = ramp(frame, skyCue + 3, 12);
  const perchFade = clamp(1 - (frame - skyCue) / 6);
  const flash = 1 - ramp(frame, skyCue, 8);

  return (
    <AbsoluteFill style={{background: v2.skyTop}}>
      <SkyStage frame={frame} id="hook" variant="sunset" sunX={800} sunY={790} sunR={122}>
        <Flock frame={frame} cue={skyCue} specs={HERO_FLOCK} duration={46} />
        <g opacity={perchFade}>
          <StandingPigeon x={212} y={1330} scale={0.9} frame={frame} phase={0.4} />
          <StandingPigeon x={342} y={1332} scale={0.82} frame={frame} phase={1.9} facing={-1} />
          <StandingPigeon x={470} y={1330} scale={0.86} frame={frame} phase={3.1} variant="dove" />
        </g>
        <WaiterArm x={1006} y={1500} angle={-17} scale={0.92} frame={frame} cue={Math.min(waiterCue, 0) - 18} fingerCue={pointsCue} />
        <HandArrow d="M 468 842 Q 590 760 706 742" progress={arrowP} color={v2.cream} width={9} />
        {/* soft white flash on the sky cue */}
        <rect x={0} y={0} width={1080} height={1920} fill="#FFE9C4" opacity={flash * 0.35} />
      </SkyStage>

      <HalftoneLayer opacity={0.22} mask="linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 42%)" blend="overlay" />

      <Kicker text={String(data.kicker ?? 'CAIRO, 8 PM')} x={64} y={176} />

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 232,
          textAlign: 'center',
          fontFamily: v2Fonts.display,
          fontWeight: 700,
          fontSize: 104,
          letterSpacing: '-0.01em',
          color: v2.cream,
          textShadow: `7px 9px 0 ${v2.ink}`,
          transform: `scale(${1 + breathe})`,
          opacity: 1,
        }}
      >
        WHERE&apos;S THE
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 352,
          textAlign: 'center',
          fontFamily: v2Fonts.display,
          fontWeight: 700,
          fontSize: 158,
          letterSpacing: '-0.02em',
          color: v2.gold,
          textShadow: `8px 11px 0 ${v2.ink}`,
          transform: `scale(${1 + breathe})`,
          opacity: 1,
          whiteSpace: 'nowrap',
        }}
      >
        BATHROOM
      </div>

      <Stamp text="THE SKY" x={268} y={862} rotate={-7} scale={stampIn} size={64} bg={v2.coral} />

      <SpeckleOverlay opacity={0.55} />
      <GrainOverlay opacity={0.4} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
