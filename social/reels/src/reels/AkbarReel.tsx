import React, {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HEIGHT, WIDTH} from '../theme';
import {normalizeWord} from '../timing';
import {SceneTiming, StoryTiming, WordTiming} from '../types';
import {AkbarState, createAkbarWorld, AkbarWorld} from './akbar/world';

export type AkbarProps = {
  slug: string;
  title?: string;
  scenes: {id: string; kind: string; voice: string}[];
  timing: StoryTiming;
};

const DISPLAY = '"Clash Display", "Plus Jakarta Sans", sans-serif';
const BODY = '"Plus Jakarta Sans", "Space Grotesk", sans-serif';
const ARABIC = '"Rakkas", "Noto Naskh Arabic", serif';

const C = {
  cream: '#FFF4E0',
  creamSoft: '#EAD9C4',
  ink: '#1A1030',
  inkSoft: '#5B4A74',
  indigo: '#120F2E',
  plum: '#2A1550',
  coral: '#FF6B4A',
  amber: '#FFC15C',
  gold: '#FFD98A',
  teal: '#34C7B5',
  white: '#FFFFFF',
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

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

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

// ------------------------------------------------------------------ captions
const Captions: React.FC<{scene: SceneTiming | undefined; local: number; speaker?: string; speakerColor?: string}> = ({scene, local, speaker, speakerColor}) => {
  if (!scene) return null;
  const words: WordTiming[] = scene.words.length ? scene.words : scene.whisper;
  if (!words.length) return null;
  const chunks: {w: WordTiming; idx: number}[][] = [];
  let cur: {w: WordTiming; idx: number}[] = [];
  let chars = 0;
  words.forEach((w, idx) => {
    const clean = w.w.replace(/[.,!?;:،]/g, '');
    if (cur.length && (cur.length >= 4 || chars + clean.length > 20)) {
      chunks.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push({w, idx});
    chars += clean.length + 1;
  });
  if (cur.length) chunks.push(cur);
  let active = chunks[0];
  for (const c of chunks) if (local >= c[0].w.t - 0.04) active = c;
  let activeIdx = -1;
  words.forEach((w, i) => {
    if (local >= w.t - 0.02) activeIdx = i;
  });
  return (
    <div style={{position: 'absolute', left: 48, right: 48, top: 1100, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
        {speaker ? (
          <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '5px 20px 6px', borderRadius: 99, background: 'rgba(18,10,36,0.78)', border: `2px solid ${speakerColor ?? C.amber}`, fontFamily: DISPLAY, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: speakerColor ?? C.amber}}>
            <span style={{width: 10, height: 10, borderRadius: 99, background: speakerColor ?? C.amber}} />
            {speaker}
          </div>
        ) : null}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'baseline',
            gap: '4px 14px',
            padding: '14px 28px 16px',
            borderRadius: 28,
            background: 'rgba(16,8,34,0.78)',
            border: '2px solid rgba(255,193,92,0.45)',
            boxShadow: '0 14px 34px rgba(0,0,0,0.4)',
            maxWidth: 960,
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
                  fontWeight: 800,
                  fontSize: ar ? 64 : 50,
                  lineHeight: ar ? 1.35 : 1.22,
                  color: isActive ? C.amber : C.cream,
                  opacity: isActive ? 1 : isPast ? 0.72 : 0.95,
                  transform: isActive ? `scale(${1.07 - 0.04 * u}) translateY(-3px)` : 'none',
                  textShadow: isActive ? '0 0 22px rgba(255,180,80,0.6), 0 3px 0 rgba(0,0,0,0.45)' : '0 2px 0 rgba(0,0,0,0.35)',
                  whiteSpace: 'nowrap',
                }}
              >
                {w.w}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ small building blocks
const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; accent?: string}> = ({children, style, accent = C.amber}) => (
  <div style={{position: 'absolute', ...style}}>
    <div style={{position: 'relative', padding: '18px 30px 20px', borderRadius: 30, background: 'linear-gradient(140deg,#221241 0%,#150D32 100%)', border: `3px solid ${accent}`, boxShadow: `0 10px 0 rgba(8,4,20,0.65), 0 0 44px ${accent}55`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 28, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.10) 1.4px, transparent 1.6px)', backgroundSize: '14px 14px', opacity: 0.5, pointerEvents: 'none'}} />
      <div style={{position: 'relative'}}>{children}</div>
    </div>
  </div>
);

// ------------------------------------------------------------------ main reel
export const AkbarReel: React.FC<AkbarProps> = ({timing}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const durationSec = durationInFrames / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<AkbarWorld | null>(null);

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

  const keys: Key[] = useMemo(
    () => [
      // y1 hook: Yusuf points at the lens
      {t: 0, pos: [0.3, 1.06, 1.0], look: [0.86, 0.78, -1.2]},
      {t: E('y1'), pos: [0.46, 0.98, 0.62], look: [0.86, 0.8, -1.2]},
      // n2: he laughs, sneaky push in
      {t: S('n2'), pos: [0.46, 0.98, 0.66], look: [0.86, 0.82, -1.2]},
      {t: E('n2'), pos: [0.42, 0.96, 0.55], look: [0.86, 0.84, -1.2]},
      // y3: two word cards
      {t: S('y3'), pos: [0.24, 0.92, 0.95], look: [0.86, 0.84, -1.2]},
      {t: E('y3'), pos: [0.22, 0.88, 0.72], look: [0.86, 0.9, -1.2]},
      // n4: crane up into the sky for the root
      {t: S('n4'), pos: [0.0, 1.6, 1.3], look: [0.0, 9.0, -26]},
      {t: E('n4'), pos: [0.0, 1.9, 1.5], look: [0.0, 11.0, -27]},
      // h5: glide to Uncle Hassan at the counter
      {t: S('h5'), pos: [1.35, 1.5, 1.35], look: [3.3, 1.45, -0.85]},
      {t: E('h5'), pos: [1.55, 1.48, 1.15], look: [3.3, 1.5, -0.85]},
      // n6: tilt up from Hassan to the dawn sky
      {t: S('n6'), pos: [1.35, 1.48, 1.4], look: [2.9, 2.2, -1.2]},
      {t: E('n6'), pos: [1.15, 1.6, 1.6], look: [0.6, 9.5, -22]},
      // h7: from the sky back down the street he is pointing at
      {t: S('h7'), pos: [1.1, 1.6, 1.7], look: [1.2, 6.5, -24]},
      {t: E('h7'), pos: [0.9, 1.7, 2.0], look: [0.0, 3.6, -26]},
      // y8: falafel close-up
      {t: S('y8'), pos: [0.5, 1.05, 0.62], look: [0.72, 1.02, -1.2]},
      {t: E('y8'), pos: [0.55, 1.02, 0.42], look: [0.72, 1.02, -1.2]},
      // h9: deadpan Hassan
      {t: S('h9'), pos: [1.5, 1.5, 1.35], look: [3.3, 1.5, -0.85]},
      {t: E('h9'), pos: [1.6, 1.48, 1.2], look: [3.3, 1.52, -0.85]},
      // n10: crane up to the two minarets and the dawn
      {t: S('n10'), pos: [0.0, 2.3, 2.4], look: [0.0, 10.5, -29]},
      {t: E('n10'), pos: [-0.2, 3.4, 2.9], look: [0.0, 15.0, -29]},
      // cta: settle wide and glide forward
      {t: S('cta'), pos: [0.0, 3.6, 4.4], look: [0.0, 8.6, -28]},
      {t: E('cta'), pos: [0.0, 3.9, 5.6], look: [0.0, 9.2, -28]},
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [timing, durationSec],
  );

  const st: AkbarState = useMemo(() => {
    const p = samplePath(keys, t);
    const p2 = samplePath(keys, Math.min(durationSec, t + 0.06));
    const speed = Math.hypot(p2.pos[0] - p.pos[0], p2.pos[2] - p.pos[2]) / 0.06;
    const bob = clamp01(speed / 1.6) * 0.6;

    let dawn = 0.16 + 0.5 * clamp01(t / Math.max(1, S('n10')));
    if (t >= S('n10')) dawn = 0.7 + 0.3 * ease(clamp01((t - S('n10')) / 2.2));
    dawn = clamp01(dawn);

    const inY1 = t < E('y1');
    const inN2 = t >= S('n2') && t < E('n2');
    const inY3 = t >= S('y3') && t < E('y3');
    const inH5 = t >= S('h5') && t < E('h5');
    const inN6 = t >= S('n6') && t < E('n6');
    const inH7 = t >= S('h7') && t < E('h7');
    const inY8 = t >= S('y8') && t < E('y8');
    const inH9 = t >= S('h9') && t < E('h9');

    const laughN2 = inN2 ? clamp01((t - (S('n2') + 0.65)) / 0.18) : 0;

    const kid = {
      x: 0.9,
      z: -1.2,
      yaw: inY8 ? -0.62 : -0.32,
      lookUp: inY3 ? 0.25 : inY1 ? 0.1 : 0,
      laugh: inN2 ? laughN2 : inY1 ? 0.15 : inY8 ? 0.2 : 0.06,
      point: inY1 ? 1 : inY3 ? 0.55 : inY8 ? 0.10 : 0.05,
      shrug: inY8 ? 0.45 + 0.15 * Math.sin(t * 6) : 0,
      mouth: inY1 || inY3 || inY8 || inN2 ? 0.45 + 0.45 * Math.abs(Math.sin(t * 11)) : 0.12,
      hold: inN2 ? 0.55 : inY1 ? 0.35 : inY3 ? 0.4 : inY8 ? 0.7 : 0.2,
      lean: inY8 ? 0.85 : inY1 ? 0.15 : 0,
      visible: 1,
    };

    const hassan = {
      sip: inH5 ? clamp01(1 - (t - S('h5')) / 0.6) * 0.8 : 0,
      point: inH5 ? clamp01((t - cue('h5', 'comparison', 1.8)) / 0.2) : inN6 ? 0.8 : inH7 ? 1 : inH9 ? 0.25 : 0,
      laugh: inH9 ? 0.45 : inN2 ? laughN2 * 0.5 : 0.08,
      talk: inH5 || inH7 || inH9 ? 1 : 0,
      lean: inH5 || inH7 || inH9 ? 0.45 : 0.1,
      visible: 1,
    };

    const hand = window01(t, S('y8') - 0.12, E('y8') + 0.08, 0.2, 0.15);
    const handRaise = t >= S('y8') - 0.05 ? 1 : 0;

    const burstAt = (at: number, span: number) => (t >= at && t < at + span ? 1 - easeOut(clamp01((t - at) / span)) : 0);
    const pigeons = Math.max(burstAt(0, 1.0), burstAt(S('n4'), 1.0), burstAt(S('n10'), 1.2), burstAt(S('cta'), 1.4));

    const glowPulse = Math.max(
      window01(t, cue('y1', 'أكبر', 0.6), cue('y1', 'أكبر', 0.6) + 0.55, 0.08, 0.3),
      window01(t, cue('y3', 'أكبر', 1.8), cue('y3', 'أكبر', 1.8) + 0.55, 0.08, 0.3),
      window01(t, S('n10'), S('n10') + 0.7, 0.1, 0.4),
    );

    return {
      t,
      camPos: p.pos,
      camLook: p.look,
      bob,
      walkPhase: t * Math.PI * 2 * 1.6,
      dawn,
      kid,
      hassan,
      hand,
      handRaise,
      pigeons,
      glowPulse,
    };
  }, [t, keys, durationSec, timing, fps]);

  useLayoutEffect(() => {
    if (!worldRef.current && canvasRef.current) worldRef.current = createAkbarWorld(canvasRef.current);
    worldRef.current?.update(st);
  });

  useEffect(() => () => {
    worldRef.current?.dispose();
    worldRef.current = null;
  }, []);

  const sp = (at: number, damping = 12, stiffness = 200) => (t < at ? 0 : spring({frame: Math.max(0, Math.round((t - at) * fps)), fps, config: {damping, mass: 0.55, stiffness}}));

  const y1In = window01(t, 0, E('y1') + 0.08, 0.001, 0.12);
  const n2In = window01(t, S('n2'), E('n2') + 0.05, 0.14, 0.12);
  const y3In = window01(t, S('y3'), E('y3') + 0.05, 0.12, 0.12);
  const n4In = window01(t, S('n4'), E('n4') + 0.05, 0.14, 0.12);
  const h5In = window01(t, S('h5'), E('h5') + 0.05, 0.12, 0.12);
  const n6In = window01(t, S('n6'), E('n6') + 0.05, 0.12, 0.12);
  const h7In = window01(t, S('h7'), E('h7') + 0.05, 0.12, 0.12);
  const y8In = window01(t, S('y8'), E('y8') + 0.05, 0.12, 0.1);
  const h9In = window01(t, S('h9'), E('h9') + 0.05, 0.12, 0.12);
  const n10In = window01(t, S('n10'), E('n10') + 0.05, 0.14, 0.12);
  const ctaIn = window01(t, S('cta'), durationSec + 1, 0.2, 0.1);

  const currentScene = timing.scenes.find((s) => frame >= s.from && frame < s.from + s.durationInFrames) ?? timing.scenes[timing.scenes.length - 1];
  const localT = currentScene ? t - currentScene.from / fps : 0;

  const speakers: Record<string, {name: string; color: string} | undefined> = {
    y1: {name: 'YUSUF, AGE 9', color: C.teal},
    y3: {name: 'YUSUF, AGE 9', color: C.teal},
    y8: {name: 'YUSUF, AGE 9', color: C.teal},
    h5: {name: 'UNCLE HASSAN', color: C.amber},
    h7: {name: 'UNCLE HASSAN', color: C.amber},
    h9: {name: 'UNCLE HASSAN', color: C.amber},
  };
  const speaker = currentScene ? speakers[currentScene.id] : undefined;

  return (
    <AbsoluteFill style={{backgroundColor: C.indigo, width: WIDTH, height: HEIGHT, overflow: 'hidden'}}>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT}} />

      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,6,26,0.45) 0%, rgba(10,6,26,0.0) 20%, rgba(10,6,26,0.0) 60%, rgba(10,6,26,0.6) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,180,90,0.06) 0%, rgba(0,0,0,0) 48%, rgba(8,4,20,0.5) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{backgroundImage: GRAIN, backgroundSize: '240px 240px', backgroundPosition: `${(frame * 41) % 240}px ${(frame * 63) % 240}px`, mixBlendMode: 'overlay', opacity: 0.15, pointerEvents: 'none'}} />

      {/* ============ y1: YUSUF "Uncle, Allahu akbar doesn't mean Allah is big." */}
      {y1In > 0 ? (
        <div style={{position: 'absolute', left: 36, right: 36, top: 236, textAlign: 'center', opacity: y1In}}>
          <div style={{fontFamily: ARABIC, fontSize: 210, lineHeight: 1.2, color: C.gold, direction: 'rtl', textShadow: '0 0 46px rgba(255,180,80,0.65), 0 10px 0 rgba(10,4,24,0.75)', transform: `scale(${0.82 + 0.18 * easeOut(clamp01(t / 0.22)) + 0.025 * Math.sin(t * 7)})`}}>
            اللَّهُ أَكْبَرُ
          </div>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, marginTop: 4, padding: '12px 30px 14px', borderRadius: 18, background: 'rgba(18,10,36,0.86)', border: `3px solid ${C.cream}`, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', position: 'relative', transform: 'rotate(-2.5deg)'}}>
            <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 42, letterSpacing: 1, color: C.cream}}>means:</span>
            <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, letterSpacing: 0.5, color: C.amber}}>ALLAH IS BIG?</span>
            <div style={{position: 'absolute', left: 8, top: '48%', height: 10, borderRadius: 6, background: C.coral, width: `${easeOut(clamp01((t - cue('y1', 'big', 2.2)) / 0.25)) * 92}%`, boxShadow: '0 2px 0 rgba(0,0,0,0.4)'}} />
          </div>
        </div>
      ) : null}

      {/* ============ n2: NARRATOR "I was sure I was right. He laughed at me." */}
      {n2In > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: n2In}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 88, lineHeight: 1.0, letterSpacing: -2, color: C.cream, textAlign: 'center', textShadow: '0 6px 0 rgba(10,4,24,0.7)'}}>
            I WAS <span style={{color: C.amber}}>SO SURE</span>.
          </div>
          {t >= cue('n2', 'laughed', 2.1) ? (
            <div style={{marginTop: 18, transform: `rotate(7deg) scale(${0.5 + 0.5 * sp(cue('n2', 'laughed', 2.1), 9, 240)})`, padding: '8px 30px 12px', borderRadius: 18, background: C.coral, border: `4px solid ${C.cream}`, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', fontFamily: DISPLAY, fontWeight: 700, fontSize: 62, color: C.cream}}>
              HA HA HA
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ============ y3: YUSUF "كبير is big. أكبر is greater." */}
      {y3In > 0 ? (
        <div style={{position: 'absolute', left: 36, right: 36, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: y3In}}>
          <div style={{flex: '0 0 47%', padding: '12px 10px 18px', borderRadius: 28, background: 'linear-gradient(140deg,#221241,#150D32)', border: `3px solid ${C.cream}`, textAlign: 'center', boxShadow: '0 10px 0 rgba(8,4,20,0.6)', transform: `scale(${0.6 + 0.4 * sp(cue('y3', 'كبير', 0.3), 10, 230)})`}}>
            <div style={{fontFamily: ARABIC, fontSize: 150, lineHeight: 1.32, color: C.cream, direction: 'rtl'}}>كَبِير</div>
            <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, color: C.creamSoft}}>kabeer</div>
            <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, color: C.cream, marginTop: 2}}>= BIG</div>
          </div>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: C.amber}}>→</div>
          <div style={{flex: '0 0 47%', padding: '12px 10px 18px', borderRadius: 28, background: 'linear-gradient(140deg,#3A1D16,#1E0E2E)', border: `4px solid ${C.coral}`, textAlign: 'center', boxShadow: `0 0 50px ${C.coral}66`, transform: `scale(${0.6 + 0.4 * sp(cue('y3', 'أكبر', 1.5), 10, 230)})`}}>
            <div style={{fontFamily: ARABIC, fontSize: 164, lineHeight: 1.32, color: C.amber, direction: 'rtl'}}>أَكْبَر</div>
            <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, color: C.creamSoft}}>akbar</div>
            <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, color: C.amber, marginTop: 2}}>= GREATER</div>
          </div>
        </div>
      ) : null}

      {/* ============ n4: NARRATOR "Same three letters?!" */}
      {n4In > 0 ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: n4In}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 86, lineHeight: 1.0, letterSpacing: -2, color: C.cream, textShadow: '0 6px 0 rgba(10,4,24,0.7)', transform: `scale(${0.8 + 0.2 * sp(S('n4'), 10, 220)})`}}>
            SAME <span style={{color: C.amber}}>THREE</span> LETTERS?!
          </div>
          <div style={{display: 'flex', gap: 18, marginTop: 22}}>
            {['ك', 'ب', 'ر'].map((letter, i) => (
              <div key={letter} style={{width: 130, height: 130, borderRadius: 26, background: 'linear-gradient(140deg,#2A1550,#160E36)', border: `3px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ARABIC, fontSize: 104, color: C.gold, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', transform: `rotate(${(i - 1) * 4}deg) scale(${0.5 + 0.5 * sp(S('n4') + i * 0.12, 10, 240)})`}}>
                {letter}
              </div>
            ))}
          </div>
          <div style={{marginTop: 12, fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.creamSoft}}>ROOT: K B R</div>
        </div>
      ) : null}

      {/* ============ h5: HASSAN "It's not a size. It's a comparison." */}
      {h5In > 0 ? (
        <div style={{position: 'absolute', left: 46, right: 46, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: h5In}}>
          <Card accent={C.amber} style={{position: 'relative', width: '100%', transform: 'rotate(-1.5deg)'}}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 92, lineHeight: 1, letterSpacing: -2, color: C.cream}}>
                NOT A <span style={{color: C.coral, textDecoration: 'line-through', textDecorationThickness: 8}}>SIZE</span>.
              </div>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 108, lineHeight: 1.02, letterSpacing: -3, color: C.amber, marginTop: 8, transform: `scale(${0.7 + 0.3 * sp(cue('h5', 'comparison', 1.8), 10, 230)})`}}>
                A COMPARISON.
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ============ n6: NARRATOR "A comparison to what?" */}
      {n6In > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: n6In, transform: `scale(${0.85 + 0.15 * sp(S('n6'), 10, 220)})`}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 92, lineHeight: 1.0, letterSpacing: -2, color: C.cream, textAlign: 'center', textShadow: '0 6px 0 rgba(10,4,24,0.7)'}}>
            A COMPARISON<br />TO <span style={{color: C.amber}}>WHAT?</span>
          </div>
        </div>
      ) : null}

      {/* ============ h7: HASSAN "To whatever you're facing right now." */}
      {h7In > 0 ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: h7In}}>
          <Card accent={C.teal} style={{position: 'relative', width: '100%', transform: 'rotate(1.2deg)'}}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 70, lineHeight: 1.04, letterSpacing: -1, color: C.creamSoft}}>TO WHATEVER</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, lineHeight: 1.0, letterSpacing: -2, color: C.amber, transform: `scale(${0.8 + 0.2 * sp(S('h7'), 10, 230)})`}}>YOU'RE FACING</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 70, lineHeight: 1.04, letterSpacing: -1, color: C.creamSoft, marginTop: 4}}>RIGHT NOW.</div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ============ y8: YUSUF "Even the falafel?" */}
      {y8In > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', opacity: y8In}}>
          <Card accent={C.teal} style={{position: 'relative', transform: `rotate(-2deg) scale(${0.6 + 0.4 * sp(S('y8'), 10, 230)})`}}>
            <div style={{textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: 86, lineHeight: 1.02, letterSpacing: -1, color: C.cream}}>
              EVEN THE<br /><span style={{color: C.amber}}>FALAFEL?</span>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ============ h9: HASSAN "Especially the falafel." */}
      {h9In > 0 ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: h9In}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 100, lineHeight: 1.0, letterSpacing: -2, color: C.cream, textAlign: 'center', textShadow: '0 6px 0 rgba(10,4,24,0.7)', transform: `scale(${0.8 + 0.2 * sp(S('h9'), 10, 230)})`}}>
            ESPECIALLY<br /><span style={{color: C.amber}}>THE FALAFEL.</span>
          </div>
          <div style={{marginTop: 10, fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: C.teal, opacity: clamp01((t - S('h9') - 0.3) / 0.2)}}>UNCLE HASSAN, DEADPAN</div>
        </div>
      ) : null}

      {/* ============ n10: NARRATOR "That's why we say it in every adhan." */}
      {n10In > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: n10In}}>
          <div style={{fontFamily: ARABIC, fontSize: 250, lineHeight: 1.16, color: C.cream, direction: 'rtl', textShadow: '0 0 60px rgba(255,190,80,0.85), 0 12px 0 rgba(10,4,24,0.7)', transform: `scale(${0.78 + 0.22 * sp(S('n10'), 10, 220)})`}}>
            اللَّهُ أَكْبَرُ
          </div>
          <div style={{marginTop: -8, fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, letterSpacing: 0, color: C.amber, textAlign: 'center', textShadow: '0 4px 0 rgba(10,4,24,0.6)', opacity: clamp01((t - cue('n10', 'adhan', 1.4)) / 0.2)}}>
            IN EVERY ADHAN
          </div>
        </div>
      ) : null}

      {/* ============ cta */}
      {ctaIn > 0 ? (
        <div style={{position: 'absolute', left: 44, right: 44, top: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ctaIn, transform: `translateY(${(1 - easeOut(clamp01((t - S('cta')) / 0.25))) * 44}px)`}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 80, lineHeight: 1.0, letterSpacing: -2, color: C.cream, textAlign: 'center', textShadow: '0 6px 0 rgba(10,4,24,0.7), 0 0 40px rgba(255,170,80,0.35)'}}>
            Learn Arabic<br />from your <span style={{color: C.amber}}>lock screen.</span>
          </div>
          <div style={{marginTop: 22, width: '100%', borderRadius: 40, padding: '22px 26px 24px', background: 'linear-gradient(140deg,#241347 0%,#150D32 100%)', border: `4px solid ${C.amber}`, boxShadow: `0 16px 0 rgba(8,4,20,0.6), 0 0 70px ${C.amber}44`, position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.10) 1.5px, transparent 1.7px)', backgroundSize: '16px 16px', opacity: 0.55}} />
            <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 132, height: 132, borderRadius: 34, overflow: 'hidden', boxShadow: '0 8px 0 rgba(8,4,20,0.65)', flex: '0 0 auto', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Img src={staticFile('brand/daily-arabic-icon.png')} style={{width: 116, height: 116, objectFit: 'contain'}} />
              </div>
              <div>
                <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: C.cream, letterSpacing: -1, lineHeight: 1}}>Daily Arabic</div>
                <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.amber, marginTop: 6}}>learn the words before you pray them</div>
              </div>
            </div>
            <div style={{position: 'relative', marginTop: 18, display: 'flex', justifyContent: 'center'}}>
              <div style={{padding: '14px 34px 17px', borderRadius: 99, background: C.coral, border: `4px solid ${C.cream}`, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: C.cream, transform: `scale(${0.9 + 0.1 * sp(cue('cta', 'Daily', 1.6), 10, 200)})`}}>
                Free on the App Store
              </div>
            </div>
            <div style={{position: 'relative', marginTop: 14, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
              <div style={{background: '#FFFFFF', borderRadius: 22, padding: '8px 22px', display: 'flex', alignItems: 'center', boxShadow: '0 8px 0 rgba(8,4,20,0.6)'}}>
                <Img src={staticFile('brand/daily-arabic-wordmark.png')} style={{height: 62, objectFit: 'contain'}} />
              </div>
              <span style={{fontFamily: BODY, fontWeight: 800, fontSize: 30, color: C.creamSoft}}>link in bio</span>
            </div>
          </div>
        </div>
      ) : null}

      <Captions scene={currentScene} local={localT} speaker={speaker?.name} speakerColor={speaker?.color} />

      {/* the only watermark: faded, centred, 70% down */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1326, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, letterSpacing: 2, color: C.cream, opacity: 0.4, textShadow: '0 2px 10px rgba(0,0,0,0.65)'}}>
        @dailyarabicapp
      </div>
    </AbsoluteFill>
  );
};
