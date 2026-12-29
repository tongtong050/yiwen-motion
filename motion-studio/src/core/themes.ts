import type { AspectRatio, ThemeId, ThemeTokens } from './types';

export const FONT_SANS =
  '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
export const FONT_MONO =
  '"JetBrains Mono", "Cascadia Mono", "Consolas", monospace';
export const FONT_SERIF =
  '"Source Han Serif SC", "Noto Serif SC", "Songti SC", Georgia, serif';

export const LEGACY_STYLE_ALIASES: Record<string, string> = {
  'editorial-light': 'editorial-paper',
  'tech-hud': 'finance-gold',
};

export const THEMES: Record<ThemeId, ThemeTokens> = {
  'yiwen-dark': {
    id: 'yiwen-dark',
    name: '一文同学暗纹风',
    description: 'Ep26 验证预设：炭墨编辑室底板、无紫蓝渐变、高对比青/琥珀强调',
    bg: '#101216',
    surface: '#171B22',
    surface2: '#202630',
    glassBg: 'rgba(18, 22, 30, 0.90)',
    border: 'rgba(255, 255, 255, 0.13)',
    borderStrong: 'rgba(255, 255, 255, 0.26)',
    ink: '#F5F7FA',
    sub: '#949EAE',
    accent: '#2DD4BF',
    cyan: '#2DD4BF',
    sky: '#38BDF8',
    amber: '#F5B82E',
    coral: '#D97757',
    green: '#34D399',
    red: '#F87171',
    isDark: true,
    watermarkColor: 'rgba(255, 255, 255, 0.056)',
    gridColor: 'rgba(255, 255, 255, 0.022)',
    surfaceVariant: 'glass',
    borderRadius: 22,
    motionFeel: 'snappy',
    floatingEnabled: true,
    floatingAmpScale: 1,
    captionStyle: 'capsule',
    pipBorderStyle: 'glow-ring',
    defaultTransition: 'sweep',
    backdropKind: 'watermark',
    grainOpacity: 0,
  },
  'editorial-paper': {
    id: 'editorial-paper',
    name: '极简杂志纸感风',
    description: '暖米白纸纹、衬线与黑体混排、克制墨绿与赭红点缀',
    bg: '#F5F1E8',
    surface: '#FFFDF8',
    surface2: '#EAE3D3',
    glassBg: 'rgba(255, 253, 248, 0.96)',
    border: 'rgba(28, 25, 23, 0.14)',
    borderStrong: 'rgba(28, 25, 23, 0.30)',
    ink: '#1C1917',
    sub: '#6B6257',
    accent: '#166534',
    cyan: '#0F766E',
    sky: '#0369A1',
    amber: '#B45309',
    coral: '#B91C1C',
    green: '#166534',
    red: '#B91C1C',
    isDark: false,
    watermarkColor: 'rgba(28, 25, 23, 0.045)',
    gridColor: 'rgba(28, 25, 23, 0.04)',
    surfaceVariant: 'paper',
    borderRadius: 8,
    fontDisplay: FONT_SERIF,
    fontBody: FONT_SANS,
    motionFeel: 'smooth',
    floatingEnabled: true,
    floatingAmpScale: 0.45,
    captionStyle: 'paper-bar',
    pipBorderStyle: 'ink-frame',
    defaultTransition: 'flash',
    backdropKind: 'paper',
    grainOpacity: 0.045,
  },
  'vox-clipping': {
    id: 'vox-clipping',
    name: 'Vox 调查桌面拼贴风',
    description: '静态暖旧档案桌面、线索红圈与橄榄荧光扫读',
    bg: '#E4DCCF',
    surface: '#F4EFE4',
    surface2: '#D8CEBE',
    glassBg: 'rgba(244, 239, 228, 0.96)',
    border: 'rgba(23, 23, 22, 0.16)',
    borderStrong: 'rgba(23, 23, 22, 0.34)',
    ink: '#171716',
    sub: '#4A463F',
    accent: '#B65255',
    cyan: '#2E6F7E',
    sky: '#2B5B78',
    amber: '#DACF08',
    coral: '#B65255',
    green: '#2E6B4F',
    red: '#93403C',
    isDark: false,
    watermarkColor: 'rgba(23, 23, 22, 0.045)',
    gridColor: 'rgba(23, 23, 22, 0.04)',
    surfaceVariant: 'clipping',
    borderRadius: 2,
    fontDisplay: FONT_SERIF,
    fontBody: FONT_SANS,
    motionFeel: 'crisp',
    floatingEnabled: false,
    floatingAmpScale: 0,
    captionStyle: 'marker-strip',
    pipBorderStyle: 'tape-frame',
    defaultTransition: 'flash',
    backdropKind: 'clipping',
    grainOpacity: 0,
  },
  'keynote-clean': {
    id: 'keynote-clean',
    name: '发布会极净光影风',
    description: '无网格银白流动柔光与真通透大圆角磨砂玻璃',
    bg: '#F4F6FB',
    surface: '#FFFFFF',
    surface2: '#E9EEF8',
    glassBg: 'rgba(255, 255, 255, 0.68)',
    border: 'rgba(15, 23, 42, 0.08)',
    borderStrong: 'rgba(15, 23, 42, 0.14)',
    ink: '#0F172A',
    sub: '#64748B',
    accent: '#0284C7',
    cyan: '#0D9488',
    sky: '#0284C7',
    amber: '#D97706',
    coral: '#E11D48',
    green: '#16A34A',
    red: '#DC2626',
    isDark: false,
    watermarkColor: 'rgba(15, 23, 42, 0.03)',
    gridColor: 'rgba(15, 23, 42, 0.03)',
    surfaceVariant: 'clean',
    borderRadius: 28,
    motionFeel: 'smooth',
    floatingEnabled: true,
    floatingAmpScale: 0.65,
    captionStyle: 'clean-glass',
    pipBorderStyle: 'silver-ring',
    defaultTransition: 'sweep',
    backdropKind: 'keynote',
    grainOpacity: 0,
  },
  'finance-gold': {
    id: 'finance-gold',
    name: '华尔街财经黑金风',
    description: '深黑精密标尺网格、琥珀金与翡翠绿数据终端美学',
    bg: '#090B0E',
    surface: '#11141B',
    surface2: '#181D27',
    glassBg: 'rgba(15, 19, 27, 0.94)',
    border: 'rgba(245, 184, 46, 0.20)',
    borderStrong: 'rgba(245, 184, 46, 0.45)',
    ink: '#F8FAFC',
    sub: '#8E99AD',
    accent: '#F5B82E',
    cyan: '#2DD4BF',
    sky: '#38BDF8',
    amber: '#F5B82E',
    coral: '#FB923C',
    green: '#22C55E',
    red: '#EF4444',
    isDark: true,
    watermarkColor: 'rgba(245, 184, 46, 0.045)',
    gridColor: 'rgba(245, 184, 46, 0.05)',
    surfaceVariant: 'terminal',
    borderRadius: 10,
    motionFeel: 'crisp',
    floatingEnabled: true,
    floatingAmpScale: 0.55,
    captionStyle: 'terminal-bar',
    pipBorderStyle: 'gold-frame',
    defaultTransition: 'sweep',
    backdropKind: 'finance',
    grainOpacity: 0.015,
  },
  'brutalist-kinetic': {
    id: 'brutalist-kinetic',
    name: '粗野动能高对比风',
    description: '电橙撞色、4px 粗边框与 10px 零模糊硬影',
    bg: '#111111',
    surface: '#181818',
    surface2: '#242424',
    glassBg: 'rgba(20, 20, 20, 0.98)',
    border: '#424242',
    borderStrong: '#FF5A1F',
    ink: '#FFFFFF',
    sub: '#BDBDBD',
    accent: '#FF5A1F',
    cyan: '#00F5D4',
    sky: '#38BDF8',
    amber: '#FFE600',
    coral: '#FF5A1F',
    green: '#22C55E',
    red: '#FF2E54',
    isDark: true,
    watermarkColor: 'rgba(255, 255, 255, 0.06)',
    gridColor: 'rgba(255, 90, 31, 0.08)',
    surfaceVariant: 'brutalist',
    borderRadius: 2,
    motionFeel: 'punchy',
    floatingEnabled: false,
    floatingAmpScale: 0,
    captionStyle: 'brutalist-block',
    pipBorderStyle: 'hard-black',
    defaultTransition: 'blinds',
    backdropKind: 'brutalist',
    grainOpacity: 0.03,
  },
  'darkroom-archive-deck': {
    id: 'darkroom-archive-deck',
    name: '冲印暗房底片档案风',
    description: '安全灯暗红微光、35mm 胶片齿孔轨与接触印样编号美学',
    bg: '#0C0809',
    surface: '#161012',
    surface2: '#21171A',
    glassBg: 'rgba(18, 12, 14, 0.94)',
    border: 'rgba(239, 68, 68, 0.24)',
    borderStrong: 'rgba(239, 68, 68, 0.52)',
    ink: '#F5EFEA',
    sub: '#A89A9D',
    accent: '#EF4444',
    cyan: '#D6C5B3',
    sky: '#94A3B8',
    amber: '#D97706',
    coral: '#EF4444',
    green: '#34D399',
    red: '#DC2626',
    isDark: true,
    watermarkColor: 'rgba(239, 68, 68, 0.05)',
    gridColor: 'rgba(239, 68, 68, 0.055)',
    surfaceVariant: 'darkroom',
    borderRadius: 6,
    motionFeel: 'crisp',
    floatingEnabled: false,
    floatingAmpScale: 0,
    captionStyle: 'darkroom-strip',
    pipBorderStyle: 'film-frame',
    defaultTransition: 'flash',
    backdropKind: 'darkroom',
    grainOpacity: 0.03,
  },
  'midnight-collage': {
    id: 'midnight-collage',
    name: '暗夜纸艺拼贴叙事风',
    description: '深海拼布夜幕、纸白模切描边贴纸与 2.5D 撕纸视差',
    bg: '#111B2E',
    surface: '#16243B',
    surface2: '#1D304D',
    glassBg: 'rgba(17, 27, 46, 0.94)',
    border: 'rgba(239, 236, 230, 0.24)',
    borderStrong: '#EFECE6',
    ink: '#F4EFE6',
    sub: '#AEBCD0',
    accent: '#C9963B',
    cyan: '#89B7CE',
    sky: '#9DC6DA',
    amber: '#C9963B',
    coral: '#9F2B2E',
    green: '#4D9A78',
    red: '#B4373A',
    isDark: true,
    watermarkColor: 'rgba(239, 236, 230, 0.05)',
    gridColor: 'rgba(239, 236, 230, 0.06)',
    surfaceVariant: 'collage',
    borderRadius: 6,
    fontDisplay: FONT_SERIF,
    fontBody: FONT_SANS,
    motionFeel: 'smooth',
    floatingEnabled: false,
    floatingAmpScale: 0,
    captionStyle: 'collage-cutout',
    pipBorderStyle: 'cutout-white',
    defaultTransition: 'sweep',
    backdropKind: 'collage',
    grainOpacity: 0.025,
  },
};

