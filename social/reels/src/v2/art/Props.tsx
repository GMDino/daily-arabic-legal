import React from 'react';
import {v2} from '../illustratedTheme';
import {clamp, easeOutBack, ramp} from '../anim';

export const HandUnderline: React.FC<{x: number; y: number; w: number; progress: number; color?: string; thickness?: number}> = ({
  x,
  y,
  w,
  progress,
  color = v2.coral,
  thickness = 12,
}) => {
  const p = clamp(progress);
  return (
    <g>
      <path
        d={`M ${x} ${y} q ${w * 0.25} ${-10} ${w * 0.5} ${-2} t ${w * 0.5} ${-4}`}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    </g>
  );
};

export const HandArrow: React.FC<{
  d: string;
  progress: number;
  color?: string;
  width?: number;
  head?: boolean;
}> = ({d, progress, color = v2.ink, width = 8, head = true}) => {
  const p = clamp(progress);
  // Arrow head drawn at the end point: parse last coordinate pair from the path
  const nums = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [0, 0];
  const ex = nums[nums.length - 2];
  const ey = nums[nums.length - 1];
  return (
    <g opacity={p > 0 ? 1 : 0}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {head ? (
        <path
          d={`M ${ex - 26} ${ey - 20} L ${ex} ${ey} L ${ex - 30} ${ey + 12}`}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={clamp((p - 0.8) / 0.2)}
        />
      ) : null}
    </g>
  );
};

