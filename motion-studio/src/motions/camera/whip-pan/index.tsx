import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  computeWhipPan,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface WhipPanParams {
  sceneATitle: string;
  sceneBTitle: string;
  axis: 'horizontal' | 'vertical';
  blurIntensity: number;
}

const WhipPanPreview: React.FC<MotionRenderProps<WhipPanParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  // Trigger whip pan around middle of loop so user sees Scene A -> Whip -> Scene B settle
  const whipP = interpolate(progress, [0.24, 0.70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dist = params.axis === 'horizontal' ? width : height;
  const { outX, inX, blurPx, isSceneB } = computeWhipPan(whipP, dist);
  const effBlur = (blurPx * params.blurIntensity).toFixed(1);

  const cardW = isPortrait ? 780 : 880;
  const cardH = isPortrait ? 520 : 440;

  const renderCard = (title: string, tag: string, bgHighlight: string, offset: number) => {
    const translate =
      params.axis === 'horizontal'
        ? `translate3d(${offset.toFixed(1)}px, 0, 0)`
        : `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    return (
      <div
        style={{
          ...motionCardStyle(theme, bgHighlight),
          position: 'absolute',
          width: cardW,
          height: cardH,
          padding: 44,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transform: translate,
          filter: Number(effBlur) > 0.5 ? `blur(${Math.min(18, Number(effBlur) * 0.45).toFixed(1)}px)` : undefined,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignSelf: 'flex-start',
            padding: '6px 14px',
            borderRadius: 999,
            background: `${bgHighlight}22`,
            border: `1px solid ${bgHighlight}77`,
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 800,
            color: bgHighlight,
          }}
        >
          {tag}
        </div>
        <div
          style={{
            fontSize: isPortrait ? 52 : 60,
            fontWeight: 900,
            color: theme.ink,
            fontFamily: theme.fontDisplay ?? FONT_SANS,
          }}
        >
          {title}
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: theme.sub }}>
          WHIP PAN · {params.axis.toUpperCase()} · BLUR {effBlur}px
        </div>
      </div>
    );
  };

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
      {!isSceneB ? renderCard(params.sceneATitle, 'SCENE A · 甩出前段', theme.sky, outX) : null}
      {isSceneB ? renderCard(params.sceneBTitle, 'SCENE B · 刹停落位', accentColor, inX) : null}

      {/* 速度峰值流线 */}
      {Number(effBlur) > 3 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              params.axis === 'horizontal'
                ? `linear-gradient(90deg, transparent, ${accentColor}28, transparent)`
                : `linear-gradient(180deg, transparent, ${accentColor}28, transparent)`,
          }}
        />
      ) : null}
    </div>
  );
};

const def: MotionDef<WhipPanParams> = {
  id: 'whip-pan',
  name: '高速甩镜',
  enName: 'Whip Pan',
  category: 'camera',
  status: 'ready',
  tagline: '极速加速度甩出 · 速度峰值无痕切场',
  summary:
    '以极高加速度甩出旧场景，在速度峰值瞬间接力新场景并阻尼刹停，用于话题大转折、章节分幕与快节奏对比。',
  applicableTo: ['mg', 'broll', 'transition'],
  motionPrompt:
    '【高速甩镜执行规范】1.曲线：前段 Expo-In 急加速甩出（45%），后段 Expo-Out 极速切入刹停（55%），严禁匀速平移。2.遮掩：峰值帧加线性拖影与 whoosh 音效。3.避忌：避免连续多段同向甩镜。',
  flowPrompt:
    'fast energetic whip pan camera transition to the right, strong directional motion blur at peak speed, crisp sudden stop locking onto the next scene',
  recipe: 'Expo-In(48%) → 峰值切场 → Expo-Out 刹停 · 0.6s–1.6s',
  triggers: ['章节切换', '话题大转折', '节奏提速', '前后方案对比切换'],
  tags: ['高能转场', '强节奏', '双轨通用'],
  defaultDurationSec: 2.2,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    sceneATitle: '旧方案：手工逐帧硬调',
    sceneBTitle: '新方案：运镜词典直出',
    axis: 'horizontal',
    blurIntensity: 1.0,
  },
  controls: [
    { key: 'sceneATitle', label: '前场景标题', type: 'text' },
    { key: 'sceneBTitle', label: '后场景标题', type: 'text' },
    {
      key: 'axis',
      label: '甩镜方向',
      type: 'select',
      options: [
        { label: '横向甩镜 (Horizontal)', value: 'horizontal' },
        { label: '纵向甩镜 (Vertical)', value: 'vertical' },
      ],
    },
    { key: 'blurIntensity', label: '动态模糊强度', type: 'range', min: 0, max: 1.5, step: 0.1 },
  ],
  Component: WhipPanPreview,
};

export default def;
