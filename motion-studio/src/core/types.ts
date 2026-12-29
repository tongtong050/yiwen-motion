import type { ComponentType } from 'react';

export type AspectRatio = '16:9' | '9:16';
export type ThemeId = string;
export type EffectLayer = 'behind' | 'front' | 'fullscreen' | 'transition';
export type EffectStatus = 'ready' | 'draft' | 'archived';
export type EffectCategory =
  | 'behind'
  | 'title'
  | 'data'
  | 'structure'
  | 'showcase'
  | 'quote'
  | 'transition';

export type SurfaceVariant =
  | 'glass'
  | 'paper'
  | 'clipping'
  | 'clean'
  | 'terminal'
  | 'brutalist'
  | 'collage'
  | 'darkroom';

export type MotionFeel = 'bouncy' | 'snappy' | 'smooth' | 'crisp' | 'punchy';

export type CaptionStyleKind =
  | 'capsule'
  | 'paper-bar'
  | 'marker-strip'
  | 'clean-glass'
  | 'terminal-bar'
  | 'brutalist-block'
  | 'collage-cutout'
  | 'darkroom-strip';

export type PipBorderStyle =
  | 'glow-ring'
  | 'ink-frame'
  | 'tape-frame'
  | 'silver-ring'
  | 'gold-frame'
  | 'hard-black'
  | 'cutout-white'
  | 'film-frame';

export type BackdropKind =
  | 'watermark'
  | 'paper'
  | 'clipping'
  | 'keynote'
  | 'finance'
  | 'brutalist'
  | 'collage'
  | 'darkroom';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  description: string;
  bg: string;
  surface: string;
  surface2: string;
  glassBg: string;
  border: string;
  borderStrong: string;
  ink: string;
  sub: string;
  accent: string;
  cyan: string;
  sky: string;
  amber: string;
  coral: string;
  green: string;
  red: string;
  isDark: boolean;
  watermarkColor: string;
  gridColor: string;
  surfaceVariant?: SurfaceVariant;
  borderRadius?: number;
  cardShadow?: string;
  fontDisplay?: string;
  fontBody?: string;
  motionFeel?: MotionFeel;
  floatingEnabled?: boolean;
  floatingAmpScale?: number;
  captionStyle?: CaptionStyleKind;
  pipBorderStyle?: PipBorderStyle;
  defaultTransition?: 'sweep' | 'flash' | 'blinds';
  backdropKind?: BackdropKind;
  grainOpacity?: number;
}

export type MotionCategory = 'camera' | 'physics' | 'typography' | 'morph';
export type MotionScope = 'mg' | 'broll' | 'transition';

export interface StyleMeta {
  id: string;
  name: string;
  tagline: string;
  status: EffectStatus;
  summary: string;
  stylePrompt: string;
  signature?: string[];
  referenceWorks?: string[];
  avoid?: string[];
  assetPrompt?: string;
  suitableTopics: string[];
  tags: string[];
  sfxTone: string;
  densityRange: string;
  recommendedEffects: string[];
  recommendedMotions?: string[];
  compatibleEffects: string[];
  showcaseEffects: string[];
  tokens: ThemeTokens;
  notes?: string;
}

export interface MotionMeta {
  id: string;
  name: string;
  enName: string;
  category: MotionCategory;
  status: EffectStatus;
  tagline: string;
  summary: string;
  applicableTo: MotionScope[];
  motionPrompt: string;
  flowPrompt?: string;
  recipe: string;
  triggers: string[];
  tags: string[];
  defaultDurationSec: number;
  supportedRatios: AspectRatio[];
  notes?: string;
}

export interface MotionRenderProps<P = Record<string, unknown>> {
  params: P;
  theme: ThemeTokens;
  accentColor: string;
  durationSec: number;
  durationInFrames: number;
  fps: number;
  aspectRatio: AspectRatio;
  isRendering: boolean;
}

export interface MotionDef<P = Record<string, unknown>> extends MotionMeta {
  defaults: P;
  controls: ControlDef[];
  Component: ComponentType<MotionRenderProps<P>>;
}

export interface MotionCatalogEntry extends MotionMeta {
  controlKeys: string[];
  hasPoster?: boolean;
}

export interface StyleBackdropProps {
  tokens: ThemeTokens;
  accentColor: string;
  watermarkLabel?: string;
  durationSec: number;
  durationInFrames: number;
  fps: number;
  aspectRatio: AspectRatio;
}

export interface StyleDef extends StyleMeta {
  BackdropComponent: ComponentType<StyleBackdropProps>;
}

export interface StyleCatalogEntry extends StyleMeta {
  hasPoster?: boolean;
}

export type ControlDef =
  | {
      key: string;
      label: string;
      type: 'range';
      min: number;
      max: number;
      step: number;
      unit?: string;
    }
  | { key: string; label: string; type: 'text'; placeholder?: string }
  | {
      key: string;
      label: string;
      type: 'textarea';
      rows?: number;
      help?: string;
    }
  | {
      key: string;
      label: string;
      type: 'select';
      options: { label: string; value: string }[];
    }
  | { key: string; label: string; type: 'toggle' }
  | { key: string; label: string; type: 'color' }
  | { key: string; label: string; type: 'media'; accept?: string; noun?: string };

