import {Easing, spring} from 'remotion';
import {FPS} from '../theme';
import {SceneTiming} from '../types';
import {cueSeconds} from '../timing';

export const C = {
  bg0: '#07060B',
  bg1: '#131016',
  cream: '#F6EBDC',
  creamDim: 'rgba(246, 235, 220, 0.72)',
  creamFaint: 'rgba(246, 235, 220, 0.38)',
  gold: '#EAB560',
  goldBright: '#FFDCA0',
  goldDeep: '#C98A3B',
  coral: '#EE5D45',
  panel: 'rgba(255, 250, 240, 0.045)',
  panelLine: 'rgba(246, 235, 220, 0.13)',
};

export const F = {
  serif: '"Instrument Serif", Georgia, serif',
  sans: '"Space Grotesk", "Inter", sans-serif',
  inter: 'Inter, sans-serif',
  arabic: '"Noto Naskh Arabic", serif',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeOutCurve = easeOut;
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeBack = Easing.bezier(0.34, 1.56, 0.64, 1);

export const ramp = (frame: number, start: number, dur = 12) =>
  interpolate01(frame - start, dur);

export function interpolate01(x: number, dur: number) {
  if (x <= 0) return 0;
  if (x >= dur) return 1;
  return easeOut(x / dur);
}

export function pop(frame: number, start: number, dur = 14) {
  return interpolate01(frame - start, dur);
}

export const cueFrame = (timing: SceneTiming, cue: string | undefined, fallback = 0) => {
  if (!cue) return Math.round(fallback * FPS);
  if (cue === 'start') return Math.round(timing.voStart * FPS);
  if (cue === 'end') return Math.round(timing.voEnd * FPS);
  return Math.round(cueSeconds(timing.words, cue, fallback) * FPS);
};

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function springAt(frame: number, start: number, fps: number, config = {damping: 14, mass: 0.7, stiffness: 150}) {
  return spring({frame: Math.max(0, frame - start), fps, config});
}

export const goldText: React.CSSProperties = {
  background: `linear-gradient(180deg, ${C.goldBright} 0%, ${C.gold} 52%, ${C.goldDeep} 100%)`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
};
