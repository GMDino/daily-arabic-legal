import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HandUnderline, ShaddaChar} from '../art/Props';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, easeOut, easeOutBack, pop, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {cueFrame, Kicker, SceneProps} from './shared';

export const ShaddaScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const letter = String(data.letter ?? 'م');
  const headline = String(data.headline ?? 'THE SHADDA');
  const note = String(data.note ?? 'DOUBLES THE LETTER');
  const shaddaCue = cueFrame(timing, 'shadda', 0.9);
  const doublesCue = cueFrame(timing, 'doubles', 1.7);
  const twoCue = cueFrame(timing, 'two', 2.9);

  const headIn = pop(frame, 1, 14, 1.6);
  const underline = ramp(frame, 5, 12);
  const walkP = easeOut(ramp(frame, 4, Math.max(shaddaCue - 4, 10)));
  const hop = Math.sin(walkP * Math.PI) * 120;
  const landed = frame >= shaddaCue;
  const idle = Math.sin(frame * 0.18) * 5;
  const charX = -160 + walkP * 560;
  const charY = 700 - hop + (landed ? idle : Math.sin(frame * 0.9) * 10);
  const charScale = 1.32 + (landed ? easeOutBack(ramp(frame, shaddaCue, 8), 2.4) * 0.12 - 0.12 : 0);

  const cloneP = easeOutBack(ramp(frame, doublesCue, 14), 1.9);
  const cloneX = 420 + cloneP * 250;
  const cloneO = clamp(ramp(frame, doublesCue, 8) * 2);
  const twoBurst = ramp(frame, twoCue, 14);
  const twoIn = scaleIn(frame, twoCue, 12, 2.4);
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.3);
  const pulse = 1 + 0.05 * Math.sin(frame * 0.4);

  return (
    <AbsoluteFill style={{background: v2.paper}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <radialGradient id="shadda-bg" cx="50%" cy="44%" r="72%">
            <stop offset="0%" stopColor="#FFF6E4" />
            <stop offset="62%" stopColor="#F6E2C4" />
            <stop offset="100%" stopColor="#E8C79F" />
          </radialGradient>
          <radialGradient id="shadda-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD98F" stopOpacity={0.95} />
            <stop offset="100%" stopColor="#FFD98F" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#shadda-bg)" />

        {/* big riso shapes behind the hero */}
        <circle cx={540} cy={890} r={430} fill={v2.coral} opacity={0.14} />
        <circle cx={540} cy={890} r={360} fill="none" stroke={v2.coral} strokeWidth={3} strokeDasharray="14 16" opacity={0.55} transform={`rotate(${frame * 0.3} 540 890)`} />
        <path d="M -40 1180 Q 300 1080 560 1200 T 1120 1120 L 1120 1400 Q 820 1320 540 1400 T -40 1370 Z" fill={v2.teal} opacity={0.1} />
        <g transform="rotate(-12 120 520)">
          <rect x={-120} y={470} width={520} height={34} rx={17} fill={v2.gold} opacity={0.5} />
        </g>
        <g transform="rotate(14 980 1300)">
          <rect x={720} y={1280} width={420} height={26} rx={13} fill={v2.coral} opacity={0.25} />
        </g>

        {/* counter: 1 meem turns into 2 */}
        <g opacity={clamp(pop(frame, doublesCue - 2, 12, 1.6) * 1.6)}>
          <rect x={310} y={1352} width={460} height={132} rx={32} fill={v2.ink} opacity={0.92} />
          <text x={405} y={1442} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={100} fill={twoIn > 0.5 ? v2.cream : v2.gold}>
            1
          </text>
          <text x={540} y={1436} textAnchor="middle" fontFamily={v2Fonts.body} fontWeight={800} fontSize={74} fill={v2.coralSoft}>
            →
          </text>
          <text x={675} y={1442} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={100} fill={twoIn > 0 ? v2.gold : 'rgba(255,243,223,0.25)'} opacity={0.35 + 0.65 * clamp(twoIn)}>
            2
          </text>
        </g>

        <g opacity={clamp(twoIn)} transform={`translate(540 1180) scale(${0.6 + 0.4 * twoIn}) translate(-540 -1180)`}>
          <path d="M 540 1180 m -360 0 a 360 360 0 1 0 720 0" fill="none" stroke={v2.coral} strokeWidth={8} strokeLinecap="round" strokeDasharray="1800" strokeDashoffset={1800 * (1 - clamp(twoBurst))} opacity={0.7} />
        </g>

        {/* the meem, plus its clone */}
        <text x={420} y={1010} textAnchor="middle" fontFamily={v2Fonts.arabic} fontWeight={700} fontSize={430} fill={v2.ink} transform={`rotate(${(1 - clamp(pop(frame, 2, 10, 1.6))) * -8} 420 900)`}>
          {letter}
        </text>
        {frame >= doublesCue ? (
          <g opacity={cloneO}>
            <circle cx={cloneX} cy={884} r={196} fill="url(#shadda-glow)" opacity={0.35 + glow * 0.25} />
            <text x={cloneX} y={1010} textAnchor="middle" fontFamily={v2Fonts.arabic} fontWeight={700} fontSize={430} fill={v2.teal} transform={`translate(0 ${(1 - clamp(cloneP)) * 40})`}>
              {letter}
            </text>
          </g>
        ) : null}

        {/* landing burst */}
        {landed && frame < shaddaCue + 16 ? (
          <g opacity={clamp(1 - (frame - shaddaCue) / 16)}>
            <circle cx={420} cy={742} r={70 + (frame - shaddaCue) * 8} fill="none" stroke={v2.gold} strokeWidth={10} />
          </g>
        ) : null}

        {/* the shadda character */}
        <g transform={`translate(0 0)`}>
          <ShaddaChar
            x={charX}
            y={charY}
            scale={charScale}
            frame={frame}
            face={landed ? (frame >= twoCue && frame < twoCue + 14 ? 'wow' : 'happy') : 'happy'}
            walk={!landed}
            armL={landed ? -34 : -10}
            armR={landed && frame >= twoCue ? -48 : landed ? -24 : 14}
            wave={landed && frame >= twoCue}
            lookX={-4}
            lookY={4}
          />
        </g>

        {/* hero type */}
        <text x={540} y={318} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={146} fill={v2.ink} opacity={clamp(headIn * 2)} transform={`translate(0 ${(1 - clamp(headIn)) * 30})`}>
          {headline}
        </text>
        <g opacity={clamp(underline * 1.4)}>
          <HandUnderline x={280} y={358} w={520} progress={underline} color={v2.coral} thickness={12} />
        </g>
        <text x={540} y={442} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={38} letterSpacing="8" fill={v2.inkSoft} opacity={clamp(pop(frame, 9, 12) * 1.5)}>
          {note}
        </text>
      </svg>

      <Kicker text="MEET THE MARK" align="center" y={158} colour={v2.inkSoft} bar={v2.coral} size={32} />
      <HalftoneLayer opacity={0.22} color="red" blend="multiply" mask="radial-gradient(circle at 50% 46%, rgba(0,0,0,0.9), rgba(0,0,0,0) 62%)" />
      <SpeckleOverlay opacity={0.5} />
      <GrainOverlay opacity={0.42} blend="multiply" />
      <Vignette strength={0.32} tint="70, 40, 20" />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: `radial-gradient(circle at 540px 900px, rgba(255, 236, 190, ${0.18 * pulse}), rgba(255,236,190,0) 55%)`, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
