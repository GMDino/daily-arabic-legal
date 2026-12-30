import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Kicker} from '../components/BrandFrame';
import {fitArabic} from '../components/arabic';
import {colors, fonts, SAFE_X} from '../theme';
import {cueFrame, cueSeconds, normalizeWord} from '../timing';
import {
  NumCtaScene,
  NumGridScene,
  NumHookScene,
  NumMorphScene,
  NumPayoffScene,
  NumRouteScene,
  NumWordScene,
} from './NumeralScenes';
import {
  ChainSceneData,
  ChainWord,
  ContrastSceneData,
  ContrastSide,
  CtaSceneData,
  ExampleSceneData,
  HookSceneData,
  LockscreenSceneData,
  OriginSceneData,
  PayoffSceneData,
  PatternSceneData,
  PieceSceneData,
  QuoteSceneData,
  RootSceneData,
  SceneTiming,
  StorySceneData,
  TeaserSceneData,
  WordSceneData,
} from '../types';

type SceneProps<T extends StorySceneData> = {scene: T; timing: SceneTiming};

const HEROW = 944;

const Center: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: `180px ${SAFE_X - 20}px 340px`,
    }}
  >
    {children}
  </AbsoluteFill>
);

const usePop = (delay: number, from = 0.78) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - delay;
  const s = spring({frame: Math.max(0, f), fps, config: {damping: 11, mass: 0.6, stiffness: 170}});
  const opacity = interpolate(f, [0, 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scale = f < 0 ? from : from + (1 - from) * s;
  return {opacity, transform: `scale(${scale})`};
};

const useRise = (delay: number, distance = 48) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - delay;
  const s = spring({frame: Math.max(0, f), fps, config: {damping: 200, mass: 1, stiffness: 120}});
  const opacity = interpolate(f, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {opacity, transform: `translateY(${(1 - s) * distance}px)`};
};

const Halo: React.FC<{size: number}> = ({size}) => {
  const frame = useCurrentFrame();
  const pulse = Math.sin(frame / 14) * 0.5 + 0.5;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: '50%',
        background:
          'radial-gradient(circle, rgba(232,84,63,0.22) 0%, rgba(232,84,63,0.08) 45%, rgba(232,84,63,0) 70%)',
        transform: `scale(${0.9 + pulse * 0.18})`,
      }}
    />
  );
};

const ArabicWord: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({
  children,
  size,
  color = colors.ink,
  style,
}) => (
  <div
    dir="rtl"
    lang="ar"
    style={{
      fontFamily: fonts.arabic,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.5,
      color,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

const Translit: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 50, color: colors.coral, ...style}}>{children}</div>
);

const EnglishLine: React.FC<{children: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({
  children,
  size = 90,
  style,
}) => (
  <div
    style={{
      fontFamily: fonts.latin,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: '-0.025em',
      color: colors.ink,
      ...style,
    }}
  >
    {children}
  </div>
);

const Underline: React.FC<{delay: number; thickness?: number}> = ({delay, thickness = 10}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: -6,
        height: thickness,
        borderRadius: 999,
        backgroundColor: colors.coral,
        transformOrigin: 'left center',
        transform: `scaleX(${p})`,
      }}
    />
  );
};

const PiecePill: React.FC<{piece: {arabic: string; english: string}; delay: number}> = ({piece, delay}) => {
  const pop = usePop(delay, 0.7);
  return (
    <div
      style={{
        ...pop,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        marginTop: 22,
        padding: '12px 38px',
        borderRadius: 999,
        backgroundColor: colors.coral,
        boxShadow: '0 20px 44px rgba(232, 84, 63, 0.26)',
      }}
    >
      <span style={{fontFamily: fonts.latin, fontWeight: 700, fontSize: 44, color: colors.cream}}>+</span>
      <span
        dir="rtl"
        lang="ar"
        style={{fontFamily: fonts.arabic, fontWeight: 700, fontSize: 60, lineHeight: 1.45, color: colors.cream}}
      >
        {piece.arabic}
      </span>
      <span style={{fontFamily: fonts.latin, fontWeight: 700, fontSize: 42, color: colors.cream}}>= {piece.english}</span>
    </div>
  );
};

const Slots: React.FC<{slots: string[]; lit: number; popIndex?: number; popDelay?: number}> = ({
  slots,
  lit,
  popIndex,
  popDelay = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', gap: 12, marginTop: 24}}>
      {slots.map((slot, i) => {
        const on = i < lit;
        const isNew = i === popIndex;
        let scale = 1;
        if (isNew) {
          const f = frame - popDelay;
          const sp = spring({frame: Math.max(0, f), fps, config: {damping: 10, mass: 0.5, stiffness: 200}});
          scale = f < 0 ? 0.8 : 0.8 + 0.2 * sp;
        }
        return (
          <div
            key={slot}
            style={{
              transform: `scale(${scale})`,
              padding: '9px 20px',
              borderRadius: 14,
              border: `2px solid ${on ? colors.coral : 'rgba(43,32,27,0.15)'}`,
              backgroundColor: on ? colors.coral : 'transparent',
              color: on ? colors.cream : colors.inkFaint,
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: '0.12em',
            }}
          >
            {slot}
          </div>
        );
      })}
    </div>
  );
};

