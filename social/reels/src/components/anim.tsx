import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const Enter: React.FC<{
  children: React.ReactNode;
  delay?: number;
  distance?: number;
}> = ({children, delay = 0, distance = 34}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - delay;
  const progress = spring({
    frame: Math.max(0, local),
    fps,
    config: {damping: 200, mass: 1, stiffness: 110},
  });
  const opacity = local < 0 ? 0 : interpolate(local, [0, 10], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <div style={{opacity, transform: `translateY(${(1 - progress) * distance}px)`}}>
      {children}
    </div>
  );
};

export const SceneFade: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({durationInFrames, children}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};
