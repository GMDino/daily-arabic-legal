import {FPS} from './theme';
import {SceneTiming, StoryData, StoryTiming, WordTiming} from './types';

export const normalizeWord = (word: string) => word.toLowerCase().replace(/[^a-z0-9]/g, '');

export const cueSeconds = (words: WordTiming[], keyword: string | undefined, fallback: number): number => {
  if (!keyword) return fallback;
  const wanted = normalizeWord(keyword);
  const hit = words.find((w) => normalizeWord(w.w) === wanted);
  return hit ? hit.t : fallback;
};

export const cueFrame = (words: WordTiming[], keyword: string | undefined, fallbackSeconds: number): number =>
  Math.round(cueSeconds(words, keyword, fallbackSeconds) * FPS);

const estimateLineSeconds = (text: string) => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(0.9, words / 2.75 + 0.3);
};

export const estimateStoryTiming = (data: StoryData): StoryTiming => {
  const leadIn = Math.round((data.leadIn ?? 0.15) * FPS);
  const pause = Math.round((data.pauseAfter ?? 0.3) * FPS);
  const tail = Math.round((data.tail ?? 0.9) * FPS);
  let cursor = 0;
  const scenes: SceneTiming[] = data.scenes.map((scene, i) => {
    const sceneText = typeof scene.voice === 'string' ? scene.voice : scene.voice.map((s) => s.text).join(' ');
    const voSeconds = estimateLineSeconds(sceneText);
    const voFrames = Math.ceil(voSeconds * FPS);
    const isLast = i === data.scenes.length - 1;
    const durationInFrames = leadIn + voFrames + (isLast ? tail : pause);
    const from = cursor;
    cursor += durationInFrames;
    const tokens = sceneText.split(/\s+/).filter(Boolean);
    const words: WordTiming[] = tokens.map((w, k) => ({
      w,
      t: (leadIn / FPS) + (k / tokens.length) * voSeconds,
      d: voSeconds / tokens.length,
    }));
    return {id: scene.id, from, durationInFrames, voStart: leadIn / FPS, voEnd: (leadIn + voFrames) / FPS, words, whisper: []};
  });
  return {fps: FPS, durationInFrames: cursor, scenes};
};
