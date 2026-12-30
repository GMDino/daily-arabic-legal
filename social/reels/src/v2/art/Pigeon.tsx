import React from 'react';
import {v2} from '../illustratedTheme';
import {clamp, easeOut, ramp} from '../anim';

type Variant = 'classic' | 'white' | 'dove';

const COATS: Record<Variant, {body: string; light: string; dark: string; head: string; wing: string; wingLine: string}> = {
  classic: {body: v2.pigeon, light: v2.pigeonLight, dark: v2.pigeonDeep, head: '#5C6E86', wing: v2.pigeonDark, wingLine: '#26313F'},
  white: {body: '#F7EFE2', light: '#FFFBF3', dark: '#C9B79E', head: '#F1E6D4', wing: '#E2D0B5', wingLine: '#B79F84'},
  dove: {body: '#9AA9BC', light: '#E3EAF1', dark: '#4A5C74', head: '#6E8099', wing: '#5E7089', wingLine: '#35445A'},
};

export const StandingPigeon: React.FC<{
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  frame: number;
  phase?: number;
  peck?: boolean;
  variant?: Variant;
  tilt?: number;
  opacity?: number;
}> = ({x, y, scale = 1, facing = 1, frame, phase = 0, peck = true, variant = 'classic', tilt = 0, opacity = 1}) => {
  const t = frame / 30;
  const c = COATS[variant];
  const bob = Math.sin(t * 2.4 + phase) * 2.2;
  const peckCycle = (t * 0.75 + phase * 0.37) % 1;
  const peckAngle = peck && peckCycle < 0.22 ? Math.sin((peckCycle / 0.22) * Math.PI) * 36 : 0;
  const headAngle = peckAngle + Math.sin(t * 2.8 + phase) * 3;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${tilt}) scale(${scale * facing} ${scale})`} opacity={opacity}>
      {/* hard cast shadow */}
      <ellipse cx={8} cy={52} rx={62} ry={11} fill="#071C28" opacity={0.35} />
      {/* legs */}
      <g stroke={v2.coral} strokeWidth={5} strokeLinecap="round" fill="none">
        <line x1={-8} y1={24} x2={-8} y2={46} />
        <line x1={12} y1={24} x2={12} y2={46} />
        <path d="M -20 48 L -8 46 L 2 49" />
        <path d="M 0 48 L 12 46 L 22 49" />
      </g>
      {/* tail */}
      <path d="M 34 -4 L 92 8 L 96 20 L 84 28 L 36 20 Z" fill={c.dark} />
      <path d="M 40 14 L 88 22" stroke={v2.teal} strokeWidth={4} opacity={0.55} strokeLinecap="round" />
      {/* body */}
      <ellipse cx={0} cy={0} rx={50} ry={34} fill={c.body} />
      <ellipse cx={-6} cy={9} rx={38} ry={22} fill={c.light} />
      {/* wing */}
      <path d="M -20 -12 C 10 -30 44 -22 50 0 C 40 22 6 26 -22 15 C -8 7 -8 -2 -20 -12 Z" fill={c.wing} />
      <path d="M 2 -10 C 22 -4 30 6 24 16" stroke={c.wingLine} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d="M -12 -4 C 8 2 16 10 12 18" stroke={c.wingLine} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.75} />
      {/* head group rotates for the peck */}
      <g transform={`rotate(${headAngle} -18 -10)`}>
        <path d="M -30 2 C -44 -12 -48 -30 -40 -46 L -18 -46 C -16 -28 -10 -14 -2 -2 Z" fill={c.body} />
        <ellipse cx={-30} cy={-24} rx={12} ry={17} fill={v2.neckTeal} opacity={0.9} transform="rotate(-18 -30 -24)" />
        <ellipse cx={-28} cy={-22} rx={7} ry={11} fill={v2.neckViolet} opacity={0.75} transform="rotate(-18 -28 -22)" />
        <circle cx={-36} cy={-48} r={20} fill={c.head} />
        <circle cx={-45} cy={-52} r={6.4} fill="#FFF7E6" />
        <circle cx={-47} cy={-52} r={3.2} fill="#151A21" />
        <circle cx={-48.4} cy={-53.4} r={1.2} fill="#FFFFFF" />
        <path d="M -54 -47 L -74 -43 L -55 -37 Z" fill="#E5A23E" />
        <ellipse cx={-56} cy={-45} rx={5} ry={4} fill="#F4E9DB" />
      </g>
    </g>
  );
};

export const FlyingPigeon: React.FC<{
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  frame: number;
  phase?: number;
  tilt?: number;
  variant?: Variant;
  opacity?: number;
}> = ({x, y, scale = 1, facing = 1, frame, phase = 0, tilt = 0, variant = 'classic', opacity = 1}) => {
  const t = frame / 30;
  const c = COATS[variant];
  const flap = Math.sin(t * 12 + phase);
  const up = 0.18 + 0.82 * (flap * 0.5 + 0.5);
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale * facing} ${scale})`} opacity={opacity}>
      {/* tail */}
      <path d="M 34 -6 L 92 -18 L 100 0 L 92 18 L 34 10 Z" fill={c.dark} />
      {/* far wing */}
      <g transform={`scale(1 ${-up * 0.75})`}>
        <path d="M -2 -8 C 12 -46 40 -86 74 -98 C 72 -64 56 -30 26 -4 Z" fill={c.dark} />
      </g>
      {/* body */}
      <ellipse cx={0} cy={0} rx={44} ry={20} transform="rotate(-8)" fill={c.body} />
      <ellipse cx={-6} cy={6} rx={30} ry={11} fill={c.light} />
      {/* near wing */}
      <g transform={`scale(1 ${up})`}>
        <path d="M -10 -6 C 2 -52 26 -98 62 -112 C 62 -76 46 -36 18 -2 Z" fill={c.wing} />
        <path d="M 4 -20 C 22 -50 38 -76 56 -94" stroke={c.wingLine} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <path d="M 8 -10 C 24 -38 38 -58 52 -74" stroke={c.wingLine} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
      {/* head */}
      <circle cx={-46} cy={-14} r={14} fill={c.head} />
      <ellipse cx={-36} cy={-8} rx={7} ry={9} fill={v2.neckTeal} opacity={0.85} />
      <circle cx={-52} cy={-17} r={4} fill="#FFF7E6" />
      <circle cx={-53.4} cy={-17} r={2} fill="#151A21" />
      <path d="M -58 -14 L -72 -11 L -58 -7 Z" fill="#E5A23E" />
    </g>
  );
};

