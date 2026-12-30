import React from 'react';
import {v2} from '../illustratedTheme';

const Dome: React.FC<{x: number; base: number; rx: number; ry: number}> = ({x, base, rx, ry}) => (
  <g>
    <rect x={x - rx * 0.86} y={base - 24} width={rx * 1.72} height={24} />
    <path
      d={`M ${x - rx} ${base - 24} C ${x - rx} ${base - 24 - ry * 1.25}, ${x + rx} ${base - 24 - ry * 1.25}, ${x + rx} ${base - 24} Z`}
    />
    <line x1={x} y1={base - 24 - ry * 0.92} x2={x} y2={base - 24 - ry * 1.42} strokeWidth={5} stroke="currentColor" />
    <circle cx={x} cy={base - 24 - ry * 1.5} r={6} />
  </g>
);

const Minaret: React.FC<{x: number; top: number; base: number; w?: number}> = ({x, top, base, w = 24}) => (
  <g>
    <rect x={x - w / 2} y={top + 46} width={w} height={base - top - 46} rx={2} />
    <rect x={x - w * 0.95} y={top + 70} width={w * 1.9} height={11} rx={4} />
    <rect x={x - w * 0.78} y={top + 124} width={w * 1.56} height={9} rx={4} />
    <path d={`M ${x - w * 0.64} ${top + 46} L ${x} ${top} L ${x + w * 0.64} ${top + 46} Z`} />
    <line x1={x} y1={top} x2={x} y2={top - 22} stroke="currentColor" strokeWidth={4} />
    <circle cx={x} cy={top - 26} r={5} />
  </g>
);

