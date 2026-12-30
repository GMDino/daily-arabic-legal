import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneTiming, V2SceneData} from '../types';
import {Burst, Content, Pill, Rule} from './stage';
import {C, F, clamp, cueFrame, easeOut, goldText} from './theme';

type SceneProps = {scene: V2SceneData; timing: SceneTiming; first?: boolean};

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const usePop = (start: number, from = 0.7, damping = 13) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - start;
  const s = spring({frame: Math.max(0, f), fps, config: {damping, mass: 0.6, stiffness: 170}});
  const opacity = interpolate(f, [0, 5], [0, 1], clamp);
  return {
    opacity,
    transform: `scale(${f < 0 ? from : from + (1 - from) * s})`,
    s,
    f,
  };
};

const Rise: React.FC<{start: number; dist?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  start,
  dist = 40,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - start;
  const s = spring({frame: Math.max(0, f), fps, config: {damping: 200, mass: 1, stiffness: 120}});
  const opacity = interpolate(f, [0, 8], [0, 1], clamp);
  return <div style={{opacity, transform: `translateY(${(1 - s) * dist}px)`, ...style}}>{children}</div>;
};

const Ghost: React.FC<{text: string; start: number; top?: number; size?: number; rotate?: number}> = ({
  text,
  start,
  top = 300,
  size = 700,
  rotate = -7,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.max(0, frame - start), fps, config: {damping: 210, stiffness: 90}});
  const vis = interpolate(frame - start, [0, 14], [0.4, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: -120,
        right: -120,
        top,
        textAlign: 'center',
        fontFamily: F.arabic,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.2,
        color: 'rgba(234, 181, 96, 0.055)',
        textShadow: '0 0 120px rgba(234, 181, 96, 0.16)',
        transform: `rotate(${rotate}deg) scale(${0.94 + 0.06 * s}) translateY(${Math.sin(frame / 40) * 8}px)`,
        opacity: vis,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

// 1. HOOK ------------------------------------------------------------------
const HookScene: React.FC<SceneProps> = ({scene, timing, first}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const heroF = cueFrame(timing, scene.heroCue, timing.voStart + 1.0);
  const postF = cueFrame(timing, scene.postCue, timing.voStart + 1.5);
  const heroSpring = first ? 1 : spring({frame: Math.max(0, frame - heroF), fps, config: {damping: 12, mass: 0.7, stiffness: 150}});
  const flash = interpolate(frame - heroF, [0, 3, 22], [0, 1, 0], clamp);
  const postIn = first ? 1 : interpolate(frame - postF, [0, 8], [0, 1], clamp);
  const breathe = 1 + 0.012 * Math.sin(frame / 18);

  return (
    <>
      {scene.ghost ? <Ghost text={scene.ghost} start={cueFrame(timing, scene.ghostCue, timing.voStart)} /> : null}
      <Content top={190} height={880}>
        <div style={{marginBottom: 26, transform: `translateY(${Math.sin(frame / 30) * 3}px)`}}>
          {scene.kick ? <Pill>{scene.kick}</Pill> : null}
        </div>
        <div
          style={{
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontSize: 86,
            lineHeight: 1.02,
            color: C.creamDim,
            marginBottom: 4,
          }}
        >
          {scene.pre}
        </div>
        <div
          style={{
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontSize: 272,
            lineHeight: 0.95,
            letterSpacing: '-0.02em',
            ...goldText,
            textShadow: `0 0 ${56 + flash * 60}px rgba(240, 176, 90, ${0.32 + flash * 0.36}), 0 24px 70px rgba(0,0,0,0.6)`,
            transform: `scale(${((first ? 1 : 0.9 + 0.1 * heroSpring) * breathe + flash * 0.045).toFixed(4)}) rotate(${-1.5 + 1.5 * heroSpring}deg)`,
            filter: `brightness(${1 + flash * 0.35})`,
          }}
        >
          {scene.hero}
        </div>
        <div
          style={{
            width: 470,
            height: 2,
            margin: '10px 0 18px',
            background: 'linear-gradient(90deg, rgba(234,181,96,0), rgba(234,181,96,0.9), rgba(234,181,96,0))',
            transform: `scaleX(${0.4 + 0.6 * postIn})`,
            opacity: postIn,
          }}
        />
        <div
          style={{
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontSize: 88,
            lineHeight: 1.02,
            color: C.cream,
            opacity: postIn,
            transform: `translateY(${(1 - postIn) * 24}px)`,
          }}
        >
          {scene.post}
        </div>
      </Content>
    </>
  );
};

// 2. TWIST -----------------------------------------------------------------
const TwistScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const lines = scene.lines ?? ['you just', "didn't know it."];
  const secondF = cueFrame(timing, lines[1]?.split(' ')[0], timing.voStart + 0.5);
  const draw = interpolate(frame - (timing.voStart + 0.35), [0, 18], [0, 1], clamp);
  const tagIn = spring({
    frame: Math.max(0, frame - (Math.round(timing.voEnd * 30) - 8)),
    fps: 30,
    config: {damping: 16, mass: 0.6, stiffness: 160},
  });

  return (
    <Content top={200} height={860}>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 96, color: C.creamDim, marginBottom: 6}}>
        {lines[0]}
      </div>
      <div style={{position: 'relative', marginBottom: 26}}>
        <div
          style={{
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontSize: 150,
            lineHeight: 1.0,
            color: C.cream,
            textShadow: '0 14px 48px rgba(0,0,0,0.65)',
            transform: `translateY(${Math.sin(frame / 26) * 4}px)`,
          }}
        >
          {lines[1]}
        </div>
        <svg width={760} height={44} viewBox="0 0 760 44" style={{position: 'absolute', left: -20, bottom: -24}}>
          <path
            d="M14 26 C 130 6, 250 36, 380 17 S 620 20, 748 10"
            fill="none"
            stroke={C.gold}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={780}
            strokeDashoffset={780 * (1 - draw)}
            opacity={0.9}
          />
        </svg>
      </div>
      <div
        style={{
          marginTop: 44,
          opacity: tagIn,
          transform: `translateY(${(1 - tagIn) * 22}px) scale(${0.94 + 0.06 * tagIn})`,
        }}
      >
        <Pill>{scene.tag}</Pill>
      </div>
    </Content>
  );
};

