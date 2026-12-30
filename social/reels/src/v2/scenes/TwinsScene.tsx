import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CairoSkyline, SkyBackdrop} from '../art/Sky';
import {ShaddaChar, ShowerPictogram} from '../art/Props';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, easeOut, pop, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {ArabicWord, cueFrame, SceneProps} from './shared';

type Side = {arabic: string; transliteration: string; gloss: string};

export const TwinsScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const top = data.top as Side;
  const bottom = data.bottom as Side;
  const callout = String(data.callout ?? 'THE SHADDA');
  const shaddaCue = cueFrame(timing, 'shadda', 1.6);
  const closelyCue = cueFrame(timing, 'Same', 0.3);

  const push = easeOut(ramp(frame, closelyCue, 28)) * 0.045;
  const topIn = scaleIn(frame, 0, 12, 1.8);
  const bottomIn = scaleIn(frame, 5, 12, 1.8);
  const ringIn = scaleIn(frame, shaddaCue, 10, 2.6);
  const pulse = 1 + Math.sin((frame - shaddaCue) * 0.35) * 0.06 * (frame > shaddaCue ? 1 : 0);
  const labelIn = scaleIn(frame, shaddaCue + 4, 10, 2.2);
  const charIn = scaleIn(frame, shaddaCue + 2, 10, 2.4);

  return (
    <AbsoluteFill style={{background: v2.teal}}>
      <AbsoluteFill style={{transform: `scale(${1 + push})`, transformOrigin: '50% 56%'}}>
        {/* top half: the sky */}
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="twins-top">
              <rect x={0} y={0} width={1080} height={902} />
            </clipPath>
            <clipPath id="twins-bottom">
              <rect x={0} y={902} width={1080} height={1018} />
            </clipPath>
            <linearGradient id="twins-tile" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E5D6E" />
              <stop offset="100%" stopColor="#0D3345" />
            </linearGradient>
          </defs>

          <g clipPath="url(#twins-top)">
            <SkyBackdrop frame={frame} id="twins" variant="sunset" sunX={790} sunY={400} sunR={92} cloudOpacity={0.8} />
            <g transform="translate(0 -330)">
              <CairoSkyline frame={frame} id="twins" />
            </g>
            <FlockMini frame={frame} />
          </g>

          <g clipPath="url(#twins-bottom)">
            <rect x={0} y={902} width={1080} height={1018} fill="url(#twins-tile)" />
            {/* tiles */}
            {Array.from({length: 11}, (_, i) => (
              <line key={`h${i}`} x1={0} y1={902 + i * 94} x2={1080} y2={902 + i * 94} stroke="#3B8496" strokeWidth={3} opacity={0.45} />
            ))}
            {Array.from({length: 9}, (_, i) => (
              <line key={`v${i}`} x1={i * 135} y1={902} x2={i * 135} y2={1920} stroke="#3B8496" strokeWidth={3} opacity={0.38} />
            ))}
            <ShowerPictogram x={96} y={1230} s={1.15} frame={frame} color="#9FD0D6" drop={v2.goldLight} />
            <rect x={60} y={1250} width={260} height={220} rx={24} fill="#0B2A3A" opacity={0.45} />
            {/* sink silhouette bottom right */}
            <g opacity={0.85}>
              <path d="M 760 1560 L 1010 1560 L 1000 1640 Q 990 1690 885 1690 Q 780 1690 770 1640 Z" fill="#CFE3E6" opacity={0.9} />
              <rect x={800} y={1520} width={22} height={52} fill="#CFE3E6" opacity={0.9} />
              <path d="M 811 1524 Q 811 1478 880 1478 L 906 1478 Q 930 1478 930 1506 L 930 1520" fill="none" stroke="#CFE3E6" strokeWidth={20} strokeLinecap="round" opacity={0.9} />
              <rect x={864} y={1690} width={44} height={120} fill="#9CC3C8" opacity={0.8} />
            </g>
          </g>

          {/* torn-paper divider */}
          <path
            d="M -20 884 Q 120 866 260 890 T 540 888 T 820 892 T 1100 884 L 1100 926 Q 960 944 800 920 T 520 922 T 240 918 T -20 924 Z"
            fill={v2.cream}
          />
          <path
            d="M -20 884 Q 120 866 260 890 T 540 888 T 820 892 T 1100 884 L 1100 926 Q 960 944 800 920 T 520 922 T 240 918 T -20 924 Z"
            fill="none"
            stroke={v2.ink}
            strokeWidth={5}
            opacity={0.85}
          />

          {/* the shadda spotlight on the bottom word */}
          {frame >= shaddaCue ? (
            <g opacity={clamp(ringIn)}>
              <circle cx={600} cy={944} r={108 * pulse} fill="#FFD27A" opacity={0.22} />
              <ellipse cx={600} cy={944} rx={84 * pulse} ry={62 * pulse} fill="none" stroke={v2.gold} strokeWidth={11} />
              <ellipse cx={600} cy={944} rx={84 * pulse + 22} ry={62 * pulse + 22} fill="none" stroke={v2.goldLight} strokeWidth={4} opacity={0.7} />
            </g>
          ) : null}
        </svg>

        {/* top word */}
        <ArabicWord
          word={top.arabic}
          size={236}
          x={540}
          y={436}
          colour={v2.cream}
          scale={topIn}
          rotate={(1 - clamp(topIn)) * 6}
          opacity={clamp(topIn * 2.2)}
        />
        <div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: v2Fonts.mono, fontSize: 56, fontWeight: 500, color: v2.goldLight, opacity: clamp(pop(frame, 6, 12) * 1.5), transform: `translateY(${(1 - pop(frame, 6, 12)) * 20}px)`}}>
          {top.transliteration}
        </div>

        {/* bottom word */}
        <ArabicWord
          word={bottom.arabic}
          size={236}
          x={540}
          y={1082}
          colour={v2.cream}
          scale={bottomIn}
          rotate={(1 - clamp(bottomIn)) * -6}
          opacity={clamp(bottomIn * 2.2)}
        />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1252, textAlign: 'center', fontFamily: v2Fonts.mono, fontSize: 56, fontWeight: 500, color: v2.goldLight, opacity: clamp(pop(frame, 10, 12) * 1.5)}}>
          {bottom.transliteration}
        </div>

        {/* guess stamps */}
        <div style={{position: 'absolute', left: 70, top: 654, fontFamily: v2Fonts.mono, fontWeight: 600, fontSize: 34, letterSpacing: '0.14em', color: v2.cream, background: 'rgba(12,30,44,0.6)', padding: '10px 20px', borderRadius: 12, transform: 'rotate(-3deg)'}}>
          {top.gloss}
        </div>
        <div style={{position: 'absolute', right: 70, top: 1296, fontFamily: v2Fonts.mono, fontWeight: 600, fontSize: 34, letterSpacing: '0.14em', color: v2.cream, background: 'rgba(12,30,44,0.6)', padding: '10px 20px', borderRadius: 12, transform: 'rotate(-3deg)'}}>
          {bottom.gloss}
        </div>

        {/* the shadda character points at the mark */}
        <div style={{position: 'absolute', left: 150, top: 880, transform: `translate(-50%, -50%) scale(${charIn})`, opacity: clamp(charIn * 2)}}>
          <svg width={220} height={200} viewBox="-110 -100 220 200">
            <ShaddaChar x={0} y={0} scale={1.05} frame={frame} face="happy" armL={30} armR={54} lookX={4} lookY={2} shadow={false} />
          </svg>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 1322,
            transform: `translate(-50%, -50%) rotate(-3deg) scale(${labelIn})`,
            opacity: clamp(labelIn * 2),
            fontFamily: v2Fonts.display,
            fontWeight: 700,
            fontSize: 54,
            color: v2.ink,
            background: v2.gold,
            border: `5px solid ${v2.ink}`,
            boxShadow: `7px 9px 0 ${v2.ink}`,
            padding: '10px 34px',
            borderRadius: 16,
            whiteSpace: 'nowrap',
          }}
        >
          {callout}
        </div>
      </AbsoluteFill>

      <HalftoneLayer opacity={0.2} blend="overlay" mask="linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 40%)" />
      <SpeckleOverlay opacity={0.45} />
      <GrainOverlay opacity={0.38} />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

const FlockMini: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 30;
  return (
    <g>
      {[
        [210 + t * 26, 330 + Math.sin(t * 2) * 8, 1.0],
        [300 + t * 26, 290 + Math.sin(t * 2.4 + 1) * 8, 0.8],
        [160 + t * 26, 380 + Math.sin(t * 2.2 + 2) * 8, 0.7],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={v2.ink} strokeWidth={6} strokeLinecap="round" opacity={0.75}>
          <path d={`M -22 0 Q -10 ${-14 - Math.sin(t * 8 + i) * 8} 0 2 Q 10 ${-14 - Math.sin(t * 8 + i) * 8} 22 0`} />
        </g>
      ))}
    </g>
  );
};