const Cloud: React.FC<{x: number; y: number; s: number; color: string; shade: string; opacity?: number}> = ({
  x,
  y,
  s,
  color,
  shade,
  opacity = 0.72,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path
      d="M -150 26 C -186 26 -188 -12 -150 -16 C -148 -50 -96 -60 -76 -34 C -58 -74 12 -76 28 -32 C 62 -56 116 -34 110 -2 C 150 0 152 26 118 26 Z"
      fill={shade}
      transform="translate(6 10)"
      opacity={0.5}
    />
    <path
      d="M -150 26 C -186 26 -188 -12 -150 -16 C -148 -50 -96 -60 -76 -34 C -58 -74 12 -76 28 -32 C 62 -56 116 -34 110 -2 C 150 0 152 26 118 26 Z"
      fill={color}
    />
    <path d="M -118 -10 C -104 -32 -76 -38 -60 -22" stroke={shade} strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
  </g>
);

export type SkyVariant = 'sunset' | 'dusk' | 'coral' | 'teal';

const SKY_STOPS: Record<SkyVariant, string[]> = {
  sunset: ['#10294A', '#1C4A68', '#35708A', '#7C9C9B', '#E79A5E', '#F8CA8C'],
  dusk: ['#0B1F3B', '#163C58', '#2A5E76', '#567F8A', '#C98663', '#F1B27B'],
  coral: ['#2B1D46', '#5B3560', '#A8506A', '#E07A5F', '#F4A261', '#FBD08A'],
  teal: ['#08202F', '#123E50', '#1E5B6B', '#3B8188', '#8FB7A6', '#F0C98A'],
};

export const SkyBackdrop: React.FC<{
  frame: number;
  id: string;
  variant?: SkyVariant;
  sunX?: number;
  sunY?: number;
  sunR?: number;
  sunOpacity?: number;
  cloudOpacity?: number;
}> = ({frame, id, variant = 'sunset', sunX = 760, sunY = 640, sunR = 138, sunOpacity = 1, cloudOpacity = 1}) => {
  const stops = SKY_STOPS[variant];
  const t = frame / 30;
  const rayAngle = frame * 0.12;
  const rays = Array.from({length: 14}, (_, i) => (i / 14) * Math.PI * 2);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="26%" stopColor={stops[1]} />
          <stop offset="48%" stopColor={stops[2]} />
          <stop offset="64%" stopColor={stops[3]} />
          <stop offset="78%" stopColor={stops[4]} />
          <stop offset="100%" stopColor={stops[5]} />
        </linearGradient>
        <radialGradient id={`${id}-sunglow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE7B0" stopOpacity={0.95} />
          <stop offset="34%" stopColor="#FFC877" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#FFB25C" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD9A0" stopOpacity={0} />
          <stop offset="100%" stopColor="#FFD9A0" stopOpacity={0.42} />
        </linearGradient>
        <linearGradient id={`${id}-cloud`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE9C8" />
          <stop offset="100%" stopColor="#F0A879" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}-sky)`} />

      {/* drifting haze bands */}
      <ellipse cx={540 + Math.sin(t * 0.25) * 60} cy={1130} rx={900} ry={240} fill={`url(#${id}-haze)`} />
      <ellipse cx={300 + Math.sin(t * 0.18 + 1) * 80} cy={1010} rx={620} ry={120} fill="#FFC58A" opacity={0.12} />

      {/* sun glow and rays */}
      <g opacity={sunOpacity}>
        <circle cx={sunX} cy={sunY} r={sunR * 3.1} fill={`url(#${id}-sunglow)`} />
        <g transform={`rotate(${rayAngle} ${sunX} ${sunY})`}>
          {rays.map((a, i) => (
            <path
              key={i}
              d={`M ${sunX} ${sunY} L ${sunX + Math.cos(a - 0.045) * (sunR * 2.6)} ${sunY + Math.sin(a - 0.045) * (sunR * 2.6)} L ${sunX + Math.cos(a + 0.045) * (sunR * 2.6)} ${sunY + Math.sin(a + 0.045) * (sunR * 2.6)} Z`}
              fill="#FFE2A6"
              opacity={0.16}
            />
          ))}
        </g>
        <circle cx={sunX} cy={sunY} r={sunR} fill="#FFD98F" />
        <circle cx={sunX} cy={sunY} r={sunR * 0.86} fill="#FFE6AE" />
        <circle cx={sunX - sunR * 0.28} cy={sunY - sunR * 0.3} r={sunR * 0.16} fill="#FFF3D4" opacity={0.8} />
      </g>

      {/* clouds */}
      <g opacity={cloudOpacity}>
        <Cloud x={150 + t * 7} y={430} s={0.95} color={`url(#${id}-cloud)`} shade="#C97A5E" opacity={0.6} />
        <Cloud x={880 - t * 5} y={330} s={0.72} color={`url(#${id}-cloud)`} shade="#C97A5E" opacity={0.5} />
        <Cloud x={560 + t * 4} y={905} s={0.56} color="#FFDCB0" shade="#D68A66" opacity={0.42} />
        <Cloud x={230 - t * 3} y={800} s={0.42} color="#FFDCB0" shade="#D68A66" opacity={0.36} />
      </g>

      {/* distant birds */}
      <g stroke="#1B3A52" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6}>
        {[
          [200, 600, 1],
          [246, 574, 0.8],
          [290, 606, 0.9],
          [860, 540, 0.85],
          [905, 566, 0.7],
        ].map(([bx, by, bs], i) => (
          <path
            key={i}
            d={`M ${bx - 14 * bs} ${by} q ${7 * bs} ${-9 * bs} ${14 * bs} 0 q ${7 * bs} ${-9 * bs} ${14 * bs} 0`}
            transform={`translate(0 ${Math.sin(t * 1.6 + i) * 4})`}
          />
        ))}
      </g>
    </g>
  );
};

