import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import './fonts-v2';
import './fonts-v3';
import oneWordOneSentence from '../data/one-word-one-sentence.json';
import wallahiUs from '../data/wallahi-us.json';
import word1A2Sprint from '../data/word-1-a2-sprint.json';
import soudSample from '../data/bikam-souq-3d.json';
import hamamVsHammam from '../data/hamam-vs-hammam.json';
import akbarSample from '../data/allahu-akbar-greater.json';
import {DailyWordReel} from './reels/DailyWordReel';
import {StoryReel} from './reels/StoryReel';
import {LowPolyProps, Souk3DReel} from './reels/Souk3DReel';
import {V2Reel} from './v2/V2Reel';
import {AkbarProps, AkbarReel} from './reels/AkbarReel';
import {ReelD} from './v2/ReelD';
import {FPS, HEIGHT, WIDTH} from './theme';
import {estimateStoryTiming} from './timing';
import {DailyWordData, dailyWordDuration, IllustratedData, IllustratedProps, StoryData, StoryProps, V2Data, V2Props} from './types';

const storySample = oneWordOneSentence as StoryData;
const storySampleProps: StoryProps = {...storySample, timing: estimateStoryTiming(storySample)};
const dailyWordSample = word1A2Sprint as DailyWordData;
const lowPolyProps: LowPolyProps = {
  ...(soudSample as unknown as LowPolyProps),
  timing: estimateStoryTiming(soudSample as unknown as StoryData),
};
const akbarProps: AkbarProps = {
  ...(akbarSample as unknown as AkbarProps),
  timing: estimateStoryTiming(akbarSample as unknown as StoryData),
};
const v2Sample = wallahiUs as unknown as V2Data;
const v2SampleProps: V2Props = {...v2Sample, timing: estimateStoryTiming(v2Sample as unknown as StoryData)};
const illustratedSample = hamamVsHammam as unknown as IllustratedData;
const illustratedSampleProps: IllustratedProps = {
  ...illustratedSample,
  timing: estimateStoryTiming(illustratedSample as unknown as StoryData),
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
        id="Akbar"
        component={AkbarReel}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={akbarProps.timing.durationInFrames}
        defaultProps={akbarProps}
        calculateMetadata={({props}) => ({durationInFrames: props.timing.durationInFrames})}
      />
      <Composition
        id="V2"
        component={ReelD}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={v2SampleProps.timing.durationInFrames}
        defaultProps={v2SampleProps}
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
      <Composition
        id="Illustrated"
        component={V2Reel}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={illustratedSampleProps.timing.durationInFrames}
        defaultProps={illustratedSampleProps}
        calculateMetadata={({props}) => ({durationInFrames: props.timing.durationInFrames})}
      />
    </>
  );
};