// 3. WORD ------------------------------------------------------------------
const WordScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cueF = cueFrame(timing, scene.cue, timing.voStart + 0.6);
  const transF = cueFrame(timing, scene.translitCue, timing.voStart + 1.8);
  const lit = spring({frame: Math.max(0, frame - cueF), fps, config: {damping: 11, mass: 0.7, stiffness: 140}});
  const after = frame >= cueF;
  const halo = 1 + 0.07 * Math.sin(frame / 16);
  const transIn = spring({frame: Math.max(0, frame - transF), fps, config: {damping: 18, mass: 0.6, stiffness: 170}});
  const glow = 0.45 + 0.25 * Math.sin(frame / 18);

  return (
    <Content top={160} height={920}>
      <div style={{marginBottom: 10}}>
        <Pill>{scene.label ?? 'real Arabic'}</Pill>
      </div>
      <div style={{position: 'relative', width: 940, height: 470, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            position: 'absolute',
            width: 640,
            height: 640,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(240,180,96,${after ? 0.34 : 0.1}) 0%, rgba(240,180,96,0.07) 45%, rgba(0,0,0,0) 70%)`,
            transform: `scale(${halo})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 470,
            height: 470,
            borderRadius: '50%',
            border: '1.5px solid rgba(234,181,96,0.2)',
            transform: `scale(${0.86 + 0.14 * (after ? lit : 0.4) + 0.02 * Math.sin(frame / 22)})`,
            opacity: after ? 0.9 : 0.35,
          }}
        />
        <div
          dir="rtl"
          lang="ar"
          style={{
            fontFamily: F.arabic,
            fontWeight: 700,
            fontSize: 348,
            lineHeight: 1.15,
            ...goldText,
            textShadow: `0 0 ${70 + glow * 40}px rgba(240,176,90,${after ? 0.5 : 0.15}), 0 24px 70px rgba(0,0,0,0.6)`,
            opacity: after ? 0.25 + 0.75 * lit : 0.22,
            transform: `scale(${(after ? 0.72 + 0.28 * lit : 0.9) * (1 + 0.012 * Math.sin(frame / 24))}) rotate(${(1 - lit) * -2.5}deg)`,
            filter: `brightness(${after ? 0.8 + 0.3 * lit : 0.6})`,
          }}
        >
          {scene.arabic}
        </div>
        {after ? <Burst atFrame={cueF} radius={330} count={20} /> : null}
      </div>
      <div
        style={{
          marginTop: 20,
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 56,
          letterSpacing: '0.03em',
          color: C.cream,
          opacity: transIn,
          transform: `translateY(${(1 - transIn) * 22}px)`,
        }}
      >
        <span style={{color: C.creamDim}}>wal-</span>
        <span style={{color: C.goldBright}}>LAH</span>
        <span style={{color: C.creamDim}}>-hee</span>
      </div>
      <div
        style={{
          marginTop: 12,
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 44,
          color: C.creamFaint,
          opacity: interpolate(frame, [Math.round(timing.voStart * 30) + 4, Math.round(timing.voStart * 30) + 14], [0, 1], clamp),
        }}
      >
        you say it every single day
      </div>
    </Content>
  );
};

// 4. SPLIT (meaning) --------------------------------------------------------
const PartCard: React.FC<{arabic: string; label: string; start: number; delay: number}> = ({
  arabic,
  label,
  start,
  delay,
}) => {
  const pop = usePop(start);
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        width: 350,
        height: 300,
        borderRadius: 44,
        border: `1.5px solid ${C.panelLine}`,
        background: 'linear-gradient(160deg, rgba(255,246,232,0.085), rgba(255,246,232,0.02))',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.09), 0 34px 70px rgba(0,0,0,0.45)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pop.opacity,
        transform: `${pop.transform} translateY(${Math.sin(frame / 28 + delay) * 5}px)`,
        gap: 2,
      }}
    >
      <div
        dir="rtl"
        lang="ar"
        style={{
          fontFamily: F.arabic,
          fontWeight: 700,
          fontSize: 152,
          lineHeight: 1.2,
          ...goldText,
          textShadow: '0 0 42px rgba(240,176,90,0.35)',
        }}
      >
        {arabic}
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 27, letterSpacing: '0.22em', color: C.creamFaint, textTransform: 'uppercase'}}>
        {label}
      </div>
    </div>
  );
};

const SplitScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const parts = scene.parts ?? [];
  const fullF = cueFrame(timing, scene.fullCue, timing.voStart + 2.0);
  const fullIn = spring({frame: Math.max(0, frame - fullF), fps, config: {damping: 12, mass: 0.7, stiffness: 150}});
  const partFrames = parts.map((p) => cueFrame(timing, p.cue, timing.voStart));
  const plusF = partFrames[0] ?? 0;

  return (
    <Content top={170} height={920}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30, marginBottom: 36}}>
        {parts.map((p, i) => (
          <React.Fragment key={p.cue}>
            {i > 0 ? (
              <div
                style={{
                  fontFamily: F.serif,
                  fontSize: 82,
                  color: C.gold,
                  opacity: interpolate(frame - partFrames[i], [0, 6], [0, 1], clamp),
                  transform: `scale(${interpolate(frame - partFrames[i], [0, 10], [0.6, 1], clamp)})`,
                }}
              >
                +
              </div>
            ) : null}
            <PartCard arabic={p.arabic} label={`${p.label}`} start={partFrames[i]} delay={i * 1.3} />
          </React.Fragment>
        ))}
      </div>
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          color: C.gold,
          opacity: interpolate(frame - fullF, [0, 6], [0, 1], clamp),
          marginBottom: 10,
        }}
      >
        so wallahi means
      </div>
      <div
        style={{
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 124,
          lineHeight: 1.02,
          color: C.cream,
          textShadow: '0 0 50px rgba(240,176,90,0.28), 0 18px 50px rgba(0,0,0,0.6)',
          opacity: frame >= fullF ? 1 : 0,
          transform: `translateY(${(1 - fullIn) * 34}px) scale(${0.86 + 0.14 * fullIn})`,
        }}
      >
        {scene.full}
      </div>
      <div
        style={{
          marginTop: 16,
          fontFamily: F.sans,
          fontWeight: 500,
          fontSize: 30,
          letterSpacing: '0.08em',
          color: C.creamFaint,
          opacity: interpolate(frame - fullF, [6, 16], [0, 1], clamp),
        }}
      >
        {scene.note}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, opacity: 0}}>{plusF}</div>
    </Content>
  );
};

// 5. SAY (pronunciation) ----------------------------------------------------
const SayScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const syllables = scene.syllables ?? [];
  const frames = syllables.map((s) => cueFrame(timing, s.cue, timing.voStart + 1));
  const tipF = cueFrame(timing, scene.tipCue, timing.voStart + 3);
  const noteF = cueFrame(timing, scene.noteCue, timing.voStart + 0.2);
  const tipIn = spring({frame: Math.max(0, frame - tipF), fps, config: {damping: 12, mass: 0.6, stiffness: 170}});

  const bars = 33;
  const envelope = frames.reduce((acc, f) => acc + Math.max(0, 1 - (frame - f) / 26), 0);

  return (
    <Content top={160} height={930}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 20}}>
        <Pill>say it right</Pill>
        <div
          style={{
            fontFamily: F.sans,
            fontWeight: 500,
            fontSize: 30,
            color: C.creamFaint,
            letterSpacing: '0.04em',
            opacity: interpolate(frame - noteF, [0, 8], [0, 1], clamp),
          }}
        >
          {scene.note}
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 110, marginBottom: 12}}>
        {Array.from({length: bars}, (_, i) => {
          const wob = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.19 + i * 0.61));
          const h = 8 + (envelope * 86 + 14) * wob;
          return (
            <div
              key={i}
              style={{
                width: 7,
                height: h,
                margin: '0 4px',
                borderRadius: 8,
                background: `linear-gradient(180deg, ${C.goldBright}, ${C.goldDeep})`,
                opacity: 0.35 + Math.min(0.6, envelope * 0.45),
              }}
            />
          );
        })}
      </div>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 30, height: 270}}>
        {syllables.map((s, i) => {
          const sf = frames[i];
          const sp = spring({frame: Math.max(0, frame - sf), fps, config: {damping: 11, mass: 0.6, stiffness: 170}});
          const op = interpolate(frame - sf, [0, 4], [0, 1], clamp);
          const isHero = Boolean(s.hero);
          return (
            <div
              key={s.cue}
              style={{
                fontFamily: F.serif,
                fontStyle: isHero ? 'italic' : 'normal',
                fontSize: isHero ? 208 : 128,
                lineHeight: 1,
                ...(isHero ? goldText : {color: C.cream}),
                textShadow: isHero
                  ? '0 0 70px rgba(240,176,90,0.42), 0 20px 60px rgba(0,0,0,0.55)'
                  : '0 14px 44px rgba(0,0,0,0.55)',
                opacity: op,
                transform: `scale(${(0.55 + 0.45 * sp) * (1 + (isHero ? 0.02 * Math.sin(frame / 14) : 0))}) translateY(${(1 - sp) * 36}px)`,
                paddingBottom: 26,
              }}
            >
              {s.text}
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 4,
          opacity: tipIn,
          transform: `scale(${0.8 + 0.2 * tipIn}) rotate(${-2 + 2 * tipIn}deg)`,
        }}
      >
        <Pill style={{fontSize: 30, padding: '14px 40px', borderColor: 'rgba(238,93,69,0.6)', background: 'rgba(238,93,69,0.14)', color: C.goldBright}}>
          {scene.tip}
        </Pill>
      </div>
      <div
        style={{
          marginTop: 22,
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 46,
          color: C.creamDim,
          opacity: interpolate(frame - tipF, [6, 16], [0, 1], clamp),
        }}
      >
        stress the LAH, not the wal
      </div>
    </Content>
  );
};

