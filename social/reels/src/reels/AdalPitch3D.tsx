import React, {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {HEIGHT, WIDTH} from '../theme';
import {normalizeWord} from '../timing';
import {SceneTiming, StoryTiming, WordTiming} from '../types';
import {AdalState, createAdalWorld, AdalWorld} from './adal/world';

export type AdalPitchProps = {
  slug: string;
  title?: string;
  scenes: {id: string; kind: string; voice: string}[];
  timing: StoryTiming;
};

const DISPLAY = '"Space Grotesk", "Plus Jakarta Sans", sans-serif';
const BODY = '"Plus Jakarta Sans", "Space Grotesk", sans-serif';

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
  green: '#1F7A5A',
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

const GRAIN_SVG =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const Grain: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.16}) => (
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
      <div style={{position: 'absolute', left: -16, top: -14, width: 100, height: 100, borderRadius: 26, background: accent, opacity: 0.9, transform: 'rotate(14deg)'}} />
      <div style={{position: 'absolute', right: -14, bottom: -16, width: 70, height: 70, borderRadius: '50%', border: `8px solid ${accent}`, opacity: 0.65}} />
      <div
        style={{
          position: 'relative',
          borderRadius: 34,
          padding: pad,
          background: 'linear-gradient(135deg, #FFF7E7 0%, #F8E4C2 52%, #EFCFA0 100%)',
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

const Pill: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 26px',
      borderRadius: 999,
      background: 'rgba(24,11,7,0.68)',
      border: '2px solid rgba(255,195,92,0.5)',
      fontFamily: BODY,
      fontWeight: 700,
      fontSize: 26,
      letterSpacing: 3,
      color: C.amber,
      textTransform: 'uppercase',
      ...style,
    }}
  >
    {children}
  </div>
);

const Stamp: React.FC<{children: React.ReactNode; sub?: string; rot?: number; scale?: number; size?: number}> = ({children, sub, rot = -6, scale = 1, size = 76}) => (
  <div
    style={{
      display: 'inline-block',
      transform: `rotate(${rot}deg) scale(${scale})`,
      padding: sub ? '14px 38px 18px' : '10px 34px 14px',
      borderRadius: 24,
      background: 'rgba(26,12,8,0.86)',
      border: `8px solid ${C.coral}`,
      boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
      textAlign: 'center',
    }}
  >
    <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -1, color: C.cream}}>{children}</div>
    {sub ? <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 28, color: C.amber, marginTop: 4}}>{sub}</div> : null}
  </div>
);