// Legacy aliases
THEMES['editorial-light'] = THEMES['editorial-paper'];
THEMES['tech-hud'] = THEMES['finance-gold'];

export const THEME_OPTIONS = Object.entries(THEMES)
  .filter(([k]) => !LEGACY_STYLE_ALIASES[k])
  .map(([, t]) => ({
    label: t.name,
    value: t.id,
  }));

export const BUILTIN_SFX_OPTIONS = [
  { label: '无音效', value: 'none' },
  { label: '轻柔扫过 (whoosh-soft)', value: 'whoosh-soft' },
  { label: '快速转场风声 (whoosh)', value: 'whoosh' },
  { label: '清脆气泡 (pop)', value: 'pop' },
  { label: '轻量弹出 (pop-light)', value: 'pop-light' },
  { label: '连续气泡 (pop-cluster)', value: 'pop-cluster' },
  { label: '重击落地 (impact)', value: 'impact' },
  { label: '柔和敲击 (hit-soft)', value: 'hit-soft' },
  { label: '相机快门 (shutter)', value: 'shutter' },
  { label: '按键点击 (click)', value: 'click' },
  { label: '确认提示音 (ding)', value: 'ding' },
  { label: '清亮钟声 (chime)', value: 'chime' },
  { label: '晶莹星光 (sparkle)', value: 'sparkle' },
  { label: '能量上升 (rise)', value: 'rise' },
  { label: '机械打字 (type)', value: 'type' },
  { label: '数字故障 (glitch)', value: 'glitch' },
  { label: '阶梯弹出 1x (pop-step-1)', value: 'pop-step-1' },
  { label: '阶梯弹出 1.12x (pop-step-2)', value: 'pop-step-2' },
  { label: '阶梯弹出 1.26x (pop-step-3)', value: 'pop-step-3' },
  { label: '胶片切入 (film-cut)', value: 'film-cut' },
  { label: '机械滚数 (counter-tick)', value: 'counter-tick' },
  { label: '清脆点醒 (glass-ping)', value: 'glass-ping' },
  { label: '钢笔绘线 (pen-draw)', value: 'pen-draw' },
  { label: '纸牌翻倒 (card-knock)', value: 'card-knock' },
  { label: '纸张撕裂 (paper-tear)', value: 'paper-tear' },
  { label: '蓄力吸气 (suck-breath)', value: 'suck-breath' },
  { label: '重铅印章 (stamp-heavy)', value: 'stamp-heavy' },
  { label: '桌面滑展 (desk-slide)', value: 'desk-slide' },
  { label: '滑轨推挤 (slot-push)', value: 'slot-push' },
  { label: '警示脉冲 (alert-pulse)', value: 'alert-pulse' },
];

