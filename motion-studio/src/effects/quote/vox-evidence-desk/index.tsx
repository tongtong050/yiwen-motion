import React from 'react';
import { FileSearch } from 'lucide-react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { FONT_MONO, FONT_SANS, FONT_SERIF, resolveMediaUrl } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import {
  clamp01,
  easeInOut,
  easeOut,
  stepTime,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';
import meta from './meta.json';

export interface VoxEvidenceDeskParams {
  tagLabel: string;
  headline: string;
  beforeText: string;
  highlightPhrase: string;
  afterText: string;
  circledMetric: string;
  metricCaption: string;
  source: string;
  photoSrc: string;
  photoCaption: string;
}

const defaults: VoxEvidenceDeskParams = {
  tagLabel: '2026 · ARCHIVE EVIDENCE',
  headline: '官方披露的真实算力账单',
  beforeText: '根据公开技术白皮书与实测日志显示，在未启用分层缓存策略前，',
  highlightPhrase: '单次长上下文推理消耗的配额达到常规调用的 4.2 倍',
  afterText: '，且峰值时段触发限流的概率显著上升。',
  circledMetric: '4.2×',
  metricCaption: '实测峰值消耗倍率',
  source: 'EXCERPT · TECHNICAL AUDIT LOG · PAGE 14',
  photoSrc: '',
  photoCaption: 'FIG 04 · 45° HALFTONE PRINT',
};

