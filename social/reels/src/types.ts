import {FPS} from './theme';

export type WordTiming = {w: string; t: number; d: number};

export type SceneTiming = {
  id: string;
  from: number;
  durationInFrames: number;
  voStart: number;
  voEnd: number;
  words: WordTiming[];
  whisper: WordTiming[];
};

export type StoryTiming = {
  fps: number;
  durationInFrames: number;
  scenes: SceneTiming[];
};

export type SfxName = 'whoosh' | 'tick' | 'pop' | 'chime' | 'impact' | 'riser' | 'ding' | 'alarm' | 'womp' | 'shimmer';

export type SfxCue = {at: string; sound: SfxName; offset?: number};

type BaseScene = {
  id: string;
  voice: string;
  sfx?: SfxCue[];
  holdAfter?: number;
};

export type HookSceneData = BaseScene & {
  kind: 'hook';
  question: string;
  pill?: string;
  arabic: string;
  transliteration?: string;
  emphasis?: string;
};

export type TeaserSceneData = BaseScene & {
  kind: 'teaser';
  pill?: string;
  words: Array<{arabic: string; cue?: string}>;
  line: string;
  emphasis?: string;
};

export type WordSceneData = BaseScene & {
  kind: 'word';
  pill?: string;
  arabic: string;
  transliteration?: string;
  english?: string;
  englishCue?: string;
  syllables?: string[];
  syllableCue?: string;
  breakAt?: string;
  note?: string;
};

export type RootSceneData = BaseScene & {
  kind: 'root';
  pill?: string;
  letters: Array<{arabic: string; name: string; cue: string}>;
  english: string;
  englishCue?: string;
};

export type PatternSceneData = BaseScene & {
  kind: 'pattern';
  pill?: string;
  root: string;
  arabic: string;
  transliteration?: string;
  english: string;
  englishCue?: string;
  piece: {arabic: string; english: string};
  pieceCue?: string;
  slots?: string[];
  lit?: number;
};

export type PieceSceneData = BaseScene & {
  kind: 'piece';
  pill?: string;
  previous: {arabic: string; transliteration?: string};
  arabic: string;
  transliteration?: string;
  english: string;
  englishCue?: string;
  piece: {arabic: string; english: string};
  slots?: string[];
  lit?: number;
};

export type ChainWord = {arabic: string; gloss: string};

export type ChainSceneData = BaseScene & {
  kind: 'chain';
  kicker?: string;
  pattern?: {arabic: string; translit?: string; meaning?: string};
  patternCue?: string;
  arabic: string;
  transliteration?: string;
  english?: string;
  englishCue?: string;
  landed: number;
  popOnCue?: string;
  words: ChainWord[];
  stamp?: string;
  stampCue?: string;
};

export type PayoffSceneData = BaseScene & {
  kind: 'payoff';
  arabic: string;
  transliteration?: string;
  english?: string;
  chips: Array<{label: string; cue: string}>;
  stamp: string;
  stampCue?: string;
  stampOffset?: number;
};

export type QuoteSceneData = BaseScene & {
  kind: 'quote';
  lines: string[];
  cues?: string[];
  arabic?: string;
  ghostSize?: number;
};

export type ContrastSide = {
  arabic: string;
  transliteration?: string;
  line: string;
  cue?: string;
  verdict?: 'right' | 'wrong';
};

export type ContrastSceneData = BaseScene & {
  kind: 'contrast';
  pill?: string;
  first: ContrastSide;
  second: ContrastSide;
  footer?: string;
  footerCue?: string;
};

export type CtaSceneData = BaseScene & {
  kind: 'cta';
  lines: string[];
  widget?: {label: string; arabic: string; transliteration?: string};
  widgetCue?: string;
  pill?: string;
  pillCue?: string;
  handle?: string;
};

export type OriginSceneData = BaseScene & {
  kind: 'origin';
  pill?: string;
  arabic: string;
  transliteration?: string;
  english: string;
  englishCue?: string;
  origin: string;
  originCue?: string;
};

export type ExampleSceneData = BaseScene & {
  kind: 'example';
  pill?: string;
  arabic: string;
  transliteration?: string;
  english?: string;
  englishCue?: string;
  gloss?: Array<{arabic: string; english: string; cue: string}>;
};

export type LockscreenSceneData = BaseScene & {
  kind: 'lockscreen';
  pill?: string;
  clock?: string;
  date?: string;
  widgetLabel?: string;
  hint?: string;
  words: Array<{arabic: string; transliteration?: string; english?: string; cue?: string}>;
};

export type StorySceneData =
  | HookSceneData
  | TeaserSceneData
  | WordSceneData
  | RootSceneData
  | PatternSceneData
  | PieceSceneData
  | ChainSceneData
  | PayoffSceneData
  | QuoteSceneData
  | ContrastSceneData
  | CtaSceneData
  | OriginSceneData
  | LockscreenSceneData
  | ExampleSceneData
  | NumHookSceneData
  | NumGridSceneData
  | NumRouteSceneData
  | NumMorphSceneData
  | NumWordSceneData
  | NumPayoffSceneData
  | NumCtaSceneData;

export type NumHookSceneData = BaseScene & {
  kind: 'num-hook';
  kicker?: string;
  pre: string;
  hero: string;
  post: string;
  tail?: string;
  tailCue?: string;
  arabicRow: string[];
  digits: string[];
};

export type NumGridSceneData = BaseScene & {
  kind: 'num-grid';
  title?: string;
  numerals: Array<{arabic: string; digit: string; name: string; translit: string; cue: string}>;
};

