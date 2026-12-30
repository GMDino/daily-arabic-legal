import React from 'react';
import {IllustratedSceneData, SceneTiming} from '../../types';
import {FPS} from '../../theme';
import {cueSeconds} from '../anim';
import {v2, v2Fonts} from '../illustratedTheme';

export type SceneProps = {
  data: IllustratedSceneData;
  timing: SceneTiming;
};

export const cueFrame = (timing: SceneTiming, key: string | undefined, fallback = 0) =>
  Math.round(cueSeconds(timing.words, key, fallback) * FPS);

export const Kicker: React.FC<{text: string; x?: number; y?: number; colour?: string; bar?: string; align?: 'left' | 'center'; size?: number}> = ({
  text,
  x = 64,
  y = 186,
  colour = v2.cream,
  bar = v2.coral,
  align = 'left',
  size = 34,
}) => (
  <div
    style={{
      position: 'absolute',
      left: align === 'center' ? 0 : x,
      right: align === 'center' ? 0 : undefined,
      top: y,
      display: 'flex',
      justifyContent: align === 'center' ? 'center' : 'flex-start',
      alignItems: 'center',
      gap: 16,
      fontFamily: v2Fonts.mono,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: '0.16em',
      color: colour,
      textShadow: '0 3px 0 rgba(10, 18, 26, 0.35)',
    }}
  >
    <span style={{display: 'inline-block', width: 42, height: 10, borderRadius: 6, background: bar}} />
    {text}
  </div>
);

export const Stamp: React.FC<{
  text: string;
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  bg?: string;
  fg?: string;
  size?: number;
  opacity?: number;
  font?: string;
}> = ({text, x, y, rotate = -6, scale = 1, bg = v2.coral, fg = v2.cream, size = 58, opacity = 1, font}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
      opacity,
      background: bg,
      color: fg,
      fontFamily: font ?? v2Fonts.display,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: '0.02em',
      padding: `${size * 0.22}px ${size * 0.42}px`,
      borderRadius: 18,
      border: `5px solid ${v2.ink}`,
      boxShadow: `8px 10px 0 ${v2.ink}`,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

export const ArabicWord: React.FC<{
  word: string;
  size: number;
  colour?: string;
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  shadow?: string;
  weight?: number;
}> = ({word, size, colour = v2.cream, x, y, scale = 1, rotate = 0, opacity = 1, shadow = v2.ink, weight = 700}) => (
  <div
    dir="rtl"
    lang="ar"
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
      opacity,
      fontFamily: v2Fonts.arabic,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 1.5,
      color: colour,
      textShadow: `7px 9px 0 ${shadow}`,
      whiteSpace: 'nowrap',
      padding: '0 20px',
    }}
  >
    {word}
  </div>
);

export const Eyebrow: React.FC<{children: React.ReactNode; x: number; y: number; colour?: string; size?: number; align?: 'left' | 'center'}> = ({
  children,
  x,
  y,
  colour = v2.cream,
  size = 44,
  align = 'left',
}) => (
  <div
    style={{
      position: 'absolute',
      left: align === 'center' ? 0 : x,
      right: align === 'center' ? 0 : undefined,
      top: y,
      textAlign: align,
      fontFamily: v2Fonts.mono,
      fontWeight: 500,
      fontSize: size,
      letterSpacing: '0.06em',
      color: colour,
      textShadow: '0 3px 0 rgba(10, 18, 26, 0.3)',
    }}
  >
    {children}
  </div>
);
