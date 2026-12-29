import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  clamp01,
  easeOut,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';
import {
  DiagonalSweepOverlay,
  TopTopicPill,
  UiMediaBackdrop,
  computeCameraTransform,
  hexToRgba,
  mixHex,
} from '../../shared/uiClimaxHelpers';

export interface UiMetricSurgeParams {
  topPill: string;
  mediaSrc: string;
  mediaKind: 'auto' | 'image' | 'video';
  kicker: string;
  metricLabel: string;
  startValue: number;
  endValue: number;
  decimals: number;
  prefix: string;
  suffix: string;
  deltaBadge: string;
  focusX: number;
  focusY: number;
  zoomEnd: number;
  uiColor: string;
  energyColor: string;
  showSweepExit: boolean;
}

const defaults: UiMetricSurgeParams = {
  topPill: '',
  mediaSrc: '',
  mediaKind: 'auto',
  kicker: 'PERFORMANCE BOOST //',
  metricLabel: '响应速度',
  startValue: 1.0,
  endValue: 3.4,
  decimals: 1,
  prefix: '×',
  suffix: '',
  deltaBadge: '提速 3.4× · 省额度',
  focusX: 50,
  focusY: 48,
  zoomEnd: 1.32,
  uiColor: '#2DD4BF',
  energyColor: '#F5B82E',
  showSweepExit: false,
};