const Chip: React.FC<{children: React.ReactNode; hot?: boolean; style?: React.CSSProperties}> = ({children, hot, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '9px 24px 11px',
      borderRadius: 16,
      background: hot ? 'rgba(232,84,63,0.92)' : 'rgba(24,11,7,0.74)',
      border: `2px solid ${hot ? 'rgba(255,243,220,0.85)' : 'rgba(255,195,92,0.5)'}`,
      fontFamily: DISPLAY,
      fontWeight: 700,
      fontSize: 32,
      color: C.cream,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

const FlagIcon: React.FC<{name: string}> = ({name}) => {
  const bg: Record<string, string> = {
    India: 'linear-gradient(180deg, #ff9933 0 33%, #ffffff 33% 66%, #138808 66% 100%)',
    Bangladesh: 'radial-gradient(circle at 44% 50%, #f42a41 0 21%, rgba(0,0,0,0) 22%), #006a4e',
    Nepal: 'linear-gradient(180deg, #ff1f1f 0 100%)',
    Pakistan: 'linear-gradient(90deg, #ffffff 0 25%, #01411c 25% 100%)',
    Egypt: 'linear-gradient(180deg, #ce1126 0 33%, #ffffff 33% 66%, #000000 66% 100%)',
  };
  const clip = name === 'Nepal' ? 'polygon(0 0, 100% 26%, 34% 56%, 100% 82%, 0 100%)' : undefined;
  return <div style={{width: 58, height: 40, borderRadius: name === 'Nepal' ? 0 : 6, background: bg[name], border: '2px solid rgba(255,243,220,0.8)', clipPath: clip, flex: '0 0 auto'}} />;
};

// ---------------------------------------------------------------- captions
const Captions: React.FC<{scene: SceneTiming | undefined; local: number}> = ({scene, local}) => {
  if (!scene) return null;
  const words: WordTiming[] = scene.words.length ? scene.words : scene.whisper;
  if (!words.length) return null;
  const chunks: {w: WordTiming; idx: number}[][] = [];
  let cur: {w: WordTiming; idx: number}[] = [];
  let chars = 0;
  words.forEach((w, idx) => {
    const clean = w.w.replace(/[.,!?;:]/g, '');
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
    <div style={{position: 'absolute', left: 54, right: 54, top: 1210, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: '6px 16px',
          padding: '16px 30px 18px',
          borderRadius: 30,
          background: 'rgba(24,11,7,0.78)',
          border: '2px solid rgba(255,195,92,0.42)',
          boxShadow: '0 12px 34px rgba(0,0,0,0.35)',
          maxWidth: 940,
        }}
      >
        {active.map(({w, idx}) => {
          const isActive = idx === activeIdx;
          const isPast = idx < activeIdx;
          const u = clamp01((local - w.t) / 0.14);
          return (
            <span
              key={`${idx}-${w.w}`}
              style={{
                fontFamily: BODY,
                fontWeight: 800,
                fontSize: 50,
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

// ---------------------------------------------------------------- main reel
export const AdalPitch3D: React.FC<AdalPitchProps> = ({timing}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const durationSec = durationInFrames / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<AdalWorld | null>(null);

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
      {t: 0, pos: [0.55, 1.62, 10.7], look: [-0.35, 1.42, 5.2]},
      {t: S('four') + 2.4, pos: [0.6, 1.62, 10.0], look: [-0.4, 1.44, 5.2]},
      {t: S('here'), pos: [0.7, 1.62, 9.3], look: [-0.3, 1.45, 5.2]},
      {t: S('here') + 1.9, pos: [1.85, 1.63, 7.3], look: [0.2, 1.45, 3.0]},
      {t: S('agents1') - 0.2, pos: [1.0, 1.63, 3.2], look: [0.0, 1.42, -3.5]},
      {t: S('agents1') + 1.4, pos: [0.55, 1.63, 0.5], look: [-0.4, 1.4, -5.5]},
      {t: S('agents2'), pos: [0.35, 1.63, -1.9], look: [0.1, 1.35, -8]},
      {t: S('agents2') + 2.3, pos: [0.2, 1.63, -5.4], look: [0.3, 1.4, -10]},
      {t: S('agents2') + 4.4, pos: [0.0, 1.63, -9.4], look: [0.0, 1.4, -13]},
      {t: S('who'), pos: [0.0, 1.63, -12.4], look: [0.0, 1.75, -20.5]},
      {t: S('who') + 4.4, pos: [-0.05, 1.63, -16.6], look: [0.0, 1.8, -22.5]},
      {t: S('t3'), pos: [0.0, 1.63, -19.6], look: [-4.6, 3.2, -28.0]},
      {t: S('t3') + 3.0, pos: [0.15, 1.63, -22.6], look: [-6.4, 3.9, -28.4]},
      {t: S('t3') + 6.5, pos: [0.2, 1.63, -24.8], look: [-4.0, 3.2, -29.5]},
      {t: S('embassy'), pos: [0.1, 1.63, -26.8], look: [2.6, 1.6, -34.6]},
      {t: S('embassy') + 3.4, pos: [0.0, 1.63, -30.0], look: [2.8, 1.9, -35.0]},
      {t: S('embassy') + 6.6, pos: [0.0, 1.63, -32.4], look: [2.4, 1.7, -38]},
      {t: S('products'), pos: [-0.4, 1.63, -35.0], look: [2.6, 1.9, -42.5]},
      {t: S('products') + 3.0, pos: [-0.5, 1.63, -38.2], look: [2.8, 1.9, -43.2]},
      {t: S('products') + 6.4, pos: [-0.2, 1.63, -41.2], look: [0.6, 1.6, -50]},
      {t: S('pitch1'), pos: [-0.2, 1.63, -42.4], look: [-0.5, 2.0, -51.5]},
      {t: S('pitch1') + 4.0, pos: [-0.2, 1.63, -45.0], look: [-0.9, 2.1, -52.5]},
      {t: S('pitch2'), pos: [0.0, 1.63, -47.8], look: [0.0, 2.2, -56]},
      {t: S('pitch2') + 3.6, pos: [0.0, 1.63, -50.2], look: [0.0, 2.5, -58]},
      {t: S('pitch3'), pos: [-0.2, 1.63, -51.2], look: [1.2, 2.1, -61]},
      {t: S('pitch3') + 3.0, pos: [-0.4, 1.63, -53.2], look: [1.6, 2.1, -61]},
      {t: S('pitch3') + 7.0, pos: [-0.5, 1.63, -55.2], look: [2.4, 2.4, -63.5]},
      {t: S('pitch4'), pos: [-0.6, 1.63, -56.6], look: [5.2, 3.0, -67.8]},
      {t: S('ask'), pos: [-0.5, 1.63, -58.4], look: [5.2, 2.6, -67.8]},
      {t: S('ask') + 4.0, pos: [-0.4, 1.63, -60.4], look: [4.6, 2.8, -69.0]},
      {t: S('sign'), pos: [0.0, 1.66, -62.4], look: [0.0, 4.8, -100]},
      {t: S('sign') + 1.8, pos: [0.0, 1.72, -64.2], look: [0.0, 5.6, -100]},
      {t: durationSec + 0.4, pos: [0.0, 1.72, -64.25], look: [0.0, 5.6, -100]},
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [timing, durationSec],
  );

  const liftT = cue('pitch1', 'thin', S('pitch1') + 9.6);

  const state: AdalState = useMemo(() => {
    const p = samplePath(keys, t);
    const p2 = samplePath(keys, Math.min(durationSec + 0.3, t + 0.06));
    const speed = Math.hypot(p2.pos[0] - p.pos[0], p2.pos[2] - p.pos[2]) / 0.06;
    const bob = clamp01(speed / 1.5);

    const dawnBase = 0.12 * ease(clamp01((t - S('ask')) / 14));
    const dawnSign = ease(clamp01((t - (S('sign') - 1.2)) / 4.8));
    const dawn = Math.max(dawnBase, dawnSign);
    const sunRise = ease(clamp01((t - (S('sign') - 0.8)) / 6.0));

    const clockMinute = Math.min(60, 57.5 + 2.5 * ease(clamp01(t / (S('here') + 0.6))));
    const clockSecond = t;

    const agentOn = window01(t, S('agents1') - 0.8, S('who') + 0.4, 0.6, 0.5);
    const planeT = (t - (S('t3') - 0.4)) / (E('t3') - S('t3') + 1.4);
    const plane2T = (t - (S('sign') + 0.8)) / 7.5;
    const docOn = window01(t, S('embassy') - 0.3, S('products') + 0.4, 0.4, 0.5);

    const prodWords = ['Tuyan', 'Yarkab', 'Spark', 'Desipli', 'Honoris', 'olympiad'];
    let lit = 0;
    prodWords.forEach((w, i) => {
      const at = cue('products', w, S('products') + 1.3 + i * 0.62);
      lit += clamp01((t - at) / 0.2);
    });
    const followerOn = clamp01((t - cue('products', 'followers', S('products') + 5.6)) / 0.25);

    const travStart = S('pitch1') + 0.1;
    let travelerZ: number;
    if (t <= liftT) {
      travelerZ = lerp(-48.4, -52.2, clamp01((t - travStart) / Math.max(1, liftT - travStart)));
    } else {
      travelerZ = lerp(-52.2, -58.0, clamp01((t - liftT) / Math.max(1, E('pitch1') + 1.2 - liftT)));
    }
    const travelerWalk = window01(t, travStart - 0.2, E('pitch1') + 1.4, 0.2, 0.3);
    const fileMode = clamp01((t - (liftT - 0.15)) / 0.4);
    const fileOn = window01(t, S('pitch1') - 0.3, S('pitch3') - 0.1, 0.3, 0.4);

    const passportOpen = ease(clamp01((t - (S('pitch3') + 0.1)) / 1.3));
    const dataOn = clamp01((t - (S('pitch3') + 0.9)) / 0.4);
    const dataFlow = Math.max(0, t - (S('pitch3') + 0.9));
    const report = clamp01((t - cue('pitch3', 'report', S('pitch3') + 10.4)) / 0.35);
    const doorGlow = window01(t, S('ask') - 0.1, S('sign') - 0.2, 0.4, 0.5);

    return {
      t,
      dawn,
      camPos: p.pos,
      camLook: p.look,
      bob,
      walkPhase: t * Math.PI * 2 * 1.75,
      clockMinute,
      clockSecond,
      agentOn,
      planeT,
      plane2T,
      docOn,
      lit,
      followerOn,
      travelerZ,
      travelerWalk,
      fileMode,
      fileOn,
      passportOpen,
      dataOn,
      dataFlow,
      report,
      doorGlow,
      sunRise,
    };
  }, [t, keys, durationSec, timing, fps]);

  useLayoutEffect(() => {
    if (!worldRef.current && canvasRef.current) {
      worldRef.current = createAdalWorld(canvasRef.current);
    }
    worldRef.current?.update(state);
  });

  useEffect(() => {
    return () => {
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, []);

  // ------------------------------------------------------------ timeline helpers
  const sp = (at: number, damping = 12, stiffness = 200) =>
    t < at ? 0 : spring({frame: Math.max(0, Math.round((t - at) * fps)), fps, config: {damping, mass: 0.55, stiffness}});

  const currentScene = timing.scenes.find((s) => frame >= s.from && frame < s.from + s.durationInFrames) ?? timing.scenes[timing.scenes.length - 1];
  const localT = currentScene ? t - currentScene.from / fps : 0;

  // per-scene overlay windows
  const fourIn = window01(t, 0, S('here') - 0.02, 0.12, 0.2);
  const hereIn = window01(t, S('here'), S('agents1') - 0.05, 0.18, 0.18);
  const a1In = window01(t, S('agents1'), S('agents2') - 0.05, 0.18, 0.16);
  const a2In = window01(t, S('agents2'), S('who') - 0.05, 0.18, 0.16);
  const whoIn = window01(t, S('who'), S('t3') - 0.05, 0.18, 0.16);
  const t3In = window01(t, S('t3'), S('embassy') - 0.05, 0.18, 0.16);
  const embIn = window01(t, S('embassy'), S('products') - 0.05, 0.18, 0.16);
  const prodIn = window01(t, S('products'), S('pitch1') - 0.05, 0.18, 0.16);
  const p1In = window01(t, S('pitch1'), S('pitch2') - 0.05, 0.18, 0.16);
  const p2In = window01(t, S('pitch2'), S('pitch3') - 0.05, 0.18, 0.16);
  const p3In = window01(t, S('pitch3'), S('pitch4') - 0.05, 0.18, 0.16);
  const p4In = window01(t, S('pitch4'), S('ask') - 0.05, 0.18, 0.16);
  const askIn = window01(t, S('ask'), S('sign') - 0.05, 0.18, 0.16);
  const signIn = window01(t, S('sign'), durationSec + 2, 0.25, 0.2);

  const stamp4 = cue('four', 'four', 0.25);
  const stampBetter = cue('here', 'better', S('here') + 3.4);
  const stampFast = cue('agents2', 'fast', S('agents2') + 5.0);
  const thinAt = liftT;

  const corridorWords = ['India', 'Bangladesh', 'Nepal', 'Pakistan', 'Egypt'];

  return (
    <AbsoluteFill style={{backgroundColor: '#120e26', width: WIDTH, height: HEIGHT, overflow: 'hidden'}}>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT}} />

      {/* warm cinematic overlays */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(16,8,26,0.55) 0%, rgba(16,8,26,0.0) 22%, rgba(16,8,26,0.0) 60%, rgba(16,8,26,0.62) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(255,170,80,0.08) 0%, rgba(0,0,0,0) 46%, rgba(12,5,12,0.55) 100%)', pointerEvents: 'none'}} />
      <Grain frame={frame} opacity={0.16} />

      {/* ================= 1. FOUR A.M. HOOK ================= */}
      {fourIn > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 150, textAlign: 'center', opacity: fourIn}}>
          <Pill>
            <span style={{width: 12, height: 12, borderRadius: 99, background: C.coral, display: 'inline-block'}} />
            QSTP Accelerate 2027
          </Pill>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 166, lineHeight: 0.94, letterSpacing: -5, color: C.cream, marginTop: 18, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 46px rgba(255,170,80,0.4)', transform: `scale(${0.86 + 0.14 * easeOut(clamp01(t / 0.24))})`}}>
            IT IS 4 A.M.
          </div>
          {t >= 0.3 ? (
            <div style={{marginTop: 20, transform: `rotate(-6deg) scale(${1.6 - 0.6 * sp(0.3, 9, 250)})`}}>
              <Stamp sub="me, apparently" size={70}>
                4:00 AM
              </Stamp>
            </div>
          ) : null}
          {t >= cue('four', 'two', 3.4) ? (
            <div style={{marginTop: 22, opacity: clamp01((t - cue('four', 'two', 3.4)) / 0.25), transform: `scale(${0.8 + 0.2 * sp(cue('four', 'two', 3.4), 10, 200)})`}}>
              <Pill>the form wants a 2 minute pitch video</Pill>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 2. THE BIT ================= */}
      {hereIn > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 190, textAlign: 'center', opacity: hereIn}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 128, lineHeight: 0.95, letterSpacing: -4, color: C.cream, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 40px rgba(255,170,80,0.35)', transform: `translateY(${(1 - easeOut(clamp01((t - S('here')) / 0.25))) * 40}px)`}}>
            SO HERE I AM.
          </div>
          <div style={{marginTop: 16, opacity: clamp01((t - cue('here', 'Filming', S('here') + 0.8)) / 0.2)}}>
            <Pill>filming the pitch, at 4 a.m.</Pill>
          </div>
          {t >= stampBetter - 0.05 ? (
            <div style={{marginTop: 26, transform: `rotate(-5deg) scale(${1.5 - 0.5 * sp(stampBetter, 9, 240)})`, opacity: clamp01((t - stampBetter + 0.05) / 0.15)}}>
              <Stamp sub="this is the better version of my pitch" size={64}>
                THE 4 A.M. CUT
              </Stamp>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 3. AI AGENTS ================= */}
      {a1In > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 170, textAlign: 'center', opacity: a1In}}>
          <Pill>
            <span style={{width: 12, height: 12, borderRadius: 99, background: C.amber, display: 'inline-block'}} />
            live, on my laptop
          </Pill>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 128, lineHeight: 0.95, letterSpacing: -4, color: C.cream, marginTop: 18, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 40px rgba(255,170,80,0.35)'}}>
            I BROUGHT <span style={{color: C.amber}}>AI AGENTS.</span>
          </div>
          {t >= cue('agents1', 'making', S('agents1') + 2.4) ? (
            <div style={{marginTop: 20, transform: `scale(${0.7 + 0.3 * sp(cue('agents1', 'making', S('agents1') + 2.4), 10, 210)})`}}>
              <div style={{display: 'inline-block', padding: '14px 34px 18px', borderRadius: 24, background: 'rgba(26,12,8,0.86)', border: `7px solid ${C.amber}`, boxShadow: '0 16px 36px rgba(0,0,0,0.45)'}}>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 56, color: C.cream, lineHeight: 1.05}}>they are making this video</div>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 56, color: C.amber, lineHeight: 1.05}}>right now</div>
              </div>
            </div>
          ) : null}
          {t >= cue('agents1', 'laptop', S('agents1') + 4.5) ? (
            <div style={{marginTop: 18, opacity: clamp01((t - cue('agents1', 'laptop', S('agents1') + 4.5)) / 0.18)}}>
              <Chip hot>runs on my laptop</Chip>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 4. SHIP FAST ================= */}
      {a2In > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 164, textAlign: 'center', opacity: a2In}}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center'}}>
            {[
              {w: 'code', label: 'writes the code'},
              {w: 'build', label: 'builds the scenes'},
              {w: 'sound', label: 'mixes the sound'},
            ].map((row, i) => {
              const at = cue('agents2', row.w, S('agents2') + 0.4 + i * 0.9);
              const k = sp(at, 10, 220);
              return t >= at ? (
                <div key={row.w} style={{opacity: clamp01((t - at) / 0.15), transform: `translateX(${(1 - k) * (i % 2 === 0 ? -60 : 60)}px) scale(${0.8 + 0.2 * k})`}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '12px 30px 16px', borderRadius: 22, background: 'linear-gradient(135deg, #FFF7E7 0%, #F6DEB4 60%, #ECC792 100%)', border: `5px solid ${C.ink}`, boxShadow: '10px 12px 0 rgba(26,12,8,0.55)'}}>
                    <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: C.coral}}>{0 + i + 1}</span>
                    <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, color: C.ink}}>{row.label}</span>
                  </div>
                </div>
              ) : null;
            })}
          </div>
          {t >= cue('agents2', 'how', S('agents2') + 3.6) ? (
            <div style={{marginTop: 18, opacity: clamp01((t - cue('agents2', 'how', S('agents2') + 3.6)) / 0.2)}}>
              <Pill>I say what to ship, they ship it</Pill>
            </div>
          ) : null}
          {t >= stampFast - 0.05 ? (
            <div style={{marginTop: 18, transform: `rotate(-5deg) scale(${1.5 - 0.5 * sp(stampFast, 8, 260)})`, opacity: clamp01((t - stampFast + 0.05) / 0.14)}}>
              <Stamp sub="that is how I work" size={82}>
                SHIP FAST
              </Stamp>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 5. WHO I AM ================= */}
      {whoIn > 0 ? (
        <div style={{position: 'absolute', left: 54, right: 54, top: 168, opacity: whoIn}}>
          <PaperCard style={{left: 0, right: 0, top: 0, opacity: 1, transform: `translateY(${(1 - easeOut(clamp01((t - S('who')) / 0.25))) * 40}px) rotate(-1.2deg)`}} accent={C.teal} pad="24px 30px 26px">
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 118, height: 118, borderRadius: 30, background: C.teal, border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '4px 5px 0 rgba(26,12,8,0.45)', flex: '0 0 auto'}}>
                <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 58, color: C.cream}}>DS</span>
              </div>
              <div>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 66, color: C.ink, lineHeight: 1, letterSpacing: -1}}>DINASSYL SMADIL</div>
                <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 28, color: C.inkSoft, marginTop: 6, letterSpacing: 1}}>QSTP Accelerate 2027 applicant</div>
              </div>
            </div>
            <div style={{marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10}}>
              {[
                {at: cue('who', 'Georgetown', S('who') + 2.0), text: 'Georgetown University in Qatar', accent: C.teal},
                {at: cue('who', 'International', S('who') + 4.0), text: 'International Economics  ·  GPA 4.0', accent: C.coral},
                {at: cue('who', 'Kazakhstan', S('who') + 6.6), text: 'Born in Kazakhstan  ·  Based in Doha', accent: C.amber},
              ].map((row) =>
                t >= row.at ? (
                  <div key={row.text} style={{display: 'flex', alignItems: 'center', gap: 14, opacity: clamp01((t - row.at) / 0.18), transform: `translateX(${(1 - sp(row.at, 11, 230)) * -30}px)`}}>
                    <span style={{width: 18, height: 18, borderRadius: 6, background: row.accent, display: 'inline-block', flex: '0 0 auto'}} />
                    <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: C.ink}}>{row.text}</span>
                  </div>
                ) : null,
              )}
            </div>
          </PaperCard>
        </div>
      ) : null}

      {/* ================= 6. TERMINAL 3 ================= */}
      {t3In > 0 ? (
        <div style={{position: 'absolute', left: 54, right: 54, top: 186, opacity: t3In}}>
          <div style={{textAlign: 'center'}}>
            <Pill>proof point 1, builder</Pill>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 126, lineHeight: 0.95, letterSpacing: -4, color: C.cream, marginTop: 14, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 40px rgba(255,170,80,0.35)'}}>
              TERMINAL <span style={{color: C.amber}}>3</span>
            </div>
            {t >= cue('t3', 'first', S('t3') + 0.5) ? (
              <div style={{marginTop: 12, opacity: clamp01((t - cue('t3', 'first', S('t3') + 0.5)) / 0.18)}}>
                <Chip hot>first hire, Qatar branch</Chip>
              </div>
            ) : null}
            <div style={{marginTop: 16, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12}}>
              {[
                {at: cue('t3', 'Deep', S('t3') + 2.6), text: 'deep tech AI'},
                {at: cue('t3', 'cold', S('t3') + 3.6), text: 'cold outreach, MENA accounts'},
                {at: cue('t3', 'secure', S('t3') + 6.6), text: 'learned to secure AI agents'},
              ].map((row) =>
                t >= row.at ? (
                  <div key={row.text} style={{opacity: clamp01((t - row.at) / 0.16), transform: `scale(${0.75 + 0.25 * sp(row.at, 10, 220)})`}}>
                    <Chip>{row.text}</Chip>
                  </div>
                ) : null,
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* ================= 7. EMBASSY ================= */}
      {embIn > 0 ? (
        <div style={{position: 'absolute', left: 54, right: 54, top: 186, textAlign: 'center', opacity: embIn}}>
          <Pill>proof point 2, trust</Pill>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 78, lineHeight: 1.0, letterSpacing: -2, color: C.cream, marginTop: 14, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 40px rgba(255,170,80,0.35)'}}>
            KAZAKHSTAN <span style={{color: C.amber}}>EMBASSIES</span>
          </div>
          {t >= cue('embassy', 'Saudi', S('embassy') + 2.6) ? (
            <div style={{marginTop: 10, opacity: clamp01((t - cue('embassy', 'Saudi', S('embassy') + 2.6)) / 0.18)}}>
              <Chip hot>consular intern, Riyadh and Abu Dhabi</Chip>
            </div>
          ) : null}
          <div style={{marginTop: 16, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 920, marginLeft: 'auto', marginRight: 'auto'}}>
            {[
              {at: cue('embassy', 'documents', S('embassy') + 4.0), text: 'visa documents'},
              {at: cue('embassy', 'translations', S('embassy') + 4.9), text: 'translations'},
              {at: cue('embassy', 'checks', S('embassy') + 5.6), text: 'identity checks'},
              {at: cue('embassy', 'sensitive', S('embassy') + 6.4), text: 'sensitive casework'},
            ].map((row) =>
              t >= row.at ? (
                <div key={row.text} style={{opacity: clamp01((t - row.at) / 0.15), transform: `scale(${0.75 + 0.25 * sp(row.at, 10, 220)})`}}>
                  <Chip>{row.text}</Chip>
                </div>
              ) : null,
            )}
          </div>
        </div>
      ) : null}

      {/* ================= 8. PRODUCTS ================= */}
      {prodIn > 0 ? (
        <div style={{position: 'absolute', left: 54, right: 54, top: 182, textAlign: 'center', opacity: prodIn}}>
          <Pill>proof point 3, I ship my own</Pill>
          <div style={{marginTop: 16, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 900, marginLeft: 'auto', marginRight: 'auto'}}>
            {[
              {w: 'Tuyan', label: 'Tuyan Invest', color: C.amber},
              {w: 'Yarkab', label: 'Yarkab', color: '#7fd8e0'},
              {w: 'Spark', label: 'Spark Cards', color: '#ff8a70'},
              {w: 'Desipli', label: 'Desipli', color: '#b28cf0'},
              {w: 'Honoris', label: 'Honoris', color: '#78d894'},
              {w: 'olympiad', label: 'IEO Saudi', color: '#f0a63a'},
            ].map((row, i) => {
              const at = cue('products', row.w, S('products') + 1.3 + i * 0.62);
              return t >= at ? (
                <div key={row.label} style={{opacity: clamp01((t - at) / 0.14), transform: `scale(${0.65 + 0.35 * sp(at, 10, 230)})`}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 24px 13px', borderRadius: 18, background: 'rgba(24,11,7,0.8)', border: `2px solid ${row.color}`}}>
                    <span style={{width: 14, height: 14, borderRadius: 99, background: row.color, display: 'inline-block'}} />
                    <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, color: C.cream, whiteSpace: 'nowrap'}}>{row.label}</span>
                  </div>
                </div>
              ) : null;
            })}
          </div>
          {t >= cue('products', 'followers', S('products') + 5.6) ? (
            <div style={{marginTop: 18, transform: `scale(${0.6 + 0.4 * sp(cue('products', 'followers', S('products') + 5.6), 9, 240)})`}}>
              <div style={{display: 'inline-flex', alignItems: 'baseline', gap: 14, padding: '8px 32px 12px', borderRadius: 22, background: 'rgba(26,12,8,0.88)', border: `6px solid ${C.coral}`, boxShadow: '0 14px 34px rgba(0,0,0,0.45)'}}>
                <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 80, color: C.amber, lineHeight: 1}}>24,000</span>
                <span style={{fontFamily: BODY, fontWeight: 800, fontSize: 34, color: C.cream}}>followers</span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 9. THE PROBLEM ================= */}
      {p1In > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 174, textAlign: 'center', opacity: p1In}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 92, lineHeight: 0.98, letterSpacing: -3, color: C.cream, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 40px rgba(255,170,80,0.35)'}}>
            YOUR CREDIT HISTORY
            <br />
            <span style={{color: C.amber}}>DOES NOT MOVE</span> WITH YOU.
          </div>
          {t >= cue('pitch1', 'ten', S('pitch1') + 4.0) && t < thinAt - 0.1 ? (
            <div style={{marginTop: 20, opacity: clamp01((t - cue('pitch1', 'ten', S('pitch1') + 4.0)) / 0.15) * clamp01((thinAt - 0.1 - t) / 0.15)}}>
              <Chip hot>10 years on time</Chip>
            </div>
          ) : null}
          {t >= thinAt - 0.05 ? (
            <div style={{marginTop: 20, transform: `rotate(-6deg) scale(${1.5 - 0.5 * sp(thinAt, 8, 260)})`}}>
              <div style={{display: 'inline-block', padding: '12px 36px 16px', borderRadius: 22, background: '#e8dfd2', border: '7px solid #59463c', boxShadow: '0 16px 36px rgba(0,0,0,0.45)', textAlign: 'center'}}>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 86, lineHeight: 1, letterSpacing: -1, color: '#3a2e28'}}>THIN FILE</div>
                <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 26, color: '#59463c', marginTop: 2}}>same person. same habits.</div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 10. MARKET ================= */}
      {p2In > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 168, textAlign: 'center', opacity: p2In}}>
          <PaperCard style={{left: 0, right: 0, top: 0, transform: `rotate(-1.2deg) translateY(${(1 - easeOut(clamp01((t - S('pitch2')) / 0.24))) * 40}px)`}} accent={C.amber} pad="18px 30px 22px">
            <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.inkSoft, textTransform: 'uppercase'}}>migrants in Qatar</div>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 168, lineHeight: 0.95, letterSpacing: -6, color: C.ink}}>
              <span style={{color: C.coral}}>2.3</span> MILLION
            </div>
            <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 26, color: C.inkSoft, marginTop: 2}}>UN International Migrant Stock estimate, 2024</div>
          </PaperCard>
          <div style={{marginTop: 318, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 900, marginLeft: 'auto', marginRight: 'auto'}}>
            {corridorWords.map((name, i) => {
              const at = cue('pitch2', name, S('pitch2') + 2.4 + i * 0.62);
              return t >= at ? (
                <div key={name} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 22px 10px 10px', borderRadius: 16, background: 'rgba(24,11,7,0.8)', border: '2px solid rgba(255,195,92,0.55)', opacity: clamp01((t - at) / 0.14), transform: `scale(${0.65 + 0.35 * sp(at, 10, 230)})`}}>
                  <FlagIcon name={name} />
                  <span style={{fontFamily: BODY, fontWeight: 800, fontSize: 34, color: C.cream, whiteSpace: 'nowrap'}}>{name}</span>
                </div>
              ) : null;
            })}
          </div>
        </div>
      ) : null}

      {/* ================= 11. THE PRODUCT ================= */}
      {p3In > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 162, textAlign: 'center', opacity: p3In}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 148, lineHeight: 0.92, letterSpacing: 8, color: C.amber, textShadow: '0 8px 0 rgba(26,12,8,0.6), 0 0 46px rgba(255,170,80,0.5)', transform: `scale(${0.7 + 0.3 * sp(S('pitch3'), 9, 240)})`}}>
            ADAL
          </div>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, letterSpacing: 5, color: C.cream, marginTop: 2, textShadow: '0 4px 0 rgba(26,12,8,0.6)'}}>GLOBAL CREDIT PASSPORT</div>
          <div style={{marginTop: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 900, marginLeft: 'auto', marginRight: 'auto'}}>
            {[
              {w: 'consent', n: '1', text: 'consent'},
              {w: 'retrieve', n: '2', text: 'retrieve'},
              {w: 'verify', n: '3', text: 'verify'},
              {w: 'standardise', n: '4', text: 'standardise'},
              {w: 'report', n: '5', text: 'lender ready report'},
            ].map((row, i) => {
              const at = cue('pitch3', row.w, S('pitch3') + 3.4 + i * 1.5);
              return t >= at ? (
                <div key={row.text} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '9px 22px 12px', borderRadius: 16, background: i === 4 ? 'rgba(232,84,63,0.94)' : 'rgba(24,11,7,0.78)', border: `2px solid ${i === 4 ? 'rgba(255,243,220,0.9)' : 'rgba(255,195,92,0.55)'}`, opacity: clamp01((t - at) / 0.14), transform: `scale(${0.7 + 0.3 * sp(at, 10, 230)})`}}>
                  <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, color: C.amber}}>{row.n}</span>
                  <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, color: C.cream, whiteSpace: 'nowrap'}}>{row.text}</span>
                </div>
              ) : null;
            })}
          </div>
          {t >= cue('pitch3', 'source', S('pitch3') + 10.0) ? (
            <div style={{marginTop: 14, display: 'flex', justifyContent: 'center', gap: 12, opacity: clamp01((t - cue('pitch3', 'source', S('pitch3') + 10.0)) / 0.16)}}>
              <Chip>source attributed</Chip>
              {t >= cue('pitch3', 'API', S('pitch3') + 12.2) ? <Chip hot>or an API</Chip> : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 12. B2B2C ================= */}
      {p4In > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 196, textAlign: 'center', opacity: p4In}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
            <div style={{opacity: clamp01((t - S('pitch4')) / 0.2), transform: `translateY(${(1 - sp(S('pitch4'), 10, 220)) * 30}px)`}}>
              <div style={{display: 'inline-block', padding: '12px 40px 18px', borderRadius: 26, background: 'linear-gradient(135deg, #FFF7E7 0%, #F8E4C2 55%, #EFCFA0 100%)', border: `5px solid ${C.ink}`, boxShadow: '12px 14px 0 rgba(26,12,8,0.55)'}}>
                <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: C.inkSoft}}>who pays</div>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 82, lineHeight: 1, color: C.ink, letterSpacing: -2}}>THE BANK</div>
              </div>
            </div>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 54, color: C.amber, opacity: clamp01((t - cue('pitch4', 'The', S('pitch4') + 1.4)) / 0.18)}}>B2B2C</div>
            <div style={{opacity: clamp01((t - cue('pitch4', 'newcomer', S('pitch4') + 1.8)) / 0.18), transform: `translateY(${(1 - sp(cue('pitch4', 'newcomer', S('pitch4') + 1.8), 10, 220)) * 30}px)`}}>
              <div style={{display: 'inline-block', padding: '12px 40px 18px', borderRadius: 26, background: 'rgba(26,12,8,0.86)', border: `6px solid ${C.amber}`, boxShadow: '0 16px 36px rgba(0,0,0,0.45)'}}>
                <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: C.amber}}>who uses it</div>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, lineHeight: 1, color: C.cream, letterSpacing: -1}}>THE NEWCOMER</div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ================= 13. THE ASK ================= */}
      {askIn > 0 ? (
        <div style={{position: 'absolute', left: 52, right: 52, top: 178, textAlign: 'center', opacity: askIn}}>
          <Pill>the ask</Pill>
          <div style={{marginTop: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
            {[
              {w: 'One', at: cue('ask', 'One', S('ask') + 1.6), big: '1', label: 'bank design partner', sub: 'in Qatar'},
              {w: 'corridor', at: cue('ask', 'corridor', S('ask') + 4.4), big: '1', label: 'pilot corridor', sub: 'one country, one lender'},
            ].map((row, i) => {
              const k = sp(row.at, 10, 230);
              return t >= row.at ? (
                <div key={row.label} style={{opacity: clamp01((t - row.at) / 0.15), transform: `scale(${0.75 + 0.25 * k}) rotate(${i === 0 ? -1.4 : 1.2}deg)`}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '12px 36px 16px 24px', borderRadius: 26, background: 'linear-gradient(135deg, #FFF7E7 0%, #F8E4C2 55%, #EFCFA0 100%)', border: `5px solid ${C.ink}`, boxShadow: '12px 14px 0 rgba(26,12,8,0.55)'}}>
                    <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, lineHeight: 1, color: C.coral}}>{row.big}</span>
                    <div style={{textAlign: 'left'}}>
                      <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 54, lineHeight: 1, color: C.ink, letterSpacing: -1}}>{row.label}</div>
                      <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 28, color: C.inkSoft, marginTop: 4}}>{row.sub}</div>
                    </div>
                  </div>
                </div>
              ) : null;
            })}
          </div>
          {t >= cue('ask', 'talk', S('ask') + 7.2) ? (
            <div style={{marginTop: 22, transform: `scale(${1.4 - 0.4 * sp(cue('ask', 'talk', S('ask') + 7.2), 8, 260)})`}}>
              <Stamp size={84} rot={-4} sub="if you lend in Qatar">
                LET'S TALK
              </Stamp>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ================= 14. SIGN OFF ================= */}
      {signIn > 0 ? (
        <div style={{position: 'absolute', left: 44, right: 44, top: 96, textAlign: 'center', opacity: signIn}}>
          <div style={{display: 'inline-block', padding: '6px 30px 10px', borderRadius: 18, background: 'rgba(16,8,20,0.42)', border: '2px solid rgba(255,195,92,0.5)'}}>
            <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: C.amber}}>QSTP ACCELERATE 2027</div>
          </div>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 218, lineHeight: 0.9, letterSpacing: 20, color: C.cream, marginTop: 18, marginLeft: 20, textShadow: '0 10px 0 rgba(26,12,8,0.6), 0 0 60px rgba(255,170,80,0.55)', transform: `scale(${0.82 + 0.18 * sp(S('sign'), 9, 220)})`}}>
            ADAL
          </div>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, letterSpacing: 8, color: C.amber, textShadow: '0 4px 0 rgba(26,12,8,0.6)', marginTop: 6}}>GLOBAL CREDIT PASSPORT</div>
          {t >= cue('sign', 'moves', S('sign') + 2.4) ? (
            <div style={{marginTop: 20, opacity: clamp01((t - cue('sign', 'moves', S('sign') + 2.4)) / 0.25), transform: `translateY(${(1 - easeOut(clamp01((t - cue('sign', 'moves', S('sign') + 2.4)) / 0.35))) * 24}px)`}}>
              <div style={{display: 'inline-block', padding: '14px 40px 18px', borderRadius: 26, background: 'rgba(20,10,22,0.62)', border: '2px solid rgba(255,243,220,0.4)'}}>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, lineHeight: 1, color: C.cream, letterSpacing: -1}}>Your history moves with you.</div>
              </div>
            </div>
          ) : null}
          {t >= cue('sign', 'Smadil', S('sign') + 5.2) ? (
            <div style={{marginTop: 24, opacity: clamp01((t - cue('sign', 'Smadil', S('sign') + 5.2)) / 0.25), transform: `scale(${0.85 + 0.15 * sp(cue('sign', 'Smadil', S('sign') + 5.2), 10, 220)})`}}>
              <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, padding: '14px 34px 16px', borderRadius: 26, background: 'linear-gradient(135deg, #FFF7E7 0%, #F8E4C2 55%, #EFCFA0 100%)', border: `5px solid ${C.ink}`, boxShadow: '12px 14px 0 rgba(26,12,8,0.55)'}}>
                <div style={{width: 74, height: 74, borderRadius: 20, background: C.teal, border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, color: C.cream}}>DS</span>
                </div>
                <div style={{textAlign: 'left'}}>
                  <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, lineHeight: 1, color: C.ink}}>Dinassyl Smadil</div>
                  <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 27, color: C.inkSoft, marginTop: 4}}>Founder, Adal  ·  QSTP Accelerate 2027</div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* burned-in word-synced captions */}
      <Captions scene={currentScene} local={localT} />

      {/* tiny sign-off tag */}
      {signIn > 0.4 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1438, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, letterSpacing: 2, color: C.cream, opacity: 0.55, textShadow: '0 2px 10px rgba(0,0,0,0.65)'}}>
          built at 4 a.m. by AI agents
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
