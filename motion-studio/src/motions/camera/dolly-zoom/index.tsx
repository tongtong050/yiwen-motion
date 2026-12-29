import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  computeDollyZoom,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface DollyZoomParams {
  headline: string;
  subline: string;
  strength: number;
  direction: 'in' | 'out';
}

const DollyZoomPreview: React.FC<MotionRenderProps<DollyZoomParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  // Ping-pong or hold-end smoothly inside loop
  const activeP = interpolate(progress, [0.06, 0.78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const effectiveP = params.direction === 'out' ? 1 - activeP : activeP;
  const { bgScale, fgScale, vignetteOpacity, fovMm } = computeDollyZoom(
    effectiveP,
    params.strength
  );

  const ringCount = 7;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
      }}
    >
      {/* 远景透视空间层：急速放大/拉伸 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${bgScale.toFixed(4)})`,
          transformOrigin: 'center center',
        }}
      >
        {Array.from({ length: ringCount }).map((_, idx) => {
          const ratio = (idx + 1) / ringCount;
          const rw = (isPortrait ? 860 : 1480) * ratio;
          const rh = (isPortrait ? 1320 : 860) * ratio;
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: rw,
                height: rh,
                borderRadius: 20,
                border: `2px solid ${idx % 2 === 0 ? accentColor : theme.borderStrong}`,
                opacity: 0.14 + (1 - ratio) * 0.28,
              }}
            />
          );
        })}

        {/* 透视射线 */}
        {[0, 45, 90, 135].map((deg) => (
          <div
            key={deg}
            style={{
              position: 'absolute',
              width: Math.max(width, height) * 1.4,
              height: 2,
              background: `linear-gradient(90deg, ${accentColor}44, transparent 35%, transparent 65%, ${accentColor}44)`,
              transform: `rotate(${deg}deg)`,
              opacity: 0.45,
            }}
          />
        ))}
      </div>

      {/* 暗角压迫层 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(circle at 50% 50%, transparent 32%, rgba(0,0,0,${vignetteOpacity.toFixed(3)}) 100%)`,
        }}
      />

      {/* 前景主体层：反向微缩以维持稳态占比 */}
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          position: 'relative',
          width: isPortrait ? 760 : 720,
          padding: isPortrait ? '44px 40px' : '42px 48px',
          transform: `scale(${fgScale.toFixed(4)})`,
          textAlign: 'center',
          zIndex: 4,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '5px 14px',
            borderRadius: 999,
            background: `${accentColor}22`,
            border: `1px solid ${accentColor}66`,
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 800,
            color: accentColor,
            marginBottom: 18,
          }}
        >
          <span>DOLLY ZOOM</span>
          <span>·</span>
          <span>{fovMm}mm</span>
        </div>
        <div
          style={{
            fontSize: isPortrait ? 52 : 56,
            fontWeight: 900,
            lineHeight: 1.15,
            color: theme.ink,
            fontFamily: theme.fontDisplay ?? FONT_SANS,
          }}
        >
          {params.headline}
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: isPortrait ? 24 : 22,
            color: theme.sub,
            fontWeight: 600,
          }}
        >
          {params.subline}
        </div>
      </div>

      {/* 顶部光学参数条 */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 90 : 52,
          left: isPortrait ? 54 : 72,
          right: isPortrait ? 54 : 72,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_MONO,
          fontSize: 14,
          fontWeight: 700,
          color: theme.sub,
        }}
      >
        <span>BG SCALE: {bgScale.toFixed(2)}×</span>
        <span style={{ color: accentColor }}>FG COUNTER: {fgScale.toFixed(2)}×</span>
      </div>
    </div>
  );
};

const def: MotionDef<DollyZoomParams> = {
  id: 'dolly-zoom',
  name: '希区考克变焦',
  enName: 'Dolly Zoom / Vertigo',
  category: 'camera',
  status: 'ready',
  tagline: '前景稳住 · 背景急速压迫拉伸',
  summary:
    '摄影机物理后拉同时镜头变焦推进，前景主体占比不变而远景透视剧烈压缩，制造惊愕、危机反转与强烈视觉压迫感。',
  applicableTo: ['mg', 'broll'],
  motionPrompt:
    '【希区考克变焦执行规范】1.层级拆解：拆分「远景空间/网格透视层」与「前景主体核心层」。2.反向缩放：在 1.2s–2.2s 内，远景层按 easeInOut 从 scale(1.0) 拉升至 scale(1.72) 并收紧暗角；前景层反向微缩至 scale(0.86) 维持占比平衡。3.避忌：远景线条避免 1px 闪烁细边。',
  flowPrompt:
    'cinematic Hitchcock dolly zoom vertigo shot, camera dollies backward while zooming lens inward, subject centered while background architecture stretches dramatically in perspective, tense dramatic lighting',
  recipe: '远景 1.0→1.72× + 前景 1.0→0.86× · S-Curve · 3.2s',
  triggers: ['惊愕反转', '危机预警', '算力失控', '封号风险', '顿悟瞬间'],
  tags: ['电影感', '压迫感', '双轨通用'],
  defaultDurationSec: 3.2,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    headline: '规则突然收紧',
    subline: '前景主体不变 · 背景透视急速压迫',
    strength: 0.72,
    direction: 'in',
  },
  controls: [
    { key: 'headline', label: '核心警告标题', type: 'text' },
    { key: 'subline', label: '副标题说明', type: 'text' },
    { key: 'strength', label: '透视压缩强度', type: 'range', min: 0.25, max: 1.0, step: 0.05 },
    {
      key: 'direction',
      label: '变焦方向',
      type: 'select',
      options: [
        { label: '背景推进压迫 (Push-Pull In)', value: 'in' },
        { label: '背景退远豁然 (Pull-Push Out)', value: 'out' },
      ],
    },
  ],
  Component: DollyZoomPreview,
};

export default def;
