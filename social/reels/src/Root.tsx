import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import './fonts-v2';
import oneWordOneSentence from '../data/one-word-one-sentence.json';
import word1A2Sprint from '../data/word-1-a2-sprint.json';
import soudSample from '../data/bikam-souq-3d.json';
import {DailyWordReel} from './reels/DailyWordReel';
import {StoryReel} from './reels/StoryReel';
import {LowPolyProps, Souk3DReel} from './reels/Souk3DReel';
import {FPS, HEIGHT, WIDTH} from './theme';
import {estimateStoryTiming} from './timing';
import {DailyWordData, dailyWordDuration, StoryData, StoryProps} from './types';

const storySample = oneWordOneSentence as StoryData;
const storySampleProps: StoryProps = {...storySample, timing: estimateStoryTiming(storySample)};
const dailyWordSample = word1A2Sprint as DailyWordData;
const lowPolyProps: LowPolyProps = {
  ...(soudSample as unknown as LowPolyProps),
  timing: estimateStoryTiming(soudSample as unknown as StoryData),
};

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
        id="LowPoly"
        component={Souk3DReel}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={lowPolyProps.timing.durationInFrames}
        defaultProps={lowPolyProps}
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
