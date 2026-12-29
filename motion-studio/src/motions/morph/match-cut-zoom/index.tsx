import React from 'react';
import { Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface MatchCutParams {
  portalLabel: string;
  nextLabel: string;
  zoomDepth: number;
}

const MatchCutPreview: React.FC<MotionRenderProps<MatchCutParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const p = interpolate(progress, [0.18, 0.78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pivot = 0.5;
  const sceneAScale =
    p < pivot
      ? interpolate(Easing.in(Easing.exp)(p / pivot), [0, 1], [1, params.zoomDepth])
      : params.zoomDepth;
  const sceneAOpacity = interpolate(p, [0.42, 0.55], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sceneBScale =
    p < pivot
      ? 0.42
      : interpolate(MOTION_EASINGS.expoOut((p - pivot) / (1 - pivot)), [0, 1], [0.42, 1]);
  const sceneBOpacity = interpolate(p, [0.44, 0.56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const frameW = isPortrait ? 660 : 760;
  const frameH = isPortrait ? 440 : 420;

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
      {/* Scene A */}
      {sceneAOpacity > 0.01 ? (
        <div
          style={{
            ...motionCardStyle(theme, theme.sky),
            position: 'absolute',
            width: frameW,
            height: frameH,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${sceneAScale.toFixed(4)})`,
            opacity: sceneAOpacity,
            borderColor: theme.sky,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: theme.sky }}>
            ANCHOR FRAME A · 穿过中心视窗
          </div>
          <div
            style={{
              marginTop: 18,
              width: '62%',
              height: '58%',
              borderRadius: 16,
              border: `2.5px dashed ${accentColor}`,
              background: `${accentColor}12`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 30,
              fontWeight: 900,
              color: theme.ink,
            }}
          >
            {params.portalLabel}
          </div>
        </div>
      ) : null}

      {/* Scene B */}
      {sceneBOpacity > 0.01 ? (
        <div
          style={{
            ...motionCardStyle(theme, accentColor),
            position: 'absolute',
            width: frameW,
            height: frameH,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${sceneBScale.toFixed(4)})`,
            opacity: sceneBOpacity,
            borderColor: accentColor,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: accentColor }}>
            ANCHOR FRAME B · 同位无缝接力
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: isPortrait ? 44 : 48,
              fontWeight: 900,
              color: theme.ink,
              textAlign: 'center',
            }}
          >
            {params.nextLabel}
          </div>
          <div style={{ marginTop: 10, fontSize: 18, color: theme.sub }}>
            速度矢量连续 · 几何边界自然承接
          </div>
        </div>
      ) : null}
    </div>
  );
};

const def: MotionDef<MatchCutParams> = {
  id: 'match-cut-zoom',
  name: '匹配剪辑穿梭',
  enName: 'Match Cut / Seamless Zoom',
  category: 'morph',
  status: 'ready',
  tagline: '几何锚点同位放大 · 无缝穿过画面',
  summary:
    '利用前后画面中心一致的几何窗口，将前场景急速推大穿越并对齐后场景轮廓接力落位，实现一镜到底穿梭感。',
  applicableTo: ['mg', 'broll', 'transition'],
  motionPrompt:
    '【匹配剪辑穿梭执行规范】1.同位锚点：前50%将场景A中心窗按 Expo-In 放大至 3.4× 并在中点交叠。2.顺承矢量：场景B从 0.42× 按 Expo-Out 落定 1.0× 保持速度连续。3.避忌：前后须共享清晰几何轮廓锚点。',
  flowPrompt:
    'seamless match cut zoom transition pushing smoothly through a centered geometric frame into a new scene with identical centered framing, continuous forward momentum',
  recipe: '同心锚点 scale(1→3.4) 交叠接力 → scale(0.42→1.0) · 2.4s',
  triggers: ['进入实操演示', '从概念穿入界面', '一镜到底章节转场', '工作流连贯推进'],
  tags: ['一镜到底', '几何对齐', '双轨通用'],
  defaultDurationSec: 2.4,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    portalLabel: '点击进入真实工作台',
    nextLabel: '实时界面操作已就位',
    zoomDepth: 3.4,
  },
  controls: [
    { key: 'portalLabel', label: 'A场入口视窗文案', type: 'text' },
    { key: 'nextLabel', label: 'B场落位标题', type: 'text' },
    { key: 'zoomDepth', label: '穿越放大倍率', type: 'range', min: 2.2, max: 4.5, step: 0.2 },
  ],
  Component: MatchCutPreview,
};

export default def;