// 6. CHAT (laugh 1) ---------------------------------------------------------
const ChatScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const panel = spring({frame: Math.max(0, frame - 1), fps, config: {damping: 18, mass: 0.8, stiffness: 130}});
  const bubbles = scene.bubbles ?? [];
  const times = bubbles.map((b, i) => {
    if (b.at === 'end') return Math.round((timing.voEnd + (b.delay ?? 0.2)) * fps);
    return cueFrame(timing, b.cue, timing.voStart + (i === 0 ? 0.7 : 1.5));
  });

  return (
    <Content top={170} height={930}>
      <div
        style={{
          width: 850,
          borderRadius: 58,
          padding: '0 0 40px',
          background: 'linear-gradient(180deg, #19161F 0%, #0C0A11 100%)',
          border: `1.5px solid ${C.panelLine}`,
          boxShadow: '0 44px 110px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.07)',
          opacity: interpolate(frame, [0, 8], [0, 1], clamp),
          transform: `translateY(${(1 - panel) * 46 + Math.sin(frame / 34) * 4}px)`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '30px 40px 26px',
            borderBottom: '1px solid rgba(246,235,220,0.08)',
          }}
        >
          <div
            style={{
              width: 74,
              height: 74,
              borderRadius: '50%',
              background: 'linear-gradient(140deg, #F2C078, #EE5D45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: F.serif,
              fontSize: 34,
              color: '#1A120E',
            }}
          >
            GC
          </div>
          <div style={{flex: 1}}>
            <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: C.cream, letterSpacing: '0.02em'}}>
              {scene.title}
            </div>
          </div>
          <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 24, color: C.creamFaint}}>{scene.time}</div>
        </div>
        <div style={{padding: '42px 40px 0', display: 'flex', flexDirection: 'column', gap: 26, minHeight: 390}}>
          {bubbles.map((b, i) => {
            const start = times[i];
            const sp = spring({frame: Math.max(0, frame - start), fps, config: {damping: 13, mass: 0.6, stiffness: 170}});
            const op = interpolate(frame - start, [0, 5], [0, 1], clamp);
            const me = Boolean(b.me);
            return (
              <div key={i} style={{display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start'}}>
                <div
                  style={{
                    maxWidth: 640,
                    padding: '28px 36px',
                    borderRadius: 38,
                    borderBottomRightRadius: me ? 12 : 38,
                    borderBottomLeftRadius: me ? 38 : 12,
                    background: me ? '#F2E6D2' : '#262330',
                    color: me ? '#1B130F' : C.cream,
                    fontFamily: F.sans,
                    fontWeight: 600,
                    fontSize: 46,
                    lineHeight: 1.15,
                    letterSpacing: '-0.01em',
                    boxShadow: me ? '0 20px 44px rgba(0,0,0,0.38)' : '0 16px 36px rgba(0,0,0,0.36)',
                    opacity: op,
                    transform: `scale(${0.7 + 0.3 * sp}) translateX(${(1 - sp) * (me ? 42 : -42)}px)`,
                    transformOrigin: me ? 'right bottom' : 'left bottom',
                  }}
                >
                  {b.text}
                </div>
              </div>
            );
          })}
          {bubbles.length > 1 && frame < times[1] ? (
            <div style={{display: 'flex', justifyContent: 'flex-start'}}>
              <div style={{display: 'inline-flex', gap: 12, padding: '26px 34px', borderRadius: 38, background: '#201D29'}}>
                {[0, 1, 2].map((d) => (
                  <div
                    key={d}
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: C.creamFaint,
                      opacity: 0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.5 - d * 0.9)),
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Content>
  );
};

// 7. DASH (laugh 2) ---------------------------------------------------------
const DashScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = scene.notification;
  const notifF = Math.round((timing.voEnd + (n?.delay ?? 0.25)) * fps);
  const notif = spring({frame: Math.max(0, frame - notifF), fps, config: {damping: 15, mass: 0.7, stiffness: 140}});
  const strikeF = cueFrame(timing, scene.strikeCue, timing.voStart + 1.4);
  const strike = interpolate(frame - strikeF, [0, 12], [0, 1], {...clamp, easing: easeOut});
  const shown = frame >= notifF;

  return (
    <Content top={170} height={930}>
      <div style={{marginBottom: 28, transform: `translateY(${Math.sin(frame / 30) * 3}px)`}}>
        <Pill>{scene.day}</Pill>
      </div>
      <div style={{position: 'relative', width: 860, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div
          style={{
            width: 850,
            borderRadius: 52,
            padding: '52px 56px 56px',
            background: 'linear-gradient(160deg, rgba(255,246,232,0.085), rgba(255,246,232,0.02))',
            border: `1.5px solid ${C.panelLine}`,
            boxShadow: '0 40px 90px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07)',
            opacity: 1 - (shown ? 0.72 * notif : 0),
            transform: `scale(${1 - (shown ? 0.035 * notif : 0)}) translateY(${Math.sin(frame / 30) * 3}px)`,
          }}
        >
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 116, lineHeight: 1.0, color: C.cream, marginBottom: 14}}>
            {scene.day}
          </div>
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 600,
              fontSize: 46,
              letterSpacing: '0.02em',
              color: C.gold,
              opacity: interpolate(frame - (timing.voStart + 0.6) * fps, [6, 16], [0, 1], clamp),
            }}
          >
            wallahi, this month:
          </div>
          <div style={{position: 'relative', display: 'inline-block', marginTop: 6}}>
            <div
              style={{
                fontFamily: F.sans,
                fontWeight: 700,
                fontSize: 62,
                letterSpacing: '-0.01em',
                color: C.cream,
                opacity: interpolate(frame - (timing.voStart + 0.9) * fps, [6, 16], [0, 1], clamp),
              }}
            >
              {scene.promise}
            </div>
            <div
              style={{
                position: 'absolute',
                left: -8,
                top: '52%',
                height: 8,
                width: `calc(${strike * 100}% + 16px)`,
                background: C.coral,
                borderRadius: 8,
                boxShadow: '0 0 18px rgba(238,93,69,0.7)',
                transform: 'rotate(-1.4deg)',
                opacity: 0.95,
              }}
            />
          </div>
        </div>
        {n ? (
          <div
            style={{
              position: 'absolute',
              top: 78,
              width: 860,
              opacity: shown ? interpolate(frame - notifF, [0, 4], [0, 1], clamp) : 0,
              transform: `translateY(${(1 - notif) * -90}px) scale(${0.94 + 0.06 * notif})`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                padding: '30px 34px',
                borderRadius: 44,
                background: 'linear-gradient(180deg, rgba(48,44,58,0.98), rgba(30,27,38,0.98))',
                border: '1.5px solid rgba(255,255,255,0.14)',
                boxShadow: '0 40px 100px rgba(0,0,0,0.66), 0 0 60px rgba(238,93,69,0.16)',
              }}
            >
              <div
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: 28,
                  background: 'linear-gradient(140deg, #FF7A59, #E0382A)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: F.sans,
                  fontWeight: 700,
                  fontSize: 58,
                  color: '#FFF6EE',
                  flexShrink: 0,
                }}
              >
                D
              </div>
              <div style={{flex: 1}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                  <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 28, color: C.creamDim, letterSpacing: '0.04em'}}>
                    {n.app}
                  </div>
                  <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 24, color: C.creamFaint}}>now</div>
                </div>
                <div style={{fontFamily: F.inter, fontWeight: 600, fontSize: 44, color: C.cream, lineHeight: 1.15, marginTop: 6}}>
                  {n.title}
                </div>
                <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 29, color: C.creamDim, marginTop: 4}}>{n.body}</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </Content>
  );
};