/** Waiter's arm in a white sleeve, pointing straight up in local space. */
export const WaiterArm: React.FC<{
  x: number;
  y: number;
  angle: number;
  scale?: number;
  frame: number;
  cue: number;
  fingerCue?: number;
}> = ({x, y, angle, scale = 1, frame, cue, fingerCue}) => {
  const rise = easeOutBack(ramp(frame, cue, 16), 1.3);
  const finger = easeOutBack(ramp(frame, fingerCue ?? cue + 5, 12), 2.0);
  const t = frame / 30;
  const wave = Math.sin(t * 2.2) * 1.6;
  const offset = (1 - rise) * 640;
  const tipX = Math.sin((angle * Math.PI) / 180) * -1;
  return (
    <g transform={`translate(${x} ${y + offset}) rotate(${angle + wave * 0.3}) scale(${scale})`}>
      {/* shadow form behind arm */}
      <g transform="translate(18 14)" opacity={0.28}>
        <rect x={-46} y={-250} width={92} height={330} rx={42} fill="#0B2233" />
        <rect x={-54} y={-366} width={108} height={120} rx={44} fill="#0B2233" />
        <rect x={-19} y={-524} width={38} height={180} rx={19} fill="#0B2233" />
      </g>
      {/* shirt sleeve */}
      <path d="M -62 40 L -70 420 L 70 420 L 62 40 Z" fill={v2.cream} stroke={v2.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -62 40 L -70 420 L -30 420 L -26 40 Z" fill="#E3C9A6" opacity={0.6} />
      {/* teal cuff */}
      <rect x={-66} y={40} width={132} height={44} rx={10} fill={v2.teal} stroke={v2.ink} strokeWidth={7} />
      <circle cx={0} cy={62} r={7} fill={v2.gold} />
      {/* forearm */}
      <rect x={-46} y={-262} width={92} height={312} rx={42} fill="#D99A6C" stroke={v2.ink} strokeWidth={7} />
      <rect x={-40} y={-250} width={26} height={280} rx={13} fill="#F0BE95" opacity={0.55} />
      <path d="M 14 -236 L 34 -236 L 34 -34 L 14 -34 Z" fill="#B8774E" opacity={0.45} />
      {/* palm */}
      <rect x={-56} y={-374} width={112} height={132} rx={46} fill="#D99A6C" stroke={v2.ink} strokeWidth={7} />
      <path d="M -32 -350 C -22 -366 2 -366 12 -350" stroke="#B8774E" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
      {/* curled fingers */}
      <g fill="#E3A678" stroke={v2.ink} strokeWidth={7}>
        <rect x={18} y={-372} width={54} height={36} rx={18} />
        <rect x={22} y={-334} width={50} height={34} rx={17} />
        <rect x={20} y={-296} width={44} height={32} rx={16} />
      </g>
      {/* thumb */}
      <rect x={-86} y={-338} width={48} height={70} rx={22} transform="rotate(-18 -80 -300)" fill="#E3A678" stroke={v2.ink} strokeWidth={7} />
      {/* pointing index finger (extends with the finger cue) */}
      <g transform={`translate(0 -370) scale(1 ${0.55 + 0.45 * finger}) translate(0 370)`}>
        <rect x={-19} y={-534} width={38} height={200} rx={19} fill="#E3A678" stroke={v2.ink} strokeWidth={7} />
        <rect x={-9} y={-518} width={7} height={150} rx={4} fill="#F7C9A2" opacity={0.7} />
        <ellipse cx={0} cy={-514} rx={10} ry={12} fill="#F7DCC6" opacity={0.85} />
      </g>
    </g>
  );
};

/** The shadda mark as a tiny character: coral little w with eyes, arms and legs. */
export const ShaddaChar: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  face?: 'happy' | 'wink' | 'wow';
  armL?: number;
  armR?: number;
  walk?: boolean;
  wave?: boolean;
  lookX?: number;
  lookY?: number;
  colour?: string;
  shadow?: boolean;
}> = ({x, y, scale = 1, frame, face = 'happy', armL = 0, armR = 0, walk = false, wave = false, lookX = 0, lookY = 0, colour = v2.coral, shadow = true}) => {
  const t = frame / 30;
  const step = walk ? Math.sin(t * 11) : 0;
  const bob = walk ? Math.abs(Math.sin(t * 11)) * -8 : Math.sin(t * 2.4) * 4;
  const blink = (t % 3.1) < 0.12;
  const waveA = wave ? Math.sin(t * 9) * 22 : 0;
  const outline = `M -52 -4 C -48 24 -14 26 -8 0 C -4 -16 4 -16 8 0 C 14 26 48 24 52 -4`;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale})`}>
      {shadow ? <ellipse cx={0} cy={84} rx={60} ry={11} fill="#071C28" opacity={0.28} /> : null}
      {/* legs */}
      <g stroke={v2.ink} strokeWidth={9} strokeLinecap="round" fill="none">
        <path d={`M -22 26 L ${-24 + step * 10} 66 L ${-28 + step * 14} 82`} />
        <path d={`M 22 26 L ${24 - step * 10} 66 L ${28 - step * 14} 82`} />
      </g>
      <g fill={v2.ink}>
        <ellipse cx={-26 + step * 14} cy={84} rx={17} ry={8} />
        <ellipse cx={26 - step * 14} cy={84} rx={17} ry={8} />
      </g>
      {/* arms */}
      <g stroke={v2.coral} strokeWidth={13} strokeLinecap="round" fill="none">
        <path d="M -50 2 C -72 6 -86 14 -92 28" transform={`rotate(${armL} -50 2)`} />
        <path d="M 50 2 C 72 6 86 14 92 28" transform={`rotate(${armR + waveA} 50 2)`} />
      </g>
      <g stroke={v2.ink} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5}>
        <path d="M -50 2 C -72 6 -86 14 -92 28" transform={`rotate(${armL} -50 2)`} />
        <path d="M 50 2 C 72 6 86 14 92 28" transform={`rotate(${armR + waveA} 50 2)`} />
      </g>
      {/* body: the shadda w, thick coral stroke with ink outline and offset print shadow */}
      <path d={outline} fill="none" stroke={v2.ink} strokeWidth={36} strokeLinecap="round" transform="translate(6 8)" opacity={0.3} />
      <path d={outline} fill="none" stroke={v2.ink} strokeWidth={32} strokeLinecap="round" />
      <path d={outline} fill="none" stroke={colour} strokeWidth={21} strokeLinecap="round" />
      <path d={outline} fill="none" stroke="#FFB199" strokeWidth={5} strokeLinecap="round" opacity={0.65} transform="translate(-2 -6)" />
      {/* cheeks */}
      <ellipse cx={-30} cy={12} rx={9} ry={5.5} fill="#FF8E7A" opacity={0.65} />
      <ellipse cx={30} cy={12} rx={9} ry={5.5} fill="#FF8E7A" opacity={0.65} />
      {/* eyes */}
      <g>
        <ellipse cx={-20} cy={-26} rx={11} ry={blink ? 2 : 12} fill="#FFF8EC" />
        <ellipse cx={20} cy={-26} rx={11} ry={blink ? 2 : 12} fill="#FFF8EC" />
        {!blink ? (
          <>
            <circle cx={-20 + lookX} cy={-26 + lookY} r={5.6} fill={v2.ink} />
            <circle cx={20 + lookX} cy={-26 + lookY} r={5.6} fill={v2.ink} />
            <circle cx={-21.6 + lookX} cy={-28 + lookY} r={2} fill="#FFFFFF" />
            <circle cx={18.4 + lookX} cy={-28 + lookY} r={2} fill="#FFFFFF" />
          </>
        ) : null}
        {face === 'wow' ? (
          <>
            <circle cx={-20} cy={-26} r={11} fill="none" stroke={v2.ink} strokeWidth={4} />
            <circle cx={20} cy={-26} r={11} fill="none" stroke={v2.ink} strokeWidth={4} />
            <ellipse cx={0} cy={22} rx={9} ry={12} fill={v2.ink} />
          </>
        ) : null}
      </g>
      {/* brows */}
      <g stroke={v2.ink} strokeWidth={4.5} strokeLinecap="round">
        <path d={face === 'wow' ? 'M -32 -44 L -12 -50' : 'M -31 -42 Q -21 -48 -11 -43'} />
        <path d={face === 'wow' ? 'M 32 -44 L 12 -50' : 'M 31 -42 Q 21 -48 11 -43'} />
      </g>
    </g>
  );
};

/** Hanging wooden/enamel sign with a swing angle. */
export const HangingSign: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  swing?: number;
  fill?: string;
  edge?: string;
  ropeTo?: number;
  children?: React.ReactNode;
}> = ({x, y, w = 320, h = 240, swing = 0, fill = v2.teal, edge = v2.cream, ropeTo = -110, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${swing})`}>
    {/* ropes */}
    <line x1={-w * 0.34} y1={-h / 2} x2={-w * 0.22} y2={ropeTo} stroke={v2.ink} strokeWidth={7} strokeLinecap="round" />
    <line x1={w * 0.34} y1={-h / 2} x2={w * 0.22} y2={ropeTo} stroke={v2.ink} strokeWidth={7} strokeLinecap="round" />
    <circle cx={0} cy={ropeTo - 8} r={11} fill={v2.ink} />
    {/* board */}
    <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={22} fill={v2.ink} opacity={0.32} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={fill} stroke={v2.ink} strokeWidth={8} />
    <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={13} fill="none" stroke={edge} strokeWidth={5} opacity={0.85} />
    <circle cx={-w * 0.34} cy={-h / 2 + 26} r={7} fill={edge} />
    <circle cx={w * 0.34} cy={-h / 2 + 26} r={7} fill={edge} />
    {children}
  </g>
);

