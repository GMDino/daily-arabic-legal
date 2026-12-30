import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const WhipPan: React.FC<{
  duration: number;
  direction: 1 | -1;
  first?: boolean;
  children: React.ReactNode;
}> = ({duration, direction, first, children}) => {
  const frame = useCurrentFrame();
  const push = 1 + interpolate(frame, [0, Math.max(1, duration)], [0, 0.035], {extrapolateRight: 'clamp'});

  if (first) {
    return <AbsoluteFill style={{transform: `scale(${push})`}}>{children}</AbsoluteFill>;
  }

  const enter = 7;
  const exit = 6;
  let x = 0;
  let blur = 0;

  if (frame < enter) {
    const p = interpolate(frame, [0, enter], [0, 1], {extrapolateRight: 'clamp'});
    const ease = 1 - Math.pow(1 - p, 3);
    x = direction * 1080 * (1 - ease);
    blur = 20 * (1 - ease);
  } else if (frame > duration - exit) {
    const p = interpolate(frame, [duration - exit, duration], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const ease = p * p;
    x = -direction * 1080 * ease;
    blur = 24 * ease;
  }

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${x}px) scale(${push})`,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
