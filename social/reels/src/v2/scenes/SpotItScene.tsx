import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {StandingPigeon} from '../art/Pigeon';
import {HangingSign, ShaddaChar, ShowerPictogram} from '../art/Props';
import {GrainOverlay, HalftoneLayer, SpeckleOverlay, Vignette} from '../art/Texture';
import {clamp, pop, ramp, scaleIn} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';
import {cueFrame, Kicker, SceneProps} from './shared';

type Side = {arabic: string; label: string; verdict: string};

const swingAfter = (frame: number, cue: number) => {
  if (frame < cue) return Math.sin(frame * 0.09) * 2.2;
  const t = (frame - cue) / 30;
  return Math.sin(t * 13) * 13 * Math.exp(-t * 3.2) + Math.sin(frame * 0.09) * 1.6;
};

export const SpotItScene: React.FC<SceneProps> = ({data, timing}) => {
  const frame = useCurrentFrame();
  const question = String(data.question ?? 'LOOK FOR THE LITTLE w');
  const bathroom = data.bathroom as Side;
  const pigeons = data.pigeons as Side;

  const spotCue = cueFrame(timing, 'spot', 0.5);
  const bathCue = cueFrame(timing, bathroom.label, 1.8);
  const pigCue = cueFrame(timing, pigeons.label, 2.7);

  const signAIn = scaleIn(frame, 2, 14, 1.7);
  const signBIn = scaleIn(frame, 5, 14, 1.7);
  const charIn = scaleIn(frame, 0, 14, 2.0);
  const glowA = clamp(ramp(frame, bathCue, 8));
  const glowB = clamp(ramp(frame, pigCue, 8));
  const verdictA = scaleIn(frame, bathCue + 4, 10, 2.3);
  const verdictB = scaleIn(frame, pigCue + 4, 10, 2.3);
  const swingA = swingAfter(frame, bathCue);
  const swingB = swingAfter(frame, pigCue);
  const qIn = pop(frame, spotCue, 12, 1.5);
  const wig = frame < spotCue ? 0 : 1;
  const pulse = 1 + 0.05 * Math.sin(frame * 0.4);

  return (
    <AbsoluteFill style={{background: '#123B4D'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="spot-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14465A" />
            <stop offset="55%" stopColor="#0F3345" />
            <stop offset="100%" stopColor="#0A2231" />
          </linearGradient>
          <radialGradient id="spot-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD98F" stopOpacity={0.75} />
            <stop offset="100%" stopColor="#FFD98F" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#spot-bg)" />
        <circle cx={150} cy={1500} r={380} fill={v2.teal} opacity={0.35} />
        <circle cx={950} cy={1330} r={240} fill={v2.coral} opacity={0.12} />
        <path d="M 0 1330 Q 270 1270 540 1330 T 1080 1310 L 1080 1920 L 0 1920 Z" fill="#081B28" opacity={0.55} />

        {/* question */}
        <g opacity={clamp(qIn * 2)} transform={`translate(0 ${(1 - clamp(qIn)) * 24})`}>
          <text x={540} y={306} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={40} letterSpacing="7" fill={v2.goldLight}>
            {question.replace(/w$/i, '').trim()}
          </text>
          <text x={540} y={446} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={150} fill={v2.gold} stroke={v2.ink} strokeWidth={10} paintOrder="stroke" transform={`rotate(${Math.sin(frame * 0.2) * 3} 540 400) scale(${1 + wig * 0.02 * Math.sin(frame * 0.35)})`}>
            w
          </text>
        </g>

        {/* soft glow behind the bathroom sign when it lands */}
        <circle cx={290} cy={800} r={330} fill="url(#spot-glow)" opacity={glowA * (0.7 + 0.3 * pulse)} />

        {/* sign A: bathroom (has the shadda) */}
        <g opacity={clamp(signAIn * 2)} transform={`translate(0 ${(1 - clamp(signAIn)) * -120})`}>
          <HangingSign x={290} y={820} w={400} h={500} swing={swingA} fill={glowA > 0.4 ? '#1C6378' : v2.teal} ropeTo={-380}>
            <text x={0} y={-118} textAnchor="middle" fontFamily={v2Fonts.arabic} fontWeight={700} fontSize={130} fill={v2.cream}>
              {bathroom.arabic}
            </text>
            <ShowerPictogram x={-26} y={72} s={1.25} frame={frame} color={v2.cream} drop={v2.goldLight} />
            <text x={0} y={176} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={30} letterSpacing="6" fill={v2.goldLight}>
              WC
            </text>
            {/* shadda highlight */}
            <g opacity={glowA}>
              <ellipse cx={-44} cy={-158} rx={42 * pulse} ry={30 * pulse} fill="none" stroke={v2.gold} strokeWidth={8} />
            </g>
          </HangingSign>
        </g>

        {/* sign B: pigeons (no mark) */}
        <g opacity={clamp(signBIn * 2)} transform={`translate(0 ${(1 - clamp(signBIn)) * -120})`}>
          <HangingSign x={790} y={820} w={400} h={500} swing={swingB} fill="#2A5468" edge={v2.goldLight} ropeTo={-380}>
            <text x={0} y={-118} textAnchor="middle" fontFamily={v2Fonts.arabic} fontWeight={700} fontSize={130} fill={v2.cream}>
              {pigeons.arabic}
            </text>
            <StandingPigeon x={-6} y={70} scale={1.08} frame={frame} phase={1.2} />
            <text x={0} y={176} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={30} letterSpacing="6" fill={v2.goldLight}>
              COO
            </text>
          </HangingSign>
        </g>

        {/* the shadda character as the sign holder */}
        <g opacity={clamp(charIn * 2)}>
          <ShaddaChar x={540} y={548} scale={1.28} frame={frame} armL={-62} armR={-62} lookX={frame > bathCue ? -4 : 4} lookY={3} face={frame >= bathCue && frame < pigCue ? 'happy' : 'happy'} shadow={false} />
        </g>

        {/* verdict plates */}
        <g opacity={clamp(verdictA * 2)} transform={`translate(290 1200) scale(${0.6 + 0.4 * verdictA}) rotate(-2)`}>
          <rect x={-190} y={-70} width={380} height={140} rx={26} fill={v2.gold} stroke={v2.ink} strokeWidth={7} />
          <text x={0} y={-8} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={54} fill={v2.ink}>
            {bathroom.label}
          </text>
          <text x={0} y={44} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={30} letterSpacing="4" fill={v2.ink}>
            {bathroom.verdict}
          </text>
        </g>
        <g opacity={clamp(verdictB * 2)} transform={`translate(790 1200) scale(${0.6 + 0.4 * verdictB}) rotate(2)`}>
          <rect x={-190} y={-70} width={380} height={140} rx={26} fill={v2.cream} stroke={v2.ink} strokeWidth={7} />
          <text x={0} y={-8} textAnchor="middle" fontFamily={v2Fonts.display} fontWeight={700} fontSize={54} fill={v2.ink}>
            {pigeons.label}
          </text>
          <text x={0} y={44} textAnchor="middle" fontFamily={v2Fonts.mono} fontWeight={600} fontSize={30} letterSpacing="4" fill={v2.coralDark}>
            {pigeons.verdict}
          </text>
        </g>
      </svg>

      <Kicker text="THE 1 SECOND TEST" x={64} y={140} bar={v2.coral} />
      <HalftoneLayer opacity={0.22} blend="overlay" mask="linear-gradient(to bottom, rgba(0,0,0,0.85), rgba(0,0,0,0) 46%)" />
      <SpeckleOverlay opacity={0.5} />
      <GrainOverlay opacity={0.4} />
      <Vignette strength={0.48} />
    </AbsoluteFill>
  );
};
