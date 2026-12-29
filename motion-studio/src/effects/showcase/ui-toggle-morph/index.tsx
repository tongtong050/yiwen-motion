import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { FONT_MONO, FONT_SANS, resolveMediaUrl } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { clamp01, easeOut, useEffectMotion, useStageMetrics } from '../../shared/primitives';
import {
  ClimaxBadgeCard,
  DiagonalSweepOverlay,
  StylizedCursor,
  TopTopicPill,
  computeCameraTransform,
  hexToRgba,
} from '../../shared/uiClimaxHelpers';

export interface UiToggleMorphParams {
  topPill: string;
  mediaSrc: string;
  afterMediaSrc: string;
  mediaKind: 'auto' | 'image' | 'video';
  toggleLabel: string;
  kicker: string;
  headline: string;
  focusX: number;
  focusY: number;
  zoomEnd: number;
  uiColor: string;
  energyColor: string;
  showCursor: boolean;
  showSweepExit: boolean;
}

const defaults: UiToggleMorphParams = {
  topPill: '',
  mediaSrc: '',
  afterMediaSrc: '',
  mediaKind: 'auto',
  toggleLabel: '启用 Prism 视觉增强',
  kicker: 'UPGRADED //',
  headline: '一键开启 · 体验拉满',
  focusX: 62,
  focusY: 46,
  zoomEnd: 1.42,
  uiColor: '#2DD4BF',
  energyColor: '#F5B82E',
  showCursor: true,
  showSweepExit: true,
};