// 8. ALARM (laugh 3) --------------------------------------------------------
const AlarmScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const flipF = Math.round((timing.voEnd + (scene.flipDelay ?? 0.3)) * fps);
  const flipped = frame >= flipF;
  const flip = spring({frame: Math.max(0, frame - flipF), fps, config: {damping: 12, mass: 0.7, stiffness: 150}});
  const ringPhase = (frame % 30) / 30;
  const ringing = !flipped;
  const shake = ringing ? Math.sin(frame * 1.7) * 2.2 : 0;
  const timeIn = spring({frame: Math.max(0, frame - 1), fps, config: {damping: 16, mass: 0.8, stiffness: 140}});

  return (
    <Content top={170} height={930}>
      <div
        style={{
          position: 'relative',
          width: 720,
          borderRadius: 68,
          padding: '56px 30px 64px',
          background: 'linear-gradient(180deg, #1A161F 0%, #0C0A11 100%)',
          border: `1.5px solid ${C.panelLine}`,
          boxShadow: '0 44px 110px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.07)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: interpolate(frame, [0, 8], [0, 1], clamp),
          transform: `translateY(${(1 - timeIn) * 40}px) translateX(${shake}px) rotate(${flipped ? -1.6 * flip : 0}deg)`,
        }}
      >
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 26, letterSpacing: '0.3em', color: C.creamFaint, marginBottom: 6}}>
          ALARM
        </div>
        <div style={{position: 'relative', width: 620, height: 360, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {ringing
            ? [0, 1, 2].map((i) => {
                const p = (ringPhase + i / 3) % 1;
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      width: 420 + p * 200,
                      height: 420 + p * 200,
                      borderRadius: '50%',
                      border: `2px solid rgba(234,181,96,${0.32 * (1 - p)})`,
                    }}
                  />
                );
              })
            : null}
          <div style={{position: 'absolute', opacity: flipped ? 0 : 1, transform: `scale(${1 - 0.08 * (flipped ? flip : 0)})`}}>
            <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 10}}>
              <div
                style={{
                  fontFamily: F.sans,
                  fontWeight: 700,
                  fontSize: 224,
                  letterSpacing: '-0.04em',
                  lineHeight: 1,
                  color: C.cream,
                  textShadow: '0 0 60px rgba(240,176,90,0.25)',
                }}
              >
                {scene.time}
              </div>
              <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 52, color: C.gold, letterSpacing: '0.06em'}}>{scene.label}</div>
            </div>
          </div>
          <div style={{position: 'absolute', opacity: flipped ? 1 : 0, transform: `scale(${0.8 + 0.2 * flip})`}}>
            <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 10}}>
              <div
                style={{
                  fontFamily: F.sans,
                  fontWeight: 700,
                  fontSize: 224,
                  letterSpacing: '-0.04em',
                  lineHeight: 1,
                  color: C.goldBright,
                  textShadow: '0 0 70px rgba(240,176,90,0.42)',
                }}
              >
                {scene.afterTime}
              </div>
              <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 52, color: C.gold, letterSpacing: '0.06em'}}>{scene.afterLabel}</div>
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 4,
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontSize: 48,
            color: C.creamDim,
            opacity: flipped ? 0 : 1,
          }}
        >
          wallahi, I&apos;m getting up
        </div>
        <div
          style={{
            marginTop: 2,
            padding: '12px 34px',
            borderRadius: 999,
            border: '1.5px solid rgba(238,93,69,0.55)',
            background: 'rgba(238,93,69,0.14)',
            fontFamily: F.sans,
            fontWeight: 600,
            fontSize: 38,
            color: C.goldBright,
            opacity: flipped ? 1 : 0,
            transform: `translateY(${(1 - flip) * 18}px) scale(${0.9 + 0.1 * flip})`,
          }}
        >
          {scene.afterNote}
        </div>
      </div>
    </Content>
  );
};

