import React, {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {HEIGHT, WIDTH} from '../theme';
import {normalizeWord} from '../timing';
import {SceneTiming, StoryTiming, WordTiming} from '../types';
import {createSoukWorld, SoukState, SoukWorld} from './souk/world';

export type LowPolyScene = {id: string; kind: string; voice: string};
export type LowPolyProps = {
  slug: string;
  title?: string;
  scenes: LowPolyScene[];
  timing: StoryTiming;
};

const DISPLAY = '"Space Grotesk", "Plus Jakarta Sans", sans-serif';
const BODY = '"Plus Jakarta Sans", "Space Grotesk", sans-serif';
const ARABIC = '"Noto Naskh Arabic", serif';

const C = {
  cream: '#FFF3DC',
  creamSoft: '#F3DFC0',
  paper: '#FBEBD0',
  ink: '#2A1710',
  inkSoft: '#6E4A38',
  amber: '#FFC35C',
  gold: '#F0A63A',
  coral: '#E8543F',
  teal: '#1F7A82',
  plum: '#7B2C5A',
  deep: 'rgba(26,12,8,0.72)',
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = (u: number) => {
  const c = clamp01(u);
  return c * c * (3 - 2 * c);
};
const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
const window01 = (t: number, a: number, b: number, fadeIn = 0.16, fadeOut = 0.14) => {
  if (t < a || t > b) return 0;
  return Math.min(clamp01((t - a) / fadeIn), clamp01((b - t) / fadeOut));
};
const isArabic = (w: string) => /[\u0600-\u06FF]/.test(w);

const GRAIN_SVG =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const Grain: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.17}) => (
  <AbsoluteFill
    style={{
      backgroundImage: GRAIN_SVG,
      backgroundSize: '260px 260px',
      backgroundPosition: `${(frame * 37) % 260}px ${(frame * 59) % 260}px`,
      mixBlendMode: 'overlay',
      opacity,
      pointerEvents: 'none',
    }}
  />
);

type Key = {t: number; pos: [number, number, number]; look: [number, number, number]};

const samplePath = (keys: Key[], t: number) => {
  if (t <= keys[0].t) return {pos: keys[0].pos, look: keys[0].look};
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.t) {
      const u = ease((t - a.t) / Math.max(1e-4, b.t - a.t));
      return {
        pos: [lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u)] as [number, number, number],
        look: [lerp(a.look[0], b.look[0], u), lerp(a.look[1], b.look[1], u), lerp(a.look[2], b.look[2], u)] as [number, number, number],
      };
    }
  }
  const last = keys[keys.length - 1];
  return {pos: last.pos, look: last.look};
};

// ---------------------------------------------------------------- paper card
const PaperCard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  rotate?: number;
  accent?: string;
  pad?: string;
}> = ({children, style, rotate = 0, accent = C.amber, pad = '26px 34px 30px'}) => (
  <div style={{position: 'absolute', transform: `rotate(${rotate}deg)`, ...style}}>
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', left: -18, top: -16, width: 110, height: 110, borderRadius: 28, background: accent, opacity: 0.9, transform: 'rotate(14deg)'}} />
      <div style={{position: 'absolute', right: -16, bottom: -18, width: 78, height: 78, borderRadius: '50%', border: `9px solid ${accent}`, opacity: 0.65}} />
      <div
        style={{
          position: 'relative',
          borderRadius: 36,
          padding: pad,
          background: `linear-gradient(135deg, #FFF7E7 0%, #F8E4C2 52%, #EFCFA0 100%)`,
          border: `5px solid ${C.ink}`,
          boxShadow: '14px 16px 0 rgba(26,12,8,0.55)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle, rgba(122,58,32,0.20) 1.7px, transparent 1.9px)',
            backgroundSize: '15px 15px',
            mixBlendMode: 'multiply',
            pointerEvents: 'none',
          }}
        />
        <div style={{position: 'relative'}}>{children}</div>
      </div>
    </div>
  </div>
);

