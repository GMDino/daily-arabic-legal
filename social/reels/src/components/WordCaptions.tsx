import React from 'react';
import {useCurrentFrame} from 'remotion';
import {SceneTiming} from '../types';

const MAX_WORDS = 4;
const MAX_CHARS = 18;

type CapWord = {w: string; start: number; display: string};

const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

const cleanWord = (w: string) => w.replace(/^[\s"“”'(\[]+|[\s.,;:!?"“”')\]]+$/g, '');

const buildChunks = (words: SceneTiming['words']): CapWord[][] => {
  const chunks: CapWord[][] = [];
  let cur: CapWord[] = [];
  let len = 0;
  for (const word of words) {
    const display = cleanWord(word.w);
    if (!display) continue;
    if (cur.length >= MAX_WORDS || (cur.length > 0 && len + display.length > MAX_CHARS)) {
      chunks.push(cur);
      cur = [];
      len = 0;
    }
    cur.push({w: word.w, display, start: word.t});
    len += display.length + 1;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
};

export const WordCaptions: React.FC<{timing: SceneTiming}> = ({timing}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const chunks = buildChunks(timing.words);
  if (!chunks.length) return null;

  let activeChunk = 0;
  for (let c = 0; c < chunks.length; c++) {
    if (chunks[c][0].start <= t + 0.02) activeChunk = c;
  }
  const chunk = chunks[activeChunk];
  let activeWord = -1;
  for (let i = 0; i < chunk.length; i++) {
    if (chunk[i].start <= t + 0.02) activeWord = i;
  }

  const chars = chunk.reduce((sum, w) => sum + w.display.length, 0);
  const fontSize = chars <= 10 ? 62 : chars <= 16 ? 54 : 46;
  const age = frame - Math.round(chunk[0].start * 30);
  const enter = Math.min(1, Math.max(0, age / 5));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1492,
        height: 168,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 70px',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0 10px',
          maxWidth: 940,
          padding: '10px 26px 12px',
          borderRadius: 20,
          backgroundColor: 'rgba(9,7,14,0.62)',
          border: '1px solid rgba(255,244,230,0.12)',
          boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
          opacity: 0.25 + 0.75 * enter,
          transform: `translateY(${(1 - enter) * 16}px)`,
        }}
      >
        {chunk.map((word, i) => {
          const spoken = i <= activeWord;
          const active = i === activeWord;
          const arabic = isArabic(word.display);
          return (
            <span
              key={`${activeChunk}-${i}`}
              dir={arabic ? 'rtl' : 'ltr'}
              lang={arabic ? 'ar' : 'en'}
              style={{
                display: 'inline-block',
                fontFamily: arabic ? '"Noto Naskh Arabic", serif' : '"Space Grotesk", sans-serif',
                fontWeight: 700,
                fontSize: arabic ? fontSize * 1.02 : fontSize,
                lineHeight: 1.32,
                letterSpacing: arabic ? 0 : '-0.01em',
                color: active ? '#FF6A4D' : spoken ? '#FFF4E6' : 'rgba(255,244,230,0.72)',
                textShadow: active ? '0 0 24px rgba(255,92,62,0.65)' : 'none',
                transform: active ? 'scale(1.04)' : 'none',
              }}
            >
              {word.display}
            </span>
          );
        })}
      </div>
    </div>
  );
};
