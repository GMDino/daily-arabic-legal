import React from "react";
import { colors, fonts } from "../theme";

export const Lockup: React.FC<{ scale?: number; align?: "center" | "left" }> = ({
  scale = 1,
  align = "center",
}) => {
  const items = align === "center" ? "center" : "flex-start";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: items, gap: 4 * scale }}>
      <div
        style={{
          fontFamily: fonts.arabic,
          fontWeight: 700,
          fontSize: 58 * scale,
          lineHeight: 1.25,
          color: colors.coral,
        }}
      >
        العربية اليومية
      </div>
      <div
        style={{
          fontFamily: fonts.latin,
          fontWeight: 800,
          fontSize: 64 * scale,
          lineHeight: 1.1,
          letterSpacing: -1.5 * scale,
          color: colors.ink,
        }}
      >
        Daily Arabic
      </div>
    </div>
  );
};

export const CtaPill: React.FC<{ label?: string; scale?: number; pop?: number }> = ({
  label = "Free on the App Store · Link in bio",
  scale = 1,
  pop = 1,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: `${24 * scale}px ${52 * scale}px`,
      borderRadius: 999,
      background: colors.coral,
      color: colors.cream,
      fontFamily: fonts.latin,
      fontWeight: 700,
      fontSize: 38 * scale,
      letterSpacing: 0.2,
      boxShadow: "0 24px 60px rgba(232,84,63,0.32)",
      transform: `scale(${pop})`,
      whiteSpace: "nowrap",
    }}
  >
    {label}
  </div>
);
