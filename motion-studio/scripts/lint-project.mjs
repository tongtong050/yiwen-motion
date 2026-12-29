import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

if (!process.env.__MOTION_STUDIO_TSX) {
  const res = spawnSync(
    process.execPath,
    ['--import', 'tsx', __filename, ...process.argv.slice(2)],
    {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, __MOTION_STUDIO_TSX: '1' },
    }
  );
  process.exit(res.status ?? 1);
}

const { lintProject } = await import('../src/core/lint.ts');
const { DEMO_PROJECT } = await import('../src/core/demoProject.ts');
const { LEGACY_STYLE_ALIASES } = await import('../src/core/themes.ts');

const catalogPath = path.join(ROOT, 'catalog.json');
if (!existsSync(catalogPath)) {
  console.error('Missing catalog.json. Run "npm run sync:effects" first.');
  process.exit(1);
}
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const catalogMap = new Map(catalog.effects.map((e) => [e.id, e]));

const styleCatalogPath = path.join(ROOT, 'style-catalog.json');
const styleMap = new Map();
if (existsSync(styleCatalogPath)) {
  const sc = JSON.parse(readFileSync(styleCatalogPath, 'utf8'));
  for (const s of sc.styles ?? []) styleMap.set(s.id, s);
}

const args = process.argv.slice(2);
let project;
let label = '';
let projectDir = null;

if (args.includes('--demo')) {
  project = DEMO_PROJECT;
  label = 'DEMO_PROJECT';
} else if (args[0]) {
  const target = path.resolve(args[0]);
  if (!existsSync(target)) {
    console.error(`File not found: ${target}`);
    process.exit(1);
  }
  project = JSON.parse(readFileSync(target, 'utf8'));
  label = target;
  projectDir = path.dirname(target);
} else {
  console.error('Usage: node scripts/lint-project.mjs <path/to/motion-project.json> | --demo');
  process.exit(1);
}

const styleKey = project.styleId || project.theme;
const resolvedStyleKey = LEGACY_STYLE_ALIASES[styleKey] ?? styleKey;
const activeStyle = styleMap.get(resolvedStyleKey);

const issues = lintProject(project, catalogMap, activeStyle);

if (projectDir) {
  for (const seg of project.layouts ?? []) {
    const rawSrc = typeof seg.mediaSrc === 'string' ? seg.mediaSrc.trim() : '';
    if (
      !rawSrc ||
      rawSrc.startsWith('http://') ||
      rawSrc.startsWith('https://') ||
      rawSrc.startsWith('data:') ||
      rawSrc.startsWith('sfx://')
    ) {
      continue;
    }
    const rel = rawSrc.replace(/^project:\/\//, '').replace(/^[\\/]+/, '');
    const absPath = path.resolve(projectDir, rel);
    if (!existsSync(absPath)) {
      issues.push({
        id: `missing-layout-media-${seg.id}`,
        rule: 'missing-layout-media',
        severity: 'error',
        message: `布局段 ${seg.id} 指向的媒体文件不存在: ${rel}`,
        targetType: 'layout',
        targetId: seg.id,
        timeSec: seg.start,
      });
      continue;
    }

    if (/\.(mp4|webm|mov)$/i.test(absPath)) {
      const probe = spawnSync(
        'ffprobe',
        [
          '-v',
          'error',
          '-show_entries',
          'format=duration',
          '-of',
          'default=noprint_wrappers=1:nokey=1',
          absPath,
        ],
        { encoding: 'utf8' }
      );
      const clipDur = probe.status === 0 ? Number.parseFloat((probe.stdout ?? '').trim()) : NaN;
      if (Number.isFinite(clipDur) && clipDur > 0) {
        const startOffset = Math.max(0, Number(seg.mediaStartSec ?? 0) || 0);
        const rate =
          seg.mediaPlaybackRate && Number.isFinite(seg.mediaPlaybackRate) && seg.mediaPlaybackRate > 0
            ? seg.mediaPlaybackRate
            : 1;
        const usableDur = Math.max(0, clipDur - startOffset) / rate;
        const slotDur = Math.max(0, seg.end - seg.start);
        if (usableDur + 0.15 < slotDur) {
          issues.push({
            id: `broll-too-short-${seg.id}`,
            rule: 'broll-too-short',
            severity: 'warning',
            message: `布局段 ${seg.id} 槽位需 ${slotDur.toFixed(2)}s，但素材 ${rel} 可用时长仅 ${usableDur.toFixed(2)}s（原始 ${clipDur.toFixed(2)}s）`,
            targetType: 'layout',
            targetId: seg.id,
            timeSec: seg.start,
          });
        }
      }
    }
  }
}

const errors = issues.filter((i) => i.severity === 'error');
const warnings = issues.filter((i) => i.severity === 'warning');

console.log(`Lint [${label}]: ${errors.length} error(s), ${warnings.length} warning(s)`);
for (const issue of issues) {
  const prefix = issue.severity === 'error' ? '[ERROR]' : '[WARN ]';
  console.log(`  ${prefix} (${issue.rule}) ${issue.message}`);
}

process.exit(errors.length > 0 ? 1 : 0);
