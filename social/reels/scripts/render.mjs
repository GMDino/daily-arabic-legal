#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {ensureBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMPOSITION_BY_FORMAT = {story: 'Story', 'daily-word': 'DailyWord', lowpoly3d: 'LowPoly', adalpitch3d: 'AdalPitch', v2: 'V2', illustrated: 'Illustrated'};
const FPS = 30;
const DEFAULT_GRADE =
  "curves=r='0/0 0.5/0.52 1/1':g='0/0 0.5/0.5 1/1':b='0/0 0.5/0.48 1/1',eq=saturation=0.92,vignette=angle=PI/5.5,format=yuv420p";

// Prefer a local Chromium (for example the Playwright build already on the device) over a fresh download.
const findBrowser = () => {
  const fromEnv = process.env.REMOTION_BROWSER_EXECUTABLE;
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  const roots = [
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'ms-playwright') : null,
    process.env.HOME ? path.join(process.env.HOME, '.cache', 'ms-playwright') : null,
  ].filter(Boolean);
  for (const base of roots) {
    if (!existsSync(base)) continue;
    const dirs = readdirSync(base)
      .filter((d) => d.startsWith('chromium-'))
      .sort()
      .reverse();
    for (const dir of dirs) {
      const candidates = [
        path.join(base, dir, 'chrome-win64', 'chrome.exe'),
        path.join(base, dir, 'chrome-linux', 'chrome'),
        path.join(base, dir, 'chrome-linux64', 'chrome'),
        path.join(base, dir, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
      ];
      const hit = candidates.find((c) => existsSync(c));
      if (hit) return hit;
    }
  }
  return undefined;
};
const browserExecutable = findBrowser();
const USAGE =
  'Usage: pnpm reel <slug|path/to/data.json> [--out=<dir>] [--poster-frame=<frame>] [--no-video] [--no-poster] [--reuse-audio]';

const flags = {};
const positional = [];
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--')) {
    const [key, ...rest] = arg.slice(2).split('=');
    flags[key] = rest.length ? rest.join('=') : true;
  } else {
    positional.push(arg);
  }
}

const target = positional[0];
if (!target) {
  console.error(USAGE);
  process.exit(1);
}

const dataPath = target.endsWith('.json')
  ? path.resolve(process.cwd(), target)
  : path.join(projectRoot, 'data', `${target}.json`);
if (!existsSync(dataPath)) {
  console.error(`No data file at ${dataPath}\n${USAGE}`);
  process.exit(1);
}

const data = JSON.parse(readFileSync(dataPath, 'utf8'));
const compositionId = COMPOSITION_BY_FORMAT[data.format];
if (!compositionId) {
  console.error(
    `Unknown format "${data.format}" in ${dataPath}. Expected one of: ${Object.keys(COMPOSITION_BY_FORMAT).join(', ')}`,
  );
  process.exit(1);
}

const slug = data.slug ?? path.basename(dataPath, '.json');
const outDir = flags.out ? path.resolve(process.cwd(), String(flags.out)) : path.join(projectRoot, 'renders');
mkdirSync(outDir, {recursive: true});

const videoPath = path.join(outDir, `${slug}.mp4`);
const posterPath = path.join(outDir, `${slug}-poster.jpg`);
const captionPath = path.join(outDir, `${slug}-caption.txt`);
const python = process.platform === 'win32' ? 'python' : 'python3';

const run = (cmd, args, label) => {
  const result = spawnSync(cmd, args, {cwd: projectRoot, stdio: 'inherit'});
  if (result.status !== 0) {
    console.error(`✗ ${label ?? cmd} failed with exit code ${result.status}`);
    process.exit(result.status ?? 1);
  }
};

const probeDuration = (file) => {
  const result = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file],
    {encoding: 'utf8'},
  );
  if (result.status !== 0) {
    throw new Error(`ffprobe failed on ${file}: ${result.stderr}`);
  }
  return Number(result.stdout.trim());
};

const normalizeWord = (word) =>
  word
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');

const cueSeconds = (words, keyword, fallback) => {
  if (!keyword) return fallback;
  const wanted = normalizeWord(keyword);
  const hit = words.find((w) => normalizeWord(w.w) === wanted);
  return hit ? hit.t : fallback;
};

const writeAudioFile = (file, content) =>
  writeFileSync(file, content.endsWith('\n') ? content : `${content}\n`, 'utf8');

const log = (symbol, label, file) => console.log(`${symbol} ${label.padEnd(8)} ${file}`);

