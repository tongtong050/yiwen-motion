import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOTION_STUDIO_ROOT = path.resolve(__dirname, '..', '..', '..', '..', 'motion-studio');
const STYLES_DIR = path.join(MOTION_STUDIO_ROOT, 'src', 'styles');
const EFFECTS_DIR = path.join(MOTION_STUDIO_ROOT, 'src', 'effects');

const args = process.argv.slice(2);

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log(`Usage:
  node check-content-naming.mjs [--all] [--style <id1,id2>] [--effect <id1,id2>] [--forbid <w1,w2>]

Checks that learned Styles and Effects:
  1. Use strict kebab-case content/visual IDs
  2. Never contain creator/blogger/channel/platform naming or "同款"
  3. Contain no placeholder text leaks (TODO/待填/示例文案)
  4. Do not match any custom --forbid words (e.g. stripped source blogger names)
`);
  process.exit(0);
}

const getCsv = (flag) => {
  const idx = args.indexOf(flag);
  if (idx === -1 || !args[idx + 1]) return [];
  return args[idx + 1]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

const checkAll = args.includes('--all');
const targetStyles = getCsv('--style');
const targetEffects = getCsv('--effect');
const customForbid = getCsv('--forbid');

const BUILTIN_FORBIDDEN_RE =
  /(同款|博主|UP主|up主|老师风|频道|MCN|小红书|抖音|B站|bilibili|youtube|youtuber|tiktok|influencer|creator|扒自|仿制)/i;
const PLACEHOLDER_RE = /(TODO|待填|示例文案|placeholder)/i;
const KEBAB_RE = /^[a-z0-9][a-z0-9-]{1,42}$/;

const violations = [];
const checked = [];

function checkMetadataFields(kindLabel, id, meta, extraText = '') {
  checked.push(`${kindLabel}:${id}`);

  if (!KEBAB_RE.test(id)) {
    violations.push(`[${kindLabel}:${id}] ID 必须为 2-43 位小写 kebab-case`);
  }
  if (!['draft', 'ready', 'archived'].includes(meta.status)) {
    violations.push(`[${kindLabel}:${id}] status "${meta.status}" 非法（应为 draft/ready/archived）`);
  }

  const fields = [
    ['id', meta.id],
    ['name', meta.name],
    ['tagline', meta.tagline],
    ['summary', meta.summary],
    ['tags', (meta.tags ?? []).join(' ')],
    ['triggers', (meta.triggers ?? []).join(' ')],
    ['suitableTopics', (meta.suitableTopics ?? []).join(' ')],
    ['notes', meta.notes],
  ];

  for (const [fieldName, rawVal] of fields) {
    const val = String(rawVal ?? '');
    if (!val) continue;

    if (fieldName === 'name' || fieldName === 'tagline' || fieldName === 'id') {
      if (val.includes('@')) {
        violations.push(`[${kindLabel}:${id}] ${fieldName} 不得包含 "@" 账号符号 ("${val}")`);
      }
    }

    const m = val.match(BUILTIN_FORBIDDEN_RE);
    if (m) {
      violations.push(
        `[${kindLabel}:${id}] ${fieldName} 含禁止的来源/博主命名词 "${m[1]}" ("${val}")`
      );
    }

    for (const fw of customForbid) {
      if (fw.length >= 2 && val.toLowerCase().includes(fw.toLowerCase())) {
        violations.push(
          `[${kindLabel}:${id}] ${fieldName} 命中禁用来源词 "${fw}" ("${val}")`
        );
      }
    }

    if (PLACEHOLDER_RE.test(val)) {
      violations.push(`[${kindLabel}:${id}] ${fieldName} 含占位符文案 ("${val}")`);
    }
  }

  if (extraText) {
    if (PLACEHOLDER_RE.test(extraText)) {
      violations.push(`[${kindLabel}:${id}] index.tsx defaults 含占位符文案`);
    }
    for (const fw of customForbid) {
      if (fw.length >= 2 && extraText.toLowerCase().includes(fw.toLowerCase())) {
        violations.push(`[${kindLabel}:${id}] index.tsx 命中禁用来源词 "${fw}"`);
      }
    }
  }
}

// Check styles
if (existsSync(STYLES_DIR)) {
  const styleDirs = readdirSync(STYLES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'shared')
    .map((d) => d.name);

  for (const sId of styleDirs) {
    if (!checkAll && !targetStyles.includes(sId)) continue;
    const metaPath = path.join(STYLES_DIR, sId, 'meta.json');
    if (!existsSync(metaPath)) {
      violations.push(`[style:${sId}] 缺少 meta.json`);
      continue;
    }
    const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    checkMetadataFields('style', sId, meta);
  }
  for (const reqId of targetStyles) {
    if (!styleDirs.includes(reqId)) {
      violations.push(`[style:${reqId}] 指定风格目录不存在`);
    }
  }
}

// Check effects
if (existsSync(EFFECTS_DIR)) {
  const foundEffects = new Map();
  for (const cat of readdirSync(EFFECTS_DIR, { withFileTypes: true })) {
    if (!cat.isDirectory() || cat.name === 'shared') continue;
    const catDir = path.join(EFFECTS_DIR, cat.name);
    for (const item of readdirSync(catDir, { withFileTypes: true })) {
      if (!item.isDirectory()) continue;
      const metaPath = path.join(catDir, item.name, 'meta.json');
      if (existsSync(metaPath)) {
        foundEffects.set(item.name, path.join(catDir, item.name));
      }
    }
  }

  for (const [eId, eDir] of foundEffects.entries()) {
    if (!checkAll && !targetEffects.includes(eId)) continue;
    const meta = JSON.parse(readFileSync(path.join(eDir, 'meta.json'), 'utf8'));
    const tsxPath = path.join(eDir, 'index.tsx');
    const tsxText = existsSync(tsxPath) ? readFileSync(tsxPath, 'utf8') : '';
    checkMetadataFields('effect', eId, meta, tsxText);
  }

  for (const reqId of targetEffects) {
    if (!foundEffects.has(reqId)) {
      violations.push(`[effect:${reqId}] 指定模板目录不存在`);
    }
  }
}

console.log(
  `check-content-naming: checked ${checked.length} asset(s), ${violations.length} violation(s)`
);
for (const v of violations) {
  console.error(`  [ERROR] ${v}`);
}

process.exit(violations.length > 0 ? 1 : 0);
