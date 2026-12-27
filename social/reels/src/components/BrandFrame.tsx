import React from 'react';
import {AbsoluteFill} from 'remotion';
import {colors, fonts, SAFE_X} from '../theme';

const TopBar: React.FC = () => (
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

export const Pill: React.FC<{children: React.ReactNode}> = ({children}) => (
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
    }}
  >
    {children}
  </div>
);