const Countdown: React.FC<{label: string; startFrame: number; endFrame: number}> = ({label, startFrame, endFrame}) => {
  const frame = useCurrentFrame();
  const remaining = interpolate(frame, [startFrame, endFrame], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div style={{marginTop: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <div
        style={{
          fontFamily: fonts.latin,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: '0.2em',
          color: colors.coral,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div style={{width: 560, height: 6, borderRadius: 999, backgroundColor: 'rgba(43,32,27,0.12)', overflow: 'hidden'}}>
        <div style={{width: `${remaining * 100}%`, height: '100%', backgroundColor: colors.coral}} />
      </div>
    </div>
  );
};

const TeaserWord: React.FC<{word: {arabic: string; cue?: string}; delay: number; index: number; active: boolean}> = ({
  word,
  delay,
  index,
  active,
}) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay, 0.7);
  const bob = Math.sin(frame / 14 + index * 1.3) * 5;
  return (
    <div style={{opacity: pop.opacity, transform: `${pop.transform} translateY(${bob}px)`}}>
      <ArabicWord
        size={fitArabic(word.arabic, 176, HEROW)}
        color={colors.ink}
        style={{
          transform: `scale(${active ? 1.05 : 1})`,
          lineHeight: 1.3,
          textShadow: active ? '0 12px 34px rgba(232, 84, 63, 0.26)' : undefined,
        }}
      >
        {word.arabic}
      </ArabicWord>
    </div>
  );
};

export const TeaserScene: React.FC<SceneProps<TeaserSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const emphasisAt = cueFrame(timing.words, scene.emphasis, timing.voStart + 1.6);
  const active = scene.words.length ? Math.floor(frame / 24) % scene.words.length : -1;

  return (
    <Center>
      {scene.pill ? <Kicker>{scene.pill}</Kicker> : null}
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, marginTop: 10}}>
        {scene.words.map((word, i) => (
          <TeaserWord
            key={word.arabic}
            word={word}
            index={i}
            active={i === active}
            delay={cueFrame(timing.words, word.cue, timing.voStart + i * 0.35)}
          />
        ))}
      </div>
      <div style={{position: 'relative', display: 'inline-block', marginTop: 30}}>
        <EnglishLine size={86}>{scene.line}</EnglishLine>
        <Underline delay={emphasisAt} thickness={11} />
      </div>
    </Center>
  );
};

export const HookScene: React.FC<SceneProps<HookSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const emphasisAt = cueFrame(timing.words, scene.emphasis, timing.voStart + 1.6);
  const breath = 1 + Math.sin(frame / 18) * 0.012;
  const lineBump = 1 + interpolate(frame - emphasisAt, [0, 4, 12], [0, 0.04, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Center>
      {scene.pill ? <Kicker>{scene.pill}</Kicker> : null}
      <div
        style={{
          position: 'relative',
          display: 'inline-block',
          fontFamily: fonts.latin,
          fontWeight: 700,
          fontSize: 68,
          lineHeight: 1.14,
          letterSpacing: '-0.035em',
          color: colors.ink,
          maxWidth: 900,
          transform: `scale(${lineBump})`,
        }}
      >
        {scene.question}
        <Underline delay={emphasisAt} thickness={11} />
      </div>
      <div style={{position: 'relative', marginTop: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Halo size={760} />
        <ArabicWord size={fitArabic(scene.arabic, 330, HEROW)} color={colors.ink} style={{transform: `scale(${breath})`}}>
          {scene.arabic}
        </ArabicWord>
      </div>
      {scene.transliteration ? <Translit style={{marginTop: -4}}>{scene.transliteration}</Translit> : null}
    </Center>
  );
};

export const WordScene: React.FC<SceneProps<WordSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const syllables = scene.syllables ?? [];
  const syllableCue = scene.syllableCue;
  const token = syllableCue
    ? timing.words.find((w) => normalizeWord(w.w) === normalizeWord(syllableCue))
    : undefined;
  const startSec = token ? token.t : timing.voStart + 0.2;
  const spanSec = token ? token.d : Math.max(0.7, timing.voEnd - timing.voStart - 0.3);
  const chipStart = Math.round(startSec * fps) + 1;
  const chipStep = (spanSec * fps) / Math.max(1, syllables.length);
  const breakFrame = scene.breakAt
    ? cueFrame(timing.words, scene.breakAt, timing.voStart + 2.2)
    : Number.POSITIVE_INFINITY;
  const wordPop = usePop(2);
  const englishAt = cueFrame(timing.words, scene.englishCue, timing.voStart + 0.5);
  const englishRise = useRise(englishAt);
  const voEndFrame = Math.round(timing.voEnd * fps);

  return (
    <Center>
      {scene.pill ? <Kicker>{scene.pill}</Kicker> : null}
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Halo size={700} />
        <div style={wordPop}>
          <ArabicWord size={fitArabic(scene.arabic, 310, HEROW)}>{scene.arabic}</ArabicWord>
        </div>
      </div>
      {scene.transliteration ? <Translit style={{marginTop: -4}}>{scene.transliteration}</Translit> : null}
      {syllables.length > 0 ? (
        <div style={{display: 'flex', flexDirection: 'row', gap: 12, marginTop: 38}}>
          {syllables.map((syllable, i) => {
            const f = frame - (chipStart + i * chipStep);
            if (f < 0) {
              return <div key={i} style={{width: 8, height: 8}} />;
            }
            const sp = spring({frame: f, fps, config: {damping: 12, mass: 0.5, stiffness: 180}});
            const fall = Math.max(0, frame - breakFrame);
            const fallProgress = Math.min(1, fall / 16);
            const y = fallProgress * (150 + i * 34);
            const rot = fallProgress * (i % 2 === 0 ? -1 : 1) * (12 + i * 7);
            const opacity = Math.min(1, f / 3) * (1 - fallProgress);
            return (
              <div
                key={syllable}
                style={{
                  opacity,
                  transform: `translateY(${y}px) rotate(${rot}deg) scale(${0.6 + 0.4 * sp})`,
                  padding: '10px 24px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.82)',
                  border: `2px solid ${colors.coralBorder}`,
                  fontFamily: fonts.latin,
                  fontWeight: 600,
                  fontSize: 44,
                  color: colors.ink,
                }}
              >
                {syllable}
              </div>
            );
          })}
        </div>
      ) : null}
      {scene.note ? <Countdown label={scene.note} startFrame={0} endFrame={voEndFrame} /> : null}
      {scene.english ? (
        <div style={{...englishRise, marginTop: 26}}>
          <EnglishLine size={86}>{scene.english}</EnglishLine>
        </div>
      ) : null}
    </Center>
  );
};

const RootLetter: React.FC<{letter: {arabic: string; name: string; cue: string}; delay: number}> = ({
  letter,
  delay,
}) => {
  const pop = usePop(delay, 0.5);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={pop}>
        <span
          dir="rtl"
          lang="ar"
          style={{fontFamily: fonts.arabic, fontWeight: 700, fontSize: 250, lineHeight: 1.35, color: colors.ink}}
        >
          {letter.arabic}
        </span>
      </div>
      <div style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 42, color: colors.coral, marginTop: -10}}>
        {letter.name}
      </div>
    </div>
  );
};

