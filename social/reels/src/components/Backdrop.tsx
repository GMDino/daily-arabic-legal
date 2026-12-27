import React from "react";
import { AbsoluteFill } from "remotion";
import { colors, fonts } from "../theme";

export const Backdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = Math.sin(frame / 70) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: colors.cream, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at ${18 + drift}% 6%, rgba(232,84,63,0.15), transparent 64%), radial-gradient(1000px 1000px at 96% 94%, rgba(246,184,92,0.20), transparent 60%), linear-gradient(180deg, #FFF8F0 0%, #FFF2E3 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -170,
          top: 1080,
          fontFamily: fonts.arabic,
          fontWeight: 700,
          fontSize: 760,
          lineHeight: 1,
          color: "rgba(27,31,59,0.035)",
          transform: "rotate(-8deg)",
          userSelect: "none",
        }}
      >
        كتب
      </div>
    </AbsoluteFill>
  );
};
