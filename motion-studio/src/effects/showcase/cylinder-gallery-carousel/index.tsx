import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import {
  FONT_MONO,
  FONT_SANS,
  resolveAccentColor,
  resolveMediaUrl as resolveProjectMediaUrl,
} from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { clamp01, easeOut, useEffectMotion, useStageMetrics } from '../../shared/primitives';

export interface CylinderGalleryCarouselParams {
  rows: number;
  cardCount: number;
  speed: number;
  motionTrails: boolean;
  cardTitles: string;
  cardImages: string;
  overlayKicker: string;
  overlayTitle: string;
  overlaySubtitle: string;
  accent: string;
}

const defaults: CylinderGalleryCarouselParams = {
  rows: 2,
  cardCount: 12,
  speed: 1.1,
  motionTrails: true,
  cardTitles:
    '极简建筑 | 雪峰光影 | 波普撞色 | 同心几何 | 色彩滤镜 | 胶片格栅 | 剪影构图 | 线框透视',
  cardImages: '',
  overlayKicker: '02 / 04',
  overlayTitle: '视觉图鉴库',
  overlaySubtitle: '高密度风格样本环幕陈列',
  accent: 'cyan',
};

const PosterArtwork: React.FC<{ variant: number; title: string; accent: string }> = ({
  variant,
  title,
  accent,
}) => {
  const kind = variant % 8;
  const palettes = [
    { bg: 'linear-gradient(160deg, #1E3A8A 0%, #93C5FD 68%, #F8FAFC 100%)', fg: '#0F172A' },
    { bg: 'linear-gradient(155deg, #0F172A 0%, #334155 55%, #F59E0B 100%)', fg: '#F8FAFC' },
    { bg: 'linear-gradient(145deg, #7C2D12 0%, #EC4899 50%, #FDE047 100%)', fg: '#FFFFFF' },
    { bg: 'linear-gradient(160deg, #064E3B 0%, #10B981 55%, #CCFBF1 100%)', fg: '#042F2E' },
    { bg: 'linear-gradient(165deg, #111827 0%, #1F2937 65%, #38BDF8 100%)', fg: '#F8FAFC' },
    { bg: 'linear-gradient(140deg, #4C1D95 0%, #DB2777 65%, #FCA5A5 100%)', fg: '#FFFFFF' },
    { bg: 'linear-gradient(160deg, #F3F4F6 0%, #D1D5DB 55%, #111827 100%)', fg: '#111827' },
    { bg: 'linear-gradient(150deg, #1E1B4B 0%, #312E81 55%, #2DD4BF 100%)', fg: '#ECFEFF' },
  ];
  const pal = palettes[kind];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: pal.bg,
        overflow: 'hidden',
      }}
    >
      {/* 风格化矢量海报几何构成 */}
      {kind % 4 === 0 ? (
        <svg viewBox="0 0 200 260" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <polygon points="0,220 96,95 200,220" fill="#FFFFFF" fillOpacity={0.86} />
          <polygon points="96,95 200,220 135,220" fill="#0F172A" fillOpacity={0.18} />
          <circle cx={146} cy={62} r={22} fill={accent} fillOpacity={0.9} />
        </svg>
      ) : kind % 4 === 1 ? (
        <svg viewBox="0 0 200 260" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {[32, 54, 76, 98].map((r, i) => (
            <circle
              key={i}
              cx={100}
              cy={124}
              r={r}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.78 - i * 0.14}
              strokeWidth={2.5}
              strokeDasharray={i % 2 === 0 ? '8 5' : undefined}
            />
          ))}
          <circle cx={100} cy={124} r={14} fill={accent} />
        </svg>
      ) : kind % 4 === 2 ? (
        <svg viewBox="0 0 200 260" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <rect x={0} y={0} width={100} height={130} fill="#EF4444" fillOpacity={0.62} />
          <rect x={100} y={0} width={100} height={130} fill="#22D3EE" fillOpacity={0.55} />
          <rect x={0} y={130} width={100} height={130} fill="#FACC15" fillOpacity={0.58} />
          <circle cx={100} cy={112} r={42} fill="#111827" fillOpacity={0.78} />
        </svg>
      ) : (
        <svg viewBox="0 0 200 260" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={22 + i * 32}
              y={52 + (i % 2) * 26}
              width={22}
              height={120 - (i % 2) * 32}
              rx={5}
              fill="#FFFFFF"
              fillOpacity={0.28 + i * 0.12}
            />
          ))}
        </svg>
      )}

      {/* 底部半透标题带 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '22px 12px 10px',
          background: 'linear-gradient(180deg, transparent, rgba(7, 9, 14, 0.86))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
        }}
      >
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 13,
            fontWeight: 800,
            color: '#F8FAFC',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 10,
            fontWeight: 700,
            color: accent,
          }}
        >
          #{String(variant + 1).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
};

const Component: React.FC<EffectRenderProps<CylinderGalleryCarouselParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, rawT, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { width, height, isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const rowCount = Math.max(1, Math.min(2, Math.round(Number(params.rows) || 2)));
  const perRing = Math.max(8, Math.min(14, Math.round(Number(params.cardCount) || 12)));
  const speedMul = Math.max(0.3, Math.min(2.6, Number(params.speed) || 1.1));

  const titles = (params.cardTitles || defaults.cardTitles)
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const safeTitles = titles.length > 0 ? titles : ['视觉样本 01', '风格图鉴 02', '构图示范 03'];
  const imageList = (params.cardImages || '')
    .split('|')
    .map((s) => resolveProjectMediaUrl(s, isRendering, staticFile) || '')
    .filter(Boolean);

  // 高速旋入冲刺 -> 稳速巡航 -> 加速旋出
  const spinIn = interpolate(rawT, [0, 0.62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const exitWin = Math.max(0, totalSec - 0.55);
  const spinOut =
    rawT > exitWin
      ? interpolate(rawT, [exitWin, totalSec], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        })
      : 0;

  const baseAngle = t * 0.42 * speedMul + spinIn * 1.45 + spinOut * 2.15;
  const trailStrength = params.motionTrails
    ? clamp01((1 - spinIn) * 0.9 + spinOut * 0.95 + 0.08)
    : 0;

  const centerX = width / 2;
  const centerY = isPortrait ? height * 0.46 : height * 0.47;
  const radiusX = isPortrait ? 450 : 730;
  const cardW = isPortrait ? 190 : 236;
  const cardH = isPortrait ? 256 : 292;
  const rowGapY = isPortrait ? 290 : 326;
  const bendY = isPortrait ? 52 : 70;

  const hasOverlay = Boolean(
    (params.overlayTitle || '').trim() || (params.overlayKicker || '').trim()
  );
  const titleIn = easeOut(t, 0.25, 0.36);

  const ringIndexes = Array.from({ length: rowCount }, (_, i) => i);

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* 深空聚光暗角衬底，突出圆柱环幕纵深感 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.isDark
            ? `radial-gradient(960px 580px at 50% 48%, ${accent}16, rgba(5, 7, 11, 0.94) 76%)`
            : 'radial-gradient(960px 580px at 50% 48%, rgba(255,255,255,0.2), rgba(15, 23, 42, 0.22) 78%)',
        }}
      />

      {ringIndexes.map((rIdx) => {
        const ringDir = rIdx === 0 ? 1 : -0.85;
        const ringOffsetY =
          rowCount === 1
            ? 0
            : rIdx === 0
            ? -rowGapY * 0.52
            : rowGapY * 0.52;
        const arcSign = rIdx === 0 ? 1 : -1;

        const visibleCards = Array.from({ length: perRing }, (_, i) => {
          const rawTheta =
            (i / perRing) * Math.PI * 2 + baseAngle * ringDir + rIdx * 0.45;
          // 归一化角度至 [-PI, PI]
          const theta = Math.atan2(Math.sin(rawTheta), Math.cos(rawTheta));
          const facing = Math.cos(theta);
          return { i, theta, facing };
        })
          .filter((c) => c.facing > -0.18)
          .sort((a, b) => a.facing - b.facing);

        return visibleCards.map((c) => {
          const depthP = clamp01((c.facing + 0.18) / 1.18);
          const x = centerX + Math.sin(c.theta) * radiusX;
          const y = centerY + ringOffsetY + (1 - Math.max(0, c.facing)) * bendY * arcSign;
          // 越靠两侧越缩窄并微缩放，模拟真实圆柱柱面透视包裹
          const scaleX = Math.max(0.24, Math.pow(Math.max(0.05, c.facing), 0.72));
          const scaleY = 0.76 + 0.24 * depthP;
          const cardAlpha = clamp01((c.facing + 0.14) / 0.55);
          const globalIdx = rIdx * perRing + c.i;
          const titleText = safeTitles[globalIdx % safeTitles.length];
          const imgUrl =
            imageList.length > 0 ? imageList[globalIdx % imageList.length] : undefined;
          const ghostDx = -ringDir * (14 + trailStrength * 38) * depthP;

          return (
            <React.Fragment key={`ring-${rIdx}-card-${c.i}`}>
              {/* 轻度旋转运动拖影层 */}
              {params.motionTrails && trailStrength > 0.12 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: x + ghostDx,
                    top: y,
                    width: cardW,
                    height: cardH,
                    borderRadius: 14,
                    overflow: 'hidden',
                    opacity: Number((cardAlpha * 0.28 * trailStrength).toFixed(3)),
                    transform: `translate(-50%, -50%) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
                    filter: 'blur(2.5px)',
                    zIndex: Math.round(depthP * 10) + rIdx * 15,
                  }}
                >
                  {imgUrl ? (
                    <Img src={imgUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <PosterArtwork variant={globalIdx} title={titleText} accent={accent} />
                  )}
                </div>
              ) : null}

              {/* 清晰主体卡片 */}
              <div
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: cardW,
                  height: cardH,
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: `1.5px solid rgba(255, 255, 255, ${(0.1 + 0.24 * depthP).toFixed(2)})`,
                  boxShadow: `0 20px 44px rgba(0, 0, 0, ${(0.35 + 0.35 * depthP).toFixed(2)})`,
                  opacity: Number(cardAlpha.toFixed(3)),
                  transform: `translate(-50%, -50%) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
                  filter: depthP < 0.55 ? `brightness(${(0.55 + depthP * 0.8).toFixed(2)})` : undefined,
                  zIndex: Math.round(depthP * 12) + rIdx * 15 + 1,
                }}
              >
                {imgUrl ? (
                  <Img src={imgUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <PosterArtwork variant={globalIdx} title={titleText} accent={accent} />
                )}
              </div>
            </React.Fragment>
          );
        });
      })}

      {/* 左下角可选深渐变压底分节标题 */}
      {hasOverlay ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: isPortrait ? 540 : 400,
            background:
              'linear-gradient(180deg, transparent 0%, rgba(5, 7, 11, 0.78) 38%, rgba(5, 7, 11, 0.96) 100%)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: isPortrait ? '0 52px 260px' : '0 76px 136px',
            boxSizing: 'border-box',
            zIndex: 45,
          }}
        >
          <div
            style={{
              opacity: titleIn,
              transform: `translate3d(0, ${(1 - titleIn) * 18}px, 0)`,
              padding: '12px 24px 12px 0',
              background:
                'radial-gradient(560px 200px at 20% 65%, rgba(5, 7, 11, 0.88), transparent 78%)',
            }}
          >
            {params.overlayKicker ? (
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: isPortrait ? 18 : 19,
                  fontWeight: 800,
                  letterSpacing: 2.2,
                  color: accent,
                }}
              >
                {params.overlayKicker}
              </div>
            ) : null}
            {params.overlayTitle ? (
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? 54 : 66,
                  fontWeight: 900,
                  lineHeight: 1.08,
                  color: '#FFFFFF',
                  textShadow: '0 10px 28px rgba(0, 0, 0, 0.8)',
                }}
              >
                {params.overlayTitle}
              </div>
            ) : null}
            {params.overlaySubtitle ? (
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? 20 : 22,
                  fontWeight: 500,
                  color: 'rgba(241, 245, 249, 0.86)',
                }}
              >
                {params.overlaySubtitle}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<CylinderGalleryCarouselParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'rows', label: '环幕层数 (1-2)', type: 'range', min: 1, max: 2, step: 1 },
    { key: 'cardCount', label: '单圈卡片数量', type: 'range', min: 8, max: 14, step: 1 },
    { key: 'speed', label: '旋转速度倍率', type: 'range', min: 0.3, max: 2.6, step: 0.05 },
    { key: 'motionTrails', label: '旋转拖影层次', type: 'toggle' },
    {
      key: 'cardTitles',
      label: '卡片标题列表',
      type: 'textarea',
      rows: 2,
      help: '用 | 分隔多张样本标题',
    },
    {
      key: 'cardImages',
      label: '自定义画廊图片（可选）',
      type: 'textarea',
      rows: 2,
      help: '留空使用内置矢量海报；填路径时用 | 分隔',
    },
    { key: 'overlayKicker', label: '左下角分节标记（留空隐藏）', type: 'text' },
    { key: 'overlayTitle', label: '左下角聚焦大标题（留空隐藏）', type: 'text' },
    { key: 'overlaySubtitle', label: '左下角副说明（留空隐藏）', type: 'text' },
    {
      key: 'accent',
      label: '主题强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '珊瑚红', value: 'coral' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