export const ACCENT_SEMANTICS: Record<string, string> = {
  cyan: 'cyan',
  sky: 'sky',
  amber: 'amber',
  coral: 'coral',
  green: 'green',
  red: 'red',
};

export function resolveAccentColor(
  theme: ThemeTokens,
  accentKeyOrHex?: string,
  projectAccentOverride?: string
): string {
  if (accentKeyOrHex) {
    if (accentKeyOrHex === 'auto') {
      return projectAccentOverride || theme.accent;
    }
    if (accentKeyOrHex in ACCENT_SEMANTICS) {
      return theme[accentKeyOrHex as keyof ThemeTokens] as string;
    }
    if (accentKeyOrHex.startsWith('#') || accentKeyOrHex.startsWith('rgb')) {
      return accentKeyOrHex;
    }
  }
  return projectAccentOverride || theme.accent;
}

export function getDesignDimensions(aspectRatio: AspectRatio): {
  width: number;
  height: number;
} {
  return aspectRatio === '9:16'
    ? { width: 1080, height: 1920 }
    : { width: 1920, height: 1080 };
}

export function getExportDimensions(aspectRatio: AspectRatio): {
  width: number;
  height: number;
} {
  return aspectRatio === '9:16'
    ? { width: 2160, height: 3840 }
    : { width: 3840, height: 2160 };
}

