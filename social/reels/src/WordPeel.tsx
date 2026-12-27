import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "./components/Backdrop";
import { Lockup } from "./components/Lockup";
import { Fonts, useFonts } from "./Fonts";
import { colors, fonts } from "./theme";
import type { PeelEntry } from "../data/peel-reels";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const HOOK_END = 110;
const STEP_LEN = 140;
const OUTRO_START = HOOK_END + STEP_LEN * 4;

const wordSize = (arabic: string) => {
  const length = [...arabic].length;
  if (length >= 7) return 206;
  if (length >= 5) return 252;
  return 316;
};

export const WordPeel: React.FC<PeelEntry> = (reel) => {
  useFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hookOut = interpolate(frame, [HOOK_END - 12, HOOK_END], [1, 0], clamp);
  const hookLift = interpolate(frame, [HOOK_END - 12, HOOK_END], [0, -70], clamp);
  const headerIn = interpolate(frame, [HOOK_END - 18, HOOK_END - 4], [0, 1], clamp);
  const headerOut = interpolate(frame, [OUTRO_START - 10, OUTRO_START], [1, 0], clamp);
  const outroIn = interpolate(frame, [OUTRO_START, OUTRO_START + 14], [0, 1], clamp);
  const outroRise = interpolate(frame, [OUTRO_START, OUTRO_START + 14], [44, 0], clamp);
  const ctaIn = interpolate(frame, [OUTRO_START + 44, OUTRO_START + 60], [0, 1], clamp);
  const ctaRise = interpolate(frame, [OUTRO_START + 44, OUTRO_START + 60], [26, 0], clamp);

  const activeStep = Math.min(reel.steps.length - 1, Math.max(0, Math.floor((frame - HOOK_END) / STEP_LEN)));

  const hookWordIn = spring({ frame: frame - 1, fps, config: { damping: 16, stiffness: 120 } });
  const hookCopyIn = interpolate(frame, [16, 30], [0, 1], clamp);
  const hookCopyRise = interpolate(frame, [16, 30], [24, 0], clamp);

  return (
    <AbsoluteFill>
      <Fonts />
      <Backdrop frame={frame} />

      <AbsoluteFill
        style={{
          opacity: hookOut,
          transform: `translateY(${hookLift}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 30,
          padding: "0 70px 90px",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            padding: "12px 30px",
            borderRadius: 999,
            border: `2px solid ${colors.coral}`,
            color: colors.coral,
            fontFamily: fonts.latin,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 5,
            opacity: interpolate(frame, [0, 10], [0, 1], clamp),
          }}
        >
          WORD = SENTENCE
        </div>

        <div
          style={{
            fontFamily: fonts.arabic,
            fontWeight: 700,
            fontSize: 228,
            lineHeight: 1.15,
            color: colors.ink,
            marginTop: 20,
            transform: `translateY(${(1 - hookWordIn) * 70}px) scale(${0.9 + 0.1 * hookWordIn})`,
            opacity: interpolate(hookWordIn, [0, 0.4], [0, 1], clamp),
          }}
        >
          {reel.word}
        </div>

        <div
          style={{
            fontFamily: fonts.latin,
            fontWeight: 700,
            fontSize: 60,
            color: colors.inkSoft,
            opacity: hookCopyIn,
            transform: `translateY(${hookCopyRise}px)`,
            textAlign: "center",
            marginTop: 10,
          }}
        >
          {reel.hookTop}
        </div>
        <div
          style={{
            fontFamily: fonts.latin,
            fontWeight: 800,
            fontSize: 82,
            letterSpacing: -2,
            color: colors.coral,
            opacity: hookCopyIn,
            transform: `translateY(${hookCopyRise}px)`,
            textAlign: "center",
            marginTop: -18,
          }}
        >
          {reel.hookAccent}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: headerIn * headerOut }}>
        <div
          style={{
            position: "absolute",
            top: 96,
            left: 76,
            right: 76,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              border: `2px solid ${colors.coral}`,
              color: colors.coral,
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 25,
              letterSpacing: 5,
            }}
          >
            WORD = SENTENCE
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 12,
              fontFamily: fonts.latin,
              fontWeight: 600,
              fontSize: 26,
              color: colors.inkSoft,
            }}
          >
            <span style={{ letterSpacing: 3, fontWeight: 700 }}>ROOT</span>
            <span style={{ fontFamily: fonts.arabic, fontWeight: 700, fontSize: 54, lineHeight: 1, color: colors.ink }}>
              {reel.rootDisplay}
            </span>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 84,
            left: 56,
            right: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            opacity: frame >= HOOK_END ? 1 : 0,
          }}
        >
          {reel.steps.map((step, i) => {
            const isActive = i === activeStep;
            const isDone = i < activeStep;
            return (
              <React.Fragment key={i}>
                {i > 0 ? (
                  <span
                    style={{
                      fontFamily: fonts.latin,
                      fontWeight: 700,
                      fontSize: 30,
                      color: "rgba(27,31,59,0.28)",
                      marginTop: -10,
                    }}
                  >
                    ›
                  </span>
                ) : null}
                <span
                  style={{
                    fontFamily: fonts.arabic,
                    fontWeight: 700,
                    fontSize: isActive ? 46 : 40,
                    lineHeight: 1.2,
                    color: isActive ? colors.ink : isDone ? colors.coral : "rgba(27,31,59,0.26)",
                  }}
                >
                  {step.arabic}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>

      {reel.steps.map((step, i) => {
        const start = HOOK_END + i * STEP_LEN;
        const t = frame - start;
        if (t < 0 || t >= STEP_LEN + 2) return null;

        const wordIn = spring({ frame: t, fps, config: { damping: 17, stiffness: 125 } });
        const wordOpacity = interpolate(t, [0, 8], [0, 1], clamp);
        const p2 = interpolate(t, [10, 22], [0, 1], clamp);
        const p3 = interpolate(t, [15, 27], [0, 1], clamp);
        const p4 = interpolate(t, [22, 34], [0, 1], clamp);
        const out = interpolate(t, [STEP_LEN - 12, STEP_LEN], [1, 0], clamp);
        const lift = interpolate(t, [STEP_LEN - 12, STEP_LEN], [0, -50], clamp);

        return (
          <AbsoluteFill
            key={i}
            style={{
              opacity: out,
              transform: `translateY(${lift}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "150px 60px 110px",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 14,
                padding: "10px 28px",
                borderRadius: 999,
                background: colors.coral,
                color: colors.cream,
                fontFamily: fonts.latin,
                fontWeight: 700,
                fontSize: 28,
                letterSpacing: 4.5,
                marginBottom: 22,
              }}
            >
              {String(i + 1).padStart(2, "0")} · {step.tag}
            </div>

            {step.letters ? (
              <div style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 96 }}>
                {step.letters.map((letter, j) => {
                  const s = spring({
                    frame: t - j * 5,
                    fps,
                    config: { damping: 13, stiffness: 150, mass: 0.8 },
                  });
                  return (
                    <React.Fragment key={j}>
                      {j > 0 ? (
                        <div
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 9,
                            background: colors.coral,
                            opacity: interpolate(t, [j * 5, j * 5 + 6], [0, 1], clamp),
                          }}
                        />
                      ) : null}
                      <div
                        style={{
                          fontFamily: fonts.arabic,
                          fontWeight: 700,
                          fontSize: 288,
                          lineHeight: 1.1,
                          color: colors.ink,
                          opacity: interpolate(t, [j * 5, j * 5 + 7], [0, 1], clamp),
                          transform: `scale(${0.55 + 0.45 * s}) rotate(${-10 * (1 - s)}deg)`,
                        }}
                      >
                        {letter}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  fontFamily: fonts.arabic,
                  fontWeight: 700,
                  fontSize: wordSize(step.arabic),
                  lineHeight: 1.15,
                  color: colors.ink,
                  opacity: wordOpacity,
                  transform: `translateY(${(1 - wordIn) * 70}px) scale(${0.88 + 0.12 * wordIn})`,
                  marginBottom: 8,
                  textAlign: "center",
                }}
              >
                {step.arabic}
              </div>
            )}

            <div
              style={{
                fontFamily: fonts.latin,
                fontWeight: 600,
                fontSize: 76,
                color: colors.coral,
                opacity: p2,
                transform: `translateY(${(1 - p2) * 26}px)`,
              }}
            >
              {step.translit}
            </div>

            <div
              style={{
                fontFamily: fonts.latin,
                fontWeight: 800,
                fontSize: 104,
                letterSpacing: -2.5,
                color: colors.ink,
                opacity: p3,
                transform: `translateY(${(1 - p3) * 26}px)`,
                marginBottom: 40,
                textAlign: "center",
              }}
            >
              {step.english}
            </div>

            {step.noteLatin ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "16px 36px",
                  borderRadius: 999,
                  border: "2px solid rgba(27,31,59,0.12)",
                  background: "rgba(255,255,255,0.55)",
                  opacity: p4,
                  transform: `translateY(${(1 - p4) * 22}px)`,
                }}
              >
                {step.noteArabic ? (
                  <span style={{ fontFamily: fonts.arabic, fontWeight: 700, fontSize: 48, color: colors.ink }}>
                    {step.noteArabic}
                  </span>
                ) : null}
                {step.noteArabic ? (
                  <span style={{ width: 7, height: 7, borderRadius: 4, background: colors.coral }} />
                ) : null}
                <span style={{ fontFamily: fonts.latin, fontWeight: 600, fontSize: 30, color: colors.inkSoft }}>
                  {step.noteLatin}
                </span>
              </div>
            ) : null}
          </AbsoluteFill>
        );
      })}

      <AbsoluteFill style={{ opacity: outroIn, transform: `translateY(${outroRise}px)` }}>
        <div
          style={{
            position: "absolute",
            top: 168,
            width: "100%",
            textAlign: "center",
            fontFamily: fonts.latin,
            fontWeight: 800,
            fontSize: 66,
            letterSpacing: -1.5,
            color: colors.ink,
          }}
        >
          One word. A whole sentence.
        </div>

        <div style={{ position: "absolute", top: 300, left: 92, right: 92 }}>
          {reel.recap.map((row, i) => {
            const rowIn = interpolate(frame, [OUTRO_START + 8 + i * 5, OUTRO_START + 20 + i * 5], [0, 1], clamp);
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 104,
                  borderBottom: i < reel.recap.length - 1 ? "2px solid rgba(27,31,59,0.07)" : "none",
                  opacity: rowIn,
                  transform: `translateX(${(1 - rowIn) * -24}px)`,
                }}
              >
                <div
                  style={{
                    width: 156,
                    fontFamily: fonts.latin,
                    fontWeight: 700,
                    fontSize: 24,
                    letterSpacing: 3.5,
                    color: colors.coral,
                  }}
                >
                  {row.tag}
                </div>
                <div
                  style={{
                    width: 300,
                    textAlign: "right",
                    paddingRight: 22,
                    fontFamily: fonts.arabic,
                    fontWeight: 700,
                    fontSize: 64,
                    lineHeight: 1.2,
                    color: colors.ink,
                  }}
                >
                  {row.arabic}
                </div>
                <div
                  style={{
                    width: 214,
                    paddingLeft: 14,
                    fontFamily: fonts.latin,
                    fontWeight: 500,
                    fontSize: 28,
                    color: colors.inkSoft,
                  }}
                >
                  {row.translit}
                </div>
                <div
                  style={{
                    flex: 1,
                    textAlign: "right",
                    fontFamily: fonts.latin,
                    fontWeight: 700,
                    fontSize: 34,
                    color: colors.ink,
                  }}
                >
                  {row.english}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: "absolute",
            top: 800,
            left: 92,
            right: 92,
            height: 250,
            borderRadius: 48,
            background: "rgba(255,255,255,0.62)",
            border: "2px solid rgba(27,31,59,0.09)",
            boxShadow: "0 28px 70px rgba(27,31,59,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 30,
            opacity: interpolate(frame, [OUTRO_START + 30, OUTRO_START + 44], [0, 1], clamp),
          }}
        >
          <div style={{ fontFamily: fonts.arabic, fontWeight: 700, fontSize: 128, lineHeight: 1.1, color: colors.ink }}>
            {reel.word}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: colors.inkSoft }}>
              ONE WORD =
            </span>
            <span style={{ fontFamily: fonts.latin, fontWeight: 800, fontSize: 56, letterSpacing: -0.5, color: colors.coral }}>
              “{reel.sentenceEnglish}”
            </span>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 200,
            left: 70,
            right: 70,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
            opacity: ctaIn,
            transform: `translateY(${ctaRise}px)`,
          }}
        >
          <Lockup scale={0.9} />
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 600,
              fontSize: 38,
              lineHeight: 1.35,
              color: colors.inkSoft,
              textAlign: "center",
              maxWidth: 900,
            }}
          >
            {reel.ctaLine}
          </div>
          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 800,
              fontSize: 44,
              color: colors.coral,
              letterSpacing: -0.3,
            }}
          >
            {reel.ctaAction}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
