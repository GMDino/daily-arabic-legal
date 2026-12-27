import {FPS} from './theme';

export type ArabicPiece = {
  arabic: string;
  english: string;
};

export type RootRevealStep = {
  label: string;
  arabic: string;
  transliteration: string;
  english: string;
  note?: string;
  piece?: ArabicPiece;
  seconds: number;
};

export type RootRevealData = {
  slug: string;
  format: 'root-reveal';
  posterFrame: number;
  hook: {
    lines: string[];
    word: string;
    transliteration: string;
    seconds: number;
  };
  steps: RootRevealStep[];
  outro: {
    headline: string[];
    cta: string;
    linkLabel: string;
    tagline: string;
    seconds: number;
  };
  caption: string;
};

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

export type ReelData = RootRevealData | DailyWordData;

export const COMPOSITION_BY_FORMAT: Record<ReelData['format'], string> = {
  'root-reveal': 'RootReveal',
  'daily-word': 'DailyWord',
};

export const toFrames = (seconds: number) => Math.round(seconds * FPS);

export const rootRevealDuration = (data: RootRevealData) => {
  const steps = data.steps.reduce((total, step) => total + toFrames(step.seconds), 0);
  return toFrames(data.hook.seconds) + steps + toFrames(data.outro.seconds);
};

export const dailyWordDuration = (data: DailyWordData) =>
  toFrames(data.beats.word) + toFrames(data.beats.meaning) + toFrames(data.beats.example) + toFrames(data.beats.outro);