/**
 * Resolves a project media path for either live browser preview (/api/media)
 * or Remotion CLI rendering (staticFile under staged .render-public/).
 */
export function resolveMediaUrl(
  raw: string | undefined,
  isRendering: boolean,
  staticFileFn?: (path: string) => string
): string | undefined {
  if (!raw || raw.trim() === '') return undefined;
  const trimmed = raw.trim();

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (trimmed.startsWith('sfx://')) {
    const name = trimmed.slice('sfx://'.length).replace(/\.mp3$/i, '');
    const rel = `sfx/${name}.mp3`;
    return isRendering && staticFileFn ? staticFileFn(rel) : `/${rel}`;
  }

  if (trimmed.startsWith('/sfx/')) {
    const rel = trimmed.slice(1);
    return isRendering && staticFileFn ? staticFileFn(rel) : trimmed;
  }

  if (trimmed.startsWith('cursor://')) {
    const name = trimmed.slice('cursor://'.length).replace(/\.png$/i, '').replace(/^\/+/, '');
    const rel = `cursors/${name}.png`;
    return isRendering && staticFileFn ? staticFileFn(rel) : `/${rel}`;
  }

  if (trimmed.startsWith('/cursors/')) {
    const rel = trimmed.slice(1);
    return isRendering && staticFileFn ? staticFileFn(rel) : trimmed;
  }

  const normalizedRel = trimmed.replace(/^project:\/\//, '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (isRendering && staticFileFn) {
    return staticFileFn(`project/${normalizedRel}`);
  }
  return `/api/media?rel=${encodeURIComponent(normalizedRel)}`;
}