export const RootScene: React.FC<SceneProps<RootSceneData>> = ({scene, timing}) => {
  const lastCue = scene.letters[scene.letters.length - 1]?.cue;
  const fallback = cueSeconds(timing.words, lastCue, timing.voStart + 1.2) + 0.45;
  const englishAt = Math.round(cueSeconds(timing.words, scene.englishCue, fallback) * 30);
  const englishRise = useRise(englishAt);

  return (
    <Center>
      <div dir="rtl" style={{display: 'flex', flexDirection: 'row', gap: 40, marginTop: 10}}>
        {scene.letters.map((letter) => (
          <RootLetter
            key={letter.arabic}
            letter={letter}
            delay={cueFrame(timing.words, letter.cue, timing.voStart + 0.3)}
          />
        ))}
      </div>
      <div style={{...englishRise, marginTop: 26}}>
        <EnglishLine size={92}>{scene.english}</EnglishLine>
      </div>
    </Center>
  );
};

export const LockscreenScene: React.FC<SceneProps<LockscreenSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = scene.words;
  const revealAt = words.map((w, i) =>
    i === 0 ? 0 : cueFrame(timing.words, w.cue, timing.voStart + 0.9 * i),
  );
  let active = 0;
  for (let i = 0; i < words.length; i++) {
    if (frame >= revealAt[i]) {
      active = i;
    }
  }
  const sinceSwap = active === 0 ? Math.max(0, frame - 6) : Math.max(0, frame - revealAt[active]);
  const wordPop = spring({frame: sinceSwap, fps, config: {damping: 10, mass: 0.5, stiffness: 190}});
  const wordScale = 0.82 + 0.18 * wordPop;
  const wordLift = (1 - wordPop) * 26;

  const phoneIn = spring({frame, fps, config: {damping: 15, mass: 0.9, stiffness: 95}});
  const phoneY = (1 - phoneIn) * 300 + Math.sin(frame / 19) * 5;
  const phoneRot = (1 - phoneIn) * 5 + Math.sin(frame / 27) * 0.7;
  const wake = active === 0 ? 0 : Math.exp(-sinceSwap / 5) * 0.3;
  const glow = Math.sin(frame / 12) * 0.5 + 0.5;
  const word = words[active];

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 200,
        textAlign: 'center',
      }}
    >
      <div style={{opacity: Math.min(1, frame / 5)}}>
        <Kicker>{scene.pill ?? 'On your lock screen'}</Kicker>
      </div>
      <div
        style={{
          position: 'relative',
          transform: `translateY(${phoneY}px) rotate(${phoneRot}deg)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '46%',
            width: 760,
            height: 760,
            marginLeft: -380,
            marginTop: -380,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(232,84,63,0.22), rgba(232,84,63,0) 68%)',
            transform: `scale(${0.86 + glow * 0.24})`,
          }}
        />
        <div
          style={{
            position: 'relative',
            width: 510,
            height: 1040,
            padding: 12,
            borderRadius: 78,
            background: 'linear-gradient(155deg, #2a2220 0%, #120f0e 55%, #241a18 100%)',
            boxShadow: '0 48px 100px rgba(43,32,27,0.42), inset 0 0 0 2px rgba(255,255,255,0.07)',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 66,
              overflow: 'hidden',
              background: 'linear-gradient(165deg, #201d3c 0%, #3a2545 52%, #5c2b39 100%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              paddingTop: 54,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '-20%',
                top: '-14%',
                width: '80%',
                height: '42%',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(232,84,63,0.45), rgba(232,84,63,0) 70%)',
                transform: `translate(${Math.sin(frame / 24) * 30}px, ${Math.cos(frame / 21) * 20}px)`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: '-24%',
                bottom: '-10%',
                width: '90%',
                height: '44%',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(126,108,255,0.36), rgba(126,108,255,0) 70%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(circle at 50% 46%, rgba(255,255,255,0.95), rgba(255,255,255,0) 60%)',
                opacity: wake,
              }}
            />
            <div
              style={{
                fontFamily: fonts.latin,
                fontWeight: 700,
                fontSize: 128,
                lineHeight: 1,
                letterSpacing: '-0.03em',
                color: 'rgba(255,255,255,0.96)',
              }}
            >
              {scene.clock ?? '9:41'}
            </div>
            <div
              style={{
                fontFamily: fonts.latin,
                fontWeight: 600,
                fontSize: 26,
                letterSpacing: '0.02em',
                color: 'rgba(255,255,255,0.62)',
                marginTop: 6,
              }}
            >
              {scene.date ?? 'Monday, December 29'}
            </div>
            <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
              <div
                style={{
                  width: 424,
                  padding: '22px 26px 24px',
                  borderRadius: 36,
                  backgroundColor: colors.cream,
                  boxShadow: '0 24px 50px rgba(0,0,0,0.32)',
                  textAlign: 'left',
                  transform: `scale(${wordScale}) translateY(${wordLift}px)`,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <div style={{width: 13, height: 13, borderRadius: 999, backgroundColor: colors.coral}} />
                  <span
                    style={{
                      fontFamily: fonts.latin,
                      fontWeight: 700,
                      fontSize: 19,
                      letterSpacing: '0.18em',
                      color: colors.coral,
                    }}
                  >
                    {scene.widgetLabel ?? 'DAILY ARABIC'}
                  </span>
                </div>
                <div
                  style={{
                    height: 224,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                  }}
                >
                  <div
                    dir="rtl"
                    lang="ar"
                    style={{
                      fontFamily: fonts.arabic,
                      fontWeight: 700,
                      fontSize: fitArabic(word.arabic, 110, 350),
                      lineHeight: 1.45,
                      color: colors.ink,
                    }}
                  >
                    {word.arabic}
                  </div>
                  {word.transliteration ? (
                    <div
                      style={{
                        fontFamily: fonts.latin,
                        fontWeight: 600,
                        fontSize: 30,
                        color: colors.coral,
                        marginTop: -6,
                      }}
                    >
                      {word.transliteration}
                    </div>
                  ) : null}
                  {word.english ? (
                    <div
                      style={{
                        fontFamily: fonts.latin,
                        fontWeight: 500,
                        fontSize: 30,
                        color: colors.inkSoft,
                        marginTop: 2,
                      }}
                    >
                      {word.english}
                    </div>
                  ) : null}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '2px solid rgba(43,32,27,0.08)',
                    paddingTop: 14,
                  }}
                >
                  <span style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 19, color: colors.inkFaint}}>
                    WORD OF THE DAY
                  </span>
                  <span style={{fontFamily: fonts.latin, fontWeight: 700, fontSize: 19, color: colors.coral}}>
                    #{active + 1}
                  </span>
                </div>
              </div>
            </div>
            {scene.hint ? (
              <div
                style={{
                  padding: '12px 28px',
                  borderRadius: 999,
                  border: '1.5px solid rgba(255,255,255,0.24)',
                  fontFamily: fonts.latin,
                  fontWeight: 600,
                  fontSize: 22,
                  color: 'rgba(255,255,255,0.62)',
                  marginBottom: 40,
                }}
              >
                {scene.hint}
              </div>
            ) : (
              <div style={{height: 30}} />
            )}
            <div
              style={{
                position: 'absolute',
                bottom: 16,
                left: '50%',
                width: 136,
                height: 6,
                marginLeft: -68,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.34)',
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PatternScene: React.FC<SceneProps<PatternSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const pieceAt = cueFrame(timing.words, scene.pieceCue, timing.voStart + 0.9);
  const englishAt = cueFrame(timing.words, scene.englishCue, timing.voStart + 1.8);
  const wordPop = usePop(2);
  const englishRise = useRise(englishAt);
  const bob = Math.sin(frame / 7) * 7;

  return (
    <Center>
      {scene.pill ? <Kicker>{scene.pill}</Kicker> : null}
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <span
          dir="rtl"
          lang="ar"
          style={{fontFamily: fonts.arabic, fontWeight: 700, fontSize: 96, lineHeight: 1.6, color: colors.inkSoft}}
        >
          {scene.root}
        </span>
        <span style={{fontFamily: fonts.latin, fontSize: 56, color: colors.coral, transform: `translateY(${bob}px)`}}>
          ↓
        </span>
      </div>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2}}>
        <Halo size={680} />
        <div style={wordPop}>
          <ArabicWord size={fitArabic(scene.arabic, 300, HEROW)}>{scene.arabic}</ArabicWord>
        </div>
      </div>
      {scene.transliteration ? <Translit style={{marginTop: -4}}>{scene.transliteration}</Translit> : null}
      <PiecePill piece={scene.piece} delay={pieceAt} />
      <div style={{...englishRise, marginTop: 18}}>
        <EnglishLine size={86}>{scene.english}</EnglishLine>
      </div>
      {scene.slots ? (
        <Slots
          slots={scene.slots}
          lit={scene.lit ?? 1}
          popIndex={(scene.lit ?? 1) - 1}
          popDelay={Math.max(0, pieceAt - 2)}
        />
      ) : null}
    </Center>
  );
};

export const PieceScene: React.FC<SceneProps<PieceSceneData>> = ({scene, timing}) => {
  const pieceAt = Math.round(timing.voStart * 30) + 6;
  const englishAt = cueFrame(timing.words, scene.englishCue, timing.voStart + 1.3);
  const wordPop = usePop(2, 0.78);
  const englishRise = useRise(englishAt);

  return (
    <Center>
      {scene.pill ? <Kicker>{scene.pill}</Kicker> : null}
      <div style={{marginTop: 2, opacity: 0.7}}>
        <ArabicWord size={82} color={colors.inkFaint}>
          {scene.previous.arabic}
        </ArabicWord>
      </div>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2}}>
        <Halo size={700} />
        <div style={wordPop}>
          <ArabicWord size={fitArabic(scene.arabic, 300, HEROW)}>{scene.arabic}</ArabicWord>
        </div>
      </div>
      {scene.transliteration ? <Translit style={{marginTop: -4}}>{scene.transliteration}</Translit> : null}
      <PiecePill piece={scene.piece} delay={pieceAt} />
      <div style={{...englishRise, marginTop: 16}}>
        <EnglishLine size={86}>{scene.english}</EnglishLine>
      </div>
      {scene.slots ? (
        <Slots
          slots={scene.slots}
          lit={scene.lit ?? 2}
          popIndex={(scene.lit ?? 2) - 1}
          popDelay={pieceAt + 4}
        />
      ) : null}
    </Center>
  );
};

const ChainCard: React.FC<{word: ChainWord; landed: boolean; delay: number; seed: number}> = ({
  word,
  landed,
  delay,
  seed,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - delay;
  const on = landed && f >= 0;
  const sp = spring({frame: Math.max(0, f), fps, config: {damping: 10, mass: 0.55, stiffness: 190}});
  const waiting = 0.85 + 0.25 * Math.sin(frame / 9 + seed);
  return (
    <div
      style={{
        width: 212,
        height: 146,
        borderRadius: 26,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${on ? 0.72 + 0.28 * sp : 1})`,
        backgroundColor: on ? colors.coral : 'rgba(255,255,255,0.42)',
        border: on ? `3px solid ${colors.coral}` : '3px dashed rgba(232, 84, 63, 0.34)',
        boxShadow: on ? '0 18px 38px rgba(232, 84, 63, 0.24)' : undefined,
      }}
    >
      {on ? (
        <>
          <span
            dir="rtl"
            lang="ar"
            style={{
              fontFamily: fonts.arabic,
              fontWeight: 700,
              fontSize: 46,
              lineHeight: 1.35,
              color: colors.cream,
              whiteSpace: 'nowrap',
            }}
          >
            {word.arabic}
          </span>
          <span
            style={{
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: 'rgba(255, 248, 240, 0.92)',
              whiteSpace: 'nowrap',
            }}
          >
            {word.gloss}
          </span>
        </>
      ) : (
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 999,
            backgroundColor: 'rgba(232, 84, 63, 0.36)',
            transform: `scale(${waiting})`,
          }}
        />
      )}
    </div>
  );
};

