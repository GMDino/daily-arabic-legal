import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Flock, FlightSpec, StandingPigeon} from '../art/Pigeon';
import {ShaddaChar} from '../art/Props';
import {SkyStage} from '../art/Sky';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, pop, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {cueFrame, SceneProps} from './shared';

const LIFT: FlightSpec[] = [
  {from: [200, 1290], to: [120, 300], scale: 0.98, phase: 0.3, delay: 0, facing: -1},
  {from: [280, 1300], to: [420, 230], scale: 0.8, phase: 1.5, delay: 4, facing: 1, variant: 'dove'},
  {from: [150, 1310], to: [840, 280], scale: 0.9, phase: 2.4, delay: 7, facing: 1, variant: 'white'},
  {from: [340, 1310], to: [960, 520], scale: 0.66, phase: 3.2, delay: 10, facing: 1},
];

export const CtaScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const brand = String(data.brand ?? 'Daily Arabic');
  const lines = (data.headline as string[]) ?? ['Never order', 'pigeons', 'again.'];
  const pill = String(data.pill ?? 'Follow @dailyarabicapp');
  const sub = String(data.sub ?? 'One mark a day.');

  const followCue = cueFrame(timing, 'Follow', 0.2);
  const pigCue = cueFrame(timing, 'pigeons', 0.9);
  const againCue = cueFrame(timing, 'again', 1.5);

  const brandIn = pop(frame, 0, 12, 1.4);
  const l1 = pop(frame, 3, 13, 1.8);
  const l2 = scaleIn(frame, pigCue, 12, 2.3);
  const l3 = pop(frame, againCue, 12, 1.8);
  const pillIn = scaleIn(frame, followCue, 13, 2.4);
  const subIn = pop(frame, followCue + 8, 12, 1.4);
  const charIn = scaleIn(frame, 2, 12, 2.0);
  const pulse = 1 + Math.sin(frame * 0.28) * 0.035 * (frame > followCue + 8 ? 1 : 0);

  return (
    <AbsoluteFill style={{background: v2.skyTop}}>
      <SkyStage frame={frame} id="cta" variant="sunset" sunX={540} sunY={900} sunR={168}>
        <Flock frame={frame} cue={pigCue + 4} specs={LIFT} duration={48} />
        <g opacity={clamp(1 - (frame - (pigCue + 4)) / 8)}>
          <StandingPigeon x={236} y={1338} scale={0.95} frame={frame} phase={0.6} />
          <StandingPigeon x={366} y={1336} scale={0.86} frame={frame} phase={2.1} facing={-1} variant="dove" />
        </g>
        <circle cx={540} cy={900} r={230} fill="none" stroke={v2.goldLight} strokeWidth={5} opacity={0.35} strokeDasharray="6 14" transform={`rotate(${frame * 0.4} 540 900)`} />
      </SkyStage>

      <HalftoneLayer opacity={0.2} blend="overlay" mask="linear-gradient(to bottom, rgba(0,0,0,0.85), rgba(0,0,0,0) 44%)" />

      {/* brand line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 168,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          opacity: clamp(brandIn * 1.6),
          transform: `translateY(${(1 - clamp(brandIn)) * 18}px)`,
        }}
      >
        <span style={{width: 22, height: 22, borderRadius: 11, background: v2.coral, display: 'inline-block', boxShadow: `0 0 0 5px rgba(255,243,223,0.25)`}} />
        <span style={{fontFamily: v2Fonts.display, fontWeight: 600, fontSize: 46, letterSpacing: '0.02em', color: v2.cream}}>{brand}</span>
      </div>

      {/* headline */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 292,
          textAlign: 'center',
          fontFamily: v2Fonts.display,
          fontWeight: 600,
          fontSize: 104,
          color: v2.cream,
          textShadow: `6px 8px 0 ${v2.ink}`,
          opacity: clamp(l1 * 2),
          transform: `scale(${0.78 + 0.22 * l1})`,
        }}
      >
        {lines[0]}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 400,
          textAlign: 'center',
          fontFamily: v2Fonts.display,
          fontWeight: 700,
          fontSize: 212,
          letterSpacing: '-0.02em',
          color: v2.coral,
          textShadow: `9px 12px 0 ${v2.ink}`,
          opacity: clamp(l2 * 2),
          transform: `scale(${0.6 + 0.4 * l2}) rotate(${(1 - clamp(l2)) * -5}deg)`,
        }}
      >
        {lines[1]}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 628,
          textAlign: 'center',
          fontFamily: v2Fonts.display,
          fontWeight: 700,
          fontSize: 132,
          color: v2.gold,
          textShadow: `7px 9px 0 ${v2.ink}`,
          opacity: clamp(l3 * 2),
          transform: `translateY(${(1 - clamp(l3)) * 40}px)`,
        }}
      >
        {lines[2]}
      </div>

      {/* CTA pill */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1030,
          display: 'flex',
          justifyContent: 'center',
          opacity: clamp(pillIn * 2),
          transform: `scale(${pillIn * pulse})`,
        }}
      >
        <div
          style={{
            background: v2.coral,
            color: v2.cream,
            fontFamily: v2Fonts.body,
            fontWeight: 800,
            fontSize: 54,
            letterSpacing: '0.01em',
            padding: '30px 54px',
            borderRadius: 999,
            border: `6px solid ${v2.ink}`,
            boxShadow: `10px 12px 0 ${v2.ink}`,
            whiteSpace: 'nowrap',
          }}
        >
          {pill}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1232,
          textAlign: 'center',
          fontFamily: v2Fonts.mono,
          fontWeight: 500,
          fontSize: 44,
          letterSpacing: '0.04em',
          color: v2.goldLight,
          opacity: clamp(subIn),
          transform: `translateY(${(1 - clamp(subIn)) * 20}px)`,
        }}
      >
        {sub}
      </div>

      {/* the shadda character waves goodbye */}
      <div style={{position: 'absolute', left: 884, top: 900, transform: `translate(-50%, -50%) scale(${charIn * 1.12})`, opacity: clamp(charIn * 2)}}>
        <svg width={260} height={230} viewBox="-130 -115 260 230">
          <ShaddaChar x={0} y={0} scale={1} frame={frame} armL={-30} armR={-40} wave lookX={-4} lookY={2} shadow={true} />
        </svg>
      </div>

      <SpeckleOverlay opacity={0.5} />
      <GrainOverlay opacity={0.4} />
      <Vignette strength={0.52} />
    </AbsoluteFill>
  );
};
