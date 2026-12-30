import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FlyingPigeon} from '../art/Pigeon';
import {ShaddaChar} from '../art/Props';
import {CairoSkyline, SkyBackdrop} from '../art/Sky';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, easeOut, pop, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {cueFrame, SceneProps} from './shared';

export const ReframeScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const headline = String(data.headline ?? 'ONE TINY MARK.');
  const topLabel = String(data.top ?? 'THE SKY.');
  const bottomLabel = String(data.bottom ?? 'THE SINK.');

  const markCue = cueFrame(timing, 'mark', 0.5);
  const skyCue = cueFrame(timing, 'sky', 1.1);
  const sinkCue = cueFrame(timing, 'sink', 1.7);
  const mid = 930;

  const openTop = 0.62 + 0.38 * easeOut(ramp(frame, skyCue, 12));
  const openBottom = 0.62 + 0.38 * easeOut(ramp(frame, sinkCue, 12));
  const headIn = scaleIn(frame, markCue, 12, 2.0);
  const skyIn = scaleIn(frame, skyCue, 10, 2.3);
  const sinkIn = scaleIn(frame, sinkCue, 10, 2.3);
  const charIn = scaleIn(frame, markCue + 2, 12, 2.3);
  const t = frame / 30;

  return (
    <AbsoluteFill style={{background: '#0B2231'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <clipPath id="rf-top">
            <rect x={0} y={0} width={1080} height={mid * openTop} />
          </clipPath>
          <clipPath id="rf-bottom">
            <rect x={0} y={mid} width={1080} height={(1920 - mid) * openBottom} />
          </clipPath>
          <linearGradient id="rf-tile" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1F6678" />
            <stop offset="100%" stopColor="#0B2C3E" />
          </linearGradient>
        </defs>

        <rect x={0} y={0} width={1080} height={1920} fill="#0B2231" />

        {/* top: the sky */}
        <g clipPath="url(#rf-top)">
          <SkyBackdrop frame={frame} id="rf" variant="sunset" sunX={300} sunY={430} sunR={104} />
          <g transform="translate(0 -470) scale(1.04)">
            <CairoSkyline frame={frame} id="rf" />
          </g>
          {[
            [220, 560, 1.15, 0.2],
            [420, 470, 0.86, 1.3],
            [610, 620, 1.0, 2.2],
            [780, 500, 0.74, 3.1],
            [330, 720, 0.7, 4.0],
          ].map(([fx, fy, fs, ph], i) => (
            <FlyingPigeon
              key={i}
              x={(fx as number) + t * (30 + i * 9)}
              y={(fy as number) + Math.sin(t * 2.2 + (ph as number)) * 16}
              scale={fs as number}
              facing={1}
              frame={frame + i * 5}
              phase={ph as number}
              tilt={-10}
              variant={i % 3 === 0 ? 'white' : i % 3 === 1 ? 'dove' : 'classic'}
            />
          ))}
        </g>

        {/* bottom: the sink */}
        <g clipPath="url(#rf-bottom)">
          <rect x={0} y={mid} width={1080} height={990} fill="url(#rf-tile)" />
          {Array.from({length: 12}, (_, i) => (
            <line key={`h${i}`} x1={0} y1={mid + i * 84} x2={1080} y2={mid + i * 84} stroke="#4C9AAB" strokeWidth={3} opacity={0.38} />
          ))}
          {Array.from({length: 10}, (_, i) => (
            <line key={`v${i}`} x1={i * 120} y1={mid} x2={i * 120} y2={1920} stroke="#4C9AAB" strokeWidth={3} opacity={0.3} />
          ))}
          {/* mirror */}
          <rect x={70} y={1010} width={260} height={330} rx={130} fill="#0D3446" stroke={v2.cream} strokeWidth={10} />
          <path d="M 120 1150 Q 170 1080 240 1090" stroke="#7DB7C2" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
          {/* basin and tap */}
          <path d="M 600 1520 L 980 1520 Q 970 1620 860 1622 L 720 1622 Q 610 1620 600 1520 Z" fill="#D6E7E9" />
          <path d="M 640 1546 L 940 1546 Q 932 1596 860 1598 L 720 1598 Q 648 1596 640 1546 Z" fill="#9FC4C7" opacity={0.7} />
          <rect x={778} y={1430} width={44} height={94} rx={8} fill="#D6E7E9" />
          <path d="M 800 1436 Q 800 1360 900 1360 L 940 1360 Q 968 1360 968 1392 L 968 1420" fill="none" stroke="#D6E7E9" strokeWidth={30} strokeLinecap="round" />
          {[0, 1, 2].map((i) => {
            const ph = (t * 1.8 + i * 0.3) % 1;
            return <ellipse key={i} cx={968} cy={1424 + ph * 88} rx={9} ry={14} fill="#BFE9F0" opacity={clamp(1 - ph * 0.7)} />;
          })}
        </g>

        {/* torn seam between the worlds */}
        <rect x={0} y={mid - 9} width={1080} height={18} fill={v2.cream} />
        <rect x={0} y={mid - 9} width={1080} height={18} fill="none" stroke={v2.ink} strokeWidth={4} opacity={0.7} />

        {/* labels */}
        <g opacity={clamp(skyIn * 2)} transform={`translate(540 640) scale(${0.6 + 0.4 * skyIn})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={132} fill={v2.cream} stroke={v2.ink} strokeWidth={12} paintOrder="stroke">
            {topLabel}
          </text>
        </g>
        <g opacity={clamp(sinkIn * 2)} transform={`translate(640 1160) scale(${0.6 + 0.4 * sinkIn})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={132} fill={v2.gold} stroke={v2.ink} strokeWidth={12} paintOrder="stroke">
            {bottomLabel}
          </text>
        </g>
      </svg>

      {/* headline */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 176,
          textAlign: 'center',
          fontFamily: v2Fonts.display,
          fontWeight: 700,
          fontSize: 104,
          letterSpacing: '-0.01em',
          color: v2.cream,
          textShadow: `7px 9px 0 ${v2.ink}`,
          whiteSpace: 'nowrap',
          transform: `scale(${0.7 + 0.3 * headIn})`,
          opacity: clamp(headIn * 2),
        }}
      >
        {headline}
      </div>

      {/* the mark itself, bigger than life, on the seam */}
      <div style={{position: 'absolute', left: 540, top: 900, transform: `translate(-50%, -50%) scale(${charIn * 1.75})`, opacity: clamp(charIn * 2)}}>
        <svg width={240} height={220} viewBox="-120 -110 240 220">
          <ShaddaChar x={0} y={0} scale={1} frame={frame} armL={34} armR={34} face="wow" shadow={false} />
        </svg>
      </div>

      <HalftoneLayer opacity={0.18} blend="overlay" mask="linear-gradient(to bottom, rgba(0,0,0,0.9), rgba(0,0,0,0) 44%)" />
      <SpeckleOverlay opacity={0.5} />
      <GrainOverlay opacity={0.4} />
      <Vignette strength={0.46} />
    </AbsoluteFill>
  );
};
