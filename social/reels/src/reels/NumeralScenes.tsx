import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fonts} from '../theme';
import {cueFrame} from '../timing';
import {
  NumCtaSceneData,
  NumGridSceneData,
  NumHookSceneData,
  NumMorphSceneData,
  NumPayoffSceneData,
  NumRouteSceneData,
  NumWordSceneData,
  SceneTiming,
} from '../types';

type SceneProps<T> = {scene: T; timing: SceneTiming};

const NUM = {
  bg: '#0D0913',
  cream: '#FFF4E6',
  coral: '#FF5C3E',
  amber: '#FFC46B',
  mint: '#58E6C4',
  dim: 'rgba(255,244,230,0.55)',
  faint: 'rgba(255,244,230,0.16)',
  line: 'rgba(255,244,230,0.12)',
};

const DISPLAY = '"Space Grotesk", "Noto Naskh Arabic", sans-serif';
const ARABIC = '"Noto Naskh Arabic", serif';

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = (x: number) => {
  const p = clamp(x);
  return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
};
const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const GLYPHS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const LATIN = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const Corner: React.FC<{x: number; y: number; sx: 1 | -1; sy: 1 | -1; color?: string}> = ({x, y, sx, sy, color}) => (
  <div
    style={{
      position: 'absolute',
      left: sx === 1 ? x : x - 30,
      top: sy === 1 ? y : y - 30,
      width: 30,
      height: 30,
      borderLeft: sx === 1 ? `2px solid ${color ?? NUM.coral}` : undefined,
      borderRight: sx === -1 ? `2px solid ${color ?? NUM.coral}` : undefined,
      borderTop: sy === 1 ? `2px solid ${color ?? NUM.coral}` : undefined,
      borderBottom: sy === -1 ? `2px solid ${color ?? NUM.coral}` : undefined,
      opacity: 0.55,
    }}
  />
);

const Hud: React.FC<{left: string; right: string}> = ({left, right}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 86,
          right: 86,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: DISPLAY,
          fontSize: 23,
          fontWeight: 500,
          letterSpacing: '0.2em',
          color: 'rgba(255,244,230,0.62)',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        <span>
          <span style={{color: NUM.coral}}>◆</span> {left}
        </span>
        <span>
          {right} <span style={{color: NUM.mint}}>{String(frame).padStart(3, '0')}</span>
        </span>
      </div>
      <div style={{position: 'absolute', top: 144, left: 86, right: 86, height: 1, backgroundColor: NUM.line}} />
      <Corner x={52} y={166} sx={1} sy={1} />
      <Corner x={1028} y={166} sx={-1} sy={1} />
      <Corner x={52} y={1336} sx={1} sy={-1} />
      <Corner x={1028} y={1336} sx={-1} sy={-1} />
    </>
  );
};

const Arab: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({
  children,
  size,
  color = NUM.cream,
  style,
}) => (
  <div
    dir="rtl"
    lang="ar"
    style={{
      fontFamily: ARABIC,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.35,
      color,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

const usePopAt = (at: number, from = 0.55) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - at;
  const s = spring({frame: Math.max(0, f), fps, config: {damping: 12, mass: 0.55, stiffness: 190}});
  return {
    visible: f >= 0,
    opacity: clamp(f / 4),
    scale: f < 0 ? from : from + (1 - from) * s,
  };
};

const useRiseAt = (at: number, distance = 34) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - at;
  const s = spring({frame: Math.max(0, f), fps, config: {damping: 200, mass: 1, stiffness: 140}});
  return {opacity: clamp(f / 8), transform: `translateY(${(1 - s) * distance}px)`};
};

/* ------------------------------------------------------------------ */
/* 1. HOOK                                                            */
/* ------------------------------------------------------------------ */

export const NumHookScene: React.FC<SceneProps<NumHookSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tailAt = scene.tailCue ? cueFrame(timing.words, scene.tailCue, timing.voStart + 1.4) : Math.round((timing.voStart + 1.4) * fps);
  const tailPop = usePopAt(tailAt, 0.6);
  const sweep = ease((frame - 10) / 16);
  const ringRot = frame * 0.55;
  const scan = (frame * 14) % 1200;

  return (
    <>
      <Hud left={scene.kicker ?? 'Numeral file'} right="glyphs 01 to 10" />
      <div
        style={{
          position: 'absolute',
          left: 540 - 390,
          top: 700 - 390,
          width: 780,
          height: 780,
          borderRadius: '50%',
          border: '2px dashed rgba(255,92,62,0.22)',
          transform: `rotate(${ringRot}deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 540 - 300,
          top: 700 - 300,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,92,62,0.20), rgba(255,92,62,0) 68%)',
          transform: `scale(${0.94 + 0.06 * Math.sin(frame / 9)})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: 'linear-gradient(90deg, rgba(255,92,62,0), rgba(255,92,62,0.6), rgba(255,92,62,0))',
          transform: `translateY(${180 + scan}px)`,
          opacity: 0.4,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 226,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 12,
        }}
      >
        {scene.arabicRow.map((glyph, i) => {
          const settle = 2 + i * 1.3;
          const live = frame >= settle;
          const shown = live ? glyph : GLYPHS[Math.floor(rand(frame * 0.9 + i * 7) * 10)];
          const wave = live ? 1 + 0.11 * Math.sin(frame / 6 - i * 0.55) : 0.9;
          return (
            <span
              key={i}
              dir="ltr"
              style={{
                fontFamily: ARABIC,
                fontWeight: 700,
                fontSize: 122,
                lineHeight: 1.2,
                color: live ? NUM.cream : NUM.amber,
                textShadow: live ? '0 0 34px rgba(255,92,62,0.55)' : 'none',
                opacity: live ? 1 : 0.55,
                transform: `scale(${wave})`,
                display: 'inline-block',
              }}
            >
              {shown}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 420, left: 70, right: 70, textAlign: 'center'}}>
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 96,
            lineHeight: 1.02,
            letterSpacing: '-0.02em',
            color: NUM.cream,
            textTransform: 'uppercase',
            opacity: clamp((frame - 0) / 4),
            transform: `translateY(${(1 - ease(frame / 8)) * 26}px)`,
          }}
        >
          {scene.pre}
        </div>
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 236,
            lineHeight: 1.04,
            letterSpacing: '-0.04em',
            color: NUM.coral,
            textTransform: 'uppercase',
            marginTop: -6,
            textShadow: '0 0 60px rgba(255,92,62,0.45)',
            transform: `scale(${0.92 + 0.08 * ease((frame - 2) / 8)})`,
            opacity: clamp((frame - 1) / 4),
          }}
        >
          {scene.hero}
          <div
            style={{
              position: 'absolute',
              left: 6,
              right: 6,
              bottom: 8,
              height: 14,
              borderRadius: 8,
              backgroundColor: NUM.amber,
              transformOrigin: 'left center',
              transform: `scaleX(${sweep})`,
            }}
          />
        </div>
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 96,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: NUM.cream,
            textTransform: 'uppercase',
            opacity: clamp((frame - 4) / 6),
          }}
        >
          {scene.post}
        </div>
      </div>
      {scene.tail ? (
        <div
          style={{
            position: 'absolute',
            top: 1104,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: tailPop.opacity * 0.95,
            transform: `scale(${tailPop.scale})`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 16,
              padding: '16px 38px 18px',
              borderRadius: 999,
              border: `2px solid ${NUM.coral}`,
              backgroundColor: 'rgba(255,92,62,0.14)',
              fontFamily: DISPLAY,
              fontWeight: 700,
              fontSize: 42,
              letterSpacing: '0.06em',
              color: NUM.cream,
              textTransform: 'uppercase',
              boxShadow: '0 0 44px rgba(255,92,62,0.28)',
            }}
          >
            {scene.tail}
            <span style={{color: NUM.coral, transform: `translateY(${Math.sin(frame / 4) * 4}px)`}}>↓</span>
          </div>
        </div>
      ) : null}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 2. THE TEN NUMERALS                                                */
