export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const ramp = (frame: number, start: number, dur: number) => clamp((frame - start) / Math.max(dur, 0.0001));

export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

export const easeIn = (t: number) => Math.pow(clamp(t), 3);

export const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOutBack = (t: number, overshoot = 1.7) => {
  const x = clamp(t) - 1;
  return 1 + (overshoot + 1) * x * x * x + overshoot * x * x;
};

export const easeOutElastic = (t: number) => {
  const x = clamp(t);
  if (x === 0 || x === 1) return x;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
};

export const pop = (frame: number, start: number, dur = 14, overshoot = 1.9) =>
  easeOutBack(ramp(frame, start, dur), overshoot);

export const scaleIn = (frame: number, start: number, dur = 14, overshoot = 1.9) => {
  const p = ramp(frame, start, dur);
  if (p <= 0) return 0;
  return easeOutBack(p, overshoot);
};

export const drift = (t: number, speed = 1, amp = 1, phase = 0) => Math.sin((t / 30) * speed + phase) * amp;

export const wobble = (t: number, speed = 0.12, amp = 2, phase = 0) => Math.sin(t * speed + phase) * amp;

export type WordCue = {w: string; t: number; d: number};

export const normalizeCue = (word: string) =>
  word
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');

export const cueSeconds = (words: WordCue[], keyword: string | undefined, fallback: number) => {
  if (!keyword) return fallback;
  const wanted = normalizeCue(keyword);
  const hit = words.find((w) => normalizeCue(w.w) === wanted);
  return hit ? hit.t : fallback;
};
