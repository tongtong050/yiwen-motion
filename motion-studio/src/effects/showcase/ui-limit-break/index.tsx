import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { clamp01, easeInOut, easeOut, mulberry32, useEffectMotion, useStageMetrics } from '../../shared/primitives';
import {
  ClimaxBadgeCard,
  DiagonalSweepOverlay,
  StylizedCursor,
  TopTopicPill,
  UiMediaBackdrop,
  computeCameraTransform,
  computeShake,
  hexToRgba,
  mixHex,
} from '../../shared/uiClimaxHelpers';

export interface UiLimitBreakParams {
  topPill: string;
  mediaSrc: string;
  mediaKind: 'auto' | 'image' | 'video';
  kicker: string;
  headline: string;
  sliderLabel: string;
  focusX: number;
  focusY: number;
  zoomEnd: number;
  uiColor: string;
  energyColor: string;
  showCursor: boolean;
  showSweepExit: boolean;
}

const defaults: UiLimitBreakParams = {
  topPill: 'Antigravity 必装插件推荐',
  mediaSrc: '',
  mediaKind: 'auto',
  kicker: 'LIMIT BROKEN //',
  headline: '突破上限 · 体验拉满',
  sliderLabel: '推理等级',
  focusX: 34,
  focusY: 68,
  zoomEnd: 1.56,
  uiColor: '#8B5CF6',
  energyColor: '#F5B82E',
  showCursor: true,
  showSweepExit: true,
};

