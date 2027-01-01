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

// ------------------------------------------------------------------ caption block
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
const Bubble: React.FC<{children: React.ReactNode; style?: React.CSSProperties; accent?: string; dark?: boolean}> = ({children, style, accent = C.amber, dark}) => (
  <div style={{position: 'absolute', ...style}}>
    <div style={{position: 'relative', padding: '18px 30px 20px', borderRadius: 30, background: dark ? 'rgba(18,10,36,0.86)' : 'linear-gradient(140deg,#221241 0%,#150D32 100%)', border: `3px solid ${accent}`, boxShadow: `0 10px 0 rgba(8,4,20,0.65), 0 0 44px ${accent}55`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 28, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.10) 1.4px, transparent 1.6px)', backgroundSize: '14px 14px', opacity: 0.5, pointerEvents: 'none'}} />
      <div style={{position: 'relative'}}>{children}</div>
    </div>
  </div>
);

const Burst: React.FC<{text: string; style?: React.CSSProperties; color?: string; rotate?: number; scale?: number}> = ({text, style, color = C.coral, rotate = -8, scale = 1}) => (
  <div
    style={{
      position: 'absolute',
      transform: `rotate(${rotate}deg) scale(${scale})`,
      padding: '10px 26px 12px',
      borderRadius: 16,
      background: color,
      border: `4px solid ${C.cream}`,
      boxShadow: '0 8px 0 rgba(8,4,20,0.6)',
      fontFamily: DISPLAY,
      fontWeight: 700,
      fontSize: 44,
      letterSpacing: 1,
      color: C.cream,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {text}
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
      // 1 hook: tight on Yusuf, pushing in
      {t: 0, pos: [0.3, 1.12, 1.05], look: [0.86, 0.74, -1.2]},
      {t: E('hook'), pos: [0.46, 1.04, 0.62], look: [0.86, 0.78, -1.2]},
      // 2 kid1: lower, he points up
      {t: S('kid1'), pos: [0.26, 0.92, 0.95], look: [0.86, 0.8, -1.2]},
      {t: E('kid1'), pos: [0.22, 0.88, 0.72], look: [0.86, 0.86, -1.2]},
      // 3 street: pull back and crane up wide on the street and mosque
      {t: S('street'), pos: [-0.35, 2.1, 1.9], look: [0.0, 4.2, -20]},
      {t: E('street'), pos: [-0.2, 2.7, 3.5], look: [0.0, 5.0, -24]},
      // 4 hassan: glide to the shop counter
      {t: S('hassan'), pos: [1.35, 1.5, 1.35], look: [3.3, 1.45, -0.85]},
      {t: E('hassan'), pos: [1.55, 1.48, 1.15], look: [3.3, 1.5, -0.85]},
      // 5 kid2: back to Yusuf, push in, he looks up
      {t: S('kid2'), pos: [0.3, 1.0, 0.95], look: [0.86, 0.8, -1.2]},
      {t: E('kid2'), pos: [0.44, 1.02, 0.62], look: [0.86, 0.98, -1.2]},
      // 6 bigger: tilt up into the dawn sky, drifting across
      {t: S('bigger'), pos: [0.0, 1.5, 1.2], look: [-3.0, 9.5, -26]},
      {t: E('bigger'), pos: [0.0, 1.7, 1.0], look: [5.0, 15.5, -26]},
      // 7 falafelK: hand + wrap close-up, Yusuf leaning in
      {t: S('falafelK'), pos: [0.5, 1.05, 0.62], look: [0.72, 1.02, -1.2]},
      {t: E('falafelN'), pos: [0.55, 1.02, 0.4], look: [0.72, 1.02, -1.2]},
      // 8 grammar: look up at the sky for the root card
      {t: S('grammar'), pos: [0.0, 1.4, 1.3], look: [0.0, 9.0, -26]},
      {t: E('grammar'), pos: [0.0, 1.7, 1.5], look: [0.0, 11.0, -27]},
      // 9 kid3: crane up from Yusuf to the two minarets and the sky
      {t: S('kid3'), pos: [0.2, 1.15, 1.9], look: [0.0, 8.0, -28]},
      {t: E('kid3'), pos: [-0.2, 3.4, 3.0], look: [0.0, 15.5, -29]},
      // 10 cta: settle into the wide dawn postcard and glide forward slowly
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
    const inHook = t < E('hook');
    const inKid1 = t >= S('kid1') && t < S('kid1') + 32;
    const inHassan = t >= S('hassan') && t < E('hassan');
    const inKid2 = t >= S('kid2') && t < E('kid2');
    const inFalafel = t >= S('falafelK') - 0.15 && t < E('falafelN') + 0.12;
    const inGrammar = t >= S('grammar') - 0.1 && t < E('grammar') + 0.05;
    const inKid3 = t >= S('kid3') - 0.05 && t < E('kid3');
    const inCta = t >= S('cta');

    // dawn rises across the film and blooms on the last line
    let dawn = 0.18 + 0.3 * clamp01(t / Math.max(1, S('kid3')));
    if (t >= S('kid3')) dawn = 0.5 + 0.5 * ease(clamp01((t - S('kid3')) / 1.6));
    dawn = clamp01(dawn);

    const laughHook = t >= cue('hook', 'laughed', 3.4) ? clamp01((t - cue('hook', 'laughed', 3.4)) / 0.15) : 0;
    const kidVisible = inGrammar ? 0 : 1;

    const kid = {
      x: 0.9,
      z: -1.2,
      yaw: inFalafel ? -0.62 : -0.32,
      lookUp: inKid2 ? clamp01((t - cue('kid2', 'scared', 0.5)) / 0.3) * 0.9 : inKid3 ? 0.8 : inHook ? 0.05 : 0,
      laugh: inHook ? laughHook : inKid1 ? 0.25 : inFalafel ? 0.15 : 0.08,
      point: inKid1 ? clamp01((t - cue('kid1', 'أكبر', 0.5)) / 0.15) : inKid2 ? 0.5 * clamp01((t - cue('kid2', 'greater', 1.6)) / 0.2) : inKid3 ? 0.85 : inHook ? 0.15 : 0.05,
      shrug: inFalafel ? 0.5 + 0.2 * Math.sin(t * 6) : 0,
      mouth: inKid1 || inKid2 || inKid3 || inFalafel ? 0.55 + 0.45 * Math.abs(Math.sin(t * 11)) : 0.15,
      hold: inFalafel ? 0.8 : inCta ? 0.3 : inKid1 ? 0.4 : 0.2,
      lean: inFalafel ? 0.8 : inKid2 ? 0.25 : 0,
      visible: kidVisible,
    };

    const hassan = {
      sip: t < S('hassan') + 0.5 && t >= S('street') ? 0.7 : 0,
      point: inHassan ? clamp01((t - cue('hassan', 'أكبر', 0.7)) / 0.15) : inHook ? 0.15 : 0,
      laugh: inHook ? laughHook * 0.8 : inHassan ? 0.25 : inFalafel ? 0.35 : inCta ? 0.3 : 0.05,
      talk: inHassan || inHook ? 1 : 0,
      lean: inHassan ? 0.5 : inHook ? 0.35 : 0.1,
      visible: 1,
    };

    const handVis = window01(t, S('falafelK') - 0.12, E('falafelN') + 0.05, 0.2, 0.15);
    const handRaise = t >= S('falafelK') ? 1 : 0;

    const burstAt = (at: number, span: number) => (t >= at && t < at + span ? 1 - easeOut(clamp01((t - at) / span)) : 0);
    const pigeons = Math.max(burstAt(0, 1.1), burstAt(cue('bigger', 'exam', 0.4), 1.2), burstAt(S('kid3'), 1.4), burstAt(S('cta'), 1.6));

    const pulse =
      Math.max(
        window01(t, cue('hook', 'الله', 0.6), cue('hook', 'الله', 0.6) + 0.55, 0.08, 0.3),
        window01(t, cue('kid1', 'أكبر', 0.6), cue('kid1', 'أكبر', 0.6) + 0.55, 0.08, 0.3),
        window01(t, cue('grammar', 'أكبر', 2.2), cue('grammar', 'أكبر', 2.2) + 0.6, 0.08, 0.3),
        window01(t, S('kid3'), S('kid3') + 0.7, 0.1, 0.4),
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
      hand: handVis,
      handRaise,
      pigeons,
      glowPulse: pulse,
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

  // ------------------------------------------------------------ animation helpers
  const sp = (at: number, damping = 12, stiffness = 200) => (t < at ? 0 : spring({frame: Math.max(0, Math.round((t - at) * fps)), fps, config: {damping, mass: 0.55, stiffness}}));
  const pop = (at: number) => (t < at ? {opacity: 0, transform: 'scale(0.4)'} : {opacity: 1, transform: `scale(${0.55 + 0.45 * sp(at)})`});

  const hookOut = 1 - ease(clamp01((t - (E('hook') - 0.14)) / 0.16));
  const kid1In = window01(t, S('kid1'), E('kid1') + 0.05, 0.12, 0.12);
  const streetIn = window01(t, S('street'), E('street') + 0.05, 0.2, 0.14);
  const hassanIn = window01(t, S('hassan'), E('hassan') + 0.05, 0.14, 0.12);
  const kid2In = window01(t, S('kid2'), E('kid2') + 0.05, 0.14, 0.12);
  const falafelKIn = window01(t, S('falafelK'), E('falafelK') + 0.05, 0.12, 0.1);
  const falafelNIn = window01(t, S('falafelN'), E('falafelN') + 0.05, 0.12, 0.12);
  const grammarIn = window01(t, S('grammar'), E('grammar') + 0.05, 0.14, 0.12);
  const kid3In = window01(t, S('kid3'), E('kid3') + 0.05, 0.14, 0.14);
  const ctaIn = window01(t, S('cta'), durationSec + 1, 0.2, 0.1);

  const currentScene = timing.scenes.find((s) => frame >= s.from && frame < s.from + s.durationInFrames) ?? timing.scenes[timing.scenes.length - 1];
  const localT = currentScene ? t - currentScene.from / fps : 0;

  const speakerMap: Record<string, {name: string; color: string} | undefined> = {
    kid1: {name: 'YUSUF, AGE 9', color: C.teal},
    kid2: {name: 'YUSUF, AGE 9', color: C.teal},
    kid3: {name: 'YUSUF, AGE 9', color: C.teal},
    falafelK: {name: 'YUSUF, AGE 9', color: C.teal},
    hassan: {name: 'UNCLE HASSAN', color: C.amber},
  };
  const speaker = currentScene ? speakerMap[currentScene.id] : undefined;

  const examAt = cue('bigger', 'exam', 0.5);
  const rentAt = cue('bigger', 'rent', 1.5);
  const cutAt = cue('bigger', 'cut', 2.5);

  return (
    <AbsoluteFill style={{backgroundColor: C.indigo, width: WIDTH, height: HEIGHT, overflow: 'hidden'}}>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT}} />

      {/* cinematic overlays: top/bottom gradient, vignette, grain */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,6,26,0.45) 0%, rgba(10,6,26,0.0) 20%, rgba(10,6,26,0.0) 60%, rgba(10,6,26,0.6) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,180,90,0.06) 0%, rgba(0,0,0,0) 48%, rgba(8,4,20,0.5) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{backgroundImage: GRAIN, backgroundSize: '240px 240px', backgroundPosition: `${(frame * 41) % 240}px ${(frame * 63) % 240}px`, mixBlendMode: 'overlay', opacity: 0.15, pointerEvents: 'none'}} />

      {/* ================================================= 1 HOOK */}
      {t < E('hook') + 0.08 ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 150, textAlign: 'center', opacity: hookOut}}>
          <div style={{fontFamily: ARABIC, fontSize: 236, lineHeight: 1.15, color: C.gold, direction: 'rtl', textShadow: '0 0 46px rgba(255,180,80,0.65), 0 10px 0 rgba(10,4,24,0.75)', transform: `scale(${0.8 + 0.2 * easeOut(clamp01(t / 0.22)) + 0.03 * Math.sin(t * 7)})`}}>
            الله أكبر
          </div>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, marginTop: 6, padding: '12px 30px 14px', borderRadius: 18, background: 'rgba(18,10,36,0.86)', border: `3px solid ${C.cream}`, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', position: 'relative', transform: `rotate(-2.5deg)`}}>
            <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 42, letterSpacing: 1, color: C.cream}}>means:</span>
            <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, letterSpacing: 0.5, color: C.amber}}>ALLAH IS BIG?</span>
            <div style={{position: 'absolute', left: 8, top: '48%', height: 10, borderRadius: 6, background: C.coral, width: `${easeOut(clamp01((t - cue('hook', 'big', 2.6)) / 0.25)) * 92}%`, boxShadow: '0 2px 0 rgba(0,0,0,0.4)'}} />
          </div>
          {t >= cue('hook', 'laughed', 3.3) ? (
            <div style={{position: 'absolute', right: 8, top: 380, ...pop(cue('hook', 'laughed', 3.3)), transform: `rotate(9deg) scale(${0.5 + 0.5 * sp(cue('hook', 'laughed', 3.3), 9, 240)})`}}>
              <div style={{padding: '8px 24px 10px', borderRadius: 16, background: C.coral, border: `4px solid ${C.cream}`, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: C.cream}}>HA HA HA</div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================================================= 2 KID1 */}
      {kid1In > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: kid1In}}>
          {t >= cue('kid1', 'Big', 0.05) ? (
            <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: 1}}>
              <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: C.creamSoft, textDecoration: 'line-through', textDecorationColor: C.coral, textDecorationThickness: 8}}>BIG?</span>
              <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, letterSpacing: 2, color: C.teal}}>NO, NO, NO</span>
            </div>
          ) : null}
          <div style={{marginTop: 10, padding: '4px 54px 18px', borderRadius: 36, background: 'linear-gradient(140deg,#221241 0%,#150D32 100%)', border: `4px solid ${C.amber}`, boxShadow: `0 14px 0 rgba(8,4,20,0.65), 0 0 60px ${C.amber}55`, transform: `rotate(-2deg) scale(${0.65 + 0.35 * sp(S('kid1'), 10, 230)})`}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 26, justifyContent: 'center'}}>
              <div style={{fontFamily: ARABIC, fontSize: 236, lineHeight: 1.2, color: C.gold, direction: 'rtl', textShadow: '0 0 34px rgba(255,190,90,0.6)'}}>أَكْبَر</div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 50, color: C.cream}}>akbar</div>
                <div style={{marginTop: 6, padding: '6px 20px 8px', borderRadius: 14, background: C.teal, fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: C.ink, transform: `scale(${0.7 + 0.3 * sp(cue('kid1', 'greater', 1.2), 9, 240)})`}}>= GREATER</div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ================================================= 3 STREET */}
      {streetIn > 0 ? (
        <div style={{opacity: streetIn}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 180, display: 'flex', justifyContent: 'center'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 34px 14px', borderRadius: 99, background: 'rgba(18,10,36,0.8)', border: '2px solid rgba(255,193,92,0.55)'}}>
              <span style={{width: 14, height: 14, borderRadius: 99, background: C.coral}} />
              <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, letterSpacing: 5, color: C.cream}}>FAJR · CAIRO</span>
            </div>
          </div>
          {t >= cue('street', 'fourth', 2.0) ? (
            <Burst text="SCHOOLED BY A 4TH GRADER" rotate={-4} color={C.coral} style={{left: 66, top: 300, opacity: 1, transform: `rotate(-4deg) scale(${0.55 + 0.45 * sp(cue('street', 'fourth', 2.0), 10, 230)})`, fontSize: 52}} />
          ) : null}
        </div>
      ) : null}

      {/* ================================================= 4 HASSAN */}
      {hassanIn > 0 ? (
        <div style={{position: 'absolute', left: 50, right: 50, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: hassanIn}}>
          <Bubble accent={C.amber} style={{position: 'relative', width: '100%', transform: `rotate(-1.5deg) translateY(${(1 - easeOut(clamp01((t - S('hassan')) / 0.2))) * 30}px)`}}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 92, lineHeight: 1, letterSpacing: -2, color: C.cream}}>
                NOT A <span style={{color: C.coral, textDecoration: 'line-through', textDecorationThickness: 8}}>SIZE</span>.
              </div>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 108, lineHeight: 1.02, letterSpacing: -3, color: C.amber, marginTop: 8, transform: `scale(${0.7 + 0.3 * sp(cue('hassan', 'comparison', 2.2), 10, 230)})`}}>
                A COMPARISON.
              </div>
            </div>
          </Bubble>
          <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 12, opacity: clamp01((t - cue('hassan', 'comparison', 2.2)) / 0.2)}}>
            <span style={{padding: '6px 20px 8px', borderRadius: 14, background: 'rgba(18,10,36,0.85)', border: `2px solid ${C.coral}`, fontFamily: DISPLAY, fontWeight: 700, fontSize: 38, color: C.coral}}>BIG</span>
            <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: C.cream}}>vs</span>
            <span style={{padding: '6px 20px 8px', borderRadius: 14, background: C.amber, fontFamily: DISPLAY, fontWeight: 700, fontSize: 38, color: C.ink}}>GREATER</span>
          </div>
        </div>
      ) : null}

      {/* ================================================= 5 KID2 */}
      {kid2In > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: kid2In}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${0.8 + 0.2 * sp(S('kid2'))})`}}>
            <span style={{padding: '8px 24px 10px', borderRadius: 18, background: 'rgba(18,10,36,0.85)', border: `3px solid ${C.coral}`, fontFamily: DISPLAY, fontWeight: 700, fontSize: 50, color: '#FFB4A2'}}>SCARED?</span>
            <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: C.cream}}>→</span>
            <span style={{padding: '8px 26px 10px', borderRadius: 18, background: C.teal, fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: C.ink, transform: `rotate(-2deg) scale(${0.6 + 0.4 * sp(cue('kid2', 'greater', 1.4), 9, 240)})`}}>HE IS GREATER</span>
          </div>
          <div style={{marginTop: 14, fontFamily: ARABIC, fontSize: 150, lineHeight: 1.1, color: C.gold, direction: 'rtl', textShadow: '0 0 34px rgba(255,190,90,0.6), 0 6px 0 rgba(10,4,24,0.6)', opacity: clamp01((t - cue('kid2', 'scared', 0.4)) / 0.2)}}>
            الله أكبر
          </div>
        </div>
      ) : null}

      {/* ================================================= 6 BIGGER: three slamming cards */}
      {t >= S('bigger') - 0.05 && t < E('bigger') + 0.1 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: window01(t, S('bigger') - 0.05, E('bigger') + 0.1, 0.1, 0.12)}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, letterSpacing: 4, color: C.amber, textShadow: '0 3px 0 rgba(10,4,24,0.6)'}}>GREATER THAN…</div>
          {t >= examAt ? (
            <div style={{width: 880, padding: '18px 30px 20px', borderRadius: 26, background: 'linear-gradient(140deg,#FFF6E6,#F2DFC0)', border: `5px solid ${C.ink}`, boxShadow: '10px 12px 0 rgba(8,4,20,0.6)', display: 'flex', alignItems: 'center', gap: 22, transform: `rotate(-1.5deg) scale(${0.5 + 0.5 * sp(examAt, 10, 230)})`}}>
              <div style={{width: 92, height: 112, borderRadius: 12, background: '#fff', border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: 58, color: C.coral, transform: 'rotate(-4deg)', flex: '0 0 auto'}}>F</div>
              <div>
                <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: C.inkSoft}}>THE EXAM</div>
                <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 62, lineHeight: 1.05, color: C.ink}}>due in 3 hours</div>
              </div>
            </div>
          ) : null}
          {t >= rentAt ? (
            <div style={{width: 880, padding: '18px 30px 20px', borderRadius: 26, background: 'linear-gradient(140deg,#2A1550,#170E36)', border: `4px solid ${C.teal}`, boxShadow: '10px 12px 0 rgba(8,4,20,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transform: `rotate(1.4deg) scale(${0.5 + 0.5 * sp(rentAt, 10, 230)})`}}>
              <div>
                <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: C.teal}}>THE RENT</div>
                <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 62, lineHeight: 1.05, color: C.cream}}>overdue again</div>
              </div>
              <div style={{padding: '8px 20px 10px', borderRadius: 14, border: `4px solid ${C.coral}`, fontFamily: DISPLAY, fontWeight: 700, fontSize: 38, color: C.coral, transform: 'rotate(8deg)'}}>PAY NOW</div>
            </div>
          ) : null}
          {t >= cutAt ? (
            <div style={{width: 880, padding: '18px 30px 20px', borderRadius: 26, background: C.coral, border: `5px solid ${C.cream}`, boxShadow: '10px 12px 0 rgba(8,4,20,0.6)', display: 'flex', alignItems: 'center', gap: 20, transform: `rotate(-1.2deg) scale(${0.5 + 0.5 * sp(cutAt, 10, 230)})`}}>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 70, color: C.cream, transform: `translateX(${Math.sin(t * 40) * 4}px)`}}>BEEP BEEP!</div>
              <div>
                <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: '#FFE0C8'}}>THE GUY WHO CUT ME OFF</div>
                <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, lineHeight: 1.05, color: C.cream}}>no signal, no shame</div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================================================= 7 FALAFEL */}
      {falafelKIn > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', opacity: falafelKIn}}>
          {t >= cue('falafelK', 'Greater', 0.05) ? (
            <div style={{padding: '16px 34px 20px', borderRadius: 28, background: 'linear-gradient(140deg,#221241,#150D32)', border: `4px solid ${C.teal}`, boxShadow: '0 12px 0 rgba(8,4,20,0.6)', transform: `rotate(-2deg) scale(${0.6 + 0.4 * sp(S('falafelK'), 10, 230)})`, textAlign: 'center'}}>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, lineHeight: 1.04, letterSpacing: -1, color: C.cream}}>
                GREATER THAN<br />
                <span style={{color: C.amber}}>THE FALAFEL?</span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      {falafelNIn > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: falafelNIn}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, lineHeight: 1.02, letterSpacing: -3, color: C.cream, textAlign: 'center', textShadow: '0 6px 0 rgba(10,4,24,0.65)'}}>
            …EVEN THE<br /><span style={{color: C.amber}}>FALAFEL.</span>
          </div>
          <div style={{marginTop: 10, fontFamily: BODY, fontWeight: 800, fontSize: 36, letterSpacing: 2, color: C.teal, opacity: clamp01((t - cue('falafelN', 'falafel', 0.6) - 0.12) / 0.18)}}>yes. even that.</div>
        </div>
      ) : null}

      {/* ================================================= 8 GRAMMAR: one root, two words */}
      {grammarIn > 0 ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: grammarIn}}>
          <div style={{display: 'flex', gap: 14, transform: `scale(${0.7 + 0.3 * sp(S('grammar'), 10, 220)})`}}>
            {['ك', 'ب', 'ر'].map((letter, i) => (
              <div key={letter} style={{width: 118, height: 118, borderRadius: 24, background: 'linear-gradient(140deg,#2A1550,#160E36)', border: `3px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ARABIC, fontSize: 92, color: C.gold, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', transform: `rotate(${(i - 1) * 3}deg)`}}>
                {letter}
              </div>
            ))}
          </div>
          <div style={{marginTop: 8, fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.creamSoft}}>ONE ROOT · K B R</div>
          <div style={{marginTop: 16, display: 'flex', gap: 18, alignItems: 'stretch'}}>
            <div style={{flex: 1, padding: '14px 22px 18px', borderRadius: 26, background: 'rgba(18,10,36,0.86)', border: `3px solid ${C.cream}`, textAlign: 'center', transform: `scale(${0.6 + 0.4 * sp(cue('grammar', 'كبير', 1.2), 10, 230)})`}}>
              <div style={{fontFamily: ARABIC, fontSize: 112, lineHeight: 1.38, color: C.cream, direction: 'rtl', paddingTop: 6}}>كَبِير</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, color: C.creamSoft}}>kabeer</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, color: C.cream, marginTop: 4}}>= BIG</div>
            </div>
            <div style={{display: 'flex', alignItems: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: C.amber}}>→</div>
            <div style={{flex: 1, padding: '14px 22px 18px', borderRadius: 26, background: 'linear-gradient(140deg,#3A1D16,#1E0E2E)', border: `4px solid ${C.coral}`, textAlign: 'center', boxShadow: `0 0 46px ${C.coral}66`, transform: `scale(${0.6 + 0.4 * sp(cue('grammar', 'أكبر', 2.2), 10, 230)})`}}>
              <div style={{fontFamily: ARABIC, fontSize: 124, lineHeight: 1.38, color: C.amber, direction: 'rtl', paddingTop: 6}}>أَكْبَر</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, color: C.creamSoft}}>akbar</div>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, color: C.amber, marginTop: 4}}>= GREATER</div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ================================================= 9 KID3: the word across the sky */}
      {kid3In > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: kid3In}}>
          <div style={{fontFamily: ARABIC, fontSize: 250, lineHeight: 1.16, color: C.cream, direction: 'rtl', textShadow: `0 0 60px rgba(255,190,80,0.85), 0 12px 0 rgba(10,4,24,0.7)`, transform: `scale(${0.78 + 0.22 * sp(S('kid3'), 10, 220)})`}}>
            الله أكبر
          </div>
          <div style={{marginTop: -10, fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, letterSpacing: 1, color: C.amber, textAlign: 'center', textShadow: '0 4px 0 rgba(10,4,24,0.6)', opacity: clamp01((t - cue('kid3', 'nothing', 1.6)) / 0.2)}}>
            NOTHING IS BIGGER THAN HIM
          </div>
        </div>
      ) : null}

      {/* ================================================= 10 CTA */}
      {ctaIn > 0 ? (
        <div style={{position: 'absolute', left: 44, right: 44, top: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ctaIn, transform: `translateY(${(1 - easeOut(clamp01((t - S('cta')) / 0.25))) * 44}px)`}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 80, lineHeight: 1.0, letterSpacing: -2, color: C.cream, textAlign: 'center', textShadow: '0 6px 0 rgba(10,4,24,0.7), 0 0 40px rgba(255,170,80,0.35)'}}>
            Learn Arabic<br />from your <span style={{color: C.amber}}>lock screen.</span>
          </div>
          <div style={{marginTop: 26, width: '100%', borderRadius: 40, padding: '24px 26px 26px', background: 'linear-gradient(140deg,#241347 0%,#150D32 100%)', border: `4px solid ${C.amber}`, boxShadow: `0 16px 0 rgba(8,4,20,0.6), 0 0 70px ${C.amber}44`, position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.10) 1.5px, transparent 1.7px)', backgroundSize: '16px 16px', opacity: 0.55}} />
            <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 132, height: 132, borderRadius: 34, overflow: 'hidden', boxShadow: '0 8px 0 rgba(8,4,20,0.65)', flex: '0 0 auto', background: '#000'}}>
                <Img src={staticFile('brand/daily-arabic-icon.png')} style={{width: 132, height: 132, objectFit: 'cover'}} />
              </div>
              <div>
                <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: C.cream, letterSpacing: -1, lineHeight: 1}}>Daily Arabic</div>
                <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.amber, marginTop: 6}}>one word a day · widget · lessons</div>
              </div>
            </div>
            <div style={{position: 'relative', marginTop: 18, display: 'flex', justifyContent: 'center'}}>
              <div style={{padding: '14px 34px 17px', borderRadius: 99, background: C.coral, border: `4px solid ${C.cream}`, boxShadow: '0 8px 0 rgba(8,4,20,0.6)', fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: C.cream, transform: `scale(${0.9 + 0.1 * sp(cue('cta', 'Daily', 2.2), 10, 200)})`}}>
                Free on the App Store
              </div>
            </div>
            <div style={{position: 'relative', marginTop: 14, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
              <Img src={staticFile('brand/daily-arabic-wordmark.png')} style={{height: 74, objectFit: 'contain'}} />
              <span style={{fontFamily: BODY, fontWeight: 800, fontSize: 30, color: C.creamSoft}}>link in bio</span>
            </div>
          </div>
        </div>
      ) : null}

      {/* burned-in word-synced captions */}
      <Captions scene={currentScene} local={localT} speaker={speaker?.name} speakerColor={speaker?.color} />

      {/* the only watermark: faded, centred, 70% down */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1326, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, letterSpacing: 2, color: C.cream, opacity: 0.4, textShadow: '0 2px 10px rgba(0,0,0,0.65)'}}>
        @dailyarabicapp
      </div>
    </AbsoluteFill>
  );
};