export const CairoSkyline: React.FC<{frame: number; id: string; offsetX?: number; windows?: boolean}> = ({
  frame,
  id,
  offsetX = 0,
  windows = true,
}) => {
  const t = frame / 30;
  const far = offsetX * 0.35;
  const near = offsetX;
  const twinkle = (i: number) => 0.55 + 0.35 * Math.sin(t * 1.3 + i * 1.7);
  return (
    <g>
      {/* far layer: cool, pale, atmospheric */}
      <g transform={`translate(${far} 0)`} color="#35647B" fill="#35647B" opacity={0.82}>
        <rect x={-40} y={1120} width={190} height={80} />
        <rect x={118} y={1150} width={96} height={50} />
        <Dome x={262} base={1200} rx={56} ry={46} />
        <Minaret x={356} top={952} base={1200} w={20} />
        <rect x={392} y={1130} width={124} height={70} />
        <rect x={432} y={1098} width={42} height={34} />
        <Dome x={578} base={1200} rx={122} ry={94} />
        <Minaret x={716} top={930} base={1200} w={16} />
        <Minaret x={760} top={962} base={1200} w={16} />
        <rect x={792} y={1126} width={132} height={74} />
        <rect x={930} y={1094} width={66} height={106} />
        <Dome x={1018} base={1200} rx={70} ry={58} />
        <rect x={1060} y={1140} width={70} height={60} />
      </g>

      {/* near layer: darker, warmer windows */}
      <g transform={`translate(${near} 0)`} fill="#1B3D52" color="#1B3D52">
        <rect x={-40} y={1296} width={128} height={110} />
        <rect x={86} y={1262} width={72} height={144} />
        <rect x={118} y={1240} width={22} height={22} />
        <Minaret x={206} top={1126} base={1406} w={22} />
        <rect x={236} y={1300} width={122} height={106} />
        <rect x={252} y={1274} width={42} height={26} />
        <Dome x={410} base={1406} rx={66} ry={54} />
        <rect x={480} y={1282} width={92} height={124} />
        <Minaret x={612} top={1176} base={1406} w={20} />
        <rect x={640} y={1310} width={134} height={96} />
        <Dome x={824} base={1406} rx={52} ry={42} />
        <rect x={874} y={1272} width={102} height={134} />
        <rect x={968} y={1244} width={26} height={28} />
        <rect x={982} y={1300} width={140} height={106} />
        {/* rooftop clutter */}
        <rect x={96} y={1238} width={30} height={26} rx={4} />
        <line x1={268} y1={1274} x2={268} y2={1238} stroke="#1B3D52" strokeWidth={4} />
        <line x1={256} y1={1248} x2={280} y2={1248} stroke="#1B3D52" strokeWidth={4} />
        <line x1={256} y1={1258} x2={280} y2={1258} stroke="#1B3D52" strokeWidth={4} />
      </g>

      {windows ? (
        <g transform={`translate(${near} 0)`}>
          {[
            [104, 1284],
            [126, 1284],
            [252, 1312],
            [272, 1312],
            [292, 1312],
            [252, 1338],
            [292, 1338],
            [496, 1300],
            [518, 1300],
            [540, 1300],
            [496, 1330],
            [540, 1330],
            [660, 1326],
            [682, 1326],
            [704, 1326],
            [726, 1326],
            [660, 1352],
            [704, 1352],
            [892, 1290],
            [916, 1290],
            [940, 1290],
            [892, 1320],
            [940, 1320],
            [1000, 1320],
            [1024, 1320],
            [1048, 1320],
            [1000, 1350],
            [1048, 1350],
          ].map(([wx, wy], i) => (
            <rect key={i} x={wx} y={wy} width={12} height={16} rx={2} fill="#FFC56E" opacity={twinkle(i)} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export const Rooftop: React.FC<{frame: number; floor?: boolean; parapetY?: number; detail?: number}> = ({
  frame,
  floor = true,
  parapetY = 1382,
  detail = 1,
}) => {
  const t = frame / 30;
  return (
    <g>
      {/* water tank peeking over the parapet on the left */}
      <g opacity={detail}>
        <rect x={70} y={parapetY - 132} width={150} height={140} rx={14} fill="#1F495D" />
        <rect x={70} y={parapetY - 132} width={150} height={26} rx={12} fill="#2F667B" />
        <ellipse cx={145} cy={parapetY - 132} rx={75} ry={14} fill="#3E7E92" />
        <rect x={128} y={parapetY - 168} width={34} height={38} rx={5} fill="#1F495D" />
        <rect x={82} y={parapetY - 70} width={126} height={8} fill="#173A4C" opacity={0.6} />
      </g>
      {/* laundry line */}
      <g opacity={detail}>
        <path d={`M 720 ${parapetY - 150} Q 880 ${parapetY - 122} 1080 ${parapetY - 160}`} stroke="#0F2C3C" strokeWidth={4} fill="none" />
        {[
          [770, 1, '#F2C14E', 0],
          [840, 0.9, '#FFF3DF', 1.1],
          [915, 1.08, '#E8543F', 2.2],
          [986, 0.92, '#9CC5C0', 3.1],
        ].map(([lx, ls, col, ph], i) => {
          const sway = Math.sin(t * 1.4 + (ph as number)) * 7;
          const top = parapetY - 143 + Math.abs((lx as number) - 880) * 0.03;
          return (
            <g key={i} transform={`translate(${lx} ${top}) rotate(${sway})`} opacity={0.92}>
              <rect x={-26 * (ls as number)} y={0} width={52 * (ls as number)} height={74 * (ls as number)} rx={6} fill={col as string} />
              <rect x={-26 * (ls as number)} y={0} width={52 * (ls as number)} height={10} rx={4} fill="#0F2C3C" opacity={0.25} />
            </g>
          );
        })}
      </g>
      {/* satellite dish on the parapet right */}
      <g transform={`translate(600 ${parapetY - 78}) rotate(-24)`} opacity={detail}>
        <ellipse cx={0} cy={0} rx={34} ry={46} fill="#2B5C70" />
        <ellipse cx={4} cy={-2} rx={26} ry={36} fill="#3F7D91" />
        <line x1={0} y1={40} x2={0} y2={78} stroke="#173A4C" strokeWidth={6} />
        <circle cx={2} cy={-4} r={6} fill="#FFD98F" />
      </g>

      {/* parapet wall */}
      <rect x={-20} y={parapetY} width={1120} height={54} fill="#123647" />
      <rect x={-20} y={parapetY} width={1120} height={8} fill="#3F7F90" opacity={0.85} />
      <rect x={-20} y={parapetY + 30} width={1120} height={4} fill="#0A2432" opacity={0.5} />
      {Array.from({length: 9}, (_, i) => (
        <line key={i} x1={i * 135} y1={parapetY + 8} x2={i * 135} y2={parapetY + 54} stroke="#0A2432" strokeWidth={3} opacity={0.4} />
      ))}

      {floor ? (
        <g>
          <rect x={-20} y={parapetY + 54} width={1120} height={1920 - parapetY} fill="#0C2837" />
          {/* cast shadow of the parapet */}
          <rect x={-20} y={parapetY + 54} width={1120} height={34} fill="#071D29" opacity={0.55} />
          {/* perspective floor lines */}
          {[0.12, 0.3, 0.55, 0.85].map((k, i) => (
            <line
              key={i}
              x1={-20}
              y1={parapetY + 54 + (1920 - parapetY - 54) * k}
              x2={1100}
              y2={parapetY + 54 + (1920 - parapetY - 54) * k}
              stroke="#1E4B60"
              strokeWidth={3}
              opacity={0.55}
            />
          ))}
          {[-400, -150, 90, 330, 570, 810, 1050, 1290, 1530].map((bx, i) => (
            <line key={i} x1={540} y1={parapetY + 54} x2={bx} y2={1920} stroke="#1E4B60" strokeWidth={3} opacity={0.45} />
          ))}
          {/* scattered pebbles / grain of the roof */}
          {[
            [180, 1520],
            [880, 1560],
            [760, 1650],
            [240, 1720],
            [980, 1760],
            [420, 1840],
            [620, 1800],
          ].map(([px, py], i) => (
            <ellipse key={i} cx={px} cy={py} rx={14 + (i % 3) * 5} ry={6 + (i % 2) * 2} fill="#1B4559" opacity={0.7} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export const SkyStage: React.FC<{
  frame: number;
  id: string;
  variant?: SkyVariant;
  sunX?: number;
  sunY?: number;
  sunR?: number;
  sunOpacity?: number;
  cloudOpacity?: number;
  skyline?: boolean;
  rooftop?: boolean;
  parapetY?: number;
  parallax?: number;
  floor?: boolean;
  children?: React.ReactNode;
}> = ({
  frame,
  id,
  variant = 'sunset',
  sunX = 760,
  sunY = 640,
  sunR = 138,
  sunOpacity = 1,
  cloudOpacity = 1,
  skyline = true,
  rooftop = true,
  parapetY = 1382,
  parallax = 0,
  floor = true,
  children,
}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <SkyBackdrop frame={frame} id={id} variant={variant} sunX={sunX} sunY={sunY} sunR={sunR} sunOpacity={sunOpacity} cloudOpacity={cloudOpacity} />
    {skyline ? <CairoSkyline frame={frame} id={id} offsetX={parallax} /> : null}
    {rooftop ? <Rooftop frame={frame} parapetY={parapetY} floor={floor} /> : null}
    {children}
  </svg>
);