const Component: React.FC<EffectRenderProps<UiMetricSurgeParams>> = ({
  params,
  theme,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { width, height, isPortrait } = useStageMetrics(aspectRatio);

  const uiColor = params.uiColor || '#2DD4BF';
  const energyColor = params.energyColor || '#F5B82E';
  const focusX = Number.isFinite(params.focusX) ? params.focusX : 50;
  const focusY = Number.isFinite(params.focusY) ? params.focusY : 48;
  const zoomEnd = Number.isFinite(params.zoomEnd) ? params.zoomEnd : 1.32;

  const tZoomEnd = totalSec * 0.28;
  const tSurgeStart = totalSec * 0.28;
  const tSurgeEnd = totalSec * 0.72;
  const tPeak = totalSec * 0.72;
  const tHoldEnd = totalSec * 0.88;

  const zoomInP = interpolate(t, [0, tZoomEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const zoomOutP = params.showSweepExit
    ? 0
    : interpolate(t, [tHoldEnd, totalSec], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
  const scale = interpolate(zoomInP - zoomOutP, [0, 1], [1.0, zoomEnd]);
  const cam = computeCameraTransform(width, height, focusX, focusY, scale, 0.5);

  const surgeP = interpolate(t, [tSurgeStart, tSurgeEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const startVal = Number.isFinite(params.startValue) ? params.startValue : 1.0;
  const endVal = Number.isFinite(params.endValue) ? params.endValue : 3.4;
  const decimals = Math.max(0, Math.min(3, Math.round(params.decimals ?? 1)));
  const currentVal = interpolate(surgeP, [0, 1], [startVal, endVal]);
  const formattedVal = `${params.prefix || ''}${currentVal.toFixed(decimals)}${params.suffix || ''}`;

  const lockIn = easeOut(t, totalSec * 0.14, 0.3);
  const pulseRingP = t >= tPeak ? clamp01((t - tPeak) / 0.65) : 0;
  const badgeScale = slamScale(t, tPeak - 0.04);
  const badgeAlpha = easeOut(t, tPeak - 0.04, 0.18);
  const activeColor = mixHex(uiColor, energyColor, surgeP);

  const cardW = isPortrait ? 640 : 540;
  const cardLeft = Math.max(48, Math.min(width - cardW - 48, cam.screenX - cardW / 2));
  const cardTop = Math.max(isPortrait ? 240 : 120, Math.min(height - (isPortrait ? 460 : 340), cam.screenY - 125));

  const fallbackUi = (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: `radial-gradient(860px 480px at 50% 45%, ${hexToRgba(uiColor, 0.16)}, transparent 70%), #0A0D14`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
      }}
    >
      <div
        style={{
          width: isPortrait ? 880 : 1060,
          borderRadius: 22,
          background: '#121622',
          border: '1px solid rgba(255,255,255,0.1)',
          padding: 34,
          boxShadow: '0 32px 84px rgba(0,0,0,0.65)',
          display: 'grid',
          gridTemplateColumns: isPortrait ? '1fr' : '1.2fr 0.8fr',
          gap: 24,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: '#94A3B8', marginBottom: 14 }}>
            QUOTA & LATENCY TELEMETRY
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: 180 }}>
            {[36, 42, 48, 55, 62, 74, 88, 98].map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h * (0.55 + 0.45 * surgeP)}%`,
                  borderRadius: '8px 8px 3px 3px',
                  background: i >= 6 ? energyColor : hexToRgba(uiColor, 0.72),
                }}
              />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>
          <div
            style={{
              padding: 18,
              borderRadius: 14,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ fontSize: 14, color: '#94A3B8' }}>缓存命中率</div>
            <div style={{ fontSize: 32, fontWeight: 900, color: uiColor, marginTop: 4 }}>96.4%</div>
          </div>
          <div
            style={{
              padding: 18,
              borderRadius: 14,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ fontSize: 14, color: '#94A3B8' }}>单次推理延迟</div>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#F8FAFC', marginTop: 4 }}>180 ms</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', pointerEvents: 'none' }}>
      <UiMediaBackdrop
        mediaSrc={params.mediaSrc}
        mediaKind={params.mediaKind}
        isRendering={isRendering}
        width={width}
        height={height}
        originX={cam.originX}
        originY={cam.originY}
        scale={scale}
        tx={cam.tx}
        ty={cam.ty}
        fallback={fallbackUi}
      />

      {/* Soft backdrop separation behind metric card */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `rgba(7, 10, 16, ${(0.42 * lockIn * (1 - zoomOutP)).toFixed(3)})`,
          zIndex: 20,
        }}
      />

      {/* Radiating peak ring */}
      {pulseRingP > 0 && pulseRingP < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: cardLeft + cardW / 2,
            top: cardTop + 110,
            width: cardW,
            height: 220,
            borderRadius: 28,
            border: `3px solid ${energyColor}`,
            transform: `translate(-50%, -50%) scale(${1 + pulseRingP * 0.35})`,
            opacity: 1 - pulseRingP,
            zIndex: 24,
          }}
        />
      ) : null}

      {/* Main Overclock Metric HUD Card */}
      <div
        style={{
          position: 'absolute',
          left: cardLeft,
          top: cardTop,
          width: cardW,
          opacity: lockIn,
          transform: `translate3d(0, ${(1 - lockIn) * 20}px, 0)`,
          zIndex: 30,
        }}
      >
        <FloatingModule t={t} ampY={5} ampX={1.5} period={3.9}>
          <div
            style={{
              padding: '26px 30px',
              borderRadius: 22,
              background: theme.isDark ? 'rgba(11, 14, 22, 0.94)' : 'rgba(18, 22, 32, 0.94)',
              border: `2px solid ${activeColor}`,
              boxShadow: `0 24px 62px rgba(0,0,0,0.65), 0 0 ${22 + surgeP * 26}px ${hexToRgba(
                activeColor,
                0.35
              )}`,
              backdropFilter: 'blur(14px)',
              position: 'relative',
            }}
          >
            {params.deltaBadge ? (
              <div
                style={{
                  position: 'absolute',
                  right: 22,
                  top: -20,
                  padding: '8px 18px',
                  borderRadius: 999,
                  background: energyColor,
                  color: '#111827',
                  fontFamily: FONT_SANS,
                  fontSize: 18,
                  fontWeight: 900,
                  boxShadow: `0 10px 26px ${hexToRgba(energyColor, 0.5)}`,
                  transform: `scale(${badgeScale.toFixed(3)})`,
                  opacity: badgeAlpha,
                }}
              >
                {params.deltaBadge}
              </div>
            ) : null}

            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 900,
                letterSpacing: 1.8,
                color: activeColor,
              }}
            >
              {params.kicker}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 16,
                marginTop: 10,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 800, color: '#E2E8F0' }}>
                {params.metricLabel}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: isPortrait ? 64 : 74,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: '#FFFFFF',
                  textShadow: `0 0 28px ${hexToRgba(activeColor, 0.65)}`,
                }}
              >
                {formattedVal}
              </span>
            </div>

            {/* Energy progress bar */}
            <div
              style={{
                marginTop: 18,
                height: 14,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.09)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(18 + surgeP * 82).toFixed(1)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${uiColor} 0%, ${energyColor} 85%, #FFFFFF 100%)`,
                  boxShadow: `0 0 18px ${energyColor}`,
                }}
              />
            </div>
          </div>
        </FloatingModule>
      </div>

      <TopTopicPill text={params.topPill} accentColor={energyColor} isPortrait={isPortrait} />

      <DiagonalSweepOverlay
        t={t}
        totalSec={totalSec}
        enabled={params.showSweepExit}
        energyColor={energyColor}
        width={width}
        height={height}
      />
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<UiMetricSurgeParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'topPill', label: '顶部主题胶囊', type: 'text' },
    { key: 'mediaSrc', label: '录屏或截图路径', type: 'media', accept: 'image/*,video/*', noun: '界面素材' },
    {
      key: 'mediaKind',
      label: '素材类型',
      type: 'select',
      options: [
        { label: '自动识别', value: 'auto' },
        { label: '静态图片', value: 'image' },
        { label: '视频片段', value: 'video' },
      ],
    },
    { key: 'kicker', label: '英文眉标', type: 'text' },
    { key: 'metricLabel', label: '指标名称', type: 'text' },
    { key: 'startValue', label: '起始数值', type: 'range', min: 0, max: 1000, step: 0.5 },
    { key: 'endValue', label: '目标数值', type: 'range', min: 0, max: 1000, step: 0.5 },
    { key: 'decimals', label: '小数位数', type: 'range', min: 0, max: 2, step: 1 },
    { key: 'prefix', label: '数值前缀', type: 'text' },
    { key: 'suffix', label: '数值单位', type: 'text' },
    { key: 'deltaBadge', label: '右上角涨幅标签', type: 'text' },
    { key: 'focusX', label: '焦点水平位置', type: 'range', min: 10, max: 90, step: 1, unit: '%' },
    { key: 'focusY', label: '焦点垂直位置', type: 'range', min: 15, max: 85, step: 1, unit: '%' },
    { key: 'zoomEnd', label: '推镜倍率', type: 'range', min: 1.0, max: 2.2, step: 0.04, unit: '×' },
    { key: 'uiColor', label: '原界面控件色', type: 'color' },
    { key: 'energyColor', label: '高潮强调色', type: 'color' },
    { key: 'showSweepExit', label: '末尾斜向扫光转场', type: 'toggle' },
  ],
  Component,
};

export default effectDef;
