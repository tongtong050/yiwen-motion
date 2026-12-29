import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { FONT_MONO, FONT_SANS, resolveAccentColor, resolveMediaUrl } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface WindowCamShowcaseParams {
  windowTitle: string;
  mediaSrc: string;
  mediaKind: 'auto' | 'image' | 'video';
  zoomStart: number;
  zoomEnd: number;
  panX: number;
  panY: number;
  caption: string;
  position: string;
  accent: string;
}

const defaults: WindowCamShowcaseParams = {
  windowTitle: 'one.google.com/ai-student — 账单核对',
  mediaSrc: '',
  mediaKind: 'auto',
  zoomStart: 1.0,
  zoomEnd: 1.18,
  panX: -4,
  panY: -3,
  caption: '支持局部平滑推近，未传素材时自动展示内置高质感界面预览',
  position: 'left',
  accent: 'sky',
};

const Component: React.FC<EffectRenderProps<WindowCamShowcaseParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const winIn = easeOut(t, 0, 0.36);
  const camP = interpolate(t, [0.3, Math.max(0.8, totalSec - 0.3)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const scale = interpolate(camP, [0, 1], [params.zoomStart ?? 1.0, params.zoomEnd ?? 1.18]);
  const tx = interpolate(camP, [0, 1], [0, params.panX ?? -4]);
  const ty = interpolate(camP, [0, 1], [0, params.panY ?? -3]);

  const resolved = resolveMediaUrl(params.mediaSrc, isRendering, staticFile);
  const isVideo =
    params.mediaKind === 'video' ||
    (params.mediaKind === 'auto' && !!resolved && /\.(mp4|webm|mov)(\?|$)/i.test(resolved));

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 840);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} ampY={5} ampX={1.2} period={4.3}>
          <div
            style={{
              borderRadius: 22,
              background: theme.surface,
              border: `1.5px solid ${theme.borderStrong}`,
              boxShadow: '0 28px 66px rgba(0,0,0,0.58)',
              overflow: 'hidden',
              opacity: winIn,
              transform: `translate3d(0, ${(1 - winIn) * 24}px, 0)`,
            }}
          >
            {/* 浏览器窗口顶栏 */}
            <div
              style={{
                height: 44,
                background: theme.isDark ? '#191E28' : '#ECE9E1',
                borderBottom: `1px solid ${theme.border}`,
                display: 'flex',
                alignItems: 'center',
                padding: '0 18px',
                gap: 8,
              }}
            >
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#F87171' }} />
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#FBBF24' }} />
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#34D399' }} />
              <span
                style={{
                  marginLeft: 12,
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  color: theme.sub,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {params.windowTitle}
              </span>
            </div>

            {/* 运镜内容区 */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: isPortrait ? 460 : 480,
                overflow: 'hidden',
                background: theme.bg,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  transform: `scale(${scale.toFixed(3)}) translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0)`,
                  transformOrigin: 'center center',
                }}
              >
                {resolved ? (
                  isVideo ? (
                    isRendering ? (
                      <OffthreadVideo
                        src={resolved}
                        muted
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <Video
                        src={resolved}
                        muted
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    )
                  ) : (
                    <Img src={resolved} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  )
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      padding: 32,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      background: `radial-gradient(600px 300px at 80% 15%, ${accent}22, transparent 70%), ${theme.bg}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: accent, fontWeight: 800 }}>
                        PREVIEW INTERFACE · LIVE CAMERA
                      </div>
                      <div
                        style={{
                          padding: '4px 12px',
                          borderRadius: 999,
                          background: `${accent}22`,
                          color: accent,
                          fontFamily: FONT_MONO,
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        ZOOM {scale.toFixed(2)}×
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                      <div
                        style={{
                          padding: 20,
                          borderRadius: 14,
                          background: theme.surface,
                          border: `1px solid ${theme.borderStrong}`,
                        }}
                      >
                        <div style={{ fontSize: 14, color: theme.sub, fontFamily: FONT_MONO }}>TODAY CHARGE</div>
                        <div style={{ fontSize: 38, fontWeight: 900, color: theme.green, marginTop: 8 }}>$0.00</div>
                      </div>
                      <div
                        style={{
                          padding: 20,
                          borderRadius: 14,
                          background: theme.surface,
                          border: `1px solid ${accent}66`,
                        }}
                      >
                        <div style={{ fontSize: 14, color: theme.sub, fontFamily: FONT_MONO }}>PLAN STATUS</div>
                        <div style={{ fontSize: 32, fontWeight: 900, color: accent, marginTop: 8 }}>ACTIVE ✓</div>
                      </div>
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: theme.sub }}>
                      在右栏「素材路径」填入截图或录屏路径即可替换此演示界面
                    </div>
                  </div>
                )}
              </div>
            </div>

            {params.caption ? (
              <div
                style={{
                  padding: '12px 20px',
                  background: theme.surface2,
                  borderTop: `1px solid ${theme.border}`,
                  fontFamily: FONT_SANS,
                  fontSize: 16,
                  fontWeight: 600,
                  color: theme.ink,
                }}
              >
                {params.caption}
              </div>
            ) : null}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<WindowCamShowcaseParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'windowTitle', label: '窗口标题栏文字', type: 'text' },
    { key: 'mediaSrc', label: '截图或视频路径', type: 'media', accept: 'image/*,video/*', noun: '画面素材' },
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
    { key: 'zoomStart', label: '起始缩放', type: 'range', min: 1.0, max: 2.2, step: 0.02, unit: '×' },
    { key: 'zoomEnd', label: '结束缩放', type: 'range', min: 1.0, max: 2.6, step: 0.02, unit: '×' },
    { key: 'panX', label: '水平平移幅度', type: 'range', min: -25, max: 25, step: 1, unit: '%' },
    { key: 'panY', label: '垂直平移幅度', type: 'range', min: -25, max: 25, step: 1, unit: '%' },
    { key: 'caption', label: '底栏说明', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '左侧', value: 'left' },
        { label: '右侧', value: 'right' },
        { label: '居中', value: 'center' },
      ],
    },
    {
      key: 'accent',
      label: '高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '冰青', value: 'sky' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
      ],
    },
  ],
  Component,
};

export default effectDef;