// 9. CLOSER (laugh 4) -------------------------------------------------------
const CloserScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lowerF = cueFrame(timing, scene.lowerCue, timing.voStart + 3);
  const sixthF = cueFrame(timing, 'sixth', timing.voStart + 0.7);
  const chips = scene.chips ?? ['ENGLISH', 'ARABIC'];
  const lower = spring({frame: Math.max(0, frame - lowerF), fps, config: {damping: 12, mass: 0.7, stiffness: 150}});
  const gap = interpolate(frame, [lowerF - 10, lowerF + 6], [150, 26], clamp);
  const chipIn1 = spring({frame: Math.max(0, frame - (timing.voStart + 0.1) * fps), fps, config: {damping: 14, mass: 0.6, stiffness: 150}});
  const chipIn2 = spring({frame: Math.max(0, frame - (timing.voStart + 0.45) * fps), fps, config: {damping: 14, mass: 0.6, stiffness: 150}});
  const underline = interpolate(frame - sixthF, [0, 14], [0, 1], {...clamp, easing: easeOut});

  return (
    <Content top={150} height={950}>
      <div style={{textAlign: 'center', marginBottom: 30}}>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, lineHeight: 1.02, color: C.cream}}>
          speaking Arabic
        </div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, lineHeight: 1.05, color: C.cream, position: 'relative', display: 'inline-block'}}>
          since <span style={{color: C.goldBright}}>sixth grade</span>
          <div
            style={{
              position: 'absolute',
              left: 115,
              right: 10,
              bottom: 2,
              height: 5,
              borderRadius: 4,
              background: C.gold,
              transform: `scaleX(${underline})`,
              transformOrigin: 'left',
              boxShadow: '0 0 16px rgba(234,181,96,0.7)',
            }}
          />
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap, marginBottom: 30}}>
        {chips.map((chip, i) => {
          const sp = i === 0 ? chipIn1 : chipIn2;
          const lit = frame >= lowerF;
          return (
            <React.Fragment key={chip}>
              {i > 0 ? (
                <div style={{fontFamily: F.serif, fontSize: 64, color: C.gold, opacity: 0.4 + 0.6 * lower}}>+</div>
              ) : null}
              <div
                style={{
                  padding: '20px 34px',
                  borderRadius: 26,
                  border: `1.5px solid ${lit ? 'rgba(234,181,96,0.65)' : C.panelLine}`,
                  background: lit ? 'rgba(234,181,96,0.12)' : 'rgba(255,246,232,0.05)',
                  fontFamily: F.sans,
                  fontWeight: 600,
                  fontSize: 32,
                  letterSpacing: '0.2em',
                  color: C.cream,
                  opacity: interpolate(frame - (timing.voStart + 0.1) * fps - i * 8, [0, 5], [0, 1], clamp),
                  transform: `scale(${0.7 + 0.3 * sp})`,
                  boxShadow: lit ? '0 0 40px rgba(234,181,96,0.22)' : 'none',
                }}
              >
                {chip}
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div
        style={{
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 126,
          lineHeight: 1.0,
          ...goldText,
          textShadow: '0 0 60px rgba(240,176,90,0.38), 0 20px 60px rgba(0,0,0,0.55)',
          opacity: frame >= lowerF ? 1 : 0,
          transform: `scale(${0.86 + 0.14 * lower}) translateY(${(1 - lower) * 26}px)`,
          textAlign: 'center',
        }}
      >
        {scene.lower}
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: F.sans,
          fontWeight: 500,
          fontSize: 32,
          letterSpacing: '0.1em',
          color: C.creamFaint,
          opacity: interpolate(frame - lowerF, [8, 18], [0, 1], clamp),
        }}
      >
        ever since
      </div>
      {frame >= lowerF ? <Burst atFrame={lowerF} radius={220} count={14} /> : null}
    </Content>
  );
};

