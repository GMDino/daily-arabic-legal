import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneTiming, WordTiming} from '../types';
import {C, F, clamp, mulberry32} from './theme';

const rand = mulberry32(20261230);

const DUST = Array.from({length: 42}, () => ({
  x: rand() * 1080,
  y: rand() * 1920,
  r: 1.4 + rand() * 3.4,
  speed: 8 + rand() * 22,
  phase: rand() * Math.PI * 2,
  sway: 8 + rand() * 26,
  alpha: 0.18 + rand() * 0.42,
  warm: rand() > 0.35,
}));

export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const spotX = 540 + Math.sin(t * 0.33) * 48;
  const spotY = 640 + Math.cos(t * 0.27) * 34;
  const rayRot = t * 5;
  const glow = 0.86 + 0.14 * Math.sin(t * 1.1);

  return (
    <AbsoluteFill style={{backgroundColor: C.bg0, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 85% at 50% 20%, #1B1512 0%, #0E0B12 42%, ${C.bg0} 78%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 42% at ${spotX}px ${spotY}px, rgba(244, 184, 106, ${0.26 * glow}) 0%, rgba(226, 142, 74, 0.10) 42%, rgba(0,0,0,0) 74%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(48% 32% at ${1080 - spotX}px ${1780 - spotY * 0.4}px, rgba(238, 93, 69, 0.10) 0%, rgba(0,0,0,0) 70%)`,
        }}
      />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            width: 1700,
            height: 1700,
            borderRadius: '50%',
            background: `conic-gradient(from ${rayRot}deg at 50% 50%, rgba(255,214,150,0) 0deg, rgba(255,214,150,0.09) 18deg, rgba(255,214,150,0) 42deg, rgba(255,214,150,0) 140deg, rgba(255,214,150,0.07) 158deg, rgba(255,214,150,0) 186deg, rgba(255,214,150,0) 300deg, rgba(255,214,150,0.06) 318deg, rgba(255,214,150,0) 342deg)`,
            WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0) 62%)',
            maskImage: 'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0) 62%)',
            transform: 'translateY(-80px)',
            filter: 'blur(6px)',
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill>
        {DUST.map((d, i) => {
          const y = (((d.y - d.speed * t) % 1920) + 1920) % 1920;
          const x = d.x + Math.sin(t * 0.5 + d.phase) * d.sway;
          const twinkle = 0.55 + 0.45 * Math.sin(t * 1.4 + d.phase);
          const color = d.warm ? '255, 212, 150' : '255, 244, 226';
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: d.r,
                height: d.r,
                borderRadius: '50%',
                background: `rgba(${color}, ${d.alpha * twinkle})`,
                boxShadow: `0 0 ${d.r * 4}px rgba(${color}, ${d.alpha * 0.6 * twinkle})`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const TopGrade: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = 1 + (Math.floor(frame / 2) % 8);
  const jx = Math.sin(frame * 12.9898) * 7;
  const jy = Math.cos(frame * 78.233) * 7;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 78% 68% at 50% 42%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.38) 80%, rgba(0,0,0,0.72) 100%)',
        }}
      />
      <AbsoluteFill style={{opacity: 0.2, mixBlendMode: 'overlay', transform: `translate(${jx}px, ${jy}px) scale(1.04)`}}>
        <Img src={staticFile(`grain/grain-${idx}.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 76%, rgba(0,0,0,0.42) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const CaptionScrim: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 1020,
      height: 460,
      background: 'linear-gradient(180deg, rgba(7,6,11,0) 0%, rgba(7,6,11,0.55) 42%, rgba(7,6,11,0.72) 100%)',
    }}
  />
);

export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = 0.38 + 0.05 * Math.sin(frame / 26);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1432,
        textAlign: 'center',
        fontFamily: F.sans,
        fontWeight: 500,
        fontSize: 31,
        letterSpacing: '0.1em',
        color: C.cream,
        opacity,
        textShadow: '0 2px 18px rgba(0,0,0,0.8)',
      }}
    >
      @dailyarabicapp
    </div>
  );
};

const chunkWords = (words: WordTiming[]): WordTiming[][] => {
  const chunks: WordTiming[][] = [];
  let current: WordTiming[] = [];
  let chars = 0;
  for (const w of words) {
    const next = w.w.trim();
    if (!next) continue;
    const add = next.length + 1;
    if (current.length && (current.length >= 3 || chars + add > 24)) {
      chunks.push(current);
      current = [];
      chars = 0;
    }
    current.push(w);
    chars += add;
  }
  if (current.length) chunks.push(current);
  return chunks;
};

export const Captions: React.FC<{timing: SceneTiming}> = ({timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = timing.words.length ? timing.words : timing.whisper;
  const chunks = useMemo(() => chunkWords(words), [words]);
  if (!chunks.length) return null;

  const starts = chunks.map((c) => Math.round(c[0].t * fps));
  let active = -1;
  for (let i = 0; i < chunks.length; i++) {
    if (frame >= starts[i]) active = i;
  }
  if (active < 0) return null;
  const chunk = chunks[active];
  const chunkIn = spring({frame: Math.max(0, frame - starts[active]), fps, config: {damping: 20, mass: 0.5, stiffness: 220}});
  const activeWordIndex = chunk.reduce((acc, w, i) => (frame >= Math.round(w.t * fps) ? i : acc), 0);

  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        top: 1176,
        height: 220,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: chunkIn,
        transform: `translateY(${(1 - chunkIn) * 16}px)`,
      }}
    >
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 58,
          lineHeight: 1.16,
          letterSpacing: '-0.015em',
          textAlign: 'center',
          color: C.cream,
          textShadow: '0 4px 26px rgba(0,0,0,0.92), 0 2px 4px rgba(0,0,0,0.7)',
        }}
      >
        {chunk.map((w, i) => {
          const wf = Math.round(w.t * fps);
          const vis = interpolate(frame - wf, [0, 4], [0, 1], clamp);
          const y = interpolate(frame - wf, [0, 5], [10, 0], clamp);
          const isActive = i === activeWordIndex && frame - wf < Math.max(6, Math.round((w.d || 0.25) * fps));
          return (
            <React.Fragment key={`${w.w}-${i}`}>
              <span
                style={{
                  display: 'inline-block',
                  opacity: vis,
                  transform: `translateY(${y}px)`,
                  color: isActive ? '#FFCE7E' : C.cream,
                  transition: 'none',
                }}
              >
                {w.w}
              </span>
              {i < chunk.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const SceneShell: React.FC<{duration: number; first?: boolean; children: React.ReactNode}> = ({
  duration,
  first,
  children,
}) => {
  const frame = useCurrentFrame();
  const enter = first ? 1 : interpolate(frame, [0, 8], [0, 1], clamp);
  const exit = interpolate(frame, [duration - 6, duration], [1, 0], clamp);
  const y = first ? 0 : interpolate(frame, [0, 9], [26, 0], clamp);
  const scale = first
    ? interpolate(frame, [0, duration], [1.025, 1.0], clamp)
    : interpolate(frame, [0, 10], [0.988, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: Math.min(enter, exit), transform: `translateY(${y}px) scale(${scale})`}}>
      {children}
    </AbsoluteFill>
  );
};

export const Burst: React.FC<{atFrame: number; tint?: string; count?: number; radius?: number}> = ({
  atFrame,
  tint = '255, 214, 150',
  count = 16,
  radius = 300,
}) => {
  const frame = useCurrentFrame();
  const f = frame - atFrame;
  if (f < 0 || f > 44) return null;
  const p = f / 44;
  const e = 1 - Math.pow(1 - p, 3);
  const fade = 1 - p;
  return (
    <div style={{position: 'absolute', left: '50%', top: '50%', width: 0, height: 0}}>
      {Array.from({length: count}, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + 0.3;
        const r = radius * e * (0.55 + 0.45 * ((i * 37) % 10) / 10);
        const size = 3 + ((i * 13) % 7);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: Math.cos(angle) * r,
              top: Math.sin(angle) * r * 0.72,
              width: size,
              height: size,
              borderRadius: '50%',
              background: `rgba(${tint}, ${0.9 * fade})`,
              boxShadow: `0 0 12px rgba(${tint}, ${0.7 * fade})`,
            }}
          />
        );
      })}
    </div>
  );
};

export const Pill: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 14,
      padding: '12px 30px',
      borderRadius: 999,
      border: '1.5px solid rgba(234, 181, 96, 0.45)',
      background: 'rgba(234, 181, 96, 0.09)',
      color: C.goldBright,
      fontFamily: F.sans,
      fontWeight: 600,
      fontSize: 25,
      letterSpacing: '0.22em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Rule: React.FC<{width?: number; color?: string}> = ({width = 150, color = 'rgba(246,235,220,0.28)'}) => (
  <div style={{width, height: 1.5, background: `linear-gradient(90deg, rgba(246,235,220,0), ${color}, rgba(246,235,220,0))`}} />
);

export const Content: React.FC<{children: React.ReactNode; top?: number; height?: number}> = ({
  children,
  top = 178,
  height = 900,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 70,
      right: 70,
      top,
      height,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {children}
  </div>
);
