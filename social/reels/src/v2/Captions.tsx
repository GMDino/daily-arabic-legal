import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {StoryTiming} from '../types';
import {clamp} from './anim';
import {v2, v2Fonts} from './illustratedTheme';

type Timed = {w: string; s: number; e: number};

const buildChunks = (timing: StoryTiming): Timed[][] => {
  const words: Timed[] = [];
  timing.scenes.forEach((sc) => {
    const base = sc.from / FPS;
    sc.words.forEach((w, i) => {
      const s = base + w.t;
      const nextT = sc.words[i + 1]?.t ?? sc.voEnd;
      const e = base + Math.max(w.t + Math.min(w.d, 0.6), Math.min(nextT, w.t + 0.45));
      words.push({w: w.w, s, e});
    });
  });
  const chunks: Timed[][] = [];
  let cur: Timed[] = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (cur.length > 0) {
      const gap = word.s - cur[cur.length - 1].e;
      const span = word.e - cur[0].s;
      const prevEnds = /[.,:;?!]$/.test(cur[cur.length - 1].w);
      if (gap > 0.55 || cur.length >= 3 || span > 1.55 || prevEnds) {
        chunks.push(cur);
        cur = [];
      }
    }
    cur.push(word);
  }
  if (cur.length) chunks.push(cur);
  return chunks;
};

const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

export const Captions: React.FC<{timing: StoryTiming}> = ({timing}) => {
  const frame = useCurrentFrame();
  const chunks = useMemo(() => buildChunks(timing), [timing]);
  const t = frame / FPS;
  const chunk = chunks.find((c) => t >= c[0].s - 0.04 && t <= c[c.length - 1].e + 0.14);
  if (!chunk) return null;
  const activeIndex = chunk.reduce((acc, w, i) => (t >= w.s - 0.02 ? i : acc), -1);
  const sinceStart = frame - Math.round(chunk[0].s * FPS);
  const intro = clamp(sinceStart / 4);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1536,
          display: 'flex',
          justifyContent: 'center',
          opacity: intro,
          transform: `translateY(${(1 - intro) * 14}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'baseline',
            gap: '4px 16px',
            maxWidth: 960,
            background: 'rgba(9, 17, 25, 0.66)',
            border: '2px solid rgba(255, 243, 223, 0.16)',
            borderRadius: 28,
            padding: '16px 34px 18px',
            boxShadow: '0 14px 30px rgba(5, 12, 18, 0.28)',
          }}
        >
          {chunk.map((w, i) => {
            const spoken = t >= w.s - 0.02;
            const isActive = i === activeIndex;
            const arabic = isArabic(w.w);
            return (
              <span
                key={`${w.w}-${i}`}
                dir={arabic ? 'rtl' : 'ltr'}
                lang={arabic ? 'ar' : 'en'}
                style={{
                  fontFamily: arabic ? v2Fonts.arabic : v2Fonts.body,
                  fontWeight: 800,
                  fontSize: arabic ? 58 : 46,
                  lineHeight: 1.25,
                  letterSpacing: arabic ? 0 : '-0.01em',
                  color: isActive ? v2.gold : spoken ? v2.cream : 'rgba(255, 243, 223, 0.5)',
                  transform: `scale(${isActive ? 1.06 : 1})`,
                  display: 'inline-block',
                  textShadow: '0 2px 0 rgba(0,0,0,0.25)',
                }}
              >
                {w.w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const WatermarkLayer: React.FC<{timing: StoryTiming; scenes: Array<{art: string}>}> = ({timing, scenes}) => {
  const frame = useCurrentFrame();
  const active = timing.scenes.findIndex((s) => frame >= s.from && frame < s.from + s.durationInFrames);
  const art = scenes[Math.max(active, 0)]?.art ?? '';
  const light = art === 'shadda';
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1432,
        textAlign: 'center',
        fontFamily: v2Fonts.mono,
        fontWeight: 600,
        fontSize: 30,
        letterSpacing: '0.1em',
        color: light ? v2.ink : v2.cream,
        opacity: light ? 0.42 : 0.5,
        textShadow: light ? 'none' : '0 2px 0 rgba(6, 14, 22, 0.4)',
      }}
    >
      @dailyarabicapp
    </div>
  );
};