export interface EffectMeta {
  id: string;
  name: string;
  category: EffectCategory;
  layer: EffectLayer;
  status: EffectStatus;
  summary: string;
  triggers: string[];
  tags: string[];
  defaultDurationSec: number;
  minDurationSec: number;
  maxDurationSec: number;
  defaultSfx: string;
  internalSfxCount?: number;
  supportedRatios: AspectRatio[];
  requiredMedia?: string[];
  notes?: string;
}

export interface EffectRenderProps<P = Record<string, unknown>> {
  params: P;
  theme: ThemeTokens;
  accentColor: string;
  durationSec: number;
  durationInFrames: number;
  fps: number;
  aspectRatio: AspectRatio;
  isRendering: boolean;
}

export interface EffectDef<P = Record<string, unknown>> extends EffectMeta {
  defaults: P;
  controls: ControlDef[];
  Component: ComponentType<EffectRenderProps<P>>;
}

export type LayoutMode =
  | 'fullscreen'
  | 'watermark'
  | 'split-left'
  | 'split-right'
  | 'pip-br'
  | 'pip-bl'
  | 'pip-tr'
  | 'pip-tl'
  | 'screen-only';

export type SpeakerCameraMotion =
  | 'none'
  | 'zoom-pulse'
  | 'push-in'
  | 'pull-out'
  | 'dolly-breath';

export type LayoutTransitionKind =
  | 'auto'
  | 'smooth'
  | 'cut'
  | 'punch'
  | 'whip-left'
  | 'whip-right'
  | 'match-cut'
  | 'rack-focus';

export type EffectMotionKind =
  | 'auto'
  | 'none'
  | 'push-zoom'
  | 'whip-left'
  | 'whip-right'
  | 'slide-up'
  | 'slide-left'
  | 'slide-right'
  | 'rack-focus'
  | 'pop-spring'
  | 'mask-wipe'
  | 'match-cut';

export type LayoutMediaKind = 'screen' | 'broll';

export interface LayoutSegment {
  id: string;
  start: number;
  end: number;
  mode: LayoutMode;
  mediaSrc?: string;
  mediaKind?: LayoutMediaKind;
  mediaLabel?: string;
  mediaStartSec?: number;
  mediaPlaybackRate?: number;
  mediaFadeSec?: number;
  mediaVolume?: number;
  mediaDim?: number;
  pipShape?: 'circle' | 'rounded';
  pipSize?: number;
  faceCx?: number;
  faceCy?: number;
  pipZoom?: number;
  showPipTag?: boolean;
  cameraScale?: number;
  cameraOffsetX?: number;
  cameraOffsetY?: number;
  cameraMotion?: SpeakerCameraMotion;
  cameraMotionStrength?: number;
  cameraPulsePeak?: number;
  transitionIn?: LayoutTransitionKind;
  transitionDur?: number;
  locked?: boolean;
}

export interface RvmSegment {
  id: string;
  start: number;
  end: number;
  src: string;
  sourceOffsetSec?: number;
}

export interface EffectSfxConfig {
  enabled: boolean;
  sound: string;
  volume: number;
}

export interface EffectInstance {
  id: string;
  kind: string;
  start: number;
  end: number;
  layer?: EffectLayer;
  params: Record<string, unknown>;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  speed?: number;
  enterMotion?: EffectMotionKind;
  exitMotion?: EffectMotionKind;
  motionDur?: number;
  bridgeNext?: boolean;
  themeOverride?: ThemeId;
  styleOverride?: string;
  sfx?: EffectSfxConfig;
  locked?: boolean;
  userTouched?: string[];
  lintOff?: boolean | string[];
}

export interface CaptionCue {
  id: string;
  start: number;
  end: number;
  text: string;
  en?: string;
}

export interface SfxCue {
  id: string;
  at: number;
  sound: string;
  volume: number;
  label?: string;
}

export interface MotionProject {
  version: 1;
  name: string;
  aspectRatio: AspectRatio;
  fps: 30;
  durationSec: number;
  theme: ThemeId;
  styleId?: string;
  motionFeelOverride?: MotionFeel;
  motionIds?: string[];
  accentOverride?: string;
  watermarkLabel?: string;
  media: {
    mainVideo?: string;
    previewMainVideo?: string;
    rvmSegments?: RvmSegment[];
    muteRanges?: { start: number; end: number }[];
    bgm?: {
      src: string;
      volume: number;
      duckVolume: number;
      fadeOutSec: number;
      dips?: { start: number; end: number; gain: number; rampSec?: number }[];
    };
  };
  layouts: LayoutSegment[];
  effects: EffectInstance[];
  captions: CaptionCue[];
  captionsStyle: {
    enabled: boolean;
    showEn: boolean;
    fontSize: number;
    bottomMargin: number;
  };
  sfx: SfxCue[];
  updatedAt?: string;
  revision?: number;
}

export interface LintIssue {
  id: string;
  rule: string;
  severity: 'error' | 'warning';
  message: string;
  targetType?: 'effect' | 'layout' | 'project';
  targetId?: string;
  timeSec?: number;
}

export interface EffectCatalogEntry extends EffectMeta {
  controlKeys: string[];
  defaults: Record<string, unknown>;
}
