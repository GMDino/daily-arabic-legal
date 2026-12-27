import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../theme";

const Skyline: React.FC = () => (
  <svg
    width="1080"
    height="500"
    viewBox="0 0 1080 500"
    style={{ position: "absolute", bottom: 0, left: 0 }}
  >
    <g fill="#2B2757" opacity="0.85">
      <rect x="0" y="300" width="90" height="200" />
      <rect x="80" y="240" width="70" height="260" />
      <rect x="150" y="330" width="60" height="170" />
      <rect x="250" y="270" width="80" height="230" />
      <rect x="330" y="350" width="70" height="150" />
      <rect x="700" y="320" width="80" height="180" />
      <rect x="770" y="260" width="70" height="240" />
      <rect x="840" y="340" width="80" height="160" />
      <rect x="920" y="230" width="70" height="270" />
      <rect x="990" y="300" width="90" height="200" />
    </g>
    <g fill="#171A36">
      <rect x="30" y="390" width="80" height="110" />
      <rect x="160" y="420" width="70" height="80" />
      <rect x="300" y="400" width="90" height="100" />
      <rect x="420" y="430" width="60" height="70" />
      <rect x="640" y="410" width="80" height="90" />
      <rect x="800" y="430" width="70" height="70" />
      <rect x="900" y="400" width="90" height="100" />
      <polygon points="512,500 512,320 524,320 524,250 534,250 534,170 542,170 542,90 548,90 548,30 554,90 560,90 560,170 568,170 568,250 578,250 578,320 590,320 590,500" />
    </g>
  </svg>
);

export const LockScreen: React.FC<{
  word: { arabic: string; translit: string; english: string };
}> = ({ word }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wordIn = spring({ frame: frame - 1, fps, config: { damping: 14, stiffness: 130 } });
  const wordRotate = interpolate(wordIn, [0, 1], [-86, 0]);
  const wordOpacity = interpolate(frame, [1, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #12152F 0%, #24204E 24%, #5C3556 48%, #C4544A 68%, #EF9359 83%, #F8C98E 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(520px 340px at 62% 76%, rgba(255,214,150,0.85), rgba(255,214,150,0) 70%)",
        }}
      />
      <Skyline />

      <div
        style={{
          position: "absolute",
          top: 44,
          left: "50%",
          width: 300,
          height: 86,
          marginLeft: -150,
          borderRadius: 43,
          background: "#05060F",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 166,
          width: "100%",
          textAlign: "center",
          fontFamily: fonts.latin,
          fontWeight: 600,
          fontSize: 42,
          color: "rgba(255,248,240,0.82)",
          letterSpacing: 0.2,
        }}
      >
        Friday, December 27
      </div>
      <div
        style={{
          position: "absolute",
          top: 212,
          width: "100%",
          textAlign: "center",
          fontFamily: fonts.latin,
          fontWeight: 800,
          fontSize: 196,
          lineHeight: 1,
          letterSpacing: -5,
          color: colors.cream,
        }}
      >
        9:41
      </div>

      <div
        style={{
          position: "absolute",
          top: 600,
          left: 130,
          width: 820,
          height: 350,
          borderRadius: 72,
          padding: "34px 44px",
          boxSizing: "border-box",
          background: "rgba(255,248,240,0.16)",
          border: "2px solid rgba(255,248,240,0.32)",
          boxShadow: "0 30px 80px rgba(10,12,30,0.28)",
          backdropFilter: "blur(26px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <div
          style={{
            fontFamily: fonts.latin,
            fontWeight: 700,
            fontSize: 24,
            letterSpacing: 5,
            color: "rgba(255,224,214,0.92)",
            textTransform: "uppercase",
            marginBottom: 4,
          }}
        >
          Daily word
        </div>
        <div
          style={{
            fontFamily: fonts.arabic,
            fontWeight: 700,
            fontSize: 146,
            lineHeight: 1.05,
            color: colors.cream,
            transform: `perspective(900px) rotateX(${wordRotate}deg)`,
            opacity: wordOpacity,
          }}
        >
          {word.arabic}
        </div>
        <div
          style={{
            fontFamily: fonts.latin,
            fontWeight: 600,
            fontSize: 38,
            color: "rgba(255,248,240,0.86)",
            opacity: wordOpacity,
          }}
        >
          {word.translit} · {word.english}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 90,
          left: 96,
          width: 96,
          height: 96,
          borderRadius: 48,
          background: "rgba(255,248,240,0.18)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 90,
          right: 96,
          width: 96,
          height: 96,
          borderRadius: 48,
          background: "rgba(255,248,240,0.18)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 26,
          left: "50%",
          width: 340,
          height: 12,
          marginLeft: -170,
          borderRadius: 6,
          background: "rgba(255,248,240,0.85)",
        }}
      />
    </AbsoluteFill>
  );
};
