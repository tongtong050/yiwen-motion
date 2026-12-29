import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface KineticParams {
  word1: string;
  word2: string;
  word3: string;
  pace: number;
}

const KineticTypographyPreview: React.FC<MotionRenderProps<KineticParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { t } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const step = 0.45 / Math.max(0.5, params.pace);

  const p1 = interpolate(t, [0.05, 0.05 + 0.32], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: MOTION_EASINGS.snapOut,
  });
  const p2 = interpolate(t, [0.05 + step, 0.05 + step + 0.34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: MOTION_EASINGS.backOut,
  });
  const p3 = interpolate(t, [0.05 + step * 2.1, 0.05 + step * 2.1 + 0.34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: MOTION_EASINGS.expoOut,
  });

  // Invert background flash right when word 3 hits
  const hitFlash = interpolate(
    t,
    [0.05 + step * 2.1, 0.05 + step * 2.1 + 0.18],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isPortrait ? 26 : 22,
        fontFamily: theme.fontDisplay ?? FONT_SANS,
      }}
    >
      {/* Line 1: Slide from left */}
      <div
        style={{
          fontSize: isPortrait ? 64 : 78,
          fontWeight: 900,
          color: theme.sub,
          opacity: p1,
          transform: `translate3d(${interpolate(p1, [0, 1], [-180, 0]).toFixed(1)}px, 0, 0)`,
          letterSpacing: -1,
        }}
      >
        {params.word1}
      </div>

      {/* Line 2: Slam scale */}
      <div
        style={{
          fontSize: isPortrait ? 92 : 118,
          fontWeight: 900,
          lineHeight: 1.05,
          color: theme.ink,
          opacity: p2,
          transform: `scale(${interpolate(p2, [0, 1], [1.45, 1]).toFixed(4)})`,
          letterSpacing: -2,
        }}
      >
        {params.word2}
      </div>

      {/* Line 3: Highlight inversion pill */}
      <div
        style={{
          marginTop: 8,
          padding: isPortrait ? '18px 36px' : '20px 48px',
          borderRadius: theme.borderRadius ?? 14,
          background: accentColor,
          color: theme.isDark ? '#0b1116' : '#ffffff',
          fontSize: isPortrait ? 58 : 72,
          fontWeight: 900,
          opacity: p3,
          transform: `translate3d(0, ${interpolate(p3, [0, 1], [48, 0]).toFixed(1)}px, 0) scale(${interpolate(
            hitFlash,
            [0, 0.5, 1],
            [0.92, 1.08, 1]
          ).toFixed(4)})`,
          boxShadow: `0 20px 50px ${accentColor}55`,
        }}
      >
        {params.word3}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: isPortrait ? 110 : 48,
          fontFamily: FONT_MONO,
          fontSize: 14,
          color: theme.sub,
          fontWeight: 700,
        }}
      >
        KINETIC TYPOGRAPHY · 3-BEAT RHYTHM · PACE {params.pace.toFixed(1)}×
      </div>
    </div>
  );
};

const def: MotionDef<KineticParams> = {
  id: 'kinetic-typography',
  name: '动能排版',
  enName: 'Kinetic Typography',
  category: 'typography',
  status: 'ready',
  tagline: '短词重音卡点 · 缩放撞击与底色反转',
  summary:
    '把口播重音拆解为 2–4 个短词组，通过方向滑入、缩放砸落与实色块反白依次卡点爆发，瞬间抓住观众注意力。',
  applicableTo: ['mg'],
  motionPrompt:
    '【动能排版执行规范】1.短词切片：拆为 2–4 个≤6字短词逐个卡点。2.反差：关键词采用大字号 + 反白块 + Snap-Out 缩放砸落。3.安全区：避开底部字幕安全区。4.严禁用于 Flow AI 生字。',
  recipe: '2–4 词卡点切片 · Snap-Out/Back-Out 砸落 · 关键词反白块 · 2.8s',
  triggers: ['黄金前7秒钩子', '强观点暴击', '金句强调', '口播反转点'],
  tags: ['高冲击', '口播卡点', '纯MG'],
  defaultDurationSec: 2.8,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    word1: '别再硬塞特效',
    word2: '先把运镜定下来',
    word3: '节奏才高级',
    pace: 1.0,
  },
  controls: [
    { key: 'word1', label: '第一拍短句', type: 'text' },
    { key: 'word2', label: '第二拍重音', type: 'text' },
    { key: 'word3', label: '第三拍反白爆点', type: 'text' },
    { key: 'pace', label: '卡点节奏倍率', type: 'range', min: 0.6, max: 1.6, step: 0.1 },
  ],
  Component: KineticTypographyPreview,
};

export default def;
