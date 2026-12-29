import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, SAFE_X} from '../theme';

export const TopBar: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 96,
      left: SAFE_X,
      right: SAFE_X,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 18, height: 18, borderRadius: 999, backgroundColor: colors.coral}} />
      <span style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 30, color: colors.ink, letterSpacing: '-0.01em'}}>
        Daily Arabic
      </span>
    </div>
    <span style={{fontFamily: fonts.latin, fontWeight: 500, fontSize: 26, color: colors.inkSoft}}>@dailyarabicapp</span>
  </div>
);

export const Watermark: React.FC<{text: string}> = ({text}) => (
  <div
    style={{
      position: 'absolute',
      top: '75%',
      left: 0,
      right: 0,
      textAlign: 'center',
      transform: 'translateY(-50%)',
      fontFamily: fonts.latin,
      fontWeight: 500,
      fontSize: 30,
      letterSpacing: '0.02em',
      color: 'rgba(43, 32, 27, 0.36)',
    }}
  >
    {text}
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
    }}
  >
    {text}
  </div>
);

export const BrandFrame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{backgroundColor: colors.cream}}>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(820px 820px at 88% 6%, rgba(232,84,63,0.14), rgba(232,84,63,0) 62%), radial-gradient(760px 760px at 6% 96%, rgba(232,84,63,0.10), rgba(232,84,63,0) 60%), radial-gradient(1500px 900px at 50% 45%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%)',
      }}
    />
    <TopBar />
    {children}
  </AbsoluteFill>
);

const shapes = [
  {x: 92, y: 16, size: 26, kind: 'ring', speed: 0.42, phase: 0.4},
  {x: 8, y: 30, size: 16, kind: 'dot', speed: 0.55, phase: 1.7},
  {x: 88, y: 78, size: 20, kind: 'dot', speed: 0.5, phase: 2.9},
  {x: 12, y: 72, size: 30, kind: 'ring', speed: 0.38, phase: 4.1},
  {x: 50, y: 9, size: 14, kind: 'dot', speed: 0.6, phase: 3.3},
  {x: 82, y: 55, size: 18, kind: 'ring', speed: 0.47, phase: 5.2},
];

export const AnimatedBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const gx1 = 80 + Math.sin(t * 0.55) * 7;
  const gy1 = 10 + Math.cos(t * 0.42) * 5;
  const gx2 = 10 + Math.cos(t * 0.48) * 7;
  const gy2 = 92 + Math.sin(t * 0.5) * 5;

  return (
    <AbsoluteFill style={{backgroundColor: colors.cream}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at ${gx1}% ${gy1}%, rgba(232,84,63,0.15), rgba(232,84,63,0) 62%), radial-gradient(820px 820px at ${gx2}% ${gy2}%, rgba(232,84,63,0.11), rgba(232,84,63,0) 60%), radial-gradient(1500px 900px at 50% 45%, rgba(255,255,255,0.6), rgba(255,255,255,0) 70%)`,
        }}
      />
      {shapes.map((s, i) => {
        const x = s.x + Math.sin(t * s.speed + s.phase) * 3.2;
        const y = s.y + Math.cos(t * s.speed * 0.8 + s.phase) * 2.4;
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
              border: s.kind === 'ring' ? `3px solid rgba(232,84,63,0.28)` : undefined,
              backgroundColor: s.kind === 'dot' ? 'rgba(232,84,63,0.30)' : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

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