/** Small cream hand-drawn "person" pictogram for sign use. */
export const PersonPictogram: React.FC<{x: number; y: number; s?: number; color?: string; dress?: boolean}> = ({
  x,
  y,
  s = 1,
  color = v2.cream,
  dress = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
    <circle cx={0} cy={-34} r={13} />
    {dress ? (
      <path d="M -8 -20 L 8 -20 L 22 22 L -22 22 Z" />
    ) : (
      <path d="M -11 -20 L 11 -20 L 14 12 L -14 12 Z" />
    )}
    <rect x={-13} y={dress ? 22 : 12} width={10} height={30} rx={5} />
    <rect x={3} y={dress ? 22 : 12} width={10} height={30} rx={5} />
    <rect x={-22} y={-18} width={9} height={30} rx={4.5} />
    <rect x={13} y={-18} width={9} height={30} rx={4.5} />
  </g>
);

/** Shower head icon with falling drops, used on bathroom art. */
export const ShowerPictogram: React.FC<{x: number; y: number; s?: number; frame: number; color?: string; drop?: string}> = ({
  x,
  y,
  s = 1,
  frame,
  color = v2.cream,
  drop = v2.goldLight,
}) => {
  const t = frame / 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 0 L 0 -38 Q 0 -62 26 -62 L 38 -62" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" />
      <path d="M 22 -50 Q 34 -50 40 -58 L 78 -58 Q 84 -40 76 -28 L 40 -28 Q 30 -38 22 -50 Z" fill={color} />
      {[0, 1, 2, 3, 4].map((i) => {
        const ph = (t * 1.6 + i * 0.23) % 1;
        return <circle key={i} cx={44 + i * 8} cy={-18 + ph * 54} r={5.5 - i * 0.4} fill={drop} opacity={clamp(1 - ph * 0.8)} />;
      })}
    </g>
  );
};
