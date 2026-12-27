import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Enter, SceneFade} from '../components/anim';
import {fitArabic} from '../components/arabic';
import {BottomTagline, BrandFrame, Pill} from '../components/BrandFrame';
import {colors, fonts, SAFE_X} from '../theme';
import {ArabicPiece, RootRevealData, RootRevealStep, toFrames} from '../types';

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

const HookScene: React.FC<{data: RootRevealData; durationInFrames: number}> = ({data, durationInFrames}) => {
  const {hook, outro} = data;
  const headline: React.CSSProperties = {
    fontFamily: fonts.latin,
    fontWeight: 700,
    fontSize: 88,
    lineHeight: 1.06,
    letterSpacing: '-0.03em',
    color: colors.ink,
  };

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill style={centerColumn}>
        <Enter delay={0}>
          <div style={headline}>{hook.lines[0]}</div>
        </Enter>
        <Enter delay={6} distance={48}>
          <div dir="rtl" lang="ar" style={{...arabicBase, fontSize: fitArabic(hook.word, 230, 904), color: colors.coral, marginTop: 24}}>
            {hook.word}
          </div>
        </Enter>
        <Enter delay={12}>
          <div style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 44, color: colors.coral, marginTop: -8}}>
            {hook.transliteration}
          </div>
        </Enter>
        <Enter delay={18}>
          <div style={{...headline, marginTop: 26}}>{hook.lines[1]}</div>
        </Enter>
      </AbsoluteFill>
      <BottomTagline text={outro.tagline} />
    </SceneFade>
  );
};

const PiecePill: React.FC<{piece: ArabicPiece}> = ({piece}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      marginTop: 38,
      padding: '12px 36px',
      borderRadius: 999,
      backgroundColor: colors.coralTint,
      border: `2px solid ${colors.coralBorder}`,
    }}
  >
    <span style={{fontFamily: fonts.latin, fontWeight: 700, fontSize: 44, color: colors.coral}}>+</span>
    <span dir="rtl" lang="ar" style={{fontFamily: fonts.arabic, fontWeight: 700, fontSize: 56, lineHeight: 1.45, color: colors.coral}}>
      {piece.arabic}
    </span>
    <span style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 40, color: colors.ink}}>= {piece.english}</span>
  </div>
);

const Trail: React.FC<{forms: string[]; current: number}> = ({forms, current}) => (
  <div
    style={{
      position: 'absolute',
      bottom: 196,
      left: 50,
      right: 50,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    {forms.map((form, i) => (
      <React.Fragment key={i}>
        {i > 0 ? (
          <span style={{fontFamily: fonts.latin, fontSize: 32, color: i === current ? colors.coral : colors.inkFaint, margin: '0 8px'}}>→</span>
        ) : null}
        <span
          dir="rtl"
          lang="ar"
          style={{
            fontFamily: fonts.arabic,
            fontWeight: i === current ? 700 : 500,
            fontSize: 38,
            lineHeight: 1.7,
            color: i === current ? colors.coral : colors.inkFaint,
            padding: '0 10px',
            borderRadius: 14,
            backgroundColor: i === current ? colors.coralTint : 'transparent',
            whiteSpace: 'nowrap',
          }}
        >
          {form}
        </span>
      </React.Fragment>
    ))}
  </div>
);

const StepScene: React.FC<{
  data: RootRevealData;
  step: RootRevealStep;
  index: number;
  durationInFrames: number;
}> = ({data, step, index, durationInFrames}) => {
  const trail = data.steps.slice(0, index + 1).map((s) => s.arabic);

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill style={centerColumn}>
        <Enter delay={2}>
          <Pill>
            Step {index + 1} of {data.steps.length} · {step.label}
          </Pill>
        </Enter>
        <Enter delay={6} distance={48}>
          <div dir="rtl" lang="ar" style={{...arabicBase, fontSize: fitArabic(step.arabic, 300, 904), marginTop: 30}}>
            {step.arabic}
          </div>
        </Enter>
        <Enter delay={12}>
          <div style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 48, color: colors.coral, marginTop: -4}}>
            {step.transliteration}
          </div>
        </Enter>
        <Enter delay={16}>
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 84,
              letterSpacing: '-0.02em',
              color: colors.ink,
              marginTop: 12,
            }}
          >
            {step.english}
          </div>
        </Enter>
        {step.piece ? (
          <Enter delay={24}>
            <PiecePill piece={step.piece} />
          </Enter>
        ) : null}
        {step.note ? (
          <Enter delay={step.piece ? 32 : 24}>
            <div
              style={{
                fontFamily: fonts.latin,
                fontWeight: 500,
                fontSize: 40,
                lineHeight: 1.35,
                color: colors.inkSoft,
                maxWidth: 820,
                marginTop: 36,
              }}
            >
              {step.note}
            </div>
          </Enter>
        ) : null}
      </AbsoluteFill>
      <Trail forms={trail} current={index} />
      <BottomTagline text={data.outro.tagline} />
    </SceneFade>
  );
};

const OutroScene: React.FC<{data: RootRevealData; durationInFrames: number}> = ({data, durationInFrames}) => {
  const {outro, hook} = data;

  return (
    <SceneFade durationInFrames={durationInFrames}>
      <AbsoluteFill style={centerColumn}>
        <Enter delay={2} distance={48}>
          <div dir="rtl" lang="ar" style={{...arabicBase, fontSize: 150, color: colors.coral}}>
            {hook.word}
          </div>
        </Enter>
        <Enter delay={8}>
          <div style={{fontFamily: fonts.latin, fontWeight: 600, fontSize: 42, color: colors.coral, marginTop: -10}}>
            {hook.transliteration} — {data.steps[data.steps.length - 1].english}
          </div>
        </Enter>
        <Enter delay={14}>
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 96,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              color: colors.ink,
              marginTop: 54,
            }}
          >
            {outro.headline.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </Enter>
        <Enter delay={22}>
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 500,
              fontSize: 44,
              lineHeight: 1.35,
              color: colors.inkSoft,
              maxWidth: 800,
              marginTop: 44,
            }}
          >
            {outro.cta}
          </div>
        </Enter>
        <Enter delay={30}>
          <div
            style={{
              marginTop: 48,
              padding: '26px 64px',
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
            {outro.linkLabel}
          </div>
        </Enter>
      </AbsoluteFill>
      <BottomTagline text={outro.tagline} />
    </SceneFade>
  );
};

export const RootRevealReel: React.FC<RootRevealData> = (data) => {
  const hookFrames = toFrames(data.hook.seconds);
  const stepFrames = data.steps.map((step) => toFrames(step.seconds));
  const outroFrames = toFrames(data.outro.seconds);
  const stepOffsets = data.steps.map((_, i) => hookFrames + stepFrames.slice(0, i).reduce((a, b) => a + b, 0));
  const outroFrom = hookFrames + stepFrames.reduce((a, b) => a + b, 0);

  return (
    <BrandFrame>
      <Sequence from={0} durationInFrames={hookFrames} name="Hook">
        <HookScene data={data} durationInFrames={hookFrames} />
      </Sequence>
      {data.steps.map((step, i) => (
        <Sequence key={step.arabic} from={stepOffsets[i]} durationInFrames={stepFrames[i]} name={`Step ${i + 1}`}>
          <StepScene data={data} step={step} index={i} durationInFrames={stepFrames[i]} />
        </Sequence>
      ))}
      <Sequence from={outroFrom} durationInFrames={outroFrames} name="Outro">
        <OutroScene data={data} durationInFrames={outroFrames} />
      </Sequence>
    </BrandFrame>
  );
};