// 10. BUILD -----------------------------------------------------------------
const BuildScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const brandF = cueFrame(timing, 'Daily', timing.voStart + 0.8);
  const inS = spring({frame: Math.max(0, frame - 1), fps, config: {damping: 16, mass: 0.8, stiffness: 130}});
  const brandS = spring({frame: Math.max(0, frame - brandF), fps, config: {damping: 13, mass: 0.7, stiffness: 160}});
  const glow = 1 + 0.05 * Math.sin(frame / 16);

  return (
    <Content top={160} height={920}>
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(240,180,96,0.22) 0%, rgba(240,180,96,0.06) 42%, rgba(0,0,0,0) 70%)',
          transform: `scale(${(0.6 + 0.4 * inS) * glow})`,
        }}
      />
      <div
        style={{
          position: 'relative',
          width: 196,
          height: 196,
          borderRadius: '50%',
          border: '2px solid rgba(234,181,96,0.65)',
          background: 'radial-gradient(circle at 38% 30%, rgba(255,222,164,0.22), rgba(234,181,96,0.05) 60%, rgba(0,0,0,0) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 46,
          opacity: interpolate(frame, [0, 8], [0, 1], clamp),
          transform: `scale(${0.7 + 0.3 * inS + 0.015 * Math.sin(frame / 18)})`,
          boxShadow: '0 0 70px rgba(234,181,96,0.24)',
        }}
      >
        <svg width={228} height={228} viewBox="0 0 228 228" style={{position: 'absolute', transform: `rotate(${frame * 0.6}deg)`}}>
          <circle cx={114} cy={114} r={106} fill="none" stroke="rgba(234,181,96,0.45)" strokeWidth={2} strokeDasharray="4 16" strokeLinecap="round" />
        </svg>
        <div dir="rtl" lang="ar" style={{fontFamily: F.arabic, fontWeight: 700, fontSize: 124, lineHeight: 1.3, ...goldText, textShadow: '0 0 36px rgba(240,176,90,0.5)'}}>
          {scene.glyph}
        </div>
      </div>
      <div
        style={{
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 172,
          lineHeight: 1.0,
          ...goldText,
          textShadow: '0 0 70px rgba(240,176,90,0.4), 0 24px 70px rgba(0,0,0,0.6)',
          opacity: frame >= brandF ? 1 : 0.15,
          transform: `scale(${0.8 + 0.2 * brandS}) translateY(${Math.sin(frame / 30) * 4}px)`,
        }}
      >
        {scene.brand}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          marginTop: 30,
          opacity: interpolate(frame - brandF - 8, [0, 12], [0, 1], clamp),
        }}
      >
        <Rule width={90} />
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 34, letterSpacing: '0.24em', textTransform: 'uppercase', color: C.goldBright}}>
          {scene.tagline}
        </div>
        <Rule width={90} />
      </div>
    </Content>
  );
};

