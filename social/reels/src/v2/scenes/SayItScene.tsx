import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {StandingPigeon} from '../art/Pigeon';
import {ShowerPictogram} from '../art/Props';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, easeOut, pop, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {ArabicWord, cueFrame, Kicker, SceneProps} from './shared';

type Entry = {arabic: string; say: string; gloss: string; hold: number};

const StressBar: React.FC<{x: number; y: number; w: number; short: number; long: number; progress: number; shortLabel: string; longLabel: string; colour: string}> = ({
  x,
  y,
  w,
  short,
  long,
  progress,
  shortLabel,
  longLabel,
  colour,
}) => {
  const shortW = (short / (short + long)) * w;
  const longW = w - shortW - 16;
  const p1 = clamp(progress * 2.4);
  const p2 = clamp((progress - 0.18) / 0.82);
  return (
    <g>
      <rect x={x} y={y} width={shortW} height={26} rx={13} fill="rgba(255,243,223,0.22)" />
      <rect x={x} y={y} width={shortW * p1} height={26} rx={13} fill={colour} opacity={0.85} />
      <rect x={x + shortW + 16} y={y} width={longW} height={26} rx={13} fill="rgba(255,243,223,0.22)" />
      <rect x={x + shortW + 16} y={y} width={longW * p2} height={26} rx={13} fill={v2.gold} />
      <text x={x + shortW / 2} y={y + 66} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={36} fill={v2.cream} opacity={0.9}>
        {shortLabel}
      </text>
      <text x={x + shortW + 16 + longW / 2} y={y + 66} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={36} fill={v2.goldLight}>
        {longLabel}
      </text>
    </g>
  );
};