const Component: React.FC<EffectRenderProps<VoxEvidenceDeskParams>> = ({
  params,
  theme,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);

  // 两层帧率（y2_vox 实测核心）：相机平滑缓动推进，元素全按 12fps 一拍二量化
  const camPush = easeInOut(t, 0.75, 1.15);
  const camScale = interpolate(camPush, [0, 1], [1.0, 1.07]);
  const camTx = interpolate(camPush, [0, 1], [0, isPortrait ? 0 : 18]);

  const steppedT = stepTime(t, 12);

  // 黑底标签 13 字/秒逐字打字（一拍二）
  const tagText = params.tagLabel || '2026 · ARCHIVE';
  const typedLen = Math.min(tagText.length, Math.max(0, Math.floor(steppedT * 18)));
  const visibleTag = tagText.slice(0, typedLen);

  // 荧光笔扫过（0.30s -> 1.15s，橄榄荧光黄 #DACF08）
  const highlightP = clamp01((steppedT - 0.28) / 0.85);
  // 手绘不闭合红椭圆圈（0.85s -> 1.45s）
  const circleP = clamp01((steppedT - 0.82) / 0.62);
  // 右侧灰度网点证据卡从 11° 斜着滑入放平（0.20s -> 0.72s）
  const cardSlide = easeOut(steppedT, 0.16, 0.56);
  const cardRot = interpolate(cardSlide, [0, 1], [11, 2.2]);
  const cardShiftX = interpolate(cardSlide, [0, 1], [140, 0]);
  // 线索红线连接（1.05s -> 1.60s）
  const wireP = clamp01((steppedT - 1.02) / 0.55);

  const photoUrl = resolveMediaUrl(params.photoSrc, isRendering, staticFile);
  const redInk = theme.accent || '#B65255';
  const highlighter = theme.amber || '#DACF08';

  const deskW = isPortrait ? 940 : 1380;
  const deskH = isPortrait ? 760 : 560;

  // 手绘红圈路径总长近似值（首尾略交叉、不完全闭合）
  const circleLen = 420;
  const wireLen = 360;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: isPortrait ? '45%' : '48%',
          width: deskW,
          height: deskH,
          transform: `translate(-50%, -50%) scale(${camScale.toFixed(4)}) translate3d(${camTx.toFixed(1)}px, 0, 0)`,
          transformOrigin: '38% 52%',
        }}
      >
        {/* 顶部 Borders 式黑底白字打字标签 */}
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 16 : 24,
            top: 4,
            zIndex: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 16px',
            background: '#171716',
            color: '#EEEDED',
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 900,
            letterSpacing: 1.8,
            boxShadow: '3px 5px 12px rgba(23,23,22,0.24)',
          }}
        >
          <span style={{ width: 8, height: 8, background: redInk, display: 'inline-block' }} />
          <span>{visibleTag || ' '}</span>
        </div>

        {/* 主件：泛黄撕边报刊剪报（随切点直接出现，不弹跳） */}
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 14 : 24,
            top: 56,
            width: isPortrait ? 910 : 810,
            padding: isPortrait ? '30px 34px 32px' : '34px 44px 36px',
            background: '#F4EFE4',
            border: '1px solid rgba(23,23,22,0.18)',
            boxShadow: '3px 6px 14px rgba(23, 23, 22, 0.24)',
            transform: 'rotate(-0.6deg)',
            boxSizing: 'border-box',
          }}
        >
          {/* 顶部半透明胶带 */}
          <div
            style={{
              position: 'absolute',
              top: -13,
              left: 96,
              width: 108,
              height: 26,
              background: 'rgba(229, 219, 191, 0.72)',
              border: '1px solid rgba(23,23,22,0.10)',
              transform: 'rotate(-4deg)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: -11,
              right: 78,
              width: 96,
              height: 24,
              background: 'rgba(229, 219, 191, 0.72)',
              border: '1px solid rgba(23,23,22,0.10)',
              transform: 'rotate(6deg)',
            }}
          />

          {/* 报刊栏头细双线 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 10,
              marginBottom: 16,
              borderBottom: '2px solid #171716',
              fontFamily: FONT_MONO,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1.5,
              color: '#4A463F',
            }}
          >
            <span>INVESTIGATIVE CLIPPING</span>
            <span>{params.source}</span>
          </div>

          {/* 宋体剪报大标题 */}
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: isPortrait ? 36 : 40,
              fontWeight: 900,
              lineHeight: 1.24,
              color: '#171716',
            }}
          >
            {params.headline}
          </div>

          {/* 正文 + 橄榄荧光笔扫读高亮 */}
          <div
            style={{
              marginTop: 18,
              fontFamily: FONT_SERIF,
              fontSize: isPortrait ? 24 : 25,
              lineHeight: 1.68,
              color: '#262420',
            }}
          >
            <span>{params.beforeText}</span>
            <span
              style={{
                position: 'relative',
                padding: '2px 5px',
                fontWeight: 800,
                color: '#171716',
                backgroundImage: `linear-gradient(90deg, rgba(218, 207, 8, 0.88) 0%, rgba(218, 207, 8, 0.88) 100%)`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: `${(highlightP * 100).toFixed(1)}% 88%`,
                backgroundPosition: '0 62%',
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
              }}
            >
              {params.highlightPhrase}
            </span>
            <span>{params.afterText}</span>
          </div>

          {/* 剪报底部数据圈注区 + 手绘不闭合红圈 */}
          <div
            style={{
              marginTop: 22,
              paddingTop: 14,
              borderTop: '1px dashed rgba(23,23,22,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ position: 'relative', padding: '6px 24px' }}>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 44,
                    fontWeight: 900,
                    color: '#171716',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {params.circledMetric}
                </span>
                {/* 一笔手绘不闭合红圈 */}
                <svg
                  viewBox="0 0 180 86"
                  style={{
                    position: 'absolute',
                    left: -14,
                    top: -10,
                    width: 'calc(100% + 28px)',
                    height: 'calc(100% + 20px)',
                    overflow: 'visible',
                  }}
                >
                  <path
                    d="M 24 22 C 62 4, 154 6, 168 38 C 178 66, 118 82, 54 78 C 10 74, 4 44, 34 16"
                    fill="none"
                    stroke={redInk}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={circleLen}
                    strokeDashoffset={(circleLen * (1 - circleP)).toFixed(1)}
                  />
                </svg>
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 18, fontWeight: 800, color: '#4A463F' }}>
                {params.metricCaption}
              </div>
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 12, color: '#6A655B' }}>
              VERIFIED · MULTIPLY INK
            </div>
          </div>
        </div>

        {/* 右侧辅件：45° 灰度网点冲印照片/证据卡（斜滑入放平 + 白边 + 胶带） */}
        {!isPortrait ? (
          <div
            style={{
              position: 'absolute',
              right: 22,
              top: 94,
              width: 416,
              padding: 16,
              background: '#EEEDED',
              border: '1px solid rgba(23,23,22,0.2)',
              boxShadow: '3px 6px 14px rgba(23,23,22,0.26)',
              opacity: cardSlide,
              transform: `translate3d(${cardShiftX.toFixed(1)}px, 0, 0) rotate(${cardRot.toFixed(2)}deg)`,
            }}
          >
            {/* 斜贴胶带 */}
            <div
              style={{
                position: 'absolute',
                top: -14,
                left: '50%',
                width: 96,
                height: 26,
                marginLeft: -48,
                background: 'rgba(229, 219, 191, 0.78)',
                border: '1px solid rgba(23,23,22,0.12)',
                transform: 'rotate(-2.5deg)',
                zIndex: 3,
              }}
            />
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 280,
                background: '#1B1B1A',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {photoUrl ? (
                <Img
                  src={photoUrl}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'grayscale(100%) contrast(1.18)',
                  }}
                />
              ) : (
                /* 默认冲印档案索引卡（无外部图时仍具真实档案质感） */
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: 24,
                    boxSizing: 'border-box',
                    background: '#222220',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    color: '#E0DCDA',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <FileSearch size={24} color={highlighter} strokeWidth={2} />
                    <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: '#A8A39A' }}>
                      CASE RECORD · 45° DOT
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ height: 10, width: '78%', background: 'rgba(238,237,237,0.22)' }} />
                    <div style={{ height: 10, width: '92%', background: 'rgba(218,207,8,0.68)' }} />
                    <div style={{ height: 10, width: '64%', background: 'rgba(238,237,237,0.18)' }} />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-end',
                      borderTop: '1px solid rgba(238,237,237,0.18)',
                      paddingTop: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: '#9D988F' }}>DELTA RATIO</div>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 34, fontWeight: 900, color: '#EEEDED' }}>
                        {params.circledMetric}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '4px 10px',
                        border: `2px solid ${redInk}`,
                        color: redInk,
                        fontFamily: FONT_MONO,
                        fontSize: 12,
                        fontWeight: 900,
                        transform: 'rotate(-6deg)',
                      }}
                    >
                      CONFIRMED
                    </div>
                  </div>
                </div>
              )}
              {/* 45° 报刊半调网点叠加层 */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'radial-gradient(rgba(23,23,22,0.34) 1px, transparent 1px)',
                  backgroundSize: '6px 6px',
                  transform: 'rotate(45deg) scale(1.4)',
                  opacity: 0.45,
                  pointerEvents: 'none',
                }}
              />
            </div>

            <div
              style={{
                marginTop: 10,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: FONT_SERIF,
                fontSize: 14,
                fontWeight: 700,
                color: '#171716',
              }}
            >
              <span>{params.photoCaption}</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: '#6A655B' }}>12 FPS</span>
            </div>
          </div>
        ) : null}

        {/* 带微微下垂弧度的线索红线（连接剪报与右侧冲印证据卡） */}
        {!isPortrait ? (
          <svg
            viewBox="0 0 1380 560"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 15 }}
          >
            <path
              d="M 812 374 Q 892 418 968 296"
              fill="none"
              stroke={redInk}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={wireLen}
              strokeDashoffset={(wireLen * (1 - wireP)).toFixed(1)}
            />
            {wireP > 0.05 ? <circle cx="812" cy="374" r="6.5" fill={redInk} /> : null}
            {wireP > 0.92 ? <circle cx="968" cy="296" r="6.5" fill={redInk} /> : null}
          </svg>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<VoxEvidenceDeskParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'tagLabel', label: '黑底打字标签', type: 'text' },
    { key: 'headline', label: '剪报大标题', type: 'text' },
    { key: 'beforeText', label: '高亮前文', type: 'textarea', rows: 2 },
    { key: 'highlightPhrase', label: '荧光笔扫读高亮句', type: 'textarea', rows: 2 },
    { key: 'afterText', label: '高亮后文', type: 'text' },
    { key: 'circledMetric', label: '红圈核心指标', type: 'text' },
    { key: 'metricCaption', label: '指标说明', type: 'text' },
    { key: 'source', label: '报刊出处行', type: 'text' },
    {
      key: 'photoSrc',
      label: '右侧冲印证据图（可选）',
      type: 'media',
      accept: 'image/*',
      noun: '证据照片',
    },
    { key: 'photoCaption', label: '证据图图注', type: 'text' },
  ],
  Component,
};

export default effectDef;
