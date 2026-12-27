import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

let fontsReady = false;

export const useFonts = () => {
  const [handle] = useState(() => (fontsReady ? null : delayRender("Loading fonts")));

  useEffect(() => {
    if (handle === null) return;
    Promise.all([
      document.fonts.load('400 100px "Amiri"', "طائرة"),
      document.fonts.load('700 100px "Amiri"', "طائرة"),
      document.fonts.load('400 40px "Manrope"', "Daily"),
      document.fonts.load('600 40px "Manrope"', "Daily"),
      document.fonts.load('800 40px "Manrope"', "Daily"),
    ]).then(() => {
      fontsReady = true;
      continueRender(handle);
    });
  }, [handle]);
};

export const Fonts: React.FC = () => (
  <style>{`
    @font-face {
      font-family: "Amiri";
      src: url(${staticFile("fonts/Amiri-Regular.ttf")}) format("truetype");
      font-weight: 400;
      font-display: block;
    }
    @font-face {
      font-family: "Amiri";
      src: url(${staticFile("fonts/Amiri-Bold.ttf")}) format("truetype");
      font-weight: 700;
      font-display: block;
    }
    @font-face {
      font-family: "Manrope";
      src: url(${staticFile("fonts/Manrope.ttf")}) format("truetype");
      font-weight: 200 800;
      font-display: block;
    }
  `}</style>
);