// 11. APP -------------------------------------------------------------------
const AppScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = spring({frame: Math.max(0, frame - 1), fps, config: {damping: 17, mass: 0.8, stiffness: 140}});
  const features = scene.features ?? [];
  const fFrames = features.map((f) => cueFrame(timing, f.cue, timing.voStart + 1.5));
  const ringC = 2 * Math.PI * 27;
  const ringP = interpolate(frame, [0, Math.round(timing.durationInFrames * 0.85)], [0.08, 0.9], clamp);
  const sweep = ((frame % 100) / 100) * 1200 - 300;

  return (
    <Content top={150} height={940}>
      <div
        style={{
          position: 'relative',
          width: 820,
          borderRadius: 62,
          padding: '44px 54px 46px',
          background: 'linear-gradient(170deg, #191620 0%, #0C0A11 100%)',
          border: `1.5px solid ${C.panelLine}`,
          boxShadow: '0 50px 120px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.08)',
          overflow: 'hidden',
          opacity: interpolate(frame, [0, 8], [0, 1], clamp),
          transform: `translateY(${(1 - card) * 44 + Math.sin(frame / 34) * 4}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: 220,
            background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,234,200,0.07), rgba(255,255,255,0))',
            transform: `translateX(${sweep}px) skewX(-14deg)`,
          }}
        />
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 24, letterSpacing: '0.26em', color: C.gold}}>WORD OF THE DAY</div>
          <div style={{position: 'relative', width: 64, height: 64}}>
            <svg width={64} height={64} viewBox="0 0 64 64">
              <circle cx={32} cy={32} r={27} fill="none" stroke="rgba(246,235,220,0.14)" strokeWidth={4} />
              <circle
                cx={32}
                cy={32}
                r={27}
                fill="none"
                stroke={C.gold}
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringC * (1 - ringP)}
                transform="rotate(-90 32 32)"
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: F.sans,
                fontWeight: 600,
                fontSize: 22,
                color: C.cream,
              }}
            >
              60
            </div>
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: 14}}>
          <div
            dir="rtl"
            lang="ar"
            style={{
              fontFamily: F.arabic,
              fontWeight: 700,
              fontSize: 164,
              lineHeight: 1.25,
              ...goldText,
              textShadow: '0 0 54px rgba(240,176,90,0.4)',
            }}
          >
            {scene.arabic}
          </div>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: '0.06em', color: C.creamDim, marginTop: -6}}>
            <span>wal-</span>
            <span style={{color: C.goldBright}}>LAH</span>
            <span>-hee</span>
          </div>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: C.cream, marginTop: 12, lineHeight: 1.05}}>
            {scene.english}
          </div>
        </div>
        <div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 32}}>
          {features.map((f, i) => {
            const sp = spring({frame: Math.max(0, frame - fFrames[i]), fps, config: {damping: 12, mass: 0.6, stiffness: 170}});
            const op = interpolate(frame - fFrames[i], [0, 4], [0, 1], clamp);
            return (
              <div
                key={f.cue}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '16px 26px',
                  borderRadius: 999,
                  border: '1.5px solid rgba(234,181,96,0.42)',
                  background: 'rgba(234,181,96,0.1)',
                  fontFamily: F.sans,
                  fontWeight: 600,
                  fontSize: 30,
                  color: C.cream,
                  opacity: op,
                  transform: `scale(${0.7 + 0.3 * sp})`,
                  whiteSpace: 'nowrap',
                }}
              >
                <svg width={26} height={26} viewBox="0 0 26 26">
                  <circle cx={13} cy={13} r={12} fill={C.gold} />
                  <path d="M7.5 13.5 L11.5 17 L18.5 9.5" fill="none" stroke="#1A130D" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {f.label}
              </div>
            );
          })}
        </div>
      </div>
    </Content>
  );
};

// 12. CTA -------------------------------------------------------------------
const CtaScene: React.FC<SceneProps> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const word = scene.word ?? 'WALLAHI';
  const typeF = cueFrame(timing, 'WALLAHI', timing.voStart + 0.1);
  const sendF = cueFrame(timing, 'send', timing.voStart + 1.0);
  const linkF = cueFrame(timing, 'link', timing.voStart + 1.2);
  const typed = Math.max(0, Math.min(word.length, Math.floor((frame - typeF + 1) / 3)));
  const complete = typed >= word.length;
  const boxIn = spring({frame: Math.max(0, frame - 1), fps, config: {damping: 16, mass: 0.8, stiffness: 140}});
  const sendPulse = complete ? 1 + 0.12 * Math.max(0, Math.sin(Math.min(1, (frame - (typeF + word.length * 3)) / 14) * Math.PI)) : 1;
  const hintIn = spring({frame: Math.max(0, frame - (sendF - 6)), fps, config: {damping: 16, mass: 0.7, stiffness: 150}});
  const pillIn = spring({frame: Math.max(0, frame - linkF), fps, config: {damping: 13, mass: 0.6, stiffness: 170}});
  const caret = Math.floor(frame / 8) % 2 === 0;

  return (
    <Content top={200} height={880}>
      <div
        style={{
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 58,
          color: C.creamDim,
          marginBottom: 40,
          opacity: 0.9,
        }}
      >
        Daily Arabic
      </div>
      <div
        style={{
          width: 900,
          height: 122,
          borderRadius: 61,
          border: `1.5px solid ${complete ? 'rgba(234,181,96,0.55)' : C.panelLine}`,
          background: 'rgba(255,246,232,0.055)',
          boxShadow: complete ? '0 0 50px rgba(234,181,96,0.2), 0 30px 70px rgba(0,0,0,0.45)' : '0 30px 70px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '0 20px 0 24px',
          opacity: interpolate(frame, [0, 8], [0, 1], clamp),
          transform: `translateY(${(1 - boxIn) * 40}px)`,
        }}
      >
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: '50%',
            background: 'linear-gradient(140deg, #F2C078, #EE5D45)',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontSize: 30,
            color: '#1A120E',
          }}
        >
          @
        </div>
        <div style={{flex: 1, display: 'flex', alignItems: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 48, color: C.cream, letterSpacing: '0.01em'}}>
          {typed === 0 ? (
            <span style={{color: C.creamFaint, fontWeight: 500}}>{scene.placeholder}</span>
          ) : (
            <>
              <span>{word.slice(0, typed)}</span>
              <span style={{width: 4, height: 52, background: C.gold, marginLeft: 4, opacity: caret ? 0.9 : 0.15}} />
            </>
          )}
        </div>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: '50%',
            background: complete ? `linear-gradient(140deg, ${C.goldBright}, ${C.coral})` : 'rgba(255,246,232,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transform: `scale(${sendPulse})`,
            boxShadow: complete ? '0 0 34px rgba(238,93,69,0.5)' : 'none',
          }}
        >
          <svg width={38} height={38} viewBox="0 0 38 38">
            <path d="M19 31 L19 8 M19 8 L8 19 M19 8 L30 19" fill="none" stroke={complete ? '#1A100C' : C.creamFaint} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div
        style={{
          marginTop: 44,
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 74,
          color: C.cream,
          opacity: hintIn,
          transform: `translateY(${(1 - hintIn) * 22}px)`,
        }}
      >
        {scene.hint}
      </div>
      <div
        style={{
          marginTop: 28,
          opacity: interpolate(frame - linkF, [0, 4], [0, 1], clamp),
          transform: `scale(${0.75 + 0.25 * pillIn})`,
        }}
      >
        <Pill style={{fontSize: 28}}>{scene.pill}</Pill>
      </div>
    </Content>
  );
};

export const V2SceneView: React.FC<SceneProps> = ({scene, timing, first}) => {
  switch (scene.kind) {
    case 'hook':
      return <HookScene scene={scene} timing={timing} first={first} />;
    case 'twist':
      return <TwistScene scene={scene} timing={timing} first={first} />;
    case 'word':
      return <WordScene scene={scene} timing={timing} first={first} />;
    case 'split':
      return <SplitScene scene={scene} timing={timing} first={first} />;
    case 'say':
      return <SayScene scene={scene} timing={timing} first={first} />;
    case 'chat':
      return <ChatScene scene={scene} timing={timing} first={first} />;
    case 'dash':
      return <DashScene scene={scene} timing={timing} first={first} />;
    case 'alarm':
      return <AlarmScene scene={scene} timing={timing} first={first} />;
    case 'closer':
      return <CloserScene scene={scene} timing={timing} first={first} />;
    case 'build':
      return <BuildScene scene={scene} timing={timing} first={first} />;
    case 'app':
      return <AppScene scene={scene} timing={timing} first={first} />;
    case 'cta':
      return <CtaScene scene={scene} timing={timing} first={first} />;
  }
};
