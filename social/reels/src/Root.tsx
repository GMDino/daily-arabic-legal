import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import oneWordOneSentence from '../data/one-word-one-sentence.json';
import word1A2Sprint from '../data/word-1-a2-sprint.json';
import {DailyWordReel} from './reels/DailyWordReel';
import {StoryReel} from './reels/StoryReel';
import {FPS, HEIGHT, WIDTH} from './theme';
import {estimateStoryTiming} from './timing';
import {DailyWordData, dailyWordDuration, StoryData, StoryProps} from './types';

const storySample = oneWordOneSentence as StoryData;
const storySampleProps: StoryProps = {...storySample, timing: estimateStoryTiming(storySample)};
const dailyWordSample = word1A2Sprint as DailyWordData;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Story"
        component={StoryReel}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={storySampleProps.timing.durationInFrames}
        defaultProps={storySampleProps}
        calculateMetadata={({props}) => ({durationInFrames: props.timing.durationInFrames})}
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