export const ChainScene: React.FC<SceneProps<ChainSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const patternAt = cueFrame(timing.words, scene.patternCue, timing.voStart + 0.25);
  const patternPop = usePop(patternAt, 0.8);
  const englishAt = cueFrame(timing.words, scene.englishCue, timing.voStart + 0.9);
  const englishRise = useRise(englishAt);
  const wordPop = usePop(2, 0.8);
  const breath = 1 + Math.sin(frame / 17) * 0.012;
  const landed = Math.max(0, Math.min(scene.words.length, scene.landed));
  const popAt = (i: number) => {
    if (i !== landed - 1) return -999;
    if (scene.popOnCue) return cueFrame(timing.words, scene.popOnCue, timing.voStart + 1.0);
    return 5 + i * 4;
  };
  const stampAt = cueFrame(timing.words, scene.stampCue, timing.voStart + 1.6);
  const stampF = frame - stampAt;
  const stampSpring = spring({frame: Math.max(0, stampF), fps, config: {damping: 9, mass: 0.6, stiffness: 180}});
  const stampScale = stampF < 0 ? 1.7 : 1.7 - 0.7 * stampSpring;
  const stampOpacity = interpolate(stampF, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shake = scene.stamp && stampF >= 0 ? Math.sin(stampF * 1.6) * Math.exp(-stampF / 6) * 7 : 0;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: `150px ${SAFE_X - 20}px 330px`,
      }}
    >
      {scene.kicker ? <Kicker>{scene.kicker}</Kicker> : null}
      {scene.pattern ? (
        <div
          style={{
            ...patternPop,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            padding: '8px 36px 10px',
            borderRadius: 999,
            backgroundColor: colors.coralTint,
            border: `2px solid ${colors.coralBorder}`,
          }}
        >
          <span
            dir="rtl"
            lang="ar"
            style={{fontFamily: fonts.arabic, fontWeight: 700, fontSize: 58, lineHeight: 1.5, color: colors.coral}}
          >
            {scene.pattern.arabic}
          </span>
          {scene.pattern.translit ? (
            <span style={{fontFamily: fonts.latin, fontWeight: 700, fontSize: 36, color: colors.coral}}>
              {scene.pattern.translit}
            </span>
          ) : null}
          {scene.pattern.meaning ? (
            <span style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 30, color: colors.inkSoft}}>
              · {scene.pattern.meaning}
            </span>
          ) : null}
        </div>
      ) : null}
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 4}}>
        <Halo size={720} />
        <div style={wordPop}>
          <ArabicWord size={fitArabic(scene.arabic, 300, HEROW)} style={{transform: `scale(${breath}) translateX(${shake}px)`}}>
            {scene.arabic}
          </ArabicWord>
        </div>
      </div>
      {scene.transliteration ? <Translit style={{marginTop: -4}}>{scene.transliteration}</Translit> : null}
      {scene.english ? (
        <div style={{...englishRise, marginTop: 20}}>
          <EnglishLine size={86}>{scene.english}</EnglishLine>
        </div>
      ) : null}
      <div style={{display: 'flex', gap: 14, marginTop: 44}}>
        {scene.words.map((word, i) => (
          <ChainCard key={word.arabic} word={word} landed={i < landed} delay={popAt(i)} seed={i * 1.7} />
        ))}
      </div>
      {scene.stamp ? (
        <div style={{height: 132, marginTop: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {stampF >= 0 ? (
            <div
              style={{
                opacity: stampOpacity,
                transform: `rotate(-4deg) scale(${stampScale})`,
                padding: '16px 42px',
                borderRadius: 24,
                border: `7px solid ${colors.coral}`,
                color: colors.coral,
                fontFamily: fonts.latin,
                fontWeight: 700,
                fontSize: 58,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              }}
            >
              {scene.stamp}
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const PayoffChip: React.FC<{label: string; delay: number}> = ({label, delay}) => {
  const pop = usePop(delay, 0.6);
  return (
    <div
      style={{
        ...pop,
        padding: '14px 28px',
        borderRadius: 18,
        backgroundColor: colors.coral,
        color: colors.cream,
        fontFamily: fonts.latin,
        fontWeight: 700,
        fontSize: 34,
        letterSpacing: '0.1em',
        boxShadow: '0 16px 36px rgba(232, 84, 63, 0.22)',
      }}
    >
      {label}
    </div>
  );
};

export const PayoffScene: React.FC<SceneProps<PayoffSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const stampAt = cueFrame(timing.words, scene.stampCue, timing.voStart + 1.8) + Math.round((scene.stampOffset ?? 0) * fps);
  const wordPop = usePop(2, 0.86);
  const stampF = frame - stampAt;
  const stampSpring = spring({frame: Math.max(0, stampF), fps, config: {damping: 9, mass: 0.6, stiffness: 180}});
  const stampScale = stampF < 0 ? 1.7 : 1.7 - 0.7 * stampSpring;
  const stampOpacity = interpolate(stampF, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shake = stampF >= 0 ? Math.sin(stampF * 1.6) * Math.exp(-stampF / 6) * 7 : 0;

  return (
    <Center>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Halo size={760} />
        <div style={wordPop}>
          <ArabicWord size={fitArabic(scene.arabic, 320, HEROW)} style={{transform: `translateX(${shake}px)`}}>
            {scene.arabic}
          </ArabicWord>
        </div>
      </div>
      {scene.transliteration ? <Translit style={{marginTop: -4}}>{scene.transliteration}</Translit> : null}
      <div style={{display: 'flex', gap: 14, marginTop: 34}}>
        {scene.chips.map((chip, i) => (
          <PayoffChip
            key={chip.label}
            label={chip.label}
            delay={cueFrame(timing.words, chip.cue, timing.voStart + 0.3 + i * 0.5)}
          />
        ))}
      </div>
      <div style={{height: 140, marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {stampF >= 0 ? (
          <div
            style={{
              opacity: stampOpacity,
              transform: `rotate(-4deg) scale(${stampScale})`,
              padding: '18px 46px',
              borderRadius: 24,
              border: `7px solid ${colors.coral}`,
              color: colors.coral,
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 60,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            {scene.stamp}
          </div>
        ) : null}
      </div>
      {scene.english ? (
        <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 84, color: colors.inkSoft}}>
          {scene.english}
        </div>
      ) : null}
    </Center>
  );
};

const QuoteLine: React.FC<{text: string; delay: number; italic?: boolean}> = ({text, delay, italic}) => {
  const rise = useRise(delay, 52);
  return (
    <div
      style={{
        ...rise,
        fontFamily: fonts.serif,
        fontStyle: italic ? 'italic' : 'normal',
        fontSize: 104,
        lineHeight: 1.1,
        letterSpacing: '-0.01em',
        color: colors.ink,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

export const QuoteScene: React.FC<SceneProps<QuoteSceneData>> = ({scene, timing}) => {
  return (
    <Center>
      {scene.arabic ? (
        <div
          dir="rtl"
          lang="ar"
          style={{
            position: 'absolute',
            fontFamily: fonts.arabic,
            fontWeight: 700,
            fontSize: scene.ghostSize ?? 620,
            lineHeight: 1.4,
            color: 'rgba(232,84,63,0.08)',
            transform: 'rotate(-6deg)',
            whiteSpace: 'nowrap',
          }}
        >
          {scene.arabic}
        </div>
      ) : null}
      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        {scene.lines.map((line, i) => {
          const firstWord = scene.cues?.[i] ?? line.split(' ')[0];
          const delay = cueFrame(timing.words, firstWord, timing.voStart + i * 1.1);
          return <QuoteLine key={line} text={line} delay={delay} italic={i % 2 === 1} />;
        })}
      </div>
    </Center>
  );
};

const VerdictBadge: React.FC<{verdict: 'right' | 'wrong'; delay: number}> = ({verdict, delay}) => {
  const pop = usePop(delay, 0.5);
  const right = verdict === 'right';
  return (
    <div
      style={{
        ...pop,
        width: 76,
        height: 76,
        borderRadius: 999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: right ? colors.coral : 'transparent',
        border: right ? 'none' : `5px solid ${colors.coral}`,
        color: right ? colors.cream : colors.coral,
        fontFamily: fonts.latin,
        fontWeight: 700,
        fontSize: 46,
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      {right ? '✓' : '✕'}
    </div>
  );
};

const ContrastRow: React.FC<{side: ContrastSide; delay: number}> = ({side, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - delay;
  const enter = spring({frame: Math.max(0, f), fps, config: {damping: 13, mass: 0.6, stiffness: 160}});
  const opacity = interpolate(f, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const wrong = side.verdict === 'wrong';
  const strike = wrong
    ? interpolate(f, [8, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 0;
  const wordSize = fitArabic(side.arabic, 172, 700);
  return (
    <div
      style={{
        opacity,
        transform: `translateY(${(1 - enter) * 70}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{position: 'relative'}}>
          <ArabicWord size={wordSize} color={wrong ? 'rgba(43,32,27,0.45)' : colors.ink}>
            {side.arabic}
          </ArabicWord>
          {wrong ? (
            <div
              style={{
                position: 'absolute',
                left: -12,
                right: -12,
                top: '51%',
                height: 12,
                borderRadius: 999,
                backgroundColor: colors.coral,
                transformOrigin: 'left center',
                transform: `rotate(-3deg) scaleX(${strike})`,
              }}
            />
          ) : null}
        </div>
        {side.verdict ? <VerdictBadge verdict={side.verdict} delay={delay + 6} /> : null}
      </div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 18, marginTop: -4}}>
        {side.transliteration ? (
          <span style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 42, color: colors.coral}}>
            {side.transliteration}
          </span>
        ) : null}
        <span style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 40, color: colors.inkSoft}}>{side.line}</span>
      </div>
    </div>
  );
};

export const ContrastScene: React.FC<SceneProps<ContrastSceneData>> = ({scene, timing}) => {
  const firstAt = cueFrame(timing.words, scene.first.cue, timing.voStart + 0.15);
  const secondAt = cueFrame(timing.words, scene.second.cue, timing.voStart + 1.6);
  const footerAt = cueFrame(timing.words, scene.footerCue, timing.voStart + 2.6);
  const footerRise = useRise(footerAt, 26);

  return (
    <Center>
      <Kicker>{scene.pill ?? 'Two words'}</Kicker>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48, marginTop: 18}}>
        <ContrastRow side={scene.first} delay={firstAt} />
        <ContrastRow side={scene.second} delay={secondAt} />
      </div>
      {scene.footer ? (
        <div style={{...footerRise, marginTop: 46}}>
          <EnglishLine size={58} style={{color: colors.coral}}>
            {scene.footer}
          </EnglishLine>
        </div>
      ) : null}
    </Center>
  );
};

export const CtaScene: React.FC<SceneProps<CtaSceneData>> = ({scene, timing}) => {
  const line1 = useRise(2);
  const line2 = useRise(8);
  const widgetAt = cueFrame(timing.words, scene.widgetCue, timing.voStart + 0.9);
  const pillAt = cueFrame(timing.words, scene.pillCue, timing.voStart + 2.2);
  const widgetPop = usePop(widgetAt, 0.86);
  const pillPop = usePop(pillAt, 0.8);

  return (
    <Center>
      <div
        style={{
          ...line1,
          fontFamily: fonts.latin,
          fontWeight: 700,
          fontSize: 104,
          letterSpacing: '-0.035em',
          color: colors.ink,
        }}
      >
        {scene.lines[0]}
      </div>
      {scene.lines[1] ? (
        <div
          style={{
            ...line2,
            fontFamily: fonts.serif,
            fontStyle: 'italic',
            fontSize: 116,
            lineHeight: 1.06,
            color: colors.coral,
          }}
        >
          {scene.lines[1]}
        </div>
      ) : null}
      {scene.widget ? (
        <div
          style={{
            ...widgetPop,
            marginTop: 46,
            width: 780,
            padding: '30px 46px 36px',
            borderRadius: 44,
            backgroundColor: 'rgba(255,255,255,0.88)',
            boxShadow: '0 30px 70px rgba(232, 84, 63, 0.16)',
            border: '2px solid rgba(232, 84, 63, 0.14)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 4,
            textAlign: 'left',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <div style={{width: 14, height: 14, borderRadius: 999, backgroundColor: colors.coral}} />
            <span
              style={{fontFamily: fonts.latin, fontWeight: 700, fontSize: 25, letterSpacing: '0.16em', color: colors.coral}}
            >
              {scene.widget.label}
            </span>
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 24}}>
            <span
              dir="rtl"
              lang="ar"
              style={{fontFamily: fonts.arabic, fontWeight: 700, fontSize: 100, lineHeight: 1.55, color: colors.ink}}
            >
              {scene.widget.arabic}
            </span>
            <span style={{fontFamily: fonts.latin, fontWeight: 500, fontSize: 36, color: colors.inkSoft}}>
              {scene.widget.transliteration}
            </span>
          </div>
        </div>
      ) : null}
      <div style={{...pillPop, marginTop: 40}}>
        <div
          style={{
            padding: '24px 62px',
            borderRadius: 999,
            backgroundColor: colors.coral,
            color: colors.cream,
            fontFamily: fonts.latin,
            fontWeight: 700,
            fontSize: 48,
            letterSpacing: '-0.01em',
            boxShadow: '0 18px 40px rgba(232, 84, 63, 0.28)',
          }}
        >
          {scene.pill ?? 'Link in bio'}
        </div>
      </div>
      {scene.handle ? (
        <div
          style={{
            ...pillPop,
            fontFamily: fonts.latin,
            fontWeight: 500,
            fontSize: 34,
            color: colors.inkSoft,
            marginTop: 22,
          }}
        >
          {scene.handle}
        </div>
      ) : null}
    </Center>
  );
};


export const OriginScene: React.FC<SceneProps<OriginSceneData>> = ({scene, timing}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const wordPop = usePop(2, 0.84);
  const englishAt = cueFrame(timing.words, scene.englishCue, timing.voStart + 1.2);
  const englishPop = usePop(englishAt, 0.7);
  const originAt = cueFrame(timing.words, scene.originCue, timing.voStart + 2.4);
  const originRise = useRise(originAt, 40);
  const arrowIn = usePop(Math.round(timing.voStart * fps) + 2, 0.4);
  const bob = Math.sin(frame / 7) * 8;
  const breath = 1 + Math.sin(frame / 16) * 0.014;

  return (
    <Center>
      {scene.pill ? <Kicker>{scene.pill}</Kicker> : null}
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Halo size={640} />
        <div style={wordPop}>
          <ArabicWord size={fitArabic(scene.arabic, 262, HEROW)} style={{transform: `scale(${breath})`}}>
            {scene.arabic}
          </ArabicWord>
        </div>
      </div>
      {scene.transliteration ? <Translit style={{marginTop: -4}}>{scene.transliteration}</Translit> : null}
      <div
        style={{
          ...arrowIn,
          fontFamily: fonts.latin,
          fontSize: 42,
          lineHeight: 1.15,
          color: colors.coral,
          marginTop: 2,
          transform: `translateY(${bob}px)`,
        }}
      >
        ↓
      </div>
      <div style={{...englishPop, position: 'relative', display: 'inline-block', marginTop: 2}}>
        <EnglishLine size={104}>{scene.english}</EnglishLine>
        <Underline delay={englishAt} />
      </div>
      <div
        style={{
          ...originRise,
          marginTop: 28,
          maxWidth: 920,
          padding: '14px 28px',
          borderRadius: 24,
          backgroundColor: 'rgba(255,255,255,0.82)',
          border: `2px solid ${colors.coralBorder}`,
          fontFamily: fonts.serif,
          fontStyle: 'italic',
          fontSize: 38,
          lineHeight: 1.2,
          color: colors.inkSoft,
        }}
      >
        {scene.origin}
      </div>
    </Center>
  );
};

const GlossChip: React.FC<{item: {arabic: string; english: string}; delay: number}> = ({item, delay}) => {
  const pop = usePop(delay, 0.7);
  return (
    <div
      style={{
        ...pop,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '10px 24px 12px',
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.86)',
        border: `2px solid ${colors.coralBorder}`,
        boxShadow: '0 14px 32px rgba(232,84,63,0.12)',
      }}
    >
      <span
        dir="rtl"
        lang="ar"
        style={{fontFamily: fonts.arabic, fontWeight: 700, fontSize: 46, lineHeight: 1.5, color: colors.ink}}
      >
        {item.arabic}
      </span>
      <span style={{fontFamily: fonts.latin, fontWeight: 700, fontSize: 26, color: colors.coral}}>=</span>
      <span style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 30, color: colors.inkSoft}}>{item.english}</span>
    </div>
  );
};

export const ExampleScene: React.FC<SceneProps<ExampleSceneData>> = ({scene, timing}) => {
  const wordRise = useRise(4, 40);
  const translitRise = useRise(12, 30);
  const englishAt = scene.englishCue ? cueFrame(timing.words, scene.englishCue, timing.voStart + 1.8) : 18;
  const englishRise = useRise(englishAt, 30);
  return (
    <Center>
      {scene.pill ? <Kicker>{scene.pill}</Kicker> : null}
      <div style={wordRise}>
        <ArabicWord size={fitArabic(scene.arabic, 160, HEROW)}>{scene.arabic}</ArabicWord>
      </div>
      {scene.transliteration ? (
        <div style={translitRise}>
          <Translit>{scene.transliteration}</Translit>
        </div>
      ) : null}
      {scene.gloss && scene.gloss.length > 0 ? (
        <div style={{display: 'flex', gap: 14, marginTop: 24}}>
          {scene.gloss.map((item, i) => (
            <GlossChip
              key={item.arabic}
              item={item}
              delay={cueFrame(timing.words, item.cue, timing.voStart + 1.4 + i * 0.7)}
            />
          ))}
        </div>
      ) : null}
      {scene.english ? (
        <div style={{...englishRise, marginTop: 20}}>
          <EnglishLine size={78}>{scene.english}</EnglishLine>
        </div>
      ) : null}
    </Center>
  );
};

export const SceneView: React.FC<{scene: StorySceneData; timing: SceneTiming}> = ({scene, timing}) => {
  switch (scene.kind) {
    case 'hook':
      return <HookScene scene={scene} timing={timing} />;
    case 'teaser':
      return <TeaserScene scene={scene} timing={timing} />;
    case 'word':
      return <WordScene scene={scene} timing={timing} />;
    case 'root':
      return <RootScene scene={scene} timing={timing} />;
    case 'lockscreen':
      return <LockscreenScene scene={scene} timing={timing} />;
    case 'pattern':
      return <PatternScene scene={scene} timing={timing} />;
    case 'piece':
      return <PieceScene scene={scene} timing={timing} />;
    case 'chain':
      return <ChainScene scene={scene} timing={timing} />;
    case 'payoff':
      return <PayoffScene scene={scene} timing={timing} />;
    case 'quote':
      return <QuoteScene scene={scene} timing={timing} />;
    case 'contrast':
      return <ContrastScene scene={scene} timing={timing} />;
    case 'cta':
      return <CtaScene scene={scene} timing={timing} />;
    case 'example':
      return <ExampleScene scene={scene} timing={timing} />;
    case 'origin':
      return <OriginScene scene={scene} timing={timing} />;
    case 'num-hook':
      return <NumHookScene scene={scene} timing={timing} />;
    case 'num-grid':
      return <NumGridScene scene={scene} timing={timing} />;
    case 'num-route':
      return <NumRouteScene scene={scene} timing={timing} />;
    case 'num-morph':
      return <NumMorphScene scene={scene} timing={timing} />;
    case 'num-word':
      return <NumWordScene scene={scene} timing={timing} />;
    case 'num-payoff':
      return <NumPayoffScene scene={scene} timing={timing} />;
    case 'num-cta':
      return <NumCtaScene scene={scene} timing={timing} />;
  }
};
