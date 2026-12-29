import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(ROOT, 'catalog.json');
const POSTERS_DIR = path.join(ROOT, 'public', 'posters');

if (!existsSync(CATALOG_PATH)) {
  console.error('Missing catalog.json. Run "npm run sync:effects" first.');
  process.exit(1);
}

const catalog = JSON.parse(readFileSync(CATALOG_PATH, 'utf8'));
const args = process.argv.slice(2);
const captureAll = args.includes('--all');
const targetIds = captureAll
  ? catalog.effects.map((e) => e.id)
  : args.filter((a) => !a.startsWith('--'));

if (targetIds.length === 0) {
  console.error('Usage: node scripts/capture-poster.mjs <effectId> | --all');
  process.exit(1);
}

mkdirSync(POSTERS_DIR, { recursive: true });
const cliEntry = path.join(ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

let failed = 0;
for (const id of targetIds) {
  const meta = catalog.effects.find((e) => e.id === id);
  if (!meta) {
    console.error(`Unknown effectId: ${id}`);
    failed++;
    continue;
  }

  const dur = Number(meta.defaultDurationSec ?? 4);
  const stillFrame = Math.max(12, Math.round(dur * 30 * 0.45));
  const outPng = path.join(POSTERS_DIR, `${id}.png`);
  const tmpProps = path.join(ROOT, `.poster-props-${id}.json`);
  writeFileSync(
    tmpProps,
    JSON.stringify({
      effectId: id,
      themeId: 'yiwen-dark',
      aspectRatio: '16:9',
      durationSec: dur,
    }),
    'utf8'
  );

  console.log(`Capturing poster for ${id} at frame ${stillFrame}...`);
  const res = spawnSync(
    process.execPath,
    [
      cliEntry,
      'still',
      'src/remotion/index.ts',
      'EffectPreviewComposition',
      outPng,
      `--frame=${stillFrame}`,
      `--props=${tmpProps}`,
      '--gl=angle',
    ],
    { cwd: ROOT, stdio: 'inherit' }
  );
  rmSync(tmpProps, { force: true });

  if (res.status !== 0) {
    console.error(`Failed capturing poster for ${id}`);
    failed++;
  } else {
    console.log(`Saved ${outPng}`);
  }
}

if (failed > 0) process.exit(1);
