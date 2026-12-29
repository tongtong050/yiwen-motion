import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(ROOT, 'style-catalog.json');
const POSTERS_DIR = path.join(ROOT, 'public', 'style-posters');

if (!existsSync(CATALOG_PATH)) {
  console.error('Missing style-catalog.json. Run "npm run sync:styles" first.');
  process.exit(1);
}

const catalog = JSON.parse(readFileSync(CATALOG_PATH, 'utf8'));
const args = process.argv.slice(2);
const captureAll = args.includes('--all');
const targetIds = captureAll
  ? catalog.styles.map((s) => s.id)
  : args.filter((a) => !a.startsWith('--'));

if (targetIds.length === 0) {
  console.error('Usage: node scripts/capture-style-poster.mjs <styleId> | --all');
  process.exit(1);
}

mkdirSync(POSTERS_DIR, { recursive: true });
const cliEntry = path.join(ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

let failed = 0;
for (const id of targetIds) {
  const meta = catalog.styles.find((s) => s.id === id);
  if (!meta) {
    console.error(`Unknown styleId: ${id}`);
    failed++;
    continue;
  }

  // Frame 138 (~4.6s, 1.9s into middle slot 2) captures fully drawn charts, highlight strokes & layout cleanly
  const stillFrame = 138;
  const outPng = path.join(POSTERS_DIR, `${id}.png`);
  const tmpProps = path.join(ROOT, `.style-poster-props-${id}.json`);
  writeFileSync(
    tmpProps,
    JSON.stringify({
      styleId: id,
      aspectRatio: '16:9',
    }),
    'utf8'
  );

  console.log(`Capturing style poster for ${id} at frame ${stillFrame}...`);
  const res = spawnSync(
    process.execPath,
    [
      cliEntry,
      'still',
      'src/remotion/index.ts',
      'StyleShowcaseComposition',
      outPng,
      `--frame=${stillFrame}`,
      `--props=${tmpProps}`,
      '--gl=angle',
    ],
    { cwd: ROOT, stdio: 'inherit' }
  );
  rmSync(tmpProps, { force: true });

  if (res.status !== 0) {
    console.error(`Failed capturing style poster for ${id}`);
    failed++;
  } else {
    console.log(`Saved ${outPng}`);
  }
}

if (failed > 0) process.exit(1);
