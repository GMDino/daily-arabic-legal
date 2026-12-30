import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

export const GrainOverlay: React.FC<{opacity?: number; blend?: 'overlay' | 'soft-light' | 'multiply'}> = ({
  opacity = 0.42,
  blend = 'overlay',
}) => {
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: blend, opacity}}>
      <Img
        src={staticFile('textures/paper-grain.png')}
        style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover'}}
      />
    </AbsoluteFill>
  );
};

export const SpeckleOverlay: React.FC<{opacity?: number}> = ({opacity = 0.85}) => {
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'normal', opacity}}>
      <Img
        src={staticFile('textures/riso-speckle.png')}
        style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}
      />
    </AbsoluteFill>
  );
};

export const HalftoneLayer: React.FC<{
  opacity?: number;
  size?: number;
  blend?: 'multiply' | 'screen' | 'overlay' | 'normal';
  mask?: string;
  top?: number;
  height?: number;
  color?: 'white' | 'red' | 'cream';
}> = ({opacity = 0.3, size = 24, blend = 'multiply', mask, top = 0, height = 1920, color = 'white'}) => {
  const frame = useCurrentFrame();
  const shift = (frame * 0.35) % size;
  const file = size <= 12 ? 'textures/halftone-fine.png' : 'textures/halftone.png';
  const filter =
    color === 'red'
      ? 'brightness(0) saturate(100%) invert(38%) sepia(66%) saturate(2683%) hue-rotate(343deg) brightness(94%) contrast(89%)'
      : color === 'cream'
        ? 'brightness(0) invert(0.96) sepia(0.25)'
        : undefined;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top,
        width: 1080,
        height,
        pointerEvents: 'none',
        mixBlendMode: blend,
        opacity,
        backgroundImage: `url("${staticFile(file)}")`,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: `${shift}px ${shift}px`,
        maskImage: mask,
        WebkitMaskImage: mask,
        filter,
      }}
    />
  );
};

export const Vignette: React.FC<{strength?: number; tint?: string}> = ({strength = 0.55, tint = '10, 22, 34'}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at 50% 42%, rgba(${tint}, 0) 42%, rgba(${tint}, ${strength * 0.55}) 78%, rgba(${tint}, ${strength}) 100%)`,
    }}
  />
);

export const Spotlight: React.FC<{x?: number; y?: number; radius?: number; color?: string; opacity?: number}> = ({
  x = 54,
  y = 42,
  radius = 62,
  color = '255, 226, 170',
  opacity = 0.32,
}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      mixBlendMode: 'screen',
      background: `radial-gradient(circle at ${x}% ${y}%, rgba(${color}, ${opacity}) 0%, rgba(${color}, ${opacity * 0.45}) 26%, rgba(${color}, 0) ${radius}%)`,
    }}
  />
);
