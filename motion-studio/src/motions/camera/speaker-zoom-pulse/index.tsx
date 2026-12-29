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

interface SpeakerZoomPulseParams {
  emphasisText: string;
  peakScale: number;
  pulsePeak: number;
}

const SpeakerZoomPulsePreview: React.FC<MotionRenderProps<SpeakerZoomPulseParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const peak = Math.max(0.25, Math.min(0.75, Number(params.pulsePeak ?? 0.42)));
  const peakScale = Math.max(1.1, Math.min(1.45, Number(params.peakScale ?? 1.24)));
  const holdHalf = 0.08;
  const peakStart = Math.max(0.08, peak - holdHalf);
  const peakEnd = Math.min(0.92, peak + holdHalf);

  let scale = 1;
  let phaseLabel = 'MEDIUM · 基准景别';
  let isPeakZone = false;

  if (progress <= peakStart) {
    const k = clamp01(progress / peakStart);
    scale = 1 + (peakScale - 1) * MOTION_EASINGS.expoOut(k);
    phaseLabel = 'PUSH-IN · 推近强调';
  } else if (progress <= peakEnd) {
    scale = peakScale;
    phaseLabel = 'PEAK HOLD · 重点定格';
    isPeakZone = true;
  } else {
    const k = clamp01((progress - peakEnd) / Math.max(0.05, 1 - peakEnd));
    scale = 1 + (peakScale - 1) * (1 - MOTION_EASINGS.smoothInOut(k));
    phaseLabel = 'PULL-BACK · 平滑缩回';
  }

  const badgeOp = interpolate(
    progress,
    [peakStart - 0.06, peakStart, peakEnd, peakEnd + 0.08],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const stageW = isPortrait ? 880 : 1260;
  const stageH = isPortrait ? 1040 : 680;
  const headSize = isPortrait ? 180 : 156;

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
          borderColor: isPeakZone ? accentColor : theme.borderStrong,
          boxShadow: isPeakZone
            ? `0 24px 60px rgba(0,0,0,0.45), 0 0 0 2px ${accentColor}88`
            : undefined,
        }}
      >
        {/* 模拟主播取景画面层（以人脸为中心缩放） */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${scale.toFixed(4)})`,
            transformOrigin: '50% 38%',
            background: theme.isDark
              ? `radial-gradient(circle at 50% 36%, ${accentColor}26 0%, ${theme.bg} 72%)`
              : `radial-gradient(circle at 50% 36%, ${accentColor}1c 0%, ${theme.bg} 72%)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* 背景参考网格 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
              backgroundSize: '64px 64px',
              opacity: 0.45,
            }}
          />

          {/* 人物头肩剪影与人脸锚点 */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginTop: -40,
            }}
          >
            <div
              style={{
                width: headSize,
                height: headSize,
                borderRadius: '50%',
                border: `2.5px solid ${accentColor}`,
                background: `${accentColor}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 36px ${accentColor}33`,
                position: 'relative',
              }}
            >
              {/* 人脸取景十字准星 */}
              <div
                style={{
                  position: 'absolute',
                  width: 34,
                  height: 2,
                  background: accentColor,
                  opacity: 0.9,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  width: 2,
                  height: 34,
                  background: accentColor,
                  opacity: 0.9,
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  bottom: 14,
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  fontWeight: 800,
                  color: accentColor,
                }}
              >
                FACE ANCHOR
              </span>
            </div>
            <div
              style={{
                width: headSize * 1.95,
                height: headSize * 0.95,
                marginTop: 18,
                borderRadius: `${headSize}px ${headSize}px 24px 24px`,
                border: `2px solid ${theme.borderStrong}`,
                background: `${theme.surface2}cc`,
              }}
            />
          </div>
        </div>

        {/* 顶部相机状态条 */}
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 26,
            right: 26,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              background: theme.glassBg,
              border: `1px solid ${theme.borderStrong}`,
              fontFamily: FONT_MONO,
              fontSize: 13,
              fontWeight: 800,
              color: isPeakZone ? accentColor : theme.ink,
            }}
          >
            {phaseLabel}
          </div>
          <div
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              background: theme.glassBg,
              border: `1px solid ${accentColor}66`,
              fontFamily: FONT_MONO,
              fontSize: 14,
              fontWeight: 900,
              color: accentColor,
            }}
          >
            SCALE {scale.toFixed(2)}×
          </div>
        </div>

        {/* 峰值金句胶囊 */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 84,
            transform: `translate(-50%, ${((1 - badgeOp) * 14).toFixed(1)}px)`,
            opacity: badgeOp,
            padding: '12px 26px',
            borderRadius: 999,
            background: accentColor,
            color: theme.isDark ? '#0b1116' : '#ffffff',
            fontWeight: 900,
            fontSize: isPortrait ? 26 : 24,
            boxShadow: `0 14px 34px ${accentColor}55`,
            whiteSpace: 'nowrap',
          }}
        >
          {params.emphasisText}
        </div>

        {/* 底部倍率曲线进度条 */}
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            bottom: 24,
            height: 26,
            borderRadius: 8,
            background: theme.glassBg,
            border: `1px solid ${theme.border}`,
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
            gap: 12,
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 800, color: theme.sub }}>
            1.00× → {peakScale.toFixed(2)}× → 1.00×
          </span>
          <div
            style={{
              flex: 1,
              height: 6,
              borderRadius: 999,
              background: theme.border,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: `${peakStart * 100}%`,
                width: `${(peakEnd - peakStart) * 100}%`,
                top: 0,
                bottom: 0,
                background: `${accentColor}55`,
              }}
            />
            <div
              style={{
                width: `${progress * 100}%`,
                height: '100%',
                background: accentColor,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const def: MotionDef<SpeakerZoomPulseParams> = {
  ...(meta as MotionMetaShape),
  defaults: {
    emphasisText: '重点结论：放大强调再缩回',
    peakScale: 1.24,
    pulsePeak: 0.42,
  },
  controls: [
    { key: 'emphasisText', label: '峰值高光金句', type: 'text' },
    { key: 'peakScale', label: '放大峰值倍率', type: 'range', min: 1.1, max: 1.45, step: 0.02, unit: '×' },
    { key: 'pulsePeak', label: '峰值位置', type: 'range', min: 0.25, max: 0.75, step: 0.02 },
  ],
  Component: SpeakerZoomPulsePreview,
};

type MotionMetaShape = Omit<MotionDef<SpeakerZoomPulseParams>, 'defaults' | 'controls' | 'Component'>;

export default def;