/* ------------------------------------------------------------------ */

export const NumGridScene: React.FC<SceneProps<NumGridSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cues = scene.numerals.map((n, i) => cueFrame(timing.words, n.cue, timing.voStart + 1.7 + i * 0.5));
  let active = -1;
  cues.forEach((c, i) => {
    if (frame >= c) active = i;
  });
  const lastCue = cues[cues.length - 1] ?? 0;
  const doneAt = Math.max(lastCue + 26, Math.round(timing.voEnd * fps) - 6);
  const done = frame >= doneAt;
  const sweep = clamp((frame - lastCue) / 18);
  const scanIdx = Math.floor(frame / 5) % 10;

  return (
    <>
      <Hud left={scene.title ?? 'Zero to nine'} right="10 glyphs" />
      <div
        style={{
          position: 'absolute',
          top: 196,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: 82,
          letterSpacing: '-0.02em',
          color: NUM.cream,
          textTransform: 'uppercase',
        }}
      >
        {scene.title ?? 'Zero to nine'}
      </div>
      <div style={{position: 'absolute', top: 296, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Arab size={50} color={NUM.amber} style={{opacity: 0.85}}>
          مِنْ صِفْرٍ إِلَى تِسْعَة
        </Arab>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 400,
          left: 92,
          width: 896,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        {scene.numerals.map((n, i) => {
          const cue = cues[i];
          const f = frame - cue;
          const popped = f >= 0;
          const s = spring({frame: Math.max(0, f), fps, config: {damping: 11, mass: 0.55, stiffness: 200}});
          const isActive = active === i;
          const scale = popped ? 0.82 + 0.18 * s + (isActive ? 0.05 : 0) : 1;
          const glow = isActive ? 1 + 0.4 * Math.max(0, 1 - f / 14) : 0;
          const ring = isActive ? clamp(f / 10) : 1;
          const ghostScan = !popped && scanIdx === i;
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                width: 168,
                height: 304,
                borderRadius: 22,
                border: `2px solid ${
                  isActive ? NUM.coral : popped ? 'rgba(255,244,230,0.22)' : ghostScan ? 'rgba(255,196,107,0.45)' : 'rgba(255,244,230,0.10)'
                }`,
                background: isActive
                  ? 'linear-gradient(180deg, rgba(255,92,62,0.22), rgba(255,92,62,0.06))'
                  : popped
                    ? 'rgba(255,244,230,0.055)'
                    : 'rgba(255,244,230,0.02)',
                boxShadow: isActive ? `0 0 ${34 + glow * 26}px rgba(255,92,62,0.45)` : 'none',
                opacity: popped ? 1 : 0.34,
                transform: `scale(${scale})`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 16,
                  fontFamily: DISPLAY,
                  fontWeight: 600,
                  fontSize: 26,
                  color: isActive ? NUM.cream : NUM.dim,
                }}
              >
                {n.digit}
              </div>
              <div
                dir="ltr"
                style={{
                  fontFamily: ARABIC,
                  fontWeight: 700,
                  fontSize: 124,
                  lineHeight: 1.15,
                  color: isActive ? NUM.coral : popped ? NUM.cream : NUM.amber,
                  textShadow: isActive ? '0 0 30px rgba(255,92,62,0.6)' : 'none',
                }}
              >
                {n.arabic}
              </div>
              <div
                style={{
                  fontFamily: DISPLAY,
                  fontWeight: 600,
                  fontSize: 29,
                  color: isActive ? NUM.cream : NUM.dim,
                  marginTop: 2,
                }}
              >
                {n.translit}
              </div>
              {isActive ? (
                <div
                  style={{
                    position: 'absolute',
                    left: -2,
                    right: -2,
                    top: -2,
                    bottom: -2,
                    borderRadius: 24,
                    border: `2px solid rgba(255,196,107,${0.7 * (1 - ring)})`,
                    transform: `scale(${1 + ring * 0.08})`,
                    opacity: 1 - ring,
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 760,
          left: 92,
          width: 896,
          height: 380,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: `${-14 + sweep * 100}%`,
            top: 0,
            bottom: 0,
            width: 120,
            background: 'linear-gradient(90deg, rgba(255,196,107,0), rgba(255,196,107,0.16), rgba(255,196,107,0))',
            opacity: sweep > 0 && sweep < 1 ? 1 : 0,
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1124,
          left: 92,
          right: 92,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: DISPLAY,
          fontWeight: 600,
          fontSize: 28,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: done ? NUM.mint : NUM.dim,
        }}
      >
        <span>{done ? 'ten of ten · loaded' : 'listen · tap the light'}</span>
        <span style={{color: done ? NUM.mint : NUM.amber}}>{done ? '100%' : `${Math.max(0, active + 1)}0%`}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1182,
          left: 92,
          width: 896,
          height: 6,
          borderRadius: 3,
          backgroundColor: 'rgba(255,244,230,0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${((Math.max(0, active + 1) + (done ? 0 : 0)) / 10) * 100}%`,
            height: '100%',
            backgroundColor: done ? NUM.mint : NUM.coral,
          }}
        />
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 3. THE ROUTE                                                       */
/* ------------------------------------------------------------------ */

const ROUTE_NODES = [
  {x: 838, y: 942},
  {x: 646, y: 782},
  {x: 470, y: 560},
];
const ROUTE_CTRL = [
  {x: 790, y: 712},
  {x: 630, y: 520},
];

const bezier = (a: {x: number; y: number}, c: {x: number; y: number}, b: {x: number; y: number}, u: number) => ({
  x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x,
  y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y,
});

const GlobeDots: React.FC = () => {
  const dots: Array<{x: number; y: number; r: number}> = [];
  const cx = 540;
  const cy = 790;
  const rx = 436;
  const ry = 392;
  const rows = 15;
  for (let row = 0; row < rows; row++) {
    const phi = -Math.PI / 2 + ((row + 0.5) / rows) * Math.PI;
    const cosPhi = Math.cos(phi);
    const n = Math.max(3, Math.round(24 * cosPhi));
    for (let k = 0; k < n; k++) {
      const lam = -Math.PI / 2 + ((k + 0.5) / n) * Math.PI;
      const x = cx + cosPhi * Math.sin(lam) * rx;
      const y = cy + Math.sin(phi) * ry;
      dots.push({x, y, r: 1.5 + 1.4 * cosPhi});
    }
  }
  return (
    <g>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="rgba(255,244,230,0.20)" />
      ))}
    </g>
  );
};

export const NumRouteScene: React.FC<SceneProps<NumRouteSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cueF = scene.nodes.map((n, i) => cueFrame(timing.words, n.cue, Math.round((timing.voStart + 0.5 + i * 1.05) * fps)));
  const n0 = cueF[0];
  const n1 = cueF[1] ?? n0 + 30;
  const n2 = cueF[2] ?? Math.min(Math.round(timing.voEnd * fps) - 4, n1 + 40);
  const p1 = easeInOut((frame - n0) / Math.max(8, n1 - n0));
  const p2 = easeInOut((frame - n1) / Math.max(8, n2 - n1));
  const total = (clamp(p1) + clamp(p2)) / 2;

  const comet1 = bezier(ROUTE_NODES[0], ROUTE_CTRL[0], ROUTE_NODES[1], clamp(p1));
  const comet2 = bezier(ROUTE_NODES[1], ROUTE_CTRL[1], ROUTE_NODES[2], clamp(p2));
  const showComet1 = frame >= n0 && frame <= n1 + 4;
  const showComet2 = frame >= n1 && frame <= n2 + 4;

  const path1 = `M ${ROUTE_NODES[0].x} ${ROUTE_NODES[0].y} Q ${ROUTE_CTRL[0].x} ${ROUTE_CTRL[0].y} ${ROUTE_NODES[1].x} ${ROUTE_NODES[1].y}`;
  const path2 = `M ${ROUTE_NODES[1].x} ${ROUTE_NODES[1].y} Q ${ROUTE_CTRL[1].x} ${ROUTE_CTRL[1].y} ${ROUTE_NODES[2].x} ${ROUTE_NODES[2].y}`;

  const labelPos: Array<{anchor: 'start' | 'middle' | 'end'; dx: number; dy: number}> = [
    {anchor: 'end', dx: -34, dy: 4},
    {anchor: 'start', dx: 36, dy: 10},
    {anchor: 'middle', dx: 0, dy: -68},
  ];

  return (
    <>
      <Hud left={scene.title ?? 'The route'} right="india · baghdad · europe" />
      <div
        style={{
          position: 'absolute',
          top: 186,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: 80,
          letterSpacing: '-0.02em',
          color: NUM.cream,
          textTransform: 'uppercase',
        }}
      >
        {scene.title ?? 'The route'}
      </div>
      <svg width={1080} height={1340} viewBox="0 0 1080 1340" style={{position: 'absolute', top: 150, left: 0}}>
        <defs>
          <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,92,62,0.22)" />
            <stop offset="70%" stopColor="rgba(255,92,62,0.05)" />
            <stop offset="100%" stopColor="rgba(255,92,62,0)" />
          </radialGradient>
          <filter id="trailBlur" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <circle cx={540} cy={640} r={470} fill="url(#globeGlow)" />
        <ellipse cx={540} cy={640} rx={436} ry={392} fill="none" stroke="rgba(255,244,230,0.10)" strokeWidth={2} />
        <ellipse cx={540} cy={640} rx={436} ry={150} fill="none" stroke="rgba(255,244,230,0.06)" strokeWidth={1.5} />
        <ellipse cx={540} cy={640} rx={180} ry={392} fill="none" stroke="rgba(255,244,230,0.06)" strokeWidth={1.5} />
        <g transform="translate(0,-150)">
          <GlobeDots />
        </g>
        <g transform="translate(0,-150)">
          <path
            d={path1}
            pathLength={1}
            fill="none"
            stroke="rgba(255,92,62,0.85)"
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={1}
            strokeDashoffset={1 - clamp(p1)}
            filter="url(#trailBlur)"
            opacity={0.7}
          />
          <path
            d={path1}
            pathLength={1}
            fill="none"
            stroke={NUM.coral}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={1}
            strokeDashoffset={1 - clamp(p1)}
          />
          <path
            d={path2}
            pathLength={1}
            fill="none"
            stroke="rgba(255,196,107,0.85)"
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={1}
            strokeDashoffset={1 - clamp(p2)}
            filter="url(#trailBlur)"
            opacity={0.7}
          />
          <path
            d={path2}
            pathLength={1}
            fill="none"
            stroke={NUM.amber}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={1}
            strokeDashoffset={1 - clamp(p2)}
          />
          {showComet1 ? (
            <>
              <circle cx={comet1.x} cy={comet1.y} r={22} fill={NUM.coral} opacity={0.28} />
              <circle cx={comet1.x} cy={comet1.y} r={11} fill={NUM.cream} />
            </>
          ) : null}
          {showComet2 ? (
            <>
              <circle cx={comet2.x} cy={comet2.y} r={22} fill={NUM.amber} opacity={0.28} />
              <circle cx={comet2.x} cy={comet2.y} r={11} fill={NUM.cream} />
            </>
          ) : null}
          {scene.nodes.map((node, i) => {
            const at = cueF[i];
            const f = frame - at;
            if (f < 0) {
              if (i === 0) return null;
              return null;
            }
            const pop = 0.7 + 0.3 * spring({frame: f, fps, config: {damping: 10, mass: 0.5, stiffness: 200}});
            const ringT = clamp(f / 20);
            const pos = ROUTE_NODES[i] ?? ROUTE_NODES[ROUTE_NODES.length - 1];
            const lp = labelPos[i] ?? labelPos[0];
            const color = i === 0 ? NUM.coral : i === 1 ? NUM.amber : NUM.mint;
            return (
              <g key={i}>
                <circle cx={pos.x} cy={pos.y} r={16 + ringT * 54} fill="none" stroke={color} strokeWidth={2} opacity={0.7 * (1 - ringT)} />
                <circle cx={pos.x} cy={pos.y} r={30} fill={color} opacity={0.16} />
                <circle cx={pos.x} cy={pos.y} r={13 * pop} fill={NUM.cream} stroke={color} strokeWidth={5} />
                <g transform={`translate(${pos.x + lp.dx}, ${pos.y + lp.dy})`} opacity={clamp(f / 6)}>
                  <text
                    textAnchor={lp.anchor}
                    fontFamily="Space Grotesk, sans-serif"
                    fontWeight={700}
                    fontSize={i === 0 ? 58 : 54}
                    letterSpacing="0.06em"
                    fill={NUM.cream}
                  >
                    {node.label}
                  </text>
                  <text
                    y={36}
                    textAnchor={lp.anchor}
                    fontFamily="Space Grotesk, sans-serif"
                    fontWeight={600}
                    fontSize={28}
                    letterSpacing="0.12em"
                    fill={color}
                  >
                    {node.year}
                  </text>
                  {node.arabic ? (
                    <text
                      y={lp.anchor === 'middle' ? -58 : 88}
                      textAnchor={lp.anchor}
                      fontFamily="Noto Naskh Arabic, serif"
                      fontWeight={700}
                      fontSize={50}
                      fill={NUM.amber}
                      direction="rtl"
                    >
                      {node.arabic}
                    </text>
                  ) : null}
                </g>
              </g>
            );
          })}
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          top: 1206,
          left: 92,
          right: 92,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: DISPLAY,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: NUM.dim,
        }}
      >
        <span>route traversed</span>
        <span style={{color: NUM.mint}}>{Math.round(total * 100)}%</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1256,
          left: 92,
          width: 896,
          height: 6,
          borderRadius: 3,
          backgroundColor: 'rgba(255,244,230,0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${total * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${NUM.coral}, ${NUM.amber}, ${NUM.mint})`,
          }}
        />
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 4 and 5. THE MORPH                                                 */
/* ------------------------------------------------------------------ */