// ---------------------------------------------------------------- captions
const Captions: React.FC<{scene: SceneTiming | undefined; local: number; voStart: number}> = ({scene, local}) => {
  if (!scene) return null;
  const words: WordTiming[] = scene.words.length ? scene.words : scene.whisper;
  if (!words.length) return null;
  const chunks: {w: WordTiming; idx: number}[][] = [];
  let cur: {w: WordTiming; idx: number}[] = [];
  let chars = 0;
  words.forEach((w, idx) => {
    const clean = w.w.replace(/[.,!?;:،]/g, '');
    const len = clean.length;
    if (cur.length && (cur.length >= 4 || chars + len > 20)) {
      chunks.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push({w, idx});
    chars += len + 1;
  });
  if (cur.length) chunks.push(cur);
  let active = chunks[0];
  for (const c of chunks) {
    if (local >= c[0].w.t - 0.04) active = c;
  }
  let activeIdx = -1;
  words.forEach((w, i) => {
    if (local >= w.t - 0.02) activeIdx = i;
  });
  return (
    <div style={{position: 'absolute', left: 54, right: 54, top: 1136, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: '6px 16px',
          padding: '16px 30px 18px',
          borderRadius: 30,
          background: 'rgba(24,11,7,0.76)',
          border: '2px solid rgba(255,195,92,0.42)',
          boxShadow: '0 12px 34px rgba(0,0,0,0.35)',
          maxWidth: 940,
        }}
      >
        {active.map(({w, idx}) => {
          const ar = isArabic(w.w);
          const isActive = idx === activeIdx;
          const isPast = idx < activeIdx;
          const u = clamp01((local - w.t) / 0.14);
          return (
            <span
              key={`${idx}-${w.w}`}
              dir={ar ? 'rtl' : 'ltr'}
              style={{
                fontFamily: ar ? ARABIC : BODY,
                fontWeight: ar ? 700 : 800,
                fontSize: ar ? 60 : 51,
                lineHeight: 1.24,
                color: isActive ? C.amber : C.cream,
                opacity: isActive ? 1 : isPast ? 0.74 : 0.94,
                transform: isActive ? `scale(${1 + 0.07 * (1 - u) + 0.03}) translateY(-3px)` : 'none',
                textShadow: isActive ? '0 0 22px rgba(255,180,80,0.55), 0 3px 0 rgba(0,0,0,0.4)' : '0 2px 0 rgba(0,0,0,0.35)',
                whiteSpace: 'nowrap',
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- price tag
const PriceTag: React.FC<{
  n: string;
  arabic: string;
  translit: string;
  x: number;
  y: number;
  rot: number;
  scale: number;
  opacity: number;
  struck?: boolean;
  big?: boolean;
  label?: string;
}> = ({n, arabic, translit, x, y, rot, scale, opacity, struck, big, label}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
      opacity,
      transformOrigin: 'center',
    }}
  >
    <div style={{position: 'absolute', left: -14, top: 14, width: '100%', height: '100%', borderRadius: 28, background: C.coral, opacity: 0.85}} />
    <div
      style={{
        position: 'relative',
        minWidth: big ? 430 : 360,
        padding: big ? '14px 40px 20px' : '8px 34px 16px',
        borderRadius: 26,
        background: 'linear-gradient(135deg, #FFF7E7 0%, #F6DEB4 60%, #ECC792 100%)',
        border: `6px solid ${C.ink}`,
        boxShadow: '10px 12px 0 rgba(26,12,8,0.6)',
        textAlign: 'center',
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(122,58,32,0.22) 1.6px, transparent 1.8px)', backgroundSize: '14px 14px', mixBlendMode: 'multiply'}} />
      {label ? (
        <div style={{position: 'relative', fontFamily: DISPLAY, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.coral, textTransform: 'uppercase'}}>{label}</div>
      ) : null}
      <div style={{position: 'relative', display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 14}}>
        <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: big ? 190 : 138, lineHeight: 1, color: C.ink, letterSpacing: -4}}>{n}</div>
        <div style={{fontFamily: ARABIC, fontWeight: 700, fontSize: big ? 70 : 56, lineHeight: 1.1, color: C.coral, direction: 'rtl'}}>{arabic}</div>
      </div>
      <div style={{position: 'relative', fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.inkSoft, marginTop: -4}}>{translit}</div>
      {struck ? (
        <div
          style={{
            position: 'absolute',
            left: '6%',
            right: '6%',
            top: '52%',
            height: 12,
            borderRadius: 8,
            background: C.coral,
            transform: 'rotate(-9deg)',
            boxShadow: '0 2px 0 rgba(26,12,8,0.4)',
          }}
        />
      ) : null}
    </div>
  </div>
);

// ---------------------------------------------------------------- main reel
export const Souk3DReel: React.FC<LowPolyProps> = ({scenes, timing}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const durationSec = durationInFrames / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<SoukWorld | null>(null);

  const byId = useMemo(() => {
    const m = new Map<string, SceneTiming>();
    timing.scenes.forEach((s) => m.set(s.id, s));
    return m;
  }, [timing.scenes]);

  const S = (id: string) => {
    const s = byId.get(id);
    return s ? s.from / fps : 0;
  };
  const E = (id: string) => {
    const s = byId.get(id);
    return s ? (s.from + s.durationInFrames) / fps : 0;
  };
  const cue = (id: string, word?: string, fallbackRel = 0) => {
    const s = byId.get(id);
    if (!s) return 0;
    const start = s.from / fps;
    if (!word) return start;
    const hit = s.words.find((w) => normalizeWord(w.w) === normalizeWord(word));
    return start + (hit ? hit.t : s.voStart + fallbackRel);
  };

  // camera keyframes built from the measured scene timings
  const keys: Key[] = useMemo(
    () => [
      {t: 0, pos: [-0.3, 1.68, 9.2], look: [0.1, 1.6, -10]},
      {t: S('word'), pos: [-0.1, 1.66, 6.2], look: [0.2, 1.55, -10]},
      {t: S('walk'), pos: [0.15, 1.66, 3.4], look: [0.5, 1.5, -10]},
      {t: S('ask') - 0.12, pos: [-0.5, 1.62, 1.95], look: [1.6, 1.45, -2.8]},
      {t: S('ask') + 0.35, pos: [-0.5, 1.6, 1.55], look: [2.55, 1.5, -2.5]},
      {t: S('p100'), pos: [-0.45, 1.58, 1.35], look: [2.65, 1.52, -2.55]},
      {t: S('stand'), pos: [-0.4, 1.58, 1.25], look: [2.68, 1.53, -2.55]},
      {t: S('p80'), pos: [-0.35, 1.57, 1.12], look: [2.72, 1.54, -2.56]},
      {t: S('p50'), pos: [-0.3, 1.56, 1.0], look: [2.75, 1.55, -2.58]},
      {t: S('payoff') + 0.35, pos: [-0.3, 1.58, 1.08], look: [2.2, 1.42, -2.2]},
      {t: S('reframe'), pos: [0.0, 1.66, 0.55], look: [0.0, 1.5, -14]},
      {t: S('lesson'), pos: [0.0, 1.66, -1.6], look: [0.0, 1.55, -16]},
      {t: S('cta'), pos: [0.0, 1.68, -4.4], look: [0.0, 2.0, -28]},
      {t: S('cta') + 0.9, pos: [0.0, 1.7, -5.0], look: [0.0, 2.3, -30]},
      {t: durationSec + 0.3, pos: [0.0, 1.7, -5.02], look: [0.0, 2.32, -30]},
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [timing, durationSec],
  );

  const state: SoukState = useMemo(() => {
    const p = samplePath(keys, t);
    const p2 = samplePath(keys, Math.min(durationSec + 0.3, t + 0.06));
    const speed = Math.hypot(p2.pos[0] - p.pos[0], p2.pos[2] - p.pos[2]) / 0.06;
    const bob = clamp01(speed / 1.9);

    // vendor acting
    const point =
      Math.max(
        window01(t, cue('ask', 'بِكَم', 1.3), S('p100') + 0.25, 0.18, 0.2),
        window01(t, S('p100'), E('p100') + 0.45, 0.12, 0.18),
        window01(t, S('p80'), E('p80') + 0.45, 0.12, 0.18),
        window01(t, S('p50'), E('p50') + 0.4, 0.12, 0.18),
      );
    const lean = window01(t, S('stand') + 0.5, S('p80') + 0.2, 0.5, 0.25);
    const shrug = window01(t, S('blink') + 0.05, S('p50') + 0.05, 0.16, 0.16);
    const laugh = t >= S('p50') ? clamp01((t - S('p50')) / 0.25) * (1 - 0.65 * clamp01((t - S('reframe')) / 1.2)) : 0;

    // board + flip
    let board = '?';
    let boardChange = -10;
    if (t >= S('p50')) {
      board = '50';
      boardChange = S('p50');
    } else if (t >= S('p80')) {
      board = '80';
      boardChange = S('p80');
    } else if (t >= S('p100')) {
      board = '100';
      boardChange = S('p100');
    }
    const boardFlip = clamp01((t - boardChange) / 0.5);

    // cat crosses the alley during `stand`, then sits and stares
    const catStart = S('stand') - 0.15;
    const catEnd = E('stand') + 0.1;
    const catU = ease(clamp01((t - catStart) / (catEnd - catStart)));
    const catX = lerp(-2.7, 0.75, catU);
    const catWalk = t < catEnd ? 1 : 0;
    const catVisible = window01(t, S('ask') + 0.6, S('reframe') + 0.2, 0.3, 0.25);

    // held lamp hand
    const hand = easeOut(clamp01((t - (S('payoff') + 0.12)) / 0.55));

    // birds burst at the hook and on the fifty
    const burstHook = t < 1.15 ? 1 - easeOut(clamp01(t / 1.15)) : 0;
    const burstFifty = t >= S('p50') ? 1 - easeOut(clamp01((t - S('p50')) / 1.0)) : 0;
    const birds = Math.max(burstHook, burstFifty);

    // lamp glow curve
    let lampGlow = 0.55;
    if (t >= S('walk')) lampGlow = lerp(0.55, 1.05, ease(clamp01((t - cue('walk', 'found', 1.6)) / 0.6)));
    if (t >= S('p100')) lampGlow = 0.9 + 0.12 * Math.sin(t * 5);
    if (t >= S('payoff')) lampGlow = 0.85;
    if (t >= S('cta')) lampGlow = 1.05;

    const sparksT = t >= S('p50') + 0.1 && t < S('p50') + 1.7 ? t - (S('p50') + 0.1) : -1;

    return {
      t,
      camPos: p.pos,
      camLook: p.look,
      bob,
      walkPhase: t * Math.PI * 2 * 1.75,
      lampGlow,
      seller: {point, shrug, laugh, lean},
      board,
      boardFlip,
      catX,
      catWalk,
      catVisible,
      hand,
      birds,
      sparksT,
    };
  }, [t, keys, durationSec, timing, fps]);

  useLayoutEffect(() => {
    if (!worldRef.current && canvasRef.current) {
      worldRef.current = createSoukWorld(canvasRef.current);
    }
    worldRef.current?.update(state);
  });

  useEffect(() => {
    return () => {
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, []);

  // ------------------------------------------------------------ overlay timeline helpers
  const sp = (at: number, damping = 13, stiffness = 190) =>
    t < at ? 0 : spring({frame: Math.max(0, Math.round((t - at) * fps)), fps, config: {damping, mass: 0.55, stiffness}});

  const hookOut = 1 - ease(clamp01((t - (S('word') - 0.12)) / 0.18));
  const wordIn = window01(t, S('word'), S('walk') + 0.05, 0.16, 0.14);
  const pillIn = window01(t, S('walk') + 0.1, S('ask') + 0.1, 0.18, 0.14);
  const askIn = window01(t, S('ask'), S('p100') + 0.12, 0.14, 0.14);
  const silenceIn = window01(t, S('stand'), S('p80') + 0.05, 0.16, 0.12);
  const blinkIn = window01(t, S('blink'), S('p50') + 0.05, 0.14, 0.12);
  const stampIn = window01(t, cue('payoff', 'Half', 0.1), S('reframe') + 0.05, 0.12, 0.14);
  const reframeIn = window01(t, S('reframe'), S('lesson') + 0.05, 0.16, 0.14);
  const lessonIn = window01(t, S('lesson'), S('cta') + 0.05, 0.16, 0.14);
  const ctaIn = window01(t, S('cta'), durationSec + 1, 0.18, 0.1);

  const tag100At = S('p100');
  const tag80At = S('p80');
  const tag50At = S('p50');
  const tagsOut = 1 - ease(clamp01((t - (S('payoff') - 0.02)) / 0.22));
  const standDim = t >= S('stand') && t < S('p80') ? 0.42 : 1;
  const currentScene = timing.scenes.find((s) => frame >= s.from && frame < s.from + s.durationInFrames) ?? timing.scenes[timing.scenes.length - 1];
  const localT = currentScene ? t - currentScene.from / fps : 0;

  const blinkCue1 = cue('blink', 'blinked', 0.25);
  const blinkCue2 = cue('blink', 'blinked', 1.0) + 0.01;
  const blink2 = (() => {
    const s = byId.get('blink');
    if (!s) return blinkCue1 + 1.0;
    const hits = s.words.filter((w) => normalizeWord(w.w) === 'blinked');
    return hits.length > 1 ? s.from / fps + hits[1].t : blinkCue1 + 0.9;
  })();
  const eyeShut = (at: number) => {
    const u = Math.abs(t - at);
    return u < 0.16 ? 0.12 + 0.88 * (u / 0.16) : 1;
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#1a0f22', width: WIDTH, height: HEIGHT, overflow: 'hidden'}}>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT}} />

      {/* warm cinematic overlays */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(24,10,26,0.5) 0%, rgba(24,10,26,0.0) 22%, rgba(24,10,26,0.0) 62%, rgba(24,10,26,0.62) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(255,170,80,0.08) 0%, rgba(0,0,0,0) 46%, rgba(16,6,10,0.52) 100%)', pointerEvents: 'none'}} />
      <Grain frame={frame} opacity={0.17} />

      {/* 1. HOOK */}
      {t < S('word') + 0.1 ? (
        <div style={{position: 'absolute', left: 56, right: 56, top: 248, textAlign: 'center', opacity: hookOut}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: '10px 26px', borderRadius: 99, background: 'rgba(24,11,7,0.62)', border: '2px solid rgba(255,195,92,0.5)', fontFamily: BODY, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.amber, textTransform: 'uppercase'}}>
            <span style={{width: 12, height: 12, borderRadius: 99, background: C.coral, display: 'inline-block'}} /> a Cairo souq story
          </div>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 148, lineHeight: 0.95, letterSpacing: -4, color: C.cream, marginTop: 14, textShadow: '0 8px 0 rgba(26,12,8,0.55), 0 0 40px rgba(255,170,80,0.35)', transform: `scale(${0.86 + 0.14 * easeOut(clamp01(t / 0.22))})`}}>
            ONE WORD.
          </div>
          {t >= cue('hook', 'cut', 1.2) ? (
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 156, lineHeight: 0.95, letterSpacing: -4, color: C.amber, marginTop: 4, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 46px rgba(255,170,80,0.5)', transform: `rotate(-2deg) scale(${0.6 + 0.4 * sp(cue('hook', 'cut', 1.2), 10, 220)})`}}>
              HALF PRICE.
            </div>
          ) : null}
          {t >= cue('hook', 'half', 1.9) ? (
            <div style={{display: 'inline-block', marginTop: 18, padding: '12px 34px 14px', borderRadius: 18, background: C.coral, border: `5px solid ${C.cream}`, boxShadow: '8px 10px 0 rgba(26,12,8,0.55)', transform: `rotate(-5deg) scale(${0.5 + 0.5 * sp(cue('hook', 'half', 1.9), 9, 240)})`, fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, letterSpacing: 3, color: C.cream}}>
              CUT IN HALF
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 2. WORD CARD */}
      {wordIn > 0 ? (
        <PaperCard style={{left: 64, right: 64, top: 236, opacity: wordIn, transform: `translateY(${(1 - easeOut(clamp01((t - S('word')) / 0.22))) * 40}px) rotate(-1.5deg)`}} accent={C.teal}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: C.inkSoft, textTransform: 'uppercase', textAlign: 'center'}}>the word</div>
          <div
            dir="rtl"
            style={{
              fontFamily: ARABIC,
              fontWeight: 700,
              fontSize: 236,
              lineHeight: 1.12,
              color: C.ink,
              textAlign: 'center',
              marginTop: 2,
              transform: `scale(${0.72 + 0.28 * sp(cue('word', 'بِكَم', 0.55), 9, 230)})`,
            }}
          >
            بِكَم
          </div>
          <div style={{height: 14, borderRadius: 10, background: C.coral, width: `${easeOut(clamp01((t - cue('word', 'بِكَم', 0.55) - 0.08) / 0.32)) * 72}%`, margin: '-8px auto 10px'}} />
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, color: C.ink}}>
            <span style={{padding: '2px 18px 6px', borderRadius: 14, background: 'rgba(31,122,130,0.16)', border: '3px solid rgba(31,122,130,0.55)'}}>bi</span>
            <span style={{fontSize: 40, color: C.inkSoft}}>+</span>
            <span style={{padding: '2px 18px 6px', borderRadius: 14, background: 'rgba(232,84,63,0.16)', border: '3px solid rgba(232,84,63,0.55)'}}>kam</span>
            <span style={{fontFamily: BODY, fontWeight: 700, fontSize: 34, color: C.inkSoft}}>= how much?</span>
          </div>
        </PaperCard>
      ) : null}

      {/* 3. SOUQ PILL */}
      {pillIn > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 252, display: 'flex', justifyContent: 'center', opacity: pillIn}}>
          <div style={{padding: '14px 36px 16px', borderRadius: 99, background: 'rgba(24,11,7,0.66)', border: '2px solid rgba(255,195,92,0.5)', textAlign: 'center'}}>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, letterSpacing: 6, color: C.cream}}>CAIRO · SOUQ</div>
            <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 28, letterSpacing: 2, color: C.amber, marginTop: 2}}>golden hour, one lamp</div>
          </div>
        </div>
      ) : null}

      {/* 4. ASK BUBBLE */}
      {askIn > 0 ? (
        <div style={{position: 'absolute', left: 300, top: 250, opacity: askIn, transform: `translateY(${Math.sin(t * 3.2) * 8}px) scale(${0.82 + 0.18 * sp(S('ask'), 10, 210)})`, transformOrigin: '70% 100%'}}>
          <div style={{position: 'relative', padding: '10px 46px 18px', borderRadius: 44, background: C.paper, border: `6px solid ${C.ink}`, boxShadow: '12px 14px 0 rgba(26,12,8,0.55)', textAlign: 'center'}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 38, backgroundImage: 'radial-gradient(circle, rgba(122,58,32,0.2) 1.7px, transparent 1.9px)', backgroundSize: '15px 15px', mixBlendMode: 'multiply', overflow: 'hidden'}} />
            <div dir="rtl" style={{position: 'relative', fontFamily: ARABIC, fontWeight: 700, fontSize: 150, lineHeight: 1.1, color: C.ink}}>بِكَم؟</div>
            <div style={{position: 'relative', fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: C.coral, letterSpacing: 1}}>bi-kam? = how much?</div>
          </div>
          <div style={{position: 'absolute', right: 46, bottom: -34, width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '4px solid transparent', borderTop: `44px solid ${C.ink}`}} />
        </div>
      ) : null}

      {/* 5/7/9. PRICE TAGS (falling staircase) */}
      {t >= tag100At && tagsOut > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: tagsOut}}>
          <PriceTag n="100" arabic="مِئَة" translit="mi'a" x={330} y={452} rot={-6} scale={(0.5 + 0.5 * sp(tag100At, 11, 210)) * (standDim < 1 ? 0.9 : 1)} opacity={standDim} struck={t >= tag80At} />
          {t >= tag80At ? (
            <PriceTag n="80" arabic="ثَمَانُون" translit="thamānūn" x={648} y={606} rot={4} scale={0.5 + 0.5 * sp(tag80At, 11, 210)} opacity={standDim < 1 ? 0.6 : 1} struck={t >= tag50At} />
          ) : null}
          {t >= tag50At ? (
            <div style={{position: 'absolute', left: 0, top: 0}}>
              <PriceTag n="50" arabic="خَمْسُون" translit="khamsūn" x={540} y={806} rot={-4} scale={0.45 + 0.55 * sp(tag50At, 9, 240)} opacity={1} big label="he said" />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 6. SILENCE METER */}
      {silenceIn > 0 ? (
        <div style={{position: 'absolute', left: 76, right: 76, top: 252, opacity: silenceIn}}>
          <div style={{padding: '22px 30px 26px', borderRadius: 32, background: 'rgba(24,11,7,0.72)', border: '2px solid rgba(255,195,92,0.45)', boxShadow: '0 14px 34px rgba(0,0,0,0.35)'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, letterSpacing: 5, color: C.cream}}>SILENCE</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 60, color: C.amber}}>{(clamp01((t - S('stand')) / Math.max(0.5, E('stand') - S('stand'))) * 3).toFixed(1)}s</div>
            </div>
            <div style={{display: 'flex', gap: 12, marginTop: 14}}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const u = clamp01((t - S('stand')) / Math.max(0.4, E('stand') - S('stand')));
                const on = u * 8 > i + 0.2;
                return <div key={i} style={{flex: 1, height: 26, borderRadius: 8, background: on ? (i > 5 ? C.coral : C.amber) : 'rgba(255,243,220,0.18)', transform: `scaleY(${on ? 1 + 0.15 * Math.sin(t * 8 + i) : 1})`}} />;
              })}
            </div>
            <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.creamSoft, marginTop: 12}}>
              still standing there <span style={{color: C.amber}}>...</span>
            </div>
          </div>
          <div style={{position: 'absolute', right: 8, top: 240, display: 'flex', gap: 14}}>
            {[0, 1, 2].map((i) => {
              const on = t > S('stand') + 0.35 + i * 0.55;
              return (
                <div key={i} style={{width: 26, height: 26, borderRadius: 99, background: on ? C.cream : 'rgba(255,243,220,0.2)', transform: `scale(${on ? 1 + 0.18 * Math.max(0, Math.sin(t * 6 + i)) : 1})`}} />
              );
            })}
          </div>
          {/* sweat drop */}
          <svg width="54" height="80" viewBox="0 0 54 80" style={{position: 'absolute', left: 30, top: 200 + ((t * 34) % 60), opacity: 0.9, transform: `rotate(${Math.sin(t * 3) * 8}deg)`}}>
            <path d="M27 4 C27 4 48 34 48 52 A21 21 0 1 1 6 52 C6 34 27 4 27 4 Z" fill="#9fe0ee" stroke="#2A1710" strokeWidth="4" />
            <ellipse cx="19" cy="50" rx="5" ry="8" fill="#ffffff" opacity="0.7" />
          </svg>
        </div>
      ) : null}

      {/* 8. BLINK BAR */}
      {blinkIn > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', opacity: blinkIn}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '18px 36px', borderRadius: 30, background: 'rgba(24,11,7,0.72)', border: '2px solid rgba(255,195,92,0.45)'}}>
            <svg width="150" height="90" viewBox="0 0 150 90">
              <g transform={`translate(5 0) scale(1 ${eyeShut(blinkCue1)}) translate(0 ${45 * (1 - 1)})`}>
                <ellipse cx="36" cy="45" rx="26" ry="28" fill={C.paper} stroke={C.ink} strokeWidth="5" />
                <circle cx="36" cy="45" r="11" fill={C.ink} />
                <circle cx="40" cy="41" r="4" fill="#fff" />
              </g>
              <g transform={`translate(78 0) scale(1 ${eyeShut(blink2)})`}>
                <ellipse cx="36" cy="45" rx="26" ry="28" fill={C.paper} stroke={C.ink} strokeWidth="5" />
                <circle cx="36" cy="45" r="11" fill={C.ink} />
                <circle cx="40" cy="41" r="4" fill="#fff" />
              </g>
            </svg>
            <div>
              <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: C.cream, letterSpacing: 1}}>I blinked.</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: C.amber, letterSpacing: 1}}>He blinked.</div>
            </div>
          </div>
        </div>
      ) : null}

      {/* 10. HALF PRICE STAMP */}
      {stampIn > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', opacity: stampIn}}>
          <div style={{transform: `rotate(-8deg) scale(${1.7 - 0.7 * sp(cue('payoff', 'Half', 0.1), 9, 260)})`, textAlign: 'center', padding: '16px 46px 22px', borderRadius: 26, background: 'rgba(26,12,8,0.82)', border: `9px solid ${C.coral}`, boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 128, lineHeight: 1, letterSpacing: -3, color: C.cream}}>HALF PRICE</div>
            <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 36, color: C.amber, marginTop: 6}}>one word + one long silence</div>
          </div>
        </div>
      ) : null}

      {/* 11. REFRAME CARD */}
      {reframeIn > 0 ? (
        <PaperCard style={{left: 64, right: 64, top: 232, opacity: reframeIn, transform: `translateY(${(1 - easeOut(clamp01((t - S('reframe')) / 0.22))) * 36}px) rotate(1.2deg)`}} accent={C.coral}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26}}>
            <div dir="rtl" style={{fontFamily: ARABIC, fontWeight: 700, fontSize: 190, lineHeight: 1.1, color: C.ink, transform: `scale(${0.75 + 0.25 * sp(cue('reframe', 'غَالِي', 1.0), 9, 230)})`}}>غَالِي</div>
            <div style={{textAlign: 'left'}}>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: C.ink}}>ghaali</div>
              <div style={{display: 'inline-block', marginTop: 8, padding: '6px 22px 8px', borderRadius: 16, background: C.coral, color: C.cream, fontFamily: DISPLAY, fontWeight: 800, fontSize: 46}}>= expensive</div>
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 12, opacity: clamp01((t - cue('reframe', 'expensive', 2.2)) / 0.2), transform: `scale(${0.8 + 0.2 * sp(cue('reframe', 'expensive', 2.2), 11, 220)})`}}>
            <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 48, color: C.inkSoft}}>silence</span>
            <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 48, color: C.coral}}>=</span>
            <span style={{padding: '2px 22px 8px', borderRadius: 16, border: `5px solid ${C.ink}`, fontFamily: ARABIC, fontWeight: 700, fontSize: 58, color: C.ink, direction: 'rtl'}}>غَالِي</span>
          </div>
        </PaperCard>
      ) : null}

      {/* 12. LESSON CARD */}
      {lessonIn > 0 ? (
        <PaperCard style={{left: 64, right: 64, top: 232, opacity: lessonIn, transform: `translateY(${(1 - easeOut(clamp01((t - S('lesson')) / 0.22))) * 36}px) rotate(-1.4deg)`}} accent={C.amber}>
          <div style={{textAlign: 'center'}}>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 112, lineHeight: 1, letterSpacing: -3, color: C.ink}}>ASK ONCE.</div>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 74, lineHeight: 1.06, letterSpacing: -2, color: C.coral, marginTop: 8}}>THEN LET THE QUIET BARGAIN.</div>
          </div>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, marginTop: 16}}>
            <div dir="rtl" style={{fontFamily: ARABIC, fontWeight: 700, fontSize: 72, color: C.ink, padding: '0 24px 6px', borderRadius: 18, border: `4px solid ${C.ink}`, background: 'rgba(255,195,92,0.45)'}}>بِكَم؟</div>
            <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 34, color: C.inkSoft}}>ask it once, then wait.</div>
          </div>
        </PaperCard>
      ) : null}

      {/* 13. CTA */}
      {ctaIn > 0 ? (
        <div style={{position: 'absolute', left: 58, right: 58, top: 250, opacity: ctaIn, transform: `translateY(${(1 - easeOut(clamp01((t - S('cta')) / 0.25))) * 60}px)`}}>
          <div style={{textAlign: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 92, lineHeight: 1.02, letterSpacing: -2, color: C.cream, textShadow: '0 6px 0 rgba(26,12,8,0.6), 0 0 34px rgba(255,170,80,0.4)'}}>
            Learn the words <span style={{color: C.amber}}>before you land.</span>
          </div>
          <div style={{marginTop: 34, borderRadius: 40, padding: '26px 28px 28px', background: 'linear-gradient(135deg, #FFF7E7 0%, #F8E4C2 55%, #EFCFA0 100%)', border: `5px solid ${C.ink}`, boxShadow: '14px 16px 0 rgba(26,12,8,0.55)', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(122,58,32,0.2) 1.7px, transparent 1.9px)', backgroundSize: '15px 15px', mixBlendMode: 'multiply'}} />
            <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 24}}>
              <div style={{width: 124, height: 124, borderRadius: 32, background: C.coral, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '5px 6px 0 rgba(26,12,8,0.5)', flex: '0 0 auto'}}>
                <span dir="rtl" style={{fontFamily: ARABIC, fontWeight: 700, fontSize: 92, color: C.cream, lineHeight: 1, paddingBottom: 12}}>ع</span>
              </div>
              <div>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 62, color: C.ink, letterSpacing: -1}}>Daily Arabic</div>
                <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.inkSoft, marginTop: 2}}>one word a day, on your lock screen</div>
              </div>
            </div>
            <div style={{position: 'relative', display: 'flex', justifyContent: 'center', marginTop: 24}}>
              <div style={{padding: '16px 34px 18px', borderRadius: 99, background: C.coral, border: `4px solid ${C.ink}`, boxShadow: '6px 8px 0 rgba(26,12,8,0.5)', fontFamily: DISPLAY, fontWeight: 800, fontSize: 48, color: C.cream, letterSpacing: 0.5, transform: `scale(${0.9 + 0.1 * sp(cue('cta', 'Daily', 1.6), 10, 200)})`}}>
                Free on the App Store
              </div>
            </div>
            <div style={{position: 'relative', textAlign: 'center', marginTop: 16, fontFamily: BODY, fontWeight: 700, fontSize: 32, color: C.inkSoft}}>link in bio</div>
          </div>
        </div>
      ) : null}

      {/* burned-in word-synced captions */}
      <Captions scene={currentScene} local={localT} voStart={currentScene?.voStart ?? 0} />

      {/* watermark, faded, centred ~75% down */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1422, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 36, letterSpacing: 2, color: C.cream, opacity: 0.42, textShadow: '0 2px 10px rgba(0,0,0,0.65)'}}>
        @dailyarabicapp
      </div>
    </AbsoluteFill>
  );
};
