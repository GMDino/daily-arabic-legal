// Pull QA stills out of a finished reel: node scripts/qa_frames.mjs <video> <outDir> <t1> <t2> ...
import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const [video, outDir, ...times] = process.argv.slice(2);
if (!video || !outDir || times.length === 0) {
  console.error('usage: node scripts/qa_frames.mjs <video> <outDir> <t1> [t2 ...]');
  process.exit(1);
}
mkdirSync(outDir, {recursive: true});
for (const t of times) {
  const out = path.join(outDir, `frame-${String(t).replace('.', '_')}.jpg`);
  const res = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', t, '-i', video, '-frames:v', '1', '-q:v', '3', out], {stdio: 'inherit'});
  if (res.status !== 0) process.exit(res.status ?? 1);
  console.log('wrote', out);
}