export const SayItScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const pigeons = data.pigeons as Entry;
  const bathroom = data.bathroom as Entry;
  const note = String(data.note ?? 'HOLD THE M');

  const aCue = cueFrame(timing, pigeons.arabic, 0.2);
  const aGlossCue = cueFrame(timing, pigeons.gloss, 1.0);
  const bCue = cueFrame(timing, bathroom.arabic, 1.8);
  const bGlossCue = cueFrame(timing, bathroom.gloss, 2.6);
  const holdCue = cueFrame(timing, 'hold', 3.4);

  const aIn = scaleIn(frame, aCue, 11, 2.1);
  const aGloss = scaleIn(frame, aGlossCue, 10, 2.1);
  const bIn = scaleIn(frame, bCue, 11, 2.1);
  const bGloss = scaleIn(frame, bGlossCue, 10, 2.1);
  const holdIn = scaleIn(frame, holdCue, 10, 2.4);
  const holdPulse = 1 + Math.sin((frame - holdCue) * 0.45) * 0.08 * (frame > holdCue ? 1 : 0);

  const barA = easeOut(ramp(frame, aCue + 2, 14));
  const barB = easeOut(ramp(frame, bCue + 2, 34));

  return (
    <AbsoluteFill style={{background: v2.tealDeep}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="say-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#173F60" />
            <stop offset="55%" stopColor="#3E7A8C" />
            <stop offset="100%" stopColor="#F2AE6B" />
          </linearGradient>
          <linearGradient id="say-tile" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1F6274" />
            <stop offset="100%" stopColor="#0C2E42" />
          </linearGradient>
          <clipPath id="say-top">
            <rect x={64} y={196} width={952} height={580} rx={36} />
          </clipPath>
          <clipPath id="say-bottom">
            <rect x={64} y={806} width={952} height={584} rx={36} />
          </clipPath>
        </defs>

        {/* backdrop paper */}
        <rect x={0} y={0} width={1080} height={1920} fill="#0F2838" />
        <circle cx={900} cy={300} r={340} fill={v2.teal} opacity={0.35} />
        <circle cx={140} cy={1280} r={300} fill={v2.coral} opacity={0.12} />

        {/* TOP PANEL: sky and pigeons */}
        <g>
          <rect x={74} y={208} width={952} height={580} rx={36} fill="#04121C" opacity={0.5} />
          <g clipPath="url(#say-top)">
            <rect x={64} y={196} width={952} height={580} fill="url(#say-sky)" />
            <circle cx={860} cy={330} r={110} fill="#FFD98F" opacity={0.95} />
            <circle cx={860} cy={330} r={170} fill="#FFD98F" opacity={0.18} />
            <path d={`M 64 700 Q 300 640 560 690 T 1016 660 L 1016 790 L 64 790 Z`} fill="#1B3F58" opacity={0.9} />
            <StandingPigeon x={200} y={520} scale={1.15} frame={frame} phase={0.4} />
            <StandingPigeon x={370} y={534} scale={1.05} frame={frame} phase={1.7} facing={-1} variant="dove" />
            <StandingPigeon x={148} y={576} scale={0.86} frame={frame} phase={3.0} variant="white" />
          </g>
          <rect x={64} y={196} width={952} height={580} rx={36} fill="none" stroke={v2.cream} strokeWidth={6} />
        </g>

        {/* BOTTOM PANEL: bathroom */}
        <g>
          <rect x={74} y={818} width={952} height={584} rx={36} fill="#04121C" opacity={0.5} />
          <g clipPath="url(#say-bottom)">
            <rect x={64} y={806} width={952} height={584} fill="url(#say-tile)" />
            {Array.from({length: 8}, (_, i) => (
              <line key={`h${i}`} x1={64} y1={836 + i * 78} x2={1016} y2={836 + i * 78} stroke="#4A97A6" strokeWidth={3} opacity={0.35} />
            ))}
            {Array.from({length: 10}, (_, i) => (
              <line key={`v${i}`} x1={64 + i * 106} y1={806} x2={64 + i * 106} y2={1390} stroke="#4A97A6" strokeWidth={3} opacity={0.28} />
            ))}
            <ShowerPictogram x={150} y={1010} s={1.45} frame={frame} color="#BFE3E6" drop={v2.goldLight} />
            <rect x={120} y={1120} width={320} height={30} rx={15} fill="#0A2434" opacity={0.5} />
            {/* door plate glow */}
            <rect x={110} y={1180} width={330} height={110} rx={20} fill={v2.cream} opacity={0.92} />
            <text x={275} y={1258} textAnchor="middle" fontFamily={v2Fonts.arabic} fontWeight={700} fontSize={68} fill={v2.teal}>
              حَمَّام
            </text>
          </g>
          <rect x={64} y={806} width={952} height={584} rx={36} fill="none" stroke={v2.cream} strokeWidth={6} />
          {/* hold pulse on the meem */}
          {frame >= holdCue ? (
            <g opacity={clamp(holdIn)}>
              <ellipse cx={746} cy={902} rx={44 * holdPulse} ry={36 * holdPulse} fill="none" stroke={v2.gold} strokeWidth={9} />
            </g>
          ) : null}
        </g>

        {/* stress bars */}
        <g opacity={clamp((frame - aCue) / 6)}>
          <StressBar x={560} y={624} w={380} short={pigeons.hold} long={1} progress={barA} shortLabel="ḥa" longLabel="MAAM" colour={v2.cream} />
        </g>
        <g opacity={clamp((frame - bCue) / 6)}>
          <StressBar x={560} y={1268} w={380} short={bathroom.hold} long={1} progress={barB} shortLabel="ḥam" longLabel="MAAM" colour={v2.cream} />
        </g>

      </svg>

      <Kicker text="SAY IT OUT LOUD" x={64} y={138} bar={v2.gold} />

      {/* panel A type */}
      <ArabicWord word={pigeons.arabic} size={186} x={680} y={372} colour={v2.cream} scale={aIn} opacity={clamp(aIn * 2.2)} />
      <div style={{position: 'absolute', left: 560, top: 470, width: 380, textAlign: 'center', fontFamily: v2Fonts.mono, fontWeight: 600, fontSize: 46, color: v2.goldLight, opacity: clamp(pop(frame, aGlossCue, 10) * 1.5)}}>
        {pigeons.say}
      </div>
      <div style={{position: 'absolute', left: 560, top: 524, width: 380, textAlign: 'center', fontFamily: v2Fonts.display, fontWeight: 700, fontSize: 74, color: v2.coral, opacity: clamp(aGloss * 2), transform: `scale(${0.7 + 0.3 * aGloss})`}}>
        {pigeons.gloss}
      </div>

      {/* panel B type */}
      <ArabicWord word={bathroom.arabic} size={186} x={680} y={1010} colour={v2.cream} scale={bIn} opacity={clamp(bIn * 2.2)} />
      <div style={{position: 'absolute', left: 560, top: 1100, width: 380, textAlign: 'center', fontFamily: v2Fonts.mono, fontWeight: 600, fontSize: 46, color: v2.goldLight, opacity: clamp(pop(frame, bGlossCue, 10) * 1.5)}}>
        {bathroom.say}
      </div>
      <div style={{position: 'absolute', left: 560, top: 1152, width: 380, textAlign: 'center', fontFamily: v2Fonts.display, fontWeight: 700, fontSize: 74, color: v2.coral, opacity: clamp(bGloss * 2), transform: `scale(${0.7 + 0.3 * bGloss})`}}>
        {bathroom.gloss}
      </div>

      {/* HOLD THE M tag */}
      <div
        style={{
          position: 'absolute',
          left: 248,
          top: 812,
          transform: `translate(-50%, 0) rotate(-3deg) scale(${holdIn})`,
          opacity: clamp(holdIn * 2),
          background: v2.gold,
          color: v2.ink,
          fontFamily: v2Fonts.display,
          fontWeight: 700,
          fontSize: 42,
          padding: '10px 26px',
          borderRadius: 14,
          border: `5px solid ${v2.ink}`,
          boxShadow: `6px 8px 0 ${v2.ink}`,
          whiteSpace: 'nowrap',
        }}
      >
        {note}
      </div>

      <HalftoneLayer opacity={0.18} blend="overlay" mask="linear-gradient(to bottom, rgba(0,0,0,0.8), rgba(0,0,0,0) 50%)" />
      <SpeckleOverlay opacity={0.5} />
      <GrainOverlay opacity={0.4} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
