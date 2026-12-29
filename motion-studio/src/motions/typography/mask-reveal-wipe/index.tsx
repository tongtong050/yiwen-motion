import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface MaskRevealParams {
  kicker: string;
  headline: string;
  direction: 'vertical-split' | 'horizontal-wipe';
}

const MaskRevealPreview: React.FC<MotionRenderProps<MaskRevealParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const lineP = interpolate(progress, [0.04, 0.24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: MOTION_EASINGS.expoOut,
  });
  const revealP = interpolate(progress, [0.16, 0.56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: MOTION_EASINGS.expoOut,
  });
  const subP = interpolate(progress, [0.28, 0.64], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: MOTION_EASINGS.expoOut,
  });

  if (params.direction === 'horizontal-wipe') {
    const clipRight = (1 - revealP) * 100;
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
          padding: isPortrait ? 60 : 120,
          boxSizing: 'border-box',
          fontFamily: FONT_SANS,
        }}
      >
        <div
          style={{
            position: 'relative',
            padding: '28px 44px',
            borderLeft: `4px solid ${accentColor}`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 800,
              color: accentColor,
              clipPath: `inset(0 ${((1 - subP) * 100).toFixed(1)}% 0 0)`,
            }}
          >
            {params.kicker}
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: isPortrait ? 64 : 84,
              fontWeight: 900,
              color: theme.ink,
              fontFamily: theme.fontDisplay ?? FONT_SANS,
              clipPath: `inset(0 ${clipRight.toFixed(1)}% 0 0)`,
              transform: `translate3d(${interpolate(revealP, [0, 1], [-24, 0]).toFixed(1)}px, 0, 0)`,
            }}
          >
            {params.headline}
          </div>
        </div>
      </div>
    );
  }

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
        padding: isPortrait ? 52 : 100,
        boxSizing: 'border-box',
        fontFamily: FONT_SANS,
      }}
    >
      {/* 上半遮罩框：主标题从轴线向上滑出 */}
      <div style={{ overflow: 'hidden', padding: '6px 12px' }}>
        <div
          style={{
            fontSize: isPortrait ? 66 : 88,
            fontWeight: 900,
            lineHeight: 1.1,
            color: theme.ink,
            fontFamily: theme.fontDisplay ?? FONT_SANS,
            transform: `translate3d(0, ${interpolate(revealP, [0, 1], [115, 0]).toFixed(1)}%, 0)`,
          }}
        >
          {params.headline}
        </div>
      </div>

      {/* 隐形中轴参考线 */}
      <div
        style={{
          width: (isPortrait ? 720 : 880) * lineP,
          height: 3,
          borderRadius: 999,
          background: accentColor,
          margin: '16px 0',
        }}
      />

      {/* 下半遮罩框：Kicker 从轴线向下滑出 */}
      <div style={{ overflow: 'hidden', padding: '4px 12px' }}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: isPortrait ? 20 : 22,
            fontWeight: 800,
            letterSpacing: 2,
            color: accentColor,
            transform: `translate3d(0, ${interpolate(subP, [0, 1], [-125, 0]).toFixed(1)}%, 0)`,
          }}
        >
          {params.kicker}
        </div>
      </div>
    </div>
  );
};

const def: MotionDef<MaskRevealParams> = {
  id: 'mask-reveal-wipe',
  name: '遮罩切片揭示',
  enName: 'Mask Reveal / Track Matte',
  category: 'typography',
  status: 'ready',
  tagline: '隐藏裁切线滑出 · 极净编辑级利落感',
  summary:
    '元素沿隐形裁切轴线（overflow:hidden 或 clipPath）干净利落地双向滑出，零多余拖尾，适合科技与杂志高级字卡。',
  applicableTo: ['mg'],
  motionPrompt:
    '【遮罩切片揭示执行规范】1.真实裁切：外层 overflow:hidden 或 clipPath 配合内层逆向滑入，可配 2px 中轴线先行扫开。2.曲线：Expo-Out 零拖泥带水。3.避忌：不叠加 blur 或大幅弹跳。',
  recipe: 'overflow:hidden + translate 115%→0 · 中轴先行 · Expo-Out · 2.6s',
  triggers: ['章节标题引入', '极简观点出场', '引用原文揭示', '杂志/科技感字卡'],
  tags: ['高级克制', '切片裁切', '纯MG'],
  defaultDurationSec: 2.6,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    kicker: 'CHAPTER 02 · CLEAN TRACK MATTE',
    headline: '像切纸般利落揭示',
    direction: 'vertical-split',
  },
  controls: [
    { key: 'headline', label: '主标题', type: 'text' },
    { key: 'kicker', label: '副标签', type: 'text' },
    {
      key: 'direction',
      label: '揭示轴向',
      type: 'select',
      options: [
        { label: '中轴上下对开 (Vertical Split)', value: 'vertical-split' },
        { label: '横向线性擦除 (Horizontal Wipe)', value: 'horizontal-wipe' },
      ],
    },
  ],
  Component: MaskRevealPreview,
};

export default def;
