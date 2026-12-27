#!/usr/bin/env node
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {ensureBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMPOSITION_BY_FORMAT = {'root-reveal': 'RootReveal', 'daily-word': 'DailyWord'};
const USAGE =
  'Usage: pnpm reel <slug|path/to/data.json> [--out=<dir>] [--poster-frame=<frame>] [--no-video] [--no-poster]';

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

console.log(`Reel "${slug}" (${compositionId}) → ${outDir}`);

await ensureBrowser();
const serveUrl = await bundle({entryPoint: path.join(projectRoot, 'src/index.ts')});
const composition = await selectComposition({serveUrl, id: compositionId, inputProps: data});
const seconds = (composition.durationInFrames / composition.fps).toFixed(1);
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
  console.log(`✓ video    ${videoPath}`);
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
  console.log(`✓ poster   ${posterPath} (frame ${frame})`);
}

if (data.caption) {
  writeFileSync(captionPath, data.caption.endsWith('\n') ? data.caption : `${data.caption}\n`, 'utf8');
  console.log(`✓ caption  ${captionPath}`);
}