export type NumRouteSceneData = BaseScene & {
  kind: 'num-route';
  title?: string;
  nodes: Array<{label: string; arabic?: string; year: string; cue: string}>
};

export type NumMorphSceneData = BaseScene & {
  kind: 'num-morph';
  phase: 'label' | 'morph';
  from: string[];
  to: string[];
  label?: string;
  labelCue?: string;
  doneCue?: string;
};

export type NumWordSceneData = BaseScene & {
  kind: 'num-word';
  arabic?: string;
  stages: Array<{text: string; cue?: string; delay?: number}>;
  footnote?: string;
};

export type NumPayoffSceneData = BaseScene & {
  kind: 'num-payoff';
  lines: Array<{text: string; cue: string}>;
  arabic: string[];
  digits: string[];
  stamp: string;
  stampCue: string;
};

export type NumCtaSceneData = BaseScene & {
  kind: 'num-cta';
  headline: string[];
  arabic: string;
  digits: string;
  widgetLabel?: string;
  widgetCue?: string;
  pill: string;
  pillCue?: string;
  handle?: string;
};

export type StoryData = {
  slug: string;
  format: 'story';
  theme?: 'light' | 'dark';
  captions?: boolean;
  title?: string;
  storyboard?: string;
  posterFrame?: number;
  voice: {name: string; rate?: string; pitch?: string; arabicName?: string; arabicRate?: string};
  leadIn?: number;
  pauseAfter?: number;
  tail?: number;
  music: {file: string; volumeDb: number; license: string; fadeIn?: number; duckRatio?: number};
  scenes: StorySceneData[];
  caption: string;
};

export type StoryProps = StoryData & {timing: StoryTiming};

export type V2SceneData = BaseScene & {
  kind: 'hook' | 'twist' | 'word' | 'split' | 'say' | 'chat' | 'dash' | 'alarm' | 'closer' | 'build' | 'app' | 'cta';
  pauseAfter?: number;
  leadIn?: number;
  pre?: string;
  hero?: string;
  post?: string;
  heroCue?: string;
  postCue?: string;
  ghost?: string;
  ghostCue?: string;
  kick?: string;
  lines?: string[];
  tag?: string;
  arabic?: string;
  translit?: string;
  label?: string;
  cue?: string;
  translitCue?: string;
  parts?: Array<{arabic: string; label: string; cue: string}>;
  full?: string;
  fullCue?: string;
  note?: string;
  noteCue?: string;
  syllables?: Array<{text: string; cue: string; hero?: boolean}>;
  tip?: string;
  tipCue?: string;
  title?: string;
  time?: string;
  bubbles?: Array<{text: string; cue?: string; at?: string; delay?: number; me?: boolean}>;
  day?: string;
  promise?: string;
  strikeCue?: string;
  notification?: {app: string; title: string; body: string; at: string; delay?: number};
  afterTime?: string;
  afterLabel?: string;
  afterNote?: string;
  flipAt?: string;
  flipDelay?: number;
  upper?: string;
  lower?: string;
  chips?: string[];
  lowerCue?: string;
  brand?: string;
  glyph?: string;
  tagline?: string;
  english?: string;
  features?: Array<{label: string; cue: string}>;
  placeholder?: string;
  word?: string;
  hint?: string;
  pill?: string;
};

export type V2Data = {
  slug: string;
  format: 'v2';
  title?: string;
  storyboard?: string;
  posterFrame?: number;
  voice: {name: string; rate?: string; pitch?: string; arabicName?: string; arabicRate?: string; arabicPitch?: string};
  leadIn?: number;
  pauseAfter?: number;
  tail?: number;
  music: {file: string; volumeDb: number; license: string};
  scenes: V2SceneData[];
  caption: string;
};

export type V2Props = V2Data & {timing: StoryTiming};

export type IllustratedSceneData = {
  id: string;
  kind: 'illustrated';
  art: string;
  voice: string;
  sfx?: SfxCue[];
  [key: string]: unknown;
};

export type IllustratedData = {
  slug: string;
  format: 'illustrated';
  title?: string;
  storyboard?: string;
  posterFrame?: number;
  voice: {name: string; rate?: string; pitch?: string; arabicName?: string; arabicRate?: string};
  leadIn?: number;
  pauseAfter?: number;
  tail?: number;
  music: {file: string; volumeDb: number; license: string};
  scenes: IllustratedSceneData[];
  caption: string;
};

export type IllustratedProps = IllustratedData & {timing: StoryTiming};

export type DailyWordData = {
  slug: string;
  format: 'daily-word';
  posterFrame: number;
  seriesLabel: string;
  index: number;
  word: {
    arabic: string;
    transliteration: string;
    english: string;
    detail?: string;
  };
  example: {
    arabic: string;
    transliteration: string;
    english: string;
  };
  outro: {
    headline: string[];
    cta: string;
  };
  beats: {
    word: number;
    meaning: number;
    example: number;
    outro: number;
  };
  caption: string;
};

export type ReelData = StoryData | DailyWordData | V2Data | IllustratedData;

export const COMPOSITION_BY_FORMAT: Record<ReelData['format'], string> = {
  story: 'Story',
  'daily-word': 'DailyWord',
  v2: 'V2',
  illustrated: 'Illustrated',
};

export const toFrames = (seconds: number) => Math.round(seconds * FPS);

export const dailyWordDuration = (data: DailyWordData) =>
  toFrames(data.beats.word) + toFrames(data.beats.meaning) + toFrames(data.beats.example) + toFrames(data.beats.outro);