const Component: React.FC<EffectRenderProps<UiLimitBreakParams>> = ({
  params,
  theme,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { width, height, isPortrait } = useStageMetrics(aspectRatio);

  const uiColor = params.uiColor || '#8B5CF6';
  const energyColor = params.energyColor || '#F5B82E';
  const focusX = Number.isFinite(params.focusX) ? params.focusX : 34;
  const focusY = Number.isFinite(params.focusY) ? params.focusY : 68;
  const zoomEnd = Number.isFinite(params.zoomEnd) ? params.zoomEnd : 1.56;

  // Normalized timeline milestones
  const tZoomStart = totalSec * 0.16;
  const tZoomEnd = totalSec * 0.42;
  const tDragStart = totalSec * 0.36;
  const tDragEnd = totalSec * 0.61;
  const tChargeStart = totalSec * 0.61;
  const tBreak = totalSec * 0.74;
  const tCard = totalSec * 0.77;

  const zoomP = interpolate(t, [tZoomStart, tZoomEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const scale = interpolate(zoomP, [0, 1], [1.0, zoomEnd]);

  // Drag progress 0.18 -> 1.0
  const dragP = easeInOut(t, tDragStart, Math.max(0.2, tDragEnd - tDragStart));
  const sliderRatio = interpolate(dragP, [0, 1], [0.18, 1.0]);

  // Charge & Break intensities
  const chargeP = clamp01((t - tChargeStart) / Math.max(0.12, tBreak - tChargeStart));
  const breakP = easeOut(t, tBreak, Math.min(0.45, totalSec * 0.12));
  const isBroken = t >= tBreak;

  const buildupShake = computeShake(t, tChargeStart, Math.max(0.1, tBreak - tChargeStart), 4.5 * chargeP, 101);
  const impactShake = computeShake(t, tBreak, 0.36, 13, 202);
  const shakeX = buildupShake.x + impactShake.x;
  const shakeY = buildupShake.y + impactShake.y;

  const cam = computeCameraTransform(width, height, focusX, focusY, scale, 0.56, shakeX, shakeY);

  // Track geometry in canvas space anchored around (focusX, focusY)
  const trackHalfW = isPortrait ? 185 : 215;
  const trackHeight = isPortrait ? 38 : 42;
  const trackLeft = cam.screenX - trackHalfW * 0.48;
  const trackRight = trackLeft + trackHalfW;
  const trackCenterY = cam.screenY;

  // Cursor path: arrive from bottom-right -> grab handle -> drag right -> pull aside
  const arriveP = easeOut(t, totalSec * 0.06, totalSec * 0.28);
  const pullAsideP = easeOut(t, tDragEnd + 0.05, 0.28);
  const startCursorX = width * 0.76;
  const startCursorY = height * 0.56;
  const handleStartX = trackLeft + trackHalfW * 0.2;
  const handleEndX = trackRight - 14;
  const handleScreenX = interpolate(dragP, [0, 1], [handleStartX, handleEndX]);

  let cursorX = interpolate(arriveP, [0, 1], [startCursorX, handleStartX]);
  let cursorY = interpolate(arriveP, [0, 1], [startCursorY, trackCenterY + 6]);
  if (t >= tDragStart) {
    cursorX = handleScreenX + interpolate(pullAsideP, [0, 1], [0, isPortrait ? 85 : 150]);
    cursorY = trackCenterY + 6 + interpolate(pullAsideP, [0, 1], [0, 48]);
  }
  const cursorMode: 'arrow' | 'hand' = t >= tDragStart - 0.08 && t <= tDragEnd + 0.05 ? 'hand' : 'arrow';
  const cursorPressed = t >= tDragStart && t <= tDragEnd;
  const clickRipple =
    t >= tDragStart - 0.05 && t <= tDragStart + 0.4
      ? clamp01((t - (tDragStart - 0.05)) / 0.4)
      : undefined;

  // Energy bar width (breaks right edge and shoots off screen)
  const fillWidth = isBroken
    ? interpolate(breakP, [0, 1], [trackHalfW, width - trackLeft + 120])
    : trackHalfW * sliderRatio;
  const barColor = isBroken
    ? energyColor
    : chargeP > 0
    ? mixHex(uiColor, energyColor, chargeP)
    : uiColor;

  // Deterministic radial electric sparks at the break point
  const sparkRng = mulberry32(4099);
  const sparks = Array.from({ length: 10 }, (_, idx) => {
    const angle = (-Math.PI * 0.45) + (idx / 9) * (Math.PI * 0.9) + (sparkRng() - 0.5) * 0.14;
    const len = 65 + sparkRng() * 95;
    const isHot = idx % 2 === 0;
    return { angle, len, isHot };
  });

  const shockP = clamp01((t - tBreak) / 0.55);

  // Built-in rich dark IDE workspace fallback when mediaSrc is empty
  const fallbackUi = (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: `radial-gradient(900px 520px at 50% 45%, ${hexToRgba(uiColor, 0.2)}, transparent 70%), #090B11`,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: FONT_SANS,
      }}
    >
      {/* Subtle matrix code rain columns */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.16,
          backgroundImage: `radial-gradient(${hexToRgba(uiColor, 0.45)} 1px, transparent 1px)`,
          backgroundSize: '26px 26px',
        }}
      />

      {/* Top stats card */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: isPortrait ? '13%' : '12%',
          transform: 'translateX(-50%)',
          width: isPortrait ? 660 : 560,
          padding: '18px 22px',
          borderRadius: 14,
          background: 'rgba(17, 20, 29, 0.92)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <span style={{ fontSize: 15, color: '#94A3B8', fontWeight: 700 }}>TOKEN QUOTA & THROUGHPUT</span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: uiColor, fontWeight: 800 }}>LIVE</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 74 }}>
          {[32, 46, 58, 72, 65, 22, 95, 38].map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${h}%`,
                borderRadius: '6px 6px 2px 2px',
                background: i === 6 ? energyColor : hexToRgba(uiColor, 0.72),
              }}
            />
          ))}
        </div>
      </div>

      {/* Model & Reasoning Slider Popover anchored near (focusX, focusY) */}
      <div
        style={{
          position: 'absolute',
          left: `${focusX - 8}%`,
          top: `${focusY - 34}%`,
          width: isPortrait ? 450 : 480,
          borderRadius: 16,
          background: 'rgba(18, 21, 30, 0.96)',
          border: '1px solid rgba(255,255,255,0.14)',
          boxShadow: '0 32px 72px rgba(0,0,0,0.75)',
          padding: '18px 20px',
          transform: 'translate(-20%, 0)',
        }}
      >
        <div style={{ fontSize: 14, color: '#94A3B8', marginBottom: 10 }}>模型</div>
        {[
          { name: 'Gemini 4 Neon', tag: isBroken || dragP > 0.7 ? 'Extra High' : '低', active: true },
          { name: 'Gemini 4 Carbon', tag: '中', active: false },
          { name: 'Claude Opus 5.5', tag: '中', active: false },
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 12px',
              borderRadius: 10,
              marginBottom: 6,
              background: item.active ? hexToRgba(uiColor, 0.14) : 'transparent',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: item.active ? uiColor : '#64748B',
                }}
              />
              <span style={{ fontSize: 16, fontWeight: 700, color: '#F1F5F9' }}>{item.name}</span>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: item.active ? (isBroken ? energyColor : uiColor) : '#64748B',
                }}
              >
                {item.tag}
              </span>
            </div>
            {item.active ? <span style={{ color: '#94A3B8', fontSize: 14 }}>✓</span> : null}
          </div>
        ))}

        {/* Slider header */}
        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 700, color: '#E2E8F0' }}>{params.sliderLabel || '推理等级'}</span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 900,
              color: isBroken ? energyColor : dragP > 0.7 ? uiColor : '#94A3B8',
            }}
          >
            {isBroken ? 'OVERDRIVE' : dragP > 0.75 ? 'Extra' : 'Low'}
          </span>
        </div>

        {/* Base slider track inside mock UI */}
        <div
          style={{
            height: 36,
            borderRadius: 999,
            background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.1)',
            position: 'relative',
          }}
        />
      </div>
    </div>
  );

  const cardTop =
    trackCenterY > height * 0.56
      ? Math.max(isPortrait ? 230 : 120, trackCenterY - (isPortrait ? 230 : 210))
      : Math.min(height - (isPortrait ? 430 : 320), trackCenterY + 86);
  const cardLeft = isPortrait ? 72 : Math.min(width - 660, Math.max(84, trackRight + 28));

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

      {/* Diegetic energy slider & overload break overlay */}
      <div
        style={{
          position: 'absolute',
          left: trackLeft,
          top: trackCenterY - trackHeight / 2,
          width: fillWidth,
          height: trackHeight,
          borderRadius: isBroken ? '999px 0 0 999px' : 999,
          background: `linear-gradient(90deg, ${uiColor} 0%, ${barColor} 78%, #FFFFFF 100%)`,
          boxShadow: `0 0 ${16 + chargeP * 26 + breakP * 32}px ${hexToRgba(barColor, 0.85)}, 0 0 42px ${hexToRgba(
            energyColor,
            0.35 + breakP * 0.45
          )}`,
          border: `1.5px solid ${hexToRgba('#FFFFFF', 0.45 + chargeP * 0.35)}`,
          opacity: t >= tZoomStart ? 1 : easeOut(t, 0, Math.max(0.2, tZoomStart)),
          zIndex: 22,
        }}
      >
        {/* Glowing slider knob before breaking */}
        {!isBroken ? (
          <div
            style={{
              position: 'absolute',
              right: 4,
              top: '50%',
              transform: 'translateY(-50%)',
              width: trackHeight - 8,
              height: trackHeight - 8,
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: `0 0 18px ${energyColor}`,
            }}
          />
        ) : null}
      </div>

      {/* Hot red limit wall before breakthrough */}
      {t >= tChargeStart && !isBroken ? (
        <div
          style={{
            position: 'absolute',
            left: trackRight + 4,
            top: trackCenterY - trackHeight * 0.9,
            width: 5,
            height: trackHeight * 1.8,
            borderRadius: 4,
            background: '#EF4444',
            boxShadow: '0 0 18px #EF4444, 0 0 32px #F59E0B',
            opacity: 0.4 + chargeP * 0.6,
            zIndex: 24,
          }}
        />
      ) : null}

      {/* Shockwave ring + radial electric spark lines at breakthrough */}
      {isBroken && shockP < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: trackRight,
            top: trackCenterY,
            zIndex: 26,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              width: 240,
              height: 240,
              borderRadius: '50%',
              border: `3.5px solid ${energyColor}`,
              boxShadow: `0 0 28px ${hexToRgba(energyColor, 0.7)}`,
              transform: `translate(-50%, -50%) scale(${0.2 + shockP * 1.65})`,
              opacity: 1 - shockP,
            }}
          />
          {sparks.map((s, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: s.len * (0.4 + shockP * 0.9),
                height: 3.5,
                borderRadius: 2,
                background: s.isHot ? '#FFFFFF' : energyColor,
                boxShadow: `0 0 10px ${energyColor}`,
                transformOrigin: '0 50%',
                transform: `rotate(${(s.angle * 180) / Math.PI}deg) translateX(${shockP * 40}px)`,
                opacity: 1 - shockP,
              }}
            />
          ))}
        </div>
      ) : null}

      {/* Climax callout card */}
      <ClimaxBadgeCard
        t={t}
        appearAt={tCard}
        kicker={params.kicker}
        headline={params.headline}
        borderColor={energyColor}
        theme={theme}
        style={{ position: 'absolute', left: cardLeft, top: cardTop }}
      />

      {/* Oversized Screen-Studio cursor */}
      {params.showCursor ? (
        <StylizedCursor
          x={cursorX}
          y={cursorY}
          mode={cursorMode}
          pressed={cursorPressed}
          clickRipple={clickRipple}
          accentColor={energyColor}
          size={isPortrait ? 52 : 60}
        />
      ) : null}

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

export const effectDef: EffectDef<UiLimitBreakParams> = {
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
    { key: 'headline', label: '高潮主标语', type: 'text' },
    { key: 'sliderLabel', label: '滑块名称', type: 'text' },
    { key: 'focusX', label: '焦点水平位置', type: 'range', min: 10, max: 90, step: 1, unit: '%' },
    { key: 'focusY', label: '焦点垂直位置', type: 'range', min: 15, max: 85, step: 1, unit: '%' },
    { key: 'zoomEnd', label: '推镜倍率', type: 'range', min: 1.0, max: 2.4, step: 0.04, unit: '×' },
    { key: 'uiColor', label: '原界面控件色', type: 'color' },
    { key: 'energyColor', label: '高潮过载色', type: 'color' },
    { key: 'showCursor', label: '显示合成光标', type: 'toggle' },
    { key: 'showSweepExit', label: '末尾斜向扫光转场', type: 'toggle' },
  ],
  Component,
};

export default effectDef;
