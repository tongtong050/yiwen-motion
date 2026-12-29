import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = path.resolve(__dirname, '..', '..', '..', '..');

const args = process.argv.slice(2);

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log(`Usage:
  node extract-reference.mjs <videoPath> [options]

Options:
  --out <dir>         Output directory (default: <repo>/.tmp/ref-learn/<slug>)
  --fps <num>         Sampling fps; auto-calculated from window & max-frames if omitted
  --max-frames <num>  Max extracted frames (4..72, default: 32)
  --start <sec>       Optional start time in seconds for localized dense sampling
  --end <sec>         Optional end time in seconds for localized dense sampling
  --hook-sec <sec>    Auto high-density opening hook duration for videos >45s (default: 20, 0 to disable)
  --hook-fps <num>    Sampling fps for opening hook window (default: 1.5)
  -h, --help          Show this help
`);
  process.exit(0);
}

const hasFlag = (flag) => args.includes(flag);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const videoPath = path.resolve(args.find((a) => !a.startsWith('--')) ?? '');
if (!existsSync(videoPath)) {
  console.error(`Video file not found: ${videoPath}`);
  process.exit(1);
}

const maxFrames = Math.max(4, Math.min(72, Number(getArg('--max-frames', '32')) || 32));
const rawStart = getArg('--start', '');
const rawEnd = getArg('--end', '');
const hasCustomWindow = hasFlag('--start') || hasFlag('--end');
const hookSec = Math.max(0, Number(getArg('--hook-sec', '20')) || 0);
const hookFps = Math.max(0.5, Math.min(6, Number(getArg('--hook-fps', '1.5')) || 1.5));

const rawOut = getArg('--out', '');
const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const baseSlug =
  path
    .basename(videoPath, path.extname(videoPath))
    .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28) || 'ref';

const outDir = rawOut
  ? path.resolve(rawOut)
  : path.join(KIT_ROOT, '.tmp', 'ref-learn', `${stamp}-${baseSlug}`);

mkdirSync(outDir, { recursive: true });
const framesDir = path.join(outDir, 'frames');
mkdirSync(framesDir, { recursive: true });

// 1. Probe video metadata
const probeRes = spawnSync(
  'ffprobe',
  [
    '-v',
    'error',
    '-select_streams',
    'v:0',
    '-show_entries',
    'stream=width,height,r_frame_rate,duration:format=duration',
    '-of',
    'json',
    videoPath,
  ],
  { encoding: 'utf8' }
);

if (probeRes.status !== 0) {
  console.error('ffprobe failed:', probeRes.stderr);
  process.exit(1);
}

const probeJson = JSON.parse(probeRes.stdout);
const stream = probeJson.streams?.[0] ?? {};
const durationSec = Number(stream.duration ?? probeJson.format?.duration ?? 0);
const width = Number(stream.width ?? 0);
const height = Number(stream.height ?? 0);

let sourceFps = 30;
if (typeof stream.r_frame_rate === 'string' && stream.r_frame_rate.includes('/')) {
  const [n, d] = stream.r_frame_rate.split('/').map(Number);
  if (d > 0) sourceFps = Number((n / d).toFixed(3));
}

const windowStart = Math.max(0, Number(rawStart) || 0);
const parsedEnd = rawEnd ? Number(rawEnd) : durationSec;
const windowEnd = durationSec > 0 ? Math.min(durationSec, Math.max(windowStart + 0.2, parsedEnd || durationSec)) : Math.max(windowStart + 0.2, parsedEnd || 10);
const windowDur = Math.max(0.2, windowEnd - windowStart);

const fpsFlag = getArg('--fps', '');
const sampleFps = fpsFlag
  ? Math.max(0.2, Number(fpsFlag))
  : Number(Math.min(4, Math.max(0.25, maxFrames / windowDur)).toFixed(3));