function renderMockPanel(
  upgraded: boolean,
  toggleLabel: string,
  uiColor: string,
  energyColor: string,
  isPortrait: boolean,
  switchRatio: number
) {
  const accent = upgraded ? energyColor : '#64748B';
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: upgraded
          ? `radial-gradient(900px 540px at 60% 42%, ${hexToRgba(uiColor, 0.22)}, transparent 70%), radial-gradient(600px 380px at 25% 75%, ${hexToRgba(
              energyColor,
              0.14
            )}, transparent 70%), #0A0D14`
          : '#16181D',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
      }}
    >
      <div
        style={{
          width: isPortrait ? 860 : 980,
          borderRadius: 20,
          background: upgraded ? 'rgba(15, 20, 32, 0.94)' : '#1E222A',
          border: `1.5px solid ${upgraded ? hexToRgba(uiColor, 0.55) : 'rgba(255,255,255,0.08)'}`,
          boxShadow: upgraded
            ? `0 34px 86px rgba(0,0,0,0.72), 0 0 42px ${hexToRgba(uiColor, 0.2)}`
            : '0 22px 48px rgba(0,0,0,0.45)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: 48,
            padding: '0 22px',
            background: upgraded ? '#131A29' : '#232832',
            borderBottom: `1px solid ${upgraded ? hexToRgba(uiColor, 0.25) : 'rgba(255,255,255,0.06)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: upgraded ? uiColor : '#94A3B8', fontWeight: 700 }}>
            {upgraded ? 'ANTIGRAVITY · PRISM PRO MODE' : 'ANTIGRAVITY · DEFAULT MODE'}
          </span>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontFamily: FONT_MONO,
              fontSize: 12,
              fontWeight: 800,
              background: upgraded ? hexToRgba(energyColor, 0.2) : 'rgba(255,255,255,0.06)',
              color: upgraded ? energyColor : '#94A3B8',
            }}
          >
            {upgraded ? 'ACTIVE' : 'STANDARD'}
          </span>
        </div>

        <div style={{ padding: 30, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              padding: '20px 24px',
              borderRadius: 14,
              background: upgraded ? hexToRgba(uiColor, 0.12) : 'rgba(255,255,255,0.03)',
              border: `1.5px solid ${upgraded ? hexToRgba(energyColor, 0.65) : 'rgba(255,255,255,0.08)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#F8FAFC' }}>{toggleLabel}</div>
              <div style={{ fontSize: 14, color: upgraded ? '#CBD5E1' : '#64748B', marginTop: 4 }}>
                {upgraded ? '实时配额看板 + 视觉动效已全面激活' : '点击右侧开关以启用增强插件'}
              </div>
            </div>

            <div
              style={{
                width: 78,
                height: 40,
                borderRadius: 999,
                background: upgraded ? `linear-gradient(90deg, ${uiColor}, ${energyColor})` : '#334155',
                padding: 4,
                position: 'relative',
                boxShadow: upgraded ? `0 0 22px ${hexToRgba(energyColor, 0.55)}` : undefined,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  transform: `translateX(${(switchRatio * 38).toFixed(1)}px)`,
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            {[
              { label: '界面质感', before: '基础灰底', after: '高对比暗纹' },
              { label: '配额监控', before: '手动查询', after: '实时柱图' },
              { label: '响应延迟', before: '520 ms', after: '140 ms' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: 18,
                  borderRadius: 12,
                  background: upgraded ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${upgraded ? hexToRgba(accent, 0.45) : 'rgba(255,255,255,0.05)'}`,
                }}
              >
                <div style={{ fontSize: 13, color: '#94A3B8' }}>{item.label}</div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: upgraded ? (idx === 2 ? energyColor : '#FFFFFF') : '#94A3B8',
                    marginTop: 6,
                  }}
                >
                  {upgraded ? item.after : item.before}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const Component: React.FC<EffectRenderProps<UiToggleMorphParams>> = ({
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
  const focusX = Number.isFinite(params.focusX) ? params.focusX : 62;
  const focusY = Number.isFinite(params.focusY) ? params.focusY : 46;
  const zoomEnd = Number.isFinite(params.zoomEnd) ? params.zoomEnd : 1.42;

  const tZoomEnd = totalSec * 0.3;
  const tClick = totalSec * 0.34;
  const tMorphStart = totalSec * 0.38;
  const tMorphEnd = totalSec * 0.6;
  const tPullBackStart = totalSec * 0.62;
  const tPullBackEnd = totalSec * 0.82;

  const zoomInP = interpolate(t, [0, tZoomEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const pullBackP = interpolate(t, [tPullBackStart, tPullBackEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const scale = interpolate(zoomInP - pullBackP * 0.72, [0, 1], [1.0, zoomEnd]);
  const cam = computeCameraTransform(width, height, focusX, focusY, scale, 0.52);

  const switchRatio = easeOut(t, tClick, 0.22);
  const morphP = interpolate(t, [tMorphStart, tMorphEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Cursor travels onto toggle and clicks
  const travel = easeOut(t, 0.04, Math.max(0.2, tClick - 0.06));
  const cursorX = interpolate(travel, [0, 1], [width * 0.32, cam.screenX]);
  const cursorY = interpolate(travel, [0, 1], [height * 0.75, cam.screenY]);
  const clickRipple =
    t >= tClick && t <= tClick + 0.45 ? clamp01((t - tClick) / 0.45) : undefined;
  const cursorPressed = t >= tClick - 0.03 && t <= tClick + 0.12;
  const cursorFade = t > tMorphStart + 0.1 ? 1 - easeOut(t, tMorphStart + 0.1, 0.25) : 1;

  const beforeUrl = resolveMediaUrl(params.mediaSrc, isRendering, staticFile);
  const afterUrl = resolveMediaUrl(params.afterMediaSrc, isRendering, staticFile) || beforeUrl;
  const isBeforeVideo =
    params.mediaKind === 'video' ||
    (params.mediaKind === 'auto' && !!beforeUrl && /\.(mp4|webm|mov)(\?|$)/i.test(beforeUrl));
  const isAfterVideo =
    params.mediaKind === 'video' ||
    (params.mediaKind === 'auto' && !!afterUrl && /\.(mp4|webm|mov)(\?|$)/i.test(afterUrl));

  const wipePct = morphP * 125;
  const waveRingP = t >= tClick ? clamp01((t - tClick) / 0.7) : 0;

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* Before state layer */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height,
          transform: `translate3d(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
          transformOrigin: `${cam.originX.toFixed(1)}px ${cam.originY.toFixed(1)}px`,
        }}
      >
        {beforeUrl ? (
          isBeforeVideo ? (
            isRendering ? (
              <OffthreadVideo src={beforeUrl} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Video src={beforeUrl} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )
          ) : (
            <Img src={beforeUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )
        ) : (
          renderMockPanel(false, params.toggleLabel, uiColor, energyColor, isPortrait, switchRatio)
        )}
      </div>

      {/* After upgraded layer revealed via diagonal energy wipe */}
      {morphP > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width,
            height,
            clipPath: `polygon(0% 0%, ${wipePct.toFixed(1)}% 0%, ${(wipePct - 24).toFixed(1)}% 100%, 0% 100%)`,
            transform: `translate3d(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
            transformOrigin: `${cam.originX.toFixed(1)}px ${cam.originY.toFixed(1)}px`,
            zIndex: 14,
          }}
        >
          {afterUrl ? (
            isAfterVideo ? (
              isRendering ? (
                <OffthreadVideo src={afterUrl} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Video src={afterUrl} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              )
            ) : (
              <Img src={afterUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )
          ) : (
            renderMockPanel(true, params.toggleLabel, uiColor, energyColor, isPortrait, switchRatio)
          )}
        </div>
      ) : null}

      {/* Glowing diagonal wipe edge line */}
      {morphP > 0 && morphP < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: `${wipePct - 12}%`,
            top: -height * 0.2,
            width: 14,
            height: height * 1.4,
            transform: 'rotate(11deg)',
            background: `linear-gradient(90deg, transparent, ${energyColor}, #FFFFFF, ${uiColor}, transparent)`,
            boxShadow: `0 0 36px ${energyColor}`,
            zIndex: 24,
          }}
        />
      ) : null}

      {/* Expanding shockwave from toggle point */}
      {waveRingP > 0 && waveRingP < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: cam.screenX,
            top: cam.screenY,
            width: 320,
            height: 320,
            borderRadius: '50%',
            border: `3.5px solid ${energyColor}`,
            boxShadow: `0 0 28px ${hexToRgba(uiColor, 0.7)}`,
            transform: `translate(-50%, -50%) scale(${0.15 + waveRingP * 2.2})`,
            opacity: 1 - waveRingP,
            zIndex: 26,
          }}
        />
      ) : null}

      <ClimaxBadgeCard
        t={t}
        appearAt={tMorphEnd - 0.04}
        kicker={params.kicker}
        headline={params.headline}
        borderColor={energyColor}
        theme={theme}
        style={{
          position: 'absolute',
          left: isPortrait ? 64 : 84,
          bottom: isPortrait ? 310 : 155,
        }}
      />

      {params.showCursor ? (
        <StylizedCursor
          x={cursorX}
          y={cursorY}
          mode="hand"
          pressed={cursorPressed}
          clickRipple={clickRipple}
          accentColor={energyColor}
          size={isPortrait ? 52 : 58}
          opacity={cursorFade}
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

export const effectDef: EffectDef<UiToggleMorphParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'topPill', label: '顶部主题胶囊', type: 'text' },
    { key: 'mediaSrc', label: '切换前画面', type: 'media', accept: 'image/*,video/*', noun: '切换前素材' },
    { key: 'afterMediaSrc', label: '切换后画面', type: 'media', accept: 'image/*,video/*', noun: '切换后素材' },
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
    { key: 'toggleLabel', label: '开关名称', type: 'text' },
    { key: 'kicker', label: '英文眉标', type: 'text' },
    { key: 'headline', label: '蜕变标语', type: 'text' },
    { key: 'focusX', label: '开关水平位置', type: 'range', min: 10, max: 90, step: 1, unit: '%' },
    { key: 'focusY', label: '开关垂直位置', type: 'range', min: 15, max: 85, step: 1, unit: '%' },
    { key: 'zoomEnd', label: '推镜倍率', type: 'range', min: 1.0, max: 2.2, step: 0.04, unit: '×' },
    { key: 'uiColor', label: '原界面控件色', type: 'color' },
    { key: 'energyColor', label: '高潮过载色', type: 'color' },
    { key: 'showCursor', label: '显示合成光标', type: 'toggle' },
    { key: 'showSweepExit', label: '末尾斜向扫光转场', type: 'toggle' },
  ],
  Component,
};

export default effectDef;
