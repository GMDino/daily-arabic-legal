import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Enter, SceneFade} from '../components/anim';
import {fitArabic} from '../components/arabic';
import {BottomTagline, BrandFrame, Pill} from '../components/BrandFrame';
import {colors, fonts, SAFE_X} from '../theme';
import {DailyWordData, toFrames} from '../types';

const TAGLINE = 'Learn Arabic from your lock screen.';

const centerColumn: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  padding: `0 ${SAFE_X}px 190px`,
};

const arabicBase: React.CSSProperties = {
  fontFamily: fonts.arabic,
  fontWeight: 700,
  color: colors.ink,
  lineHeight: 1.6,
  whiteSpace: 'nowrap',
};

const WordScene: React.FC<{data: DailyWordData; durationInFrames: number; revealAt: number}> = ({
  data,
  durationInFrames,
  revealAt,
}) => {
  const {word} = data;

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill style={centerColumn}>
        <Enter delay={0}>
          <Pill>
            {data.seriesLabel} · Word {data.index}
          </Pill>
        </Enter>
        <Enter delay={0} distance={48}>
          <div dir="rtl" lang="ar" style={{...arabicBase, fontSize: fitArabic(word.arabic, 300, 904), marginTop: 26}}>
            {word.arabic}
          </div>
        </Enter>
        <Enter delay={revealAt}>
          <div style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 66, color: colors.coral, marginTop: -4}}>
            {word.transliteration}
          </div>
        </Enter>
        <Enter delay={revealAt + 4}>
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 104,
              letterSpacing: '-0.03em',
              color: colors.ink,
              marginTop: 6,
            }}
          >
            {word.english}
          </div>
        </Enter>
        {word.detail ? (
          <Enter delay={revealAt + 12}>
            <div style={{fontFamily: fonts.latin, fontWeight: 500, fontSize: 38, color: colors.inkSoft, marginTop: 26}}>
              {word.detail}
            </div>
          </Enter>
        ) : null}
      </AbsoluteFill>
      <BottomTagline text={TAGLINE} />
    </SceneFade>
  );
};

const ExampleScene: React.FC<{data: DailyWordData; durationInFrames: number}> = ({data, durationInFrames}) => {
  const {example} = data;

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill style={centerColumn}>
        <Enter delay={2}>
          <Pill>Example</Pill>
        </Enter>
        <Enter delay={6} distance={48}>
          <div dir="rtl" lang="ar" style={{...arabicBase, fontSize: fitArabic(example.arabic, 132, 904), marginTop: 34}}>
            {example.arabic}
          </div>
        </Enter>
        <Enter delay={14}>
          <div style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 48, color: colors.coral, marginTop: 4}}>
            {example.transliteration}
          </div>
        </Enter>
        <Enter delay={20}>
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 600,
              fontSize: 66,
              letterSpacing: '-0.02em',
              color: colors.ink,
              marginTop: 24,
            }}
          >
            {example.english}
          </div>
        </Enter>
      </AbsoluteFill>
      <BottomTagline text={TAGLINE} />
    </SceneFade>
  );
};

const OutroScene: React.FC<{data: DailyWordData; durationInFrames: number}> = ({data, durationInFrames}) => {
  const {word, outro} = data;

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill style={centerColumn}>
        <Enter delay={0} distance={48}>
          <div dir="rtl" lang="ar" style={{...arabicBase, fontSize: fitArabic(word.arabic, 170, 904)}}>
            {word.arabic}
          </div>
        </Enter>
        <Enter delay={4}>
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 82,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              color: colors.ink,
              maxWidth: 860,
              marginTop: 34,
            }}
          >
            {outro.headline.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </Enter>
        <Enter delay={10}>
          <div
            style={{
              marginTop: 44,
              padding: '24px 58px',
              borderRadius: 999,
              backgroundColor: colors.coral,
              color: colors.cream,
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 46,
              letterSpacing: '-0.01em',
              boxShadow: '0 18px 40px rgba(232, 84, 63, 0.28)',
            }}
          >
            {outro.cta}
          </div>
        </Enter>
      </AbsoluteFill>
      <BottomTagline text={TAGLINE} />
    </SceneFade>
  );
};

export const DailyWordReel: React.FC<DailyWordData> = (data) => {
  const wordFrames = toFrames(data.beats.word);
  const meaningFrames = toFrames(data.beats.meaning);
  const exampleFrames = toFrames(data.beats.example);
  const outroFrames = toFrames(data.beats.outro);
  const wordSceneFrames = wordFrames + meaningFrames;
  const exampleFrom = wordSceneFrames;
  const outroFrom = exampleFrom + exampleFrames;

  return (
    <BrandFrame>
      <Sequence from={0} durationInFrames={wordSceneFrames} name="Word">
        <WordScene data={data} durationInFrames={wordSceneFrames} revealAt={wordFrames} />
      </Sequence>
      <Sequence from={exampleFrom} durationInFrames={exampleFrames} name="Example">
        <ExampleScene data={data} durationInFrames={exampleFrames} />
      </Sequence>
      <Sequence from={outroFrom} durationInFrames={outroFrames} name="Outro">
        <OutroScene data={data} durationInFrames={outroFrames} />
      </Sequence>
    </BrandFrame>
  );
};