function runExtractSequence({ startSec, spanSec, fpsVal, capFrames, targetDir, prefix, sheetPath }) {
  mkdirSync(targetDir, { recursive: true });
  const pattern = path.join(targetDir, `${prefix}_%03d.jpg`);
  const ffArgs = ['-y'];
  if (startSec > 0) ffArgs.push('-ss', startSec.toFixed(3));
  ffArgs.push('-i', videoPath);
  if (spanSec > 0) ffArgs.push('-t', spanSec.toFixed(3));
  ffArgs.push(
    '-vf',
    `fps=${fpsVal},scale=960:-2`,
    '-frames:v',
    String(capFrames),
    '-q:v',
    '3',
    pattern
  );

  const res = spawnSync('ffmpeg', ffArgs, { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error(`ffmpeg extraction failed (${prefix}):`, res.stderr);
    process.exit(1);
  }

  const files = readdirSync(targetDir)
    .filter((f) => f.startsWith(`${prefix}_`) && f.endsWith('.jpg'))
    .sort()
    .map((f, idx) => ({
      file: path.join(targetDir, f),
      index: idx + 1,
      timeSec: Number((startSec + (idx + 0.5) / fpsVal).toFixed(2)),
    }));

  let contactSheet = null;
  if (files.length > 0) {
    const cols = 4;
    const rows = Math.max(1, Math.ceil(files.length / cols));
    const tileRes = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        pattern,
        '-vf',
        `scale=480:-2,tile=${cols}x${rows}:padding=6:margin=6:color=0x141820`,
        '-q:v',
        '3',
        sheetPath,
      ],
      { encoding: 'utf8' }
    );
    if (tileRes.status === 0) contactSheet = sheetPath;
  }

  return { files, contactSheet };
}

const probeSummary = {
  videoPath,
  width,
  height,
  aspectRatio: width && height ? (height > width ? '9:16' : '16:9') : 'unknown',
  sourceFps,
  durationSec: Number(durationSec.toFixed(2)),
  sampleFps,
  window: {
    startSec: Number(windowStart.toFixed(2)),
    endSec: Number(windowEnd.toFixed(2)),
  },
};
writeFileSync(path.join(outDir, 'probe.json'), JSON.stringify(probeSummary, null, 2), 'utf8');

// 2. Main extraction (full video or user-specified [start, end] window)
const mainContactSheetPath = path.join(outDir, 'contact-sheet.jpg');
const mainSeq = runExtractSequence({
  startSec: windowStart,
  spanSec: hasCustomWindow ? windowDur : 0,
  fpsVal: sampleFps,
  capFrames: maxFrames,
  targetDir: framesDir,
  prefix: 'frame',
  sheetPath: mainContactSheetPath,
});

// 3. Auto high-density opening hook pass (0..20s) for long videos (>45s) unless disabled or in custom window
let hookSeq = { files: [], contactSheet: null };
if (!hasCustomWindow && durationSec > 45 && hookSec > 0) {
  const effectiveHookSpan = Math.min(hookSec, durationSec);
  const hookCap = Math.min(36, Math.max(8, Math.ceil(effectiveHookSpan * hookFps) + 2));
  hookSeq = runExtractSequence({
    startSec: 0,
    spanSec: effectiveHookSpan,
    fpsVal: hookFps,
    capFrames: hookCap,
    targetDir: path.join(outDir, 'hook'),
    prefix: 'hook',
    sheetPath: path.join(outDir, 'hook-contact-sheet.jpg'),
  });
}

// 4. Write exact frame <-> timestamp index JSON
const framesIndexPath = path.join(outDir, 'frames-index.json');
writeFileSync(
  framesIndexPath,
  JSON.stringify(
    {
      ...probeSummary,
      mainFrames: mainSeq.files,
      hookFrames: hookSeq.files,
    },
    null,
    2
  ),
  'utf8'
);

const result = {
  ...probeSummary,
  outDir,
  framesIndexPath,
  contactSheet: mainSeq.contactSheet,
  frameCount: mainSeq.files.length,
  frames: mainSeq.files.map((x) => x.file),
  hookContactSheet: hookSeq.contactSheet,
  hookFrameCount: hookSeq.files.length,
};

console.log(JSON.stringify(result, null, 2));