const MorphRow: React.FC<{
  from: string[];
  to: string[];
  morphStart: number;
  returnFrame: number;
  showScramble?: boolean;
}> = ({from, to, morphStart, returnFrame, showScramble}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const spacing = Math.max(1, Math.min(3, (returnFrame - morphStart - 12) / 10));
  return (
    <div
      style={{
        position: 'absolute',
        top: 470,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        gap: 9,
      }}
    >
      {from.map((glyph, i) => {
        const settle = returnFrame - (from.length - 1 - i) * spacing;
        const f = frame - settle;
        const morphing = showScramble && frame >= morphStart && frame < settle;
        const localP = morphing ? clamp((frame - morphStart) / Math.max(1, settle - morphStart)) : 0;
        let shown = glyph;
        let color: string = NUM.cream;
        let scale = 1;
        let dy = 0;
        let weight = 700;
        let glow = 'none';
        if (morphing) {
          shown = rand(frame * 0.7 + i * 13.7) < localP ? to[i] : glyph;
          color = rand(frame + i * 3.1) > 0.5 ? NUM.amber : NUM.mint;
          dy = (rand(frame * 1.3 + i) - 0.5) * 14;
          scale = 0.96 + 0.08 * rand(frame + i * 9);
        } else if (showScramble && frame >= settle) {
          const s = spring({frame: Math.max(0, f), fps, config: {damping: 10, mass: 0.5, stiffness: 210}});
          shown = to[i];
          color = f < 5 ? NUM.cream : NUM.coral;
          scale = 0.72 + 0.28 * s + (f < 6 ? 0.12 * (1 - f / 6) : 0);
          glow = '0 0 34px rgba(255,92,62,0.65)';
          weight = 700;
        } else if (showScramble) {
          const wave = 1 + 0.06 * Math.sin(frame / 5 - i * 0.6);
          scale = wave;
          glow = '0 0 26px rgba(255,92,62,0.35)';
        } else {
          const popIn = spring({frame: Math.max(0, frame - i * 1.6), fps, config: {damping: 11, mass: 0.5, stiffness: 210}});
          const wave = 1 + 0.05 * Math.sin(frame / 5 - i * 0.6);
          scale = (0.6 + 0.4 * popIn) * wave;
          glow = '0 0 26px rgba(255,92,62,0.35)';
          color = frame - i * 1.6 < 0 ? NUM.amber : NUM.cream;
        }
        return (
          <div
            key={i}
            style={{
              width: 82,
              height: 158,
              borderRadius: 16,
              border: `2px solid ${morphing ? 'rgba(255,196,107,0.45)' : showScramble && frame >= settle ? 'rgba(255,92,62,0.75)' : 'rgba(255,244,230,0.18)'}`,
              backgroundColor: showScramble && frame >= settle ? 'rgba(255,92,62,0.10)' : 'rgba(255,244,230,0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translateY(${dy}px) scale(${scale})`,
              filter: morphing ? `blur(${0.4 + 0.6 * rand(frame + i)}px)` : undefined,
            }}
          >
            <span
              dir="ltr"
              style={{
                fontFamily: showScramble && frame >= settle ? DISPLAY : ARABIC,
                fontWeight: weight,
                fontSize: showScramble && frame >= settle ? 104 : 106,
                lineHeight: 1,
                color,
                textShadow: glow,
                opacity: morphing ? 0.82 : 1,
              }}
            >
              {shown}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const NumMorphScene: React.FC<SceneProps<NumMorphSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const isLabel = scene.phase === 'label';
  const labelAt = scene.labelCue ? cueFrame(timing.words, scene.labelCue, timing.voStart + 0.2) : 2;
  const labelPop = usePopAt(isLabel ? labelAt : 0, 0.75);
  const typed = isLabel ? clamp((frame - 12) / 34) : 1;
  const morphStart = isLabel ? 99999 : Math.round((timing.voStart + 0.18) * fps);
  const fallbackReturn = Math.round((timing.voStart + 1.95) * fps);
  const returnFrame = isLabel ? 99999 : Math.max(morphStart + 18, scene.doneCue ? cueFrame(timing.words, scene.doneCue, fallbackReturn) : fallbackReturn);
  const p = isLabel ? 0 : clamp((frame - morphStart) / Math.max(1, returnFrame - morphStart));
  const done = !isLabel && frame >= returnFrame;
  const labelText = scene.label ?? 'ARABIC NUMERALS';
  const shownChars = Math.floor(typed * labelText.length);

  return (
    <>
      <Hud left={isLabel ? 'Named in europe' : 'Re-encoding'} right={isLabel ? 'glyph map 10 / 10' : `morph ${Math.round(p * 100)}%`} />
      {isLabel ? (
        <>
          <div
            style={{
              position: 'absolute',
              top: 272,
              left: 60,
              right: 60,
              textAlign: 'center',
              fontFamily: DISPLAY,
              fontWeight: 700,
              fontSize: 86,
              letterSpacing: '-0.02em',
              color: NUM.cream,
              textTransform: 'uppercase',
              opacity: labelPop.opacity,
              transform: `scale(${labelPop.scale})`,
              textShadow: '0 0 40px rgba(255,196,107,0.3)',
            }}
          >
            <span style={{color: NUM.coral}}>❯ </span>
            {labelText.slice(0, shownChars)}
            <span style={{color: NUM.amber, opacity: Math.floor(frame / 6) % 2 === 0 ? 1 : 0.15}}>▌</span>
          </div>
          <div
            style={{
              position: 'absolute',
              top: 452,
              left: 70,
              width: 940,
              height: 192,
              borderRadius: 22,
              border: '2px solid rgba(255,92,62,0.4)',
              background: 'rgba(255,92,62,0.05)',
              opacity: clamp(frame / 6),
            }}
          />
          <MorphRow from={scene.from} to={scene.to} morphStart={99999} returnFrame={99999} showScramble={false} />
          <div style={{position: 'absolute', top: 706, left: 92, right: 92, fontFamily: DISPLAY, fontWeight: 500, fontSize: 32, lineHeight: 1.8, color: NUM.dim}}>
            {[
              '> glyphs loaded: 10',
              '> region: mashriq · maghrib',
              '> export: west, by trade routes',
            ].map((line, i) => {
              const n = Math.floor(clamp((frame - 10 - i * 12) / 16) * line.length);
              return (
                <div key={i} style={{color: i === 2 ? NUM.mint : NUM.dim}}>
                  {line.slice(0, n)}
                  {n < line.length ? <span style={{opacity: Math.floor(frame / 5) % 2 === 0 ? 1 : 0}}>█</span> : null}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div
            style={{
              position: 'absolute',
              top: 268,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: DISPLAY,
              fontWeight: 700,
              fontSize: 74,
              letterSpacing: '-0.01em',
              color: NUM.cream,
              textTransform: 'uppercase',
            }}
          >
            {done ? (
              <span style={{color: NUM.mint}}>mapping complete</span>
            ) : (
              <>
                drifting <span style={{color: NUM.coral}}>west</span>
              </>
            )}
          </div>
          <MorphRow from={scene.from} to={scene.to} morphStart={morphStart} returnFrame={returnFrame} showScramble />
          <div style={{position: 'absolute', top: 700, left: 92, right: 92, display: 'flex', justifyContent: 'space-between', fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, letterSpacing: '0.14em', textTransform: 'uppercase', color: NUM.dim}}>
            <span>{done ? 'your digits' : 're-encoding glyphs'}</span>
            <span style={{color: done ? NUM.mint : NUM.amber}}>{Math.round(p * 100)}%</span>
          </div>
          <div style={{position: 'absolute', top: 752, left: 92, width: 896, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,244,230,0.12)', overflow: 'hidden'}}>
            <div style={{width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg, ${NUM.coral}, ${NUM.amber})`}} />
          </div>
          <div
            style={{
              position: 'absolute',
              top: 830,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            {scene.to.map((d, i) => {
              const spacing = Math.max(1, Math.min(3, (returnFrame - morphStart - 12) / 10));
              const settle = returnFrame - (scene.to.length - 1 - i) * spacing;
              const f = frame - settle;
              return (
                <span
                  key={i}
                  style={{
                    fontFamily: DISPLAY,
                    fontWeight: 700,
                    fontSize: 128,
                    lineHeight: 1.1,
                    color: f >= 0 ? NUM.coral : 'rgba(255,244,230,0.12)',
                    textShadow: f >= 0 ? '0 0 40px rgba(255,92,62,0.55)' : 'none',
                    opacity: f >= 0 ? clamp(f / 3) : 1,
                    transform: `translateY(${f >= 0 ? (1 - ease(f / 8)) * -18 : 0}px)`,
                  }}
                >
                  {d}
                </span>
              );
            })}
          </div>
          <div
            style={{
              position: 'absolute',
              top: 1010,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: DISPLAY,
              fontWeight: 600,
              fontSize: 34,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: done ? NUM.cream : NUM.dim,
            }}
          >
            {done ? 'same numbers · new shapes' : 'hold on'}
          </div>
          <div style={{position: 'absolute', top: 1100, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22, opacity: done ? 1 : 0}}>
            {[NUM.coral, NUM.amber, NUM.mint].map((c, i) => (
              <div key={i} style={{width: 110, height: 6, borderRadius: 3, backgroundColor: c, opacity: 0.8}} />
            ))}
          </div>
        </>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 6. ALGORITHM / AL-KHWARIZMI                                        */
/* ------------------------------------------------------------------ */

export const NumWordScene: React.FC<SceneProps<NumWordSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const stageFrames = scene.stages.map((stage, i) =>
    stage.cue
      ? cueFrame(timing.words, stage.cue, timing.voStart + i * 0.45) + Math.round((stage.delay ?? 0) * fps)
      : timing.voStart + i * 0.45,
  );
  let stageIdx = -1;
  stageFrames.forEach((f, i) => {
    if (frame >= f) stageIdx = i;
  });
  const current = stageIdx >= 0 ? scene.stages[stageIdx] : scene.stages[0];
  const stageStart = stageIdx >= 0 ? stageFrames[stageIdx] : 0;
  const f = frame - stageStart;
  const changing = stageIdx >= 0;
  const pop = changing ? spring({frame: Math.max(0, f), fps, config: {damping: 11, mass: 0.55, stiffness: 200}}) : 1;
  const text = changing ? current.text : scene.stages[0].text;
  const sizeFor = (t: string) => Math.min(124, Math.floor(900 / (t.length * 0.64)));
  const nameAt = stageFrames[Math.min(1, stageFrames.length - 1)] ?? 99999;
  const nameOn = frame >= nameAt;
  const accent = stageIdx <= 0 || stageIdx >= scene.stages.length - 1 ? NUM.coral : stageIdx === 1 ? NUM.amber : NUM.cream;
  const footLines = ['al-khwarizmi  ›  algoritmi  ›  algorithm'];

  return (
    <>
      <Hud left="origin of a word" right="baghdad · 825 ce" />
      <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center'}}>
        <Arab size={118} color={NUM.amber} style={{opacity: nameOn ? 1 : 0.24, textShadow: nameOn ? '0 0 44px rgba(255,196,107,0.45)' : 'none', transform: `scale(${nameOn ? 0.94 + 0.06 * spring({frame: Math.max(0, frame - nameAt), fps, config: {damping: 11, mass: 0.5, stiffness: 190}}) : 1})`}}>
          {scene.arabic ?? 'الخَوَارِزْمِي'}
        </Arab>
        <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 32, letterSpacing: '0.14em', color: nameOn ? NUM.cream : NUM.dim, textTransform: 'uppercase', marginTop: 4}}>
          al-khwarizmi · baghdad, c. 825
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 570,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: 180,
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: sizeFor(text),
            letterSpacing: '-0.03em',
            color: changing ? accent : 'rgba(255,244,230,0.3)',
            textShadow: changing ? '0 0 50px rgba(255,92,62,0.4)' : 'none',
            opacity: changing ? clamp(f / 3) : 0.6,
            transform: `scale(${changing ? 0.82 + 0.18 * pop : 0.96})`,
            whiteSpace: 'nowrap',
          }}
        >
          {text}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 790,
          left: 92,
          right: 92,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: DISPLAY,
          fontWeight: 600,
          fontSize: 27,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: NUM.dim,
        }}
      >
        <span>a name becomes a word</span>
        <span style={{color: NUM.mint}}>{String(Math.min(scene.stages.length - 1, Math.max(0, stageIdx)) + 1).padStart(2, '0')} / {String(scene.stages.length).padStart(2, '0')}</span>
      </div>
      <div style={{position: 'absolute', top: 856, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14}}>
        {scene.stages.map((stage, i) => (
          <div
            key={i}
            style={{
              height: 6,
              width: i === stageIdx ? 150 : 62,
              borderRadius: 3,
              backgroundColor: i <= stageIdx ? (i === stageIdx ? NUM.coral : 'rgba(255,244,230,0.4)') : 'rgba(255,244,230,0.12)',
            }}
          />
        ))}
      </div>
      <div style={{position: 'absolute', top: 960, left: 92, right: 92, fontFamily: DISPLAY, fontWeight: 500, fontSize: 32, lineHeight: 1.7, color: NUM.dim, textAlign: 'center'}}>
        {footLines.map((line, i) => {
          const n = Math.floor(clamp((frame - 14 - i * 10) / 34) * line.length);
          return (
            <div key={i} style={{color: NUM.mint}}>
              <span style={{color: NUM.coral}}>&gt; </span>
              {line.slice(0, n)}
              {n < line.length ? <span style={{opacity: Math.floor(frame / 5) % 2 === 0 ? 1 : 0}}>█</span> : null}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1120, left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,244,230,0.5)'}}>
        {scene.footnote ?? 'algorithm: from the latin algoritmi'}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7. PAYOFF                                                          */
/* ------------------------------------------------------------------ */

export const NumPayoffScene: React.FC<SceneProps<NumPayoffSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lineAt = scene.lines.map((l, i) => cueFrame(timing.words, l.cue, timing.voStart + 0.25 + i * 0.9));
  const stampAt = cueFrame(timing.words, scene.stampCue, Math.round((timing.voEnd - 0.35) * fps));
  const stampF = frame - stampAt;
  const stampS = spring({frame: Math.max(0, stampF), fps, config: {damping: 10, mass: 0.6, stiffness: 190}});
  const shake = stampF >= 0 && stampF < 8 ? Math.sin(stampF * 2.4) * (8 - stampF) * 1.4 : 0;
  const same = Math.abs(Math.sin(frame / 5)) * 0.12;

  return (
    <>
      <Hud left="payoff" right="born · raised · typed" />
      <div
        style={{
          position: 'absolute',
          top: 196,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 6,
          transform: `translateX(${shake}px)`,
        }}
      >
        {scene.digits.map((d, i) => (
          <span
            key={i}
            style={{
              fontFamily: DISPLAY,
              fontWeight: 700,
              fontSize: 150,
              lineHeight: 1.05,
              color: 'transparent',
              WebkitTextStroke: '3px rgba(255,244,230,0.22)',
              transform: `translateY(${Math.sin(frame / 7 - i * 0.5) * 5}px)`,
            }}
          >
            {d}
          </span>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 352,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 8,
          opacity: 0.55,
        }}
      >
        {scene.arabic.map((d, i) => (
          <span
            key={i}
            dir="ltr"
            style={{
              fontFamily: ARABIC,
              fontWeight: 700,
              fontSize: 74,
              lineHeight: 1.2,
              color: NUM.amber,
              opacity: 0.35 + same * 4,
              transform: `translateX(${Math.cos(frame / 8 - i * 0.5) * 4}px)`,
            }}
          >
            {d}
          </span>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          transform: `translateX(${shake}px)`,
        }}
      >
        {scene.lines.map((line, i) => {
          const at = lineAt[i];
          const f = frame - at;
          const isLast = i === scene.lines.length - 1;
          const s = spring({frame: Math.max(0, f), fps, config: {damping: 12, mass: 0.6, stiffness: 180}});
          const color = i === 0 ? NUM.cream : i === 1 ? NUM.amber : NUM.coral;
          return (
            <div
              key={i}
              style={{
                fontFamily: DISPLAY,
                fontWeight: 700,
                fontSize: isLast ? 118 : 88,
                lineHeight: 1.12,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
                color,
                opacity: clamp(f / 4),
                transform: `translateY(${f < 0 ? 30 : (1 - s) * 30}px) scale(${f < 0 ? 0.9 : 0.86 + 0.14 * s})`,
                textShadow: isLast ? '0 0 54px rgba(255,92,62,0.45)' : 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {line.text}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1066,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity: stampF >= 0 ? clamp(stampF / 3) : 0,
        }}
      >
        <div
          style={{
            transform: `rotate(-5deg) scale(${stampF < 0 ? 2.2 : 0.6 + 0.4 * stampS})`,
            padding: '14px 40px 18px',
            border: `5px solid ${NUM.coral}`,
            borderRadius: 14,
            backgroundColor: 'rgba(13,9,19,0.86)',
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 64,
            letterSpacing: '0.06em',
            color: NUM.coral,
            textTransform: 'uppercase',
            boxShadow: '0 0 44px rgba(255,92,62,0.35)',
          }}
        >
          {scene.stamp}
        </div>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 8. CTA                                                             */
/* ------------------------------------------------------------------ */

export const NumCtaScene: React.FC<SceneProps<NumCtaSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const line2At = cueFrame(timing.words, 'everywhere', Math.round((timing.voStart + 1.5) * fps));
  const widgetAt = scene.widgetCue ? cueFrame(timing.words, scene.widgetCue, Math.round((timing.voStart + 0.4) * fps)) : 8;
  const pillAt = scene.pillCue ? cueFrame(timing.words, scene.pillCue, Math.round((timing.voStart + 2.4) * fps)) : 30;
  const r1 = useRiseAt(2, 30);
  const r2 = useRiseAt(line2At, 30);
  const widgetPop = usePopAt(widgetAt, 0.82);
  const pillPop = usePopAt(pillAt, 0.5);
  const flip = Math.floor(frame / 7);
  const arabic = scene.arabic.split(' ');
  const digits = scene.digits.split(' ');

  return (
    <>
      <Hud left="daily arabic" right="numbers pack" />
      <div style={{position: 'absolute', top: 212, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{...r1, fontFamily: DISPLAY, fontWeight: 700, fontSize: 86, lineHeight: 1.06, letterSpacing: '-0.02em', color: NUM.cream, textTransform: 'uppercase'}}>
          {scene.headline[0]}
        </div>
        <div style={{...r2, fontFamily: DISPLAY, fontWeight: 700, fontSize: 86, lineHeight: 1.06, letterSpacing: '-0.02em', color: NUM.coral, textTransform: 'uppercase', textShadow: '0 0 40px rgba(255,92,62,0.4)'}}>
          {scene.headline[1]}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: 140,
          width: 800,
          padding: '30px 10px 30px',
          borderRadius: 36,
          border: '2px solid rgba(255,92,62,0.5)',
          background: 'linear-gradient(180deg, rgba(255,92,62,0.16), rgba(255,244,230,0.05))',
          boxShadow: '0 0 70px rgba(255,92,62,0.22), inset 0 1px 0 rgba(255,244,230,0.15)',
          opacity: widgetPop.opacity,
          transform: `scale(${widgetPop.scale})`,
          textAlign: 'center',
        }}
      >
        <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 27, letterSpacing: '0.24em', color: NUM.amber, textTransform: 'uppercase'}}>
          {scene.widgetLabel ?? 'Daily arabic · numbers'}
        </div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 6, marginTop: 22}}>
          {arabic.map((a, i) => (
            <span
              key={i}
              dir="ltr"
              style={{
                fontFamily: ARABIC,
                fontWeight: 700,
                fontSize: 78,
                lineHeight: 1.2,
                color: NUM.cream,
                display: 'inline-block',
                transform: `scale(${1 + 0.14 * Math.max(0, Math.sin((frame / 7 - i) * Math.PI * 0.5))})`,
              }}
            >
              {a}
            </span>
          ))}
        </div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 16, marginTop: 6}}>
          {digits.map((d, i) => (
            <span
              key={i}
              style={{
                fontFamily: DISPLAY,
                fontWeight: 700,
                fontSize: 58,
                lineHeight: 1.2,
                color: (flip + i) % 2 === 0 ? NUM.coral : NUM.mint,
                display: 'inline-block',
                transform: `translateY(${Math.sin(frame / 6 + i * 0.7) * 4}px)`,
              }}
            >
              {d}
            </span>
          ))}
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 500, fontSize: 26, letterSpacing: '0.16em', color: NUM.dim, textTransform: 'uppercase', marginTop: 12}}>
          flip · match · remember
        </div>
      </div>
      <div style={{position: 'absolute', top: 962, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            padding: '20px 56px 24px',
            borderRadius: 999,
            backgroundColor: NUM.coral,
            color: '#180A0E',
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 52,
            letterSpacing: '0.01em',
            boxShadow: '0 18px 50px rgba(255,92,62,0.45)',
            opacity: pillPop.opacity,
            transform: `scale(${pillPop.scale})`,
          }}
        >
          {scene.pill}
          <span style={{transform: `translateX(${Math.sin(frame / 5) * 5}px)`}}>→</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1104, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, letterSpacing: '0.06em', color: NUM.cream, opacity: 0.85}}>
          {scene.handle ?? '@dailyarabicapp'}
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 500, fontSize: 27, letterSpacing: '0.18em', color: NUM.dim, textTransform: 'uppercase', marginTop: 10}}>
          learn arabic the visual way
        </div>
      </div>
    </>
  );
};