const ensureAudioAssets = () => {
  const sfxDir = path.join(projectRoot, 'assets', 'sfx');
  const musicDir = path.join(projectRoot, 'assets', 'music');
  if (!existsSync(sfxDir) || !existsSync(musicDir) || !existsSync(path.join(musicDir, 'daily-arabic-bed.mp3'))) {
    console.log('Generating SFX and music assets…');
    run(python, ['scripts/audio/make_sfx.py'], 'make_sfx');
    run(python, ['scripts/audio/make_music.py'], 'make_music');
  }
};

const checkPythonDeps = (needWhisper = true) => {
  const result = spawnSync(python, ['-c', needWhisper ? 'import edge_tts, faster_whisper' : 'import edge_tts'], {encoding: 'utf8'});
  if (result.status !== 0) {
    console.error('Missing Python audio dependencies. Run:  pip install --user edge-tts faster-whisper');
    process.exit(1);
  }
};

const renderStory = async () => {
  const buildDir = path.join(projectRoot, 'build', slug);
  const voDir = path.join(buildDir, 'vo');
  mkdirSync(buildDir, {recursive: true});
  const propsPath = path.join(buildDir, 'props.json');
  const audioPath = path.join(buildDir, 'audio.wav');
  const rawPath = path.join(buildDir, 'raw.mp4');

  if (flags['reuse-audio'] && existsSync(propsPath) && existsSync(audioPath)) {
    console.log('Reusing existing voice/audio build (--reuse-audio)');
  } else {
    if (!flags['reuse-vo'] || !flags['reuse-align']) checkPythonDeps(!flags['reuse-align']);
    ensureAudioAssets();

    console.log('1/4 Voiceover (edge-tts) + Whisper word timings');
    const linesMetaPath = path.join(voDir, 'lines.json');
    if (flags['reuse-vo'] && existsSync(linesMetaPath)) {
      console.log('  reusing existing voiceover (--reuse-vo)');
    } else {
      run(python, ['scripts/audio/tts.py', '--data', dataPath, '--out', voDir], 'edge-tts');
    }
    const linesMeta = JSON.parse(readFileSync(linesMetaPath, 'utf8'));
    const lines = linesMeta.lines.map((line) => ({...line, duration: probeDuration(line.file)}));

    const whisperPath = path.join(buildDir, 'whisper.json');
    if (flags['reuse-align'] && existsSync(whisperPath)) {
      console.log('  reusing existing whisper timings (--reuse-align)');
    } else {
      run(python, ['scripts/audio/align.py', '--vo', voDir, '--out', whisperPath], 'whisper');
    }
    const whisperAll = JSON.parse(readFileSync(whisperPath, 'utf8'));

    // Timeline: every scene gets leadIn + spoken line + pause (last scene gets the tail instead).
    const leadInFrames = Math.round((data.leadIn ?? 0.15) * FPS);
    const pauseFrames = Math.round((data.pauseAfter ?? 0.3) * FPS);
    const tailFrames = Math.round((data.tail ?? 0.9) * FPS);
    let cursor = 0;
    const placements = [];
    const sceneTimings = data.scenes.map((scene, index) => {
      const line = lines.find((l) => l.id === scene.id);
      if (!line) throw new Error(`No voice line synthesized for scene "${scene.id}"`);
      const isLast = index === data.scenes.length - 1;
      const sceneLeadIn = Math.round((scene.leadIn ?? data.leadIn ?? 0.15) * FPS);
      const scenePause = Math.round((scene.pauseAfter ?? data.pauseAfter ?? 0.3) * FPS);
      const voFrames = Math.ceil(line.duration * FPS);
      const holdFrames = Math.round((scene.holdAfter ?? 0) * FPS);
      const from = cursor;
      const durationInFrames = sceneLeadIn + voFrames + (isLast ? tailFrames : scenePause) + holdFrames;
      const sceneStartSec = from / FPS;
      const voStartSec = (from + sceneLeadIn) / FPS;
      const relStart = voStartSec - sceneStartSec;
      const shift = (words) =>
        words.map((w) => ({w: w.w, t: Number((relStart + w.t).toFixed(3)), d: w.d}));
      placements.push({line, startSec: voStartSec});
      cursor += durationInFrames;
      return {
        id: scene.id,
        from,
        durationInFrames,
        voStart: relStart,
        voEnd: Number((relStart + line.duration).toFixed(3)),
        words: shift(line.words),
        whisper: shift(whisperAll[scene.id] ?? []),
      };
    });
    const durationInFrames = cursor;
    const durationSec = durationInFrames / FPS;
    console.log(
      `  timeline: ${sceneTimings.length} scenes, ${durationInFrames} frames (${durationSec.toFixed(1)}s)`,
    );

    const props = {...data, timing: {fps: FPS, durationInFrames, scenes: sceneTimings}};
    writeFileSync(propsPath, JSON.stringify(props, null, 1), 'utf8');

    console.log('2/4 Audio mix (voice + music bed + SFX)');
    const voiceWav = path.join(buildDir, 'voice.wav');
    const voiceArgs = [];
    placements.forEach((p) => voiceArgs.push('-i', p.line.file));
    const voiceFilters = placements.map(
      (p, i) => `[${i}:a]aresample=48000,adelay=${Math.round(p.startSec * 1000)}:all=1[a${i}]`,
    );
    voiceFilters.push(
      `${placements.map((_, i) => `[a${i}]`).join('')}amix=inputs=${placements.length}:normalize=0:dropout_transition=0,apad,atrim=0:${durationSec.toFixed(3)}[out]`,
    );
    run(
      'ffmpeg',
      ['-v', 'error', '-y', ...voiceArgs, '-filter_complex', voiceFilters.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', voiceWav],
      'voice track',
    );

    // SFX cues: whip-pan whoosh on every scene boundary + the scene's own `sfx` list.
    const sfxEvents = [];
    if (data.format !== 'v2') {
      for (let i = 1; i < sceneTimings.length; i++) {
        sfxEvents.push({sound: 'whoosh', t: Math.max(0, sceneTimings[i].from / FPS - 0.14)});
      }
    }
    data.scenes.forEach((scene, index) => {
      const st = sceneTimings[index];
      const startSec = st.from / FPS;
      for (const cue of scene.sfx ?? []) {
        let t;
        if (cue.at === 'start') t = startSec + st.voStart;
        else if (cue.at === 'end') t = startSec + st.voEnd;
        else t = startSec + cueSeconds(st.words, cue.at, st.voStart + 0.4);
        sfxEvents.push({sound: cue.sound, t: Math.max(0, t + (cue.offset ?? 0))});
      }
    });
    console.log(`  sfx events: ${sfxEvents.length} (whooshes + cues)`);

    const sfxWav = path.join(buildDir, 'sfx.wav');
    const sfxArgs = [];
    sfxEvents.forEach((e) => sfxArgs.push('-i', path.join(projectRoot, 'assets', 'sfx', `${e.sound}.wav`)));
    const sfxFilters = sfxEvents.map(
      (e, i) => `[${i}:a]aresample=48000,adelay=${Math.round(e.t * 1000)}:all=1[s${i}]`,
    );
    sfxFilters.push(
      `${sfxEvents.map((_, i) => `[s${i}]`).join('')}amix=inputs=${sfxEvents.length}:normalize=0:dropout_transition=0,apad,atrim=0:${durationSec.toFixed(3)}[out]`,
    );
    run(
      'ffmpeg',
      ['-v', 'error', '-y', ...sfxArgs, '-filter_complex', sfxFilters.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', sfxWav],
      'sfx track',
    );

    const musicPath = path.join(projectRoot, data.music.file);
    const musicVolume = data.music.volumeDb ?? -21;
    const fadeIn = data.music.fadeIn ?? 0.4;
    const duckRatio = data.music.duckRatio ?? 6;
    const fadeOutStart = Math.max(0, durationSec - 1.0).toFixed(2);
    const mix = [
      `[1:a]aresample=48000,atrim=0:${durationSec.toFixed(3)},apad,volume=${musicVolume}dB,afade=t=in:st=0:d=${fadeIn},afade=t=out:st=${fadeOutStart}:d=1.0[m0]`,
      `[m0][0:a]sidechaincompress=threshold=0.02:ratio=${duckRatio}:attack=15:release=350[m1]`,
      `[2:a]volume=0.55[s]`,
      `[0:a][m1][s]amix=inputs=3:normalize=0:dropout_transition=0,alimiter=limit=0.95,loudnorm=I=-16:TP=-1.5:LRA=9[a]`,
    ].join(';');
    run(
      'ffmpeg',
      ['-v', 'error', '-y', '-i', voiceWav, '-i', musicPath, '-i', sfxWav, '-filter_complex', mix, '-map', '[a]', '-t', durationSec.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', audioPath],
      'mix',
    );
  }

  console.log('3/4 Render motion (Remotion)');
  const props = JSON.parse(readFileSync(propsPath, 'utf8'));
  if (!browserExecutable) await ensureBrowser();
  const serveUrl = await bundle({entryPoint: path.join(projectRoot, 'src/index.ts')});
  if (flags.stills) {
    const frames = String(flags.stills)
      .split(',')
      .map((n) => Number(n))
      .filter((n) => Number.isFinite(n));
    const stillComp = await selectComposition({serveUrl, id: compositionId, inputProps: props, browserExecutable, timeoutInMilliseconds: 120000});
    for (const fr of frames) {
      const out = path.join(buildDir, `still-${String(fr).padStart(4, '0')}.jpg`);
      await renderStill({composition: stillComp, serveUrl, frame: fr, output: out, inputProps: props, imageFormat: 'jpeg', jpegQuality: 88, overwrite: true, browserExecutable});
      log('·', 'still', `${out} (frame ${fr})`);
    }
    console.log('still previews done');
    return;
  }
  const composition = await selectComposition({serveUrl, id: compositionId, inputProps: props, browserExecutable, timeoutInMilliseconds: 120000});
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf: 14,
    pixelFormat: 'yuv420p',
    outputLocation: rawPath,
    inputProps: props,
    overwrite: true,
    browserExecutable,
    timeoutInMilliseconds: 180000,
    concurrency: Number(process.env.REMOTION_CONCURRENCY ?? 1),
    onProgress: ({renderedFrames, encodedFrames, progress}) => {
      if (renderedFrames % 50 === 0 || progress === 1) {
        console.log(`  rendered ${renderedFrames} frames (${Math.round(progress * 100)}%)`);
      }
    },
  });

  console.log('4/4 Grade + AAC mux + poster');
  const grade = data.grade ?? DEFAULT_GRADE;
  run(
    'ffmpeg',
    ['-v', 'error', '-y', '-i', rawPath, '-i', audioPath, '-filter_complex', `[0:v]${grade}[v]`, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', videoPath],
    'grade + mux',
  );
  log('✓', 'video', videoPath);

  let posterFrame = flags['poster-frame'] !== undefined ? Number(flags['poster-frame']) : data.posterFrame ?? 0;
  if (flags['auto-poster']) {
    const scored = spawnSync(python, ['scripts/poster_score.py', '--video', videoPath, '--fps', '6'], {
      cwd: projectRoot,
      encoding: 'utf8',
    });
    if (scored.status === 0) {
      posterFrame = Math.round(JSON.parse(scored.stdout).best.t * FPS);
      log('·', 'scoring', `best cover frame = ${posterFrame}`);
    } else {
      console.warn('poster scoring skipped:', (scored.stderr ?? '').slice(0, 200));
    }
  }
  run(
    'ffmpeg',
    ['-v', 'error', '-y', '-ss', (posterFrame / FPS).toFixed(3), '-i', videoPath, '-frames:v', '1', '-q:v', '2', posterPath],
    'poster',
  );
  const poster34 = path.join(outDir, `${slug}-poster-3x4.jpg`);
  run('ffmpeg', ['-v', 'error', '-y', '-i', posterPath, '-vf', 'crop=1080:1440:0:240', '-q:v', '2', poster34], 'poster 3:4');
  log('✓', 'poster', `${posterPath} (frame ${posterFrame})`);
  log('✓', 'cover', `${poster34} (3:4 grid crop)`);

  if (data.caption) {
    const licence = data.music?.license ? `\n\nCredits:\n${data.music.license}` : '';
    writeAudioFile(captionPath, `${data.caption}${licence}`);
    log('✓', 'caption', captionPath);
  }
};

const renderDailyWord = async () => {
  if (!browserExecutable) await ensureBrowser();
  const serveUrl = await bundle({entryPoint: path.join(projectRoot, 'src/index.ts')});
  const composition = await selectComposition({serveUrl, id: compositionId, inputProps: data, browserExecutable});
  const seconds = (composition.durationInFrames / composition.fps).toFixed(1);
  console.log(`Reel "${slug}" (${compositionId}) → ${outDir}`);
  console.log(`  ${composition.width}x${composition.height} @ ${composition.fps}fps · ${seconds}s`);

  if (!flags['no-video']) {
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      crf: 16,
      pixelFormat: 'yuv420p',
      outputLocation: videoPath,
      inputProps: data,
      overwrite: true,
    });
    log('✓', 'video', videoPath);
  }

  if (!flags['no-poster']) {
    const requested = flags['poster-frame'] !== undefined ? Number(flags['poster-frame']) : data.posterFrame;
    const frame = Math.min(
      Math.max(0, Math.round(requested ?? composition.durationInFrames / 2)),
      composition.durationInFrames - 1,
    );
    await renderStill({
      composition,
      serveUrl,
      frame,
      inputProps: data,
      output: posterPath,
      imageFormat: 'jpeg',
      jpegQuality: 92,
      overwrite: true,
    });
    log('✓', 'poster', `${posterPath} (frame ${frame})`);
  }

  if (data.caption) {
    writeAudioFile(captionPath, data.caption);
    log('✓', 'caption', captionPath);
  }
};

if (data.format === 'story' || data.format === 'lowpoly3d' || data.format === 'adalpitch3d' || data.format === 'v2' || data.format === 'illustrated') {
  await renderStory();
} else {
  await renderDailyWord();
}
