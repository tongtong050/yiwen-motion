import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface RackFocusParams {
  frontTitle: string;
  backTitle: string;
  maxBlurPx: number;
}

const RackFocusPreview: React.FC<MotionRenderProps<RackFocusParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  // 0 -> front focused, 1 -> back focused
  const shift = MOTION_EASINGS.smoothInOut(
    interpolate(progress, [0.28, 0.62], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const frontBlur = shift * params.maxBlurPx;
  const frontOpacity = interpolate(shift, [0, 1], [1, 0.38]);
  const frontScale = interpolate(shift, [0, 1], [1.02, 0.92]);

  const backBlur = (1 - shift) * params.maxBlurPx;
  const backOpacity = interpolate(shift, [0, 1], [0.38, 1]);
  const backScale = interpolate(shift, [0, 1], [0.92, 1.03]);

  const cardW = isPortrait ? 740 : 720;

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
      {/* 后景证据卡 */}
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          position: 'absolute',
          width: cardW,
          padding: 40,
          transform: `translate3d(${isPortrait ? 40 : 190}px, ${isPortrait ? -170 : -75}px, 0) scale(${backScale.toFixed(4)})`,
          filter: `blur(${backBlur.toFixed(1)}px)`,
          opacity: backOpacity,
          zIndex: shift > 0.5 ? 5 : 2,
          borderColor: shift > 0.5 ? accentColor : theme.border,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: accentColor }}>
          PLANE B · 底层真相 / 证据
        </div>
        <div style={{ fontSize: 38, fontWeight: 900, color: theme.ink, marginTop: 10 }}>
          {params.backTitle}
        </div>
        <div style={{ fontSize: 18, color: theme.sub, marginTop: 10 }}>
          焦平面后移时，背景层 blur 归零并放大浮出
        </div>
      </div>

      {/* 前景表象卡 */}
      <div
        style={{
          ...motionCardStyle(theme, theme.sky),
          position: 'absolute',
          width: cardW,
          padding: 40,
          transform: `translate3d(${isPortrait ? -40 : -190}px, ${isPortrait ? 150 : 85}px, 0) scale(${frontScale.toFixed(4)})`,
          filter: `blur(${frontBlur.toFixed(1)}px)`,
          opacity: frontOpacity,
          zIndex: shift > 0.5 ? 2 : 5,
          borderColor: shift <= 0.5 ? theme.sky : theme.border,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: theme.sky }}>
          PLANE A · 表面现象
        </div>
        <div style={{ fontSize: 38, fontWeight: 900, color: theme.ink, marginTop: 10 }}>
          {params.frontTitle}
        </div>
        <div style={{ fontSize: 18, color: theme.sub, marginTop: 10 }}>
          失焦时平滑虚化退让，为重点证据让出视觉重心
        </div>
      </div>

      {/* 底部焦点距离指示条 */}
      <div
        style={{
          position: 'absolute',
          bottom: isPortrait ? 110 : 48,
          padding: '8px 20px',
          borderRadius: 999,
          background: theme.glassBg,
          border: `1px solid ${theme.borderStrong}`,
          fontFamily: FONT_MONO,
          fontSize: 14,
          fontWeight: 800,
          color: shift > 0.5 ? accentColor : theme.sky,
        }}
      >
        RACK FOCUS · {shift > 0.5 ? 'LOCKED ON PLANE B (底层证据)' : 'LOCKED ON PLANE A (表象)'}
      </div>
    </div>
  );
};

const def: MotionDef<RackFocusParams> = {
  id: 'rack-focus',
  name: '焦移虚实切换',
  enName: 'Rack Focus',
  category: 'morph',
  status: 'ready',
  tagline: '前虚后实 ⇄ 前实后虚 · 电影级景深换焦',
  summary:
    '模拟大光圈电影镜头换焦，在前景表象与后景证据之间对称切换 blur 虚化与缩放景深，优雅完成视线引导。',
  applicableTo: ['mg', 'broll'],
  motionPrompt:
    '【焦移虚实切换执行规范】1.对称景深：0.45s–0.75s 内失焦层 blur(0→10px)+微缩+降透，合焦层 blur(10→0px)+放大。2.层级：合焦方 zIndex 必须高于失焦方。3.避忌：只用于切换瞬间，勿让核心信息长期模糊。',
  flowPrompt:
    'cinematic rack focus shot shifting shallow depth of field cleanly from foreground object to background screen, creamy bokeh blur transition, smooth pull focus',
  recipe: '前景 blur(0→10px) + 背景 blur(10→0px) · S-Curve · 3.0s',
  triggers: ['表象切入本质', '前后证据交替', '弹出补充说明', '主副视角切换'],
  tags: ['大光圈景深', '电影换焦', '双轨通用'],
  defaultDurationSec: 3.0,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    frontTitle: '表面看起来很便宜',
    backTitle: '后台按 4× 速率极速扣费',
    maxBlurPx: 10,
  },
  controls: [
    { key: 'frontTitle', label: '前景焦点文案', type: 'text' },
    { key: 'backTitle', label: '后景焦点文案', type: 'text' },
    { key: 'maxBlurPx', label: '最大虚化半径 (px)', type: 'range', min: 4, max: 18, step: 1 },
  ],
  Component: RackFocusPreview,
};

export default def;