export type FlightSpec = {
  from: [number, number];
  to: [number, number];
  scale: number;
  phase: number;
  variant?: Variant;
  facing?: 1 | -1;
  delay?: number;
};

/** A flock that erupts from the rooftop at `cue` and arcs across the sky. */
export const Flock: React.FC<{frame: number; cue: number; specs: FlightSpec[]; duration?: number}> = ({
  frame,
  cue,
  specs,
  duration = 44,
}) => (
  <g>
    {specs.map((s, i) => {
      const p = easeOut(ramp(frame, cue + (s.delay ?? 0), duration));
      if (p <= 0) return null;
      const x = s.from[0] + (s.to[0] - s.from[0]) * p;
      const y = s.from[1] + (s.to[1] - s.from[1]) * p - Math.sin(p * Math.PI) * 60;
      const tilt = -12 + Math.sin(p * 6 + s.phase) * 6;
      // soft motion streaks behind the bird
      return (
        <g key={i}>
          <line
            x1={x + 40 * s.scale * (s.facing ?? -1)}
            y1={y + 14 * s.scale}
            x2={x + 130 * s.scale * (s.facing ?? -1)}
            y2={y + 34 * s.scale}
            stroke="#FFE8BF"
            strokeWidth={5 * s.scale}
            strokeLinecap="round"
            opacity={clamp(1 - p) * 0.55}
          />
          <FlyingPigeon x={x} y={y} scale={s.scale} facing={s.facing ?? -1} frame={frame + i * 7} phase={s.phase} tilt={tilt} variant={s.variant ?? 'classic'} opacity={clamp(p * 6)} />
        </g>
      );
    })}
  </g>
);

export const HERO_FLOCK: FlightSpec[] = [
  {from: [560, 1240], to: [180, 310], scale: 1.25, phase: 0.2, delay: 0, variant: 'classic'},
  {from: [640, 1250], to: [430, 250], scale: 1.0, phase: 1.3, delay: 4, variant: 'dove'},
  {from: [470, 1260], to: [700, 200], scale: 0.86, phase: 2.1, delay: 7, variant: 'classic'},
  {from: [700, 1270], to: [940, 330], scale: 1.04, phase: 0.9, delay: 5, variant: 'white'},
  {from: [520, 1280], to: [310, 640], scale: 0.72, phase: 2.6, delay: 10, variant: 'classic'},
  {from: [600, 1290], to: [860, 560], scale: 0.64, phase: 3.4, delay: 12, variant: 'dove'},
  {from: [380, 1270], to: [640, 420], scale: 0.55, phase: 4.2, delay: 2, variant: 'white'},
];
