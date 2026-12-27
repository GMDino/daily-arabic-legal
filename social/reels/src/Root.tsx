import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import oneWordOneSentence from '../data/one-word-one-sentence.json';
import word1A2Sprint from '../data/word-1-a2-sprint.json';
import {DailyWordReel} from './reels/DailyWordReel';
import {RootRevealReel} from './reels/RootRevealReel';
import {FPS, HEIGHT, WIDTH} from './theme';
import {DailyWordData, dailyWordDuration, RootRevealData, rootRevealDuration} from './types';

const rootRevealSample = oneWordOneSentence as RootRevealData;
const dailyWordSample = word1A2Sprint as DailyWordData;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RootReveal"
        component={RootRevealReel}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={rootRevealDuration(rootRevealSample)}
        defaultProps={rootRevealSample}
        calculateMetadata={({props}) => ({durationInFrames: rootRevealDuration(props)})}
      />
      <Composition
        id="DailyWord"
        component={DailyWordReel}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={dailyWordDuration(dailyWordSample)}
        defaultProps={dailyWordSample}
        calculateMetadata={({props}) => ({durationInFrames: dailyWordDuration(props)})}
      />
    </>
  );
};
