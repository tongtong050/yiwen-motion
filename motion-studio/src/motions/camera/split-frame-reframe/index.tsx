import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  clamp01,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';
import meta from './meta.json';

interface SplitFrameReframeParams {
  side: 'split-left' | 'split-right';
  cutStyle: 'smooth' | 'punch' | 'cut';
  closeupScale: number;
}

function transitionCurve(t01: number, cutStyle: SplitFrameReframeParams['cutStyle']): number {
  const p = clamp01(t01);
  if (cutStyle === 'cut') return p >= 0.15 ? 1 : 0;
  if (cutStyle === 'punch') return MOTION_EASINGS.backOut(p);
  return MOTION_EASINGS.expoOut(p);
}

const SplitFrameReframePreview: React.FC<MotionRenderProps<SplitFrameReframeParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const stageW = isPortrait ? 900 : 1320;
  const stageH = isPortrait ? 1120 : 720;
  const closeupScale = Math.max(1.12, Math.min(1.35, Number(params.closeupScale ?? 1.22)));
  const isRight = params.side === 'split-right';

  // Phase 1 [0..0.24]: fullscreen 1.0x
  // Phase 2 [0.24..0.68]: split-left/right
  // Phase 3 [0.68..1.00]: closeup fullscreen
  const toSplit = transitionCurve((progress - 0.2) / 0.14, params.cutStyle);
  const toCloseup = transitionCurve((progress - 0.66) / 0.14, params.cutStyle);

  const pad = 28;
  const splitW = isPortrait ? stageW - pad * 2 : Math.round(stageW * 0.4);
  const splitH = isPortrait ? Math.round(stageH * 0.4) : stageH - pad * 2;
  const splitX = isPortrait ? pad : isRight ? stageW - splitW - pad : pad;
  const splitY = pad;

  const boxX = interpolate(toSplit, [0, 1], [0, splitX]) * (1 - toCloseup);
  const boxY = interpolate(toSplit, [0, 1], [0, splitY]) * (1 - toCloseup);
  const boxW =
    interpolate(toSplit, [0, 1], [stageW, splitW]) * (1 - toCloseup) + stageW * toCloseup;
  const boxH =
    interpolate(toSplit, [0, 1], [stageH, splitH]) * (1 - toCloseup) + stageH * toCloseup;
  const boxR = Math.max(0, interpolate(toSplit, [0, 1], [0, 22]) * (1 - toCloseup));

  const speakerScale =
    interpolate(toSplit, [0, 1], [1.0, 1.16]) * (1 - toCloseup) + closeupScale * toCloseup;

  const cardOp = clamp01(toSplit) * (1 - clamp01(toCloseup * 1.4));
  const modeLabel =
    toCloseup > 0.5
      ? `FULLSCREEN CLOSEUP · ${closeupScale.toFixed(2)}×`
      : toSplit > 0.5
      ? `${params.side.toUpperCase()} · 40% 分屏`
      : 'FULLSCREEN · 1.00× 中景';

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
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          position: 'relative',
          width: stageW,
          height: stageH,
          overflow: 'hidden',
          background: theme.bg,
        }}
      >
        {/* 对侧动效与证据展示舞台 */}
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? pad : isRight ? pad : splitW + pad * 1.6,
            top: isPortrait ? splitH + pad * 1.5 : pad,
            width: isPortrait ? stageW - pad * 2 : stageW - splitW - pad * 2.6,
            height: isPortrait ? stageH - splitH - pad * 2.5 : stageH - pad * 2,
            borderRadius: 20,
            border: `1.5px solid ${accentColor}55`,
            background: theme.surface2,
            padding: 28,
            opacity: cardOp,
            transform: `translate3d(${((1 - cardOp) * (isRight ? -24 : 24)).toFixed(1)}px, 0, 0)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: accentColor }}>
              EVIDENCE / STAGE AREA · 60%
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: theme.ink, marginTop: 10 }}>
              大屏证据与动效主视觉区
            </div>
            <div style={{ fontSize: 18, color: theme.sub, marginTop: 8, lineHeight: 1.5 }}>
              人物稳居一侧分屏，既保留真人口播情感连接，又释放充足版面呈现结构对比与操作细节。
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {['KEY METRIC +4.8×', 'ZERO OCCLUSION'].map((tag) => (
              <div
                key={tag}
                style={{
                  padding: '14px 16px',
                  borderRadius: 12,
                  background: theme.bg,
                  border: `1px solid ${theme.borderStrong}`,
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  fontWeight: 800,
                  color: theme.ink,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>

        {/* 连续变焦与移动的人物窗口 */}
        <div
          style={{
            position: 'absolute',
            left: boxX,
            top: boxY,
            width: boxW,
            height: boxH,
            borderRadius: boxR,
            overflow: 'hidden',
            border: boxR > 1 ? `2px solid ${accentColor}99` : 'none',
            boxShadow: boxR > 1 ? `0 20px 50px rgba(0,0,0,0.48)` : 'none',
            background: theme.isDark
              ? `radial-gradient(circle at 50% 35%, ${accentColor}28 0%, #0d131a 74%)`
              : `radial-gradient(circle at 50% 35%, ${accentColor}20 0%, #e2e8f0 74%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              transform: `scale(${speakerScale.toFixed(4)})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 126,
                height: 126,
                borderRadius: '50%',
                border: `2.5px solid ${accentColor}`,
                background: `${accentColor}22`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 900,
                color: accentColor,
              }}
            >
              SPEAKER
            </div>
            <div
              style={{
                width: 240,
                height: 120,
                marginTop: 14,
                borderRadius: '110px 110px 16px 16px',
                border: `2px solid ${theme.borderStrong}`,
                background: `${theme.surface}bb`,
              }}
            />
          </div>
        </div>

        {/* 角落景别读数 */}
        <div
          style={{
            position: 'absolute',
            left: 24,
            bottom: 20,
            padding: '6px 14px',
            borderRadius: 999,
            background: theme.glassBg,
            border: `1px solid ${accentColor}88`,
            fontFamily: FONT_MONO,
            fontSize: 13,
            fontWeight: 900,
            color: accentColor,
          }}
        >
          {modeLabel} · {params.cutStyle.toUpperCase()}
        </div>
      </div>
    </div>
  );
};

type MotionMetaShape = Omit<MotionDef<SplitFrameReframeParams>, 'defaults' | 'controls' | 'Component'>;

const def: MotionDef<SplitFrameReframeParams> = {
  ...(meta as MotionMetaShape),
  defaults: {
    side: 'split-left',
    cutStyle: 'smooth',
    closeupScale: 1.22,
  },
  controls: [
    {
      key: 'side',
      label: '分屏方位',
      type: 'select',
      options: [
        { label: '左人物分屏 (split-left)', value: 'split-left' },
        { label: '右人物分屏 (split-right)', value: 'split-right' },
      ],
    },
    {
      key: 'cutStyle',
      label: '切镜曲线',
      type: 'select',
      options: [
        { label: '平滑推拉 (smooth)', value: 'smooth' },
        { label: '弹性快切 (punch)', value: 'punch' },
        { label: '瞬间硬切景别 (cut)', value: 'cut' },
      ],
    },
    { key: 'closeupScale', label: '近景特写倍率', type: 'range', min: 1.12, max: 1.35, step: 0.02, unit: '×' },
  ],
  Component: SplitFrameReframePreview,
};

export default def;
