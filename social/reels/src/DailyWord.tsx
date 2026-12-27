import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "./components/Backdrop";
import { CtaPill, Lockup } from "./components/Lockup";
import { LockScreen } from "./components/LockScreen";
import { Fonts, useFonts } from "./Fonts";
import { colors, fonts } from "./theme";
import type { DailyWordEntry } from "../data/daily-words";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const SHEET_START = 18;
const EXIT_START = 144;
const OUTRO_START = 152;

const arabicSize = (arabic: string) => {
  const length = [...arabic].length;
  if (length >= 7) return 210;
  if (length >= 5) return 260;
  return 310;
};

export const DailyWord: React.FC<DailyWordEntry> = (word) => {
  useFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sheet = spring({ frame: frame - SHEET_START, fps, config: { damping: 20, stiffness: 115, mass: 0.9 } });
  const sheetY = interpolate(sheet, [0, 1], [1920, 0]);

  const cardOut = interpolate(frame, [EXIT_START, EXIT_START + 10], [1, 0], clamp);
  const cardLift = interpolate(frame, [EXIT_START, EXIT_START + 10], [0, -44], clamp);

  const wordIn = spring({ frame: frame - 26, fps, config: { damping: 17, stiffness: 125 } });
  const pillIn = interpolate(frame, [22, 32], [0, 1], clamp);
  const translitIn = interpolate(frame, [36, 46], [0, 1], clamp);
  const englishIn = interpolate(frame, [42, 52], [0, 1], clamp);
  const exampleIn = interpolate(frame, [62, 74], [0, 1], clamp);
  const exampleEnIn = interpolate(frame, [69, 81], [0, 1], clamp);

  const outroIn = interpolate(frame, [OUTRO_START, OUTRO_START + 12], [0, 1], clamp);
  const outroRise = interpolate(frame, [OUTRO_START, OUTRO_START + 12], [44, 0], clamp);
  const lineIn = interpolate(frame, [OUTRO_START + 10, OUTRO_START + 22], [0, 1], clamp);
  const pillPop = spring({ frame: frame - (OUTRO_START + 24), fps, config: { damping: 12, stiffness: 160 } });
  const fineIn = interpolate(frame, [OUTRO_START + 32, OUTRO_START + 44], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <Fonts />
      <Backdrop frame={frame} />

      <LockScreen word={word} />

      <AbsoluteFill
        style={{
          backgroundColor: colors.cream,
          transform: `translateY(${sheetY}px)`,
          borderRadius: interpolate(sheet, [0, 1], [72, 0]),
          overflow: "hidden",
        }}
      >
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(800px 620px at 50% 10%, rgba(232,84,63,0.10), transparent 70%), radial-gradient(700px 600px at 90% 96%, rgba(246,184,92,0.16), transparent 70%)",
          }}
        />

        <AbsoluteFill
          style={{
            opacity: cardOut,
            transform: `translateY(${cardLift}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 70px",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 16,
              padding: "12px 28px",
              borderRadius: 999,
              background: colors.coral,
              color: colors.cream,
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 27,
              letterSpacing: 4.5,
              opacity: pillIn,
              marginBottom: 22,
            }}
          >
            WORD OF THE DAY
            <span
              style={{
                background: "rgba(255,248,240,0.22)",
                borderRadius: 999,
                padding: "2px 16px",
                letterSpacing: 1.5,
              }}
            >
              {word.level}
            </span>
          </div>

          <div
            style={{
              fontFamily: fonts.arabic,
              fontWeight: 700,
              fontSize: arabicSize(word.arabic),
              lineHeight: 1.12,
              color: colors.ink,
              transform: `translateY(${(1 - wordIn) * 80}px) scale(${0.9 + 0.1 * wordIn})`,
              opacity: interpolate(wordIn, [0, 0.4], [0, 1], clamp),
              marginBottom: 4,
            }}
          >
            {word.arabic}
          </div>

          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 600,
              fontSize: 74,
              color: colors.coral,
              opacity: translitIn,
              transform: `translateY(${(1 - translitIn) * 24}px)`,
            }}
          >
            {word.translit}
          </div>

          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 800,
              fontSize: 104,
              letterSpacing: -2.5,
              color: colors.ink,
              opacity: englishIn,
              transform: `translateY(${(1 - englishIn) * 24}px)`,
              marginBottom: 42,
            }}
          >
            {word.english}
          </div>

          <div
            style={{
              width: 150,
              height: 6,
              borderRadius: 3,
              background: colors.coral,
              opacity: exampleIn,
              marginBottom: 26,
            }}
          />

          <div
            style={{
              fontFamily: fonts.arabic,
              fontWeight: 400,
              fontSize: 64,
              lineHeight: 1.45,
              color: colors.ink,
              textAlign: "center",
              opacity: exampleIn,
              transform: `translateY(${(1 - exampleIn) * 22}px)`,
            }}
          >
            {word.exampleArabic}
          </div>

          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 500,
              fontSize: 40,
              color: colors.inkSoft,
              textAlign: "center",
              opacity: exampleEnIn,
              transform: `translateY(${(1 - exampleEnIn) * 22}px)`,
              marginTop: 6,
            }}
          >
            {word.exampleEnglish}
          </div>
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            opacity: outroIn,
            transform: `translateY(${outroRise}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 70px",
            gap: 34,
          }}
        >
          <div
            style={{
              padding: "14px 32px",
              borderRadius: 999,
              background: colors.coral,
              color: colors.cream,
              fontFamily: fonts.latin,
              fontWeight: 700,
              fontSize: 29,
              letterSpacing: 4.5,
              textAlign: "center",
            }}
          >
            {word.outroTitle.toUpperCase()}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div
              style={{
                fontFamily: fonts.arabic,
                fontWeight: 700,
                fontSize: 110,
                lineHeight: 1.1,
                color: colors.ink,
              }}
            >
              {word.arabic}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                fontFamily: fonts.latin,
                fontWeight: 600,
                fontSize: 40,
                color: colors.inkSoft,
              }}
            >
              <span>{word.translit}</span>
              <span style={{ fontWeight: 800, fontSize: 46, color: colors.ink }}>{word.english}</span>
            </div>
          </div>

          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 800,
              fontSize: 76,
              letterSpacing: -1.5,
              color: colors.ink,
              textAlign: "center",
              opacity: lineIn,
              transform: `translateY(${(1 - lineIn) * 22}px)`,
            }}
          >
            {word.outroLine}
          </div>

          <div style={{ marginTop: 8 }}>
            <Lockup scale={0.95} />
          </div>

          <CtaPill scale={0.92} pop={0.92 + 0.08 * pillPop} />

          <div
            style={{
              fontFamily: fonts.latin,
              fontWeight: 600,
              fontSize: 30,
              letterSpacing: 1.4,
              color: colors.inkSoft,
              opacity: fineIn * 0.9,
            }}
          >
            No ads · A1–C2 · 13,000+ words
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
