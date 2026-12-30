import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, SAFE_X} from '../theme';

export const Watermark: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 1410,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontFamily: fonts.latin,
      fontWeight: 500,
      fontSize: 27,
      letterSpacing: '0.08em',
      color: colors.ink,
      opacity: 0.4,
    }}
  >
    @dailyarabicapp
  </div>
);


const HALFTONE =
  "radial-gradient(circle, rgba(255,244,230,0.22) 1.6px, rgba(255,244,230,0) 1.9px)";

export const LightWatermark: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 1408,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontFamily: '"Space Grotesk", sans-serif',
      fontWeight: 500,
      fontSize: 26,
      letterSpacing: '0.14em',
      color: 'rgba(255,244,230,0.42)',
    }}
  >
    @dailyarabicapp
  </div>
);

export const DarkBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const gx1 = 74 + Math.sin(t * 0.45) * 12;
  const gy1 = 14 + Math.cos(t * 0.38) * 8;
  const gx2 = 16 + Math.cos(t * 0.42) * 10;
  const gy2 = 84 + Math.sin(t * 0.4) * 7;
  const sx = 50 + Math.sin(t * 0.3) * 16;
  const sy = 42 + Math.cos(t * 0.26) * 12;
  const grainX = Math.floor(frame * 7) % 280;
  const grainY = Math.floor(frame * 11) % 280;
  const scanY = (frame * 9) % 2200;
  const dotShift = (t * 22) % 40;

  return (
    <AbsoluteFill style={{backgroundColor: '#0D0913'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at ${sx}% ${sy}%, rgba(255,92,62,0.22), rgba(255,92,62,0) 64%), radial-gradient(820px 820px at ${gx1}% ${gy1}%, rgba(255,196,107,0.16), rgba(255,196,107,0) 62%), radial-gradient(760px 760px at ${gx2}% ${gy2}%, rgba(88,230,196,0.10), rgba(88,230,196,0) 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: HALFTONE,
          backgroundSize: '34px 34px',
          backgroundPosition: `${dotShift}px ${dotShift * 0.5}px`,
          opacity: 0.5,
          maskImage: 'radial-gradient(900px 1100px at 50% 46%, rgba(0,0,0,0.95), rgba(0,0,0,0.25) 72%, rgba(0,0,0,0.05))',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,244,230,0.055) 1px, rgba(0,0,0,0) 1px), linear-gradient(90deg, rgba(255,244,230,0.055) 1px, rgba(0,0,0,0) 1px)',
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${(t * 14) % 90}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: scanY - 220,
          height: 220,
          background: 'linear-gradient(180deg, rgba(255,92,62,0), rgba(255,92,62,0.10), rgba(255,92,62,0))',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,244,230,0.035) 0px, rgba(255,244,230,0.035) 1px, rgba(0,0,0,0) 1px, rgba(0,0,0,0) 4px)',
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          backgroundSize: '280px 280px',
          backgroundPosition: `${grainX}px ${grainY}px`,
          opacity: 0.12,
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(1200px 1400px at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const Handle: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: '75%',
      left: 0,
      right: 0,
      textAlign: 'center',
      fontFamily: fonts.latin,
      fontWeight: 500,
      fontSize: 30,
      letterSpacing: '0.02em',
      color: 'rgba(43,32,27,0.38)',
    }}
  >
    @dailyarabicapp
  </div>
);

export const BottomTagline: React.FC<{text: string}> = ({text}) => (
  <div
    style={{
      position: 'absolute',
      bottom: 104,
      left: SAFE_X,
      right: SAFE_X,
      textAlign: 'center',
      fontFamily: fonts.latin,
      fontWeight: 500,
      fontSize: 32,
      color: colors.inkSoft,
      opacity: 0.8,
    }}
  >
    {text}
  </div>
);

export const BrandFrame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{backgroundColor: colors.cream}}>
    <AnimatedBackdrop />
    {children}
  </AbsoluteFill>
);

const shapes = [
  {x: 93, y: 15, size: 30, kind: 'ring', speed: 0.42, phase: 0.4},
  {x: 7, y: 29, size: 18, kind: 'dot', speed: 0.55, phase: 1.7},
  {x: 90, y: 80, size: 22, kind: 'dot', speed: 0.5, phase: 2.9},
  {x: 10, y: 74, size: 34, kind: 'ring', speed: 0.38, phase: 4.1},
  {x: 52, y: 8, size: 14, kind: 'dot', speed: 0.6, phase: 3.3},
  {x: 84, y: 56, size: 18, kind: 'ring', speed: 0.47, phase: 5.2},
  {x: 16, y: 48, size: 12, kind: 'dot', speed: 0.66, phase: 2.2},
];

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='280' height='280'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

export const AnimatedBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const gx1 = 80 + Math.sin(t * 0.55) * 9;
  const gy1 = 8 + Math.cos(t * 0.42) * 6;
  const gx2 = 10 + Math.cos(t * 0.48) * 8;
  const gy2 = 92 + Math.sin(t * 0.5) * 6;
  const sx = 50 + Math.sin(t * 0.33) * 12;
  const sy = 44 + Math.cos(t * 0.29) * 9;
  const grainX = Math.floor(frame * 7) % 280;
  const grainY = Math.floor(frame * 11) % 280;

  return (
    <AbsoluteFill style={{backgroundColor: colors.cream}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at ${gx1}% ${gy1}%, rgba(232,84,63,0.17), rgba(232,84,63,0) 62%), radial-gradient(820px 820px at ${gx2}% ${gy2}%, rgba(232,84,63,0.13), rgba(232,84,63,0) 60%), radial-gradient(760px 860px at ${sx}% ${sy}%, rgba(255,255,255,0.75), rgba(255,255,255,0) 70%)`,
        }}
      />
      {shapes.map((s, i) => {
        const x = s.x + Math.sin(t * s.speed + s.phase) * 3.4;
        const y = s.y + Math.cos(t * s.speed * 0.8 + s.phase) * 2.6;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: s.size,
              height: s.size,
              borderRadius: '50%',
              border: s.kind === 'ring' ? '3px solid rgba(232,84,63,0.30)' : undefined,
              backgroundColor: s.kind === 'dot' ? 'rgba(232,84,63,0.34)' : undefined,
            }}
          />
        );
      })}
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          backgroundSize: '280px 280px',
          backgroundPosition: `${grainX}px ${grainY}px`,
          opacity: 0.07,
          mixBlendMode: 'multiply',
        }}
      />
    </AbsoluteFill>
  );
};

export const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      fontFamily: fonts.latin,
      fontWeight: 700,
      fontSize: 28,
      letterSpacing: '0.22em',
      textTransform: 'uppercase',
      color: colors.coral,
      opacity: 0.9,
      marginBottom: 18,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '14px 34px',
      borderRadius: 999,
      backgroundColor: colors.coralTint,
      border: `2px solid ${colors.coralBorder}`,
      fontFamily: fonts.latin,
      fontWeight: 700,
      fontSize: 30,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: colors.coral,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);
