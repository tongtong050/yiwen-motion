import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor, resolveMediaUrl } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  clamp01,
  easeOut,
  mulberry32,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface DepthScatterCardsParams {
  cardStyle: string;
  cardCount: number;
  seed: number;
  parallaxIntensity: number;
  motionTrails: boolean;
  cardTitles: string;
  cardImages: string;
  overlayKicker: string;
  overlayTitle: string;
  overlaySubtitle: string;
  accent: string;
}

const defaults: DepthScatterCardsParams = {
  cardStyle: 'wireframe',
  cardCount: 8,
  seed: 17,
  parallaxIntensity: 1.2,
  motionTrails: true,
  cardTitles:
    '框架节点 01 | 列表容器 02 | 焦点卡片 03 | 数值指标 04 | 双栏结构 05 | 导航控制 06 | 波形图谱 07 | 模态弹层 08',
  cardImages: '',
  overlayKicker: '03 / 04',
  overlayTitle: '运动白模骨架',
  overlaySubtitle: '剥离装饰，只留纯粹运动节奏',
  accent: 'amber',
};

interface ScatterAnchor {
  xPct: number;
  yPct: number;
  depth: 0 | 1 | 2; // 0 远景, 1 中景, 2 近景
  w: number;
  h: number;
  phase: number;
  stagger: number;
}

const BASE_ANCHORS_16_9: { x: number; y: number; d: 0 | 1 | 2; w: number; h: number }[] = [
  { x: 18, y: 26, d: 0, w: 320, h: 192 },
  { x: 78, y: 24, d: 0, w: 430, h: 240 },
  { x: 56, y: 38, d: 1, w: 350, h: 210 },
  { x: 35, y: 25, d: 2, w: 340, h: 214 },
  { x: 22, y: 74, d: 1, w: 380, h: 216 },
  { x: 50, y: 70, d: 2, w: 350, h: 205 },
  { x: 74, y: 69, d: 2, w: 410, h: 228 },
  { x: 86, y: 48, d: 1, w: 280, h: 170 },
  { x: 43, y: 50, d: 0, w: 300, h: 180 },
  { x: 64, y: 18, d: 1, w: 290, h: 176 },
];

const BASE_ANCHORS_9_16: { x: number; y: number; d: 0 | 1 | 2; w: number; h: number }[] = [
  { x: 28, y: 18, d: 0, w: 340, h: 210 },
  { x: 72, y: 24, d: 1, w: 360, h: 220 },
  { x: 34, y: 36, d: 2, w: 380, h: 230 },
  { x: 70, y: 44, d: 1, w: 340, h: 210 },
  { x: 30, y: 54, d: 0, w: 320, h: 190 },
  { x: 68, y: 62, d: 2, w: 390, h: 236 },
  { x: 34, y: 71, d: 1, w: 350, h: 210 },
  { x: 72, y: 78, d: 0, w: 310, h: 186 },
  { x: 50, y: 28, d: 1, w: 320, h: 196 },
  { x: 52, y: 52, d: 2, w: 360, h: 214 },
];

function buildScatterAnchors(count: number, seed: number, isPortrait: boolean): ScatterAnchor[] {
  const rng = mulberry32(Math.max(1, Math.round(seed || 17)));
  const pool = isPortrait ? BASE_ANCHORS_9_16 : BASE_ANCHORS_16_9;
  const list: ScatterAnchor[] = [];

  for (let i = 0; i < count; i++) {
    const base = pool[i % pool.length];
    const jx = (rng() - 0.5) * 6.5;
    const jy = (rng() - 0.5) * 5.5;
    const sizeScale = 0.94 + rng() * 0.14;
    list.push({
      xPct: Math.max(12, Math.min(88, base.x + jx)),
      yPct: Math.max(14, Math.min(84, base.y + jy)),
      depth: base.d,
      w: Math.round(base.w * sizeScale),
      h: Math.round(base.h * sizeScale),
      phase: rng() * Math.PI * 2,
      stagger: rng() * 0.16,
    });
  }

  return list.sort((a, b) => a.depth - b.depth);
}

const ScatterCardContent: React.FC<{
  variant: number;
  cardStyle: string;
  title: string;
  accent: string;
  imageUrl?: string;
}> = ({ variant, cardStyle, title, accent, imageUrl }) => {
  const kind = variant % 6;

  if (imageUrl) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <Img src={imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, transparent 52%, rgba(8,10,14,0.82) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 14,
            bottom: 10,
            fontFamily: FONT_SANS,
            fontSize: 13,
            fontWeight: 800,
            color: '#FFFFFF',
          }}
        >
          {title}
        </div>
      </div>
    );
  }

  const isDarkUi = cardStyle === 'dark-ui';
  const isEditorial = cardStyle === 'editorial';

  const bg = isDarkUi
    ? 'linear-gradient(145deg, #171B24 0%, #0E1117 100%)'
    : isEditorial
    ? 'linear-gradient(145deg, #FAF6EE 0%, #ECE4D3 100%)'
    : variant % 3 === 1
    ? 'linear-gradient(145deg, #D8DCD4 0%, #B8BEB4 100%)'
    : 'linear-gradient(145deg, #F6F7F4 0%, #DFE3DE 100%)';

  const fg = isDarkUi ? '#E2E8F0' : '#181C24';
  const muted = isDarkUi ? 'rgba(226,232,240,0.2)' : 'rgba(24,28,36,0.16)';
  const strong = isDarkUi ? accent : '#222630';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: bg,
        padding: '14px 18px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        color: fg,
      }}
    >
      {/* 顶部骨架状态栏 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: strong, opacity: 0.7 }} />
          <span style={{ width: 34, height: 6, borderRadius: 3, background: muted }} />
        </div>
        <span style={{ fontFamily: FONT_MONO, fontSize: 10, fontWeight: 700, opacity: 0.55 }}>
          WIRE·0{(variant % 9) + 1}
        </span>
      </div>

      {/* 中部 6 种高清线框骨架模块 */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '6px 0' }}>
        {kind === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '88%' }}>
            <div style={{ flex: 1, height: 10, borderRadius: 4, background: strong }} />
            <div
              style={{
                width: 46,
                height: 46,
                border: `2px dashed ${strong}`,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${strong}` }} />
            </div>
            <div style={{ flex: 1, height: 10, borderRadius: 4, background: strong }} />
          </div>
        ) : kind === 1 ? (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {[36, 46, 20, 44].map((w, i) => (
              <div
                key={i}
                style={{
                  width: w,
                  height: 48,
                  borderRadius: 6,
                  background: i === 2 ? strong : strong,
                  opacity: i === 2 ? 0.95 : 0.82,
                }}
              />
            ))}
          </div>
        ) : kind === 2 ? (
          <svg viewBox="0 0 220 76" style={{ width: '92%', height: 68 }}>
            <circle cx={34} cy={38} r={14} fill={strong} fillOpacity={0.85} />
            <path d="M 48 38 C 86 38, 84 16, 124 16" fill="none" stroke={strong} strokeWidth={2.5} />
            <path d="M 48 38 C 86 38, 84 60, 124 60" fill="none" stroke={strong} strokeWidth={2.5} />
            <rect x={124} y={8} width={76} height={16} rx={4} fill={muted} />
            <rect x={124} y={52} width={76} height={16} rx={4} fill={strong} fillOpacity={0.75} />
          </svg>
        ) : kind === 3 ? (
          <div style={{ width: '92%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                style={{
                  height: 28,
                  borderRadius: 4,
                  background: i === 4 ? strong : muted,
                  border: `1px solid ${muted}`,
                }}
              />
            ))}
          </div>
        ) : kind === 4 ? (
          <div style={{ width: '88%', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ height: 14, width: '62%', borderRadius: 4, background: strong }} />
            <div style={{ height: 10, width: '95%', borderRadius: 4, background: muted }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ height: 22, flex: 1, borderRadius: 4, background: muted }} />
              <div style={{ height: 22, flex: 1, borderRadius: 4, background: strong, opacity: 0.78 }} />
            </div>
          </div>
        ) : (
          <div
            style={{
              width: '84%',
              height: 58,
              borderRadius: 8,
              border: `1.5px solid ${muted}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              padding: '0 10px',
            }}
          >
            <div style={{ width: 28, height: 28, borderRadius: 6, background: strong }} />
            <div style={{ flex: 1, marginLeft: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ height: 7, width: '78%', borderRadius: 3, background: strong }} />
              <div style={{ height: 6, width: '50%', borderRadius: 3, background: muted }} />
            </div>
          </div>
        )}
      </div>

      {/* 底部骨架标题 */}
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 11,
          fontWeight: 700,
          opacity: 0.65,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {title}
      </div>
    </div>
  );
};

const Component: React.FC<EffectRenderProps<DepthScatterCardsParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, rawT, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const count = Math.max(5, Math.min(10, Math.round(Number(params.cardCount) || 8)));
  const seed = Number(params.seed) || 17;
  const parallax = Math.max(0.4, Math.min(2.2, Number(params.parallaxIntensity) || 1.2));
  const anchors = buildScatterAnchors(count, seed, isPortrait);

  const titles = (params.cardTitles || defaults.cardTitles)
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const safeTitles = titles.length > 0 ? titles : ['白模组件 01', '骨架单元 02'];
  const imageList = (params.cardImages || '')
    .split('|')
    .map((s) => resolveMediaUrl(s, isRendering, staticFile))
    .filter((u): u is string => Boolean(u));

  // 分段冲刺与退场残影计算
  const exitWin = Math.max(0, totalSec - 0.46);
  const exitP =
    rawT > exitWin
      ? interpolate(rawT, [exitWin, totalSec], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        })
      : 0;

  const hasOverlay = Boolean(
    (params.overlayTitle || '').trim() || (params.overlayKicker || '').trim()
  );
  const titleIn = easeOut(t, 0.24, 0.36);

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* 深空暗景深背景 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.isDark
            ? 'radial-gradient(1100px 680px at 54% 46%, rgba(28, 33, 44, 0.45), rgba(6, 8, 12, 0.94) 80%)'
            : 'radial-gradient(1100px 680px at 54% 46%, rgba(248, 250, 252, 0.5), rgba(15, 23, 42, 0.16) 82%)',
        }}
      />

      {anchors.map((anc, idx) => {
        // 远景 0 移动慢、尺寸略小带轻模糊；近景 2 位移视差大、清晰锋利
        const depthMul = anc.depth === 0 ? 0.62 : anc.depth === 1 ? 1.0 : 1.42;
        const depthScale = anc.depth === 0 ? 0.78 : anc.depth === 1 ? 0.94 : 1.08;
        const depthBright = anc.depth === 0 ? 0.62 : anc.depth === 1 ? 0.84 : 1.0;

        const enterP = interpolate(rawT, [anc.stagger, anc.stagger + 0.48], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const enterTx = (1 - enterP) * 520 * parallax * depthMul;
        const exitTx = -exitP * 680 * parallax * depthMul;
        const totalTx = enterTx + exitTx;

        const isMovingFast = (enterP > 0.02 && enterP < 0.92) || exitP > 0.04;
        const speedBlur = params.motionTrails
          ? clamp01((1 - enterP) * 0.95 + exitP * 1.1)
          : 0;
        const trailGap = (enterP < 0.95 ? 1 : -1) * (24 + speedBlur * 54) * depthMul;

        const titleText = safeTitles[idx % safeTitles.length];
        const imgUrl = imageList.length > 0 ? imageList[idx % imageList.length] : undefined;

        const cardBoxStyle: React.CSSProperties = {
          width: anc.w,
          height: anc.h,
          borderRadius: 8,
          overflow: 'hidden',
          boxShadow:
            anc.depth === 2
              ? '0 26px 58px rgba(0, 0, 0, 0.58)'
              : '0 14px 32px rgba(0, 0, 0, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.22)',
        };

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${anc.xPct.toFixed(1)}%`,
              top: `${anc.yPct.toFixed(1)}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: anc.depth * 10 + (idx % 5) + 1,
            }}
          >
            <FloatingModule
              t={t}
              phase={anc.phase}
              ampY={4 * depthMul}
              ampX={1.4 * depthMul}
              period={4.2}
              enabled={theme.floatingEnabled}
              ampScale={theme.floatingAmpScale}
            >
              {/* 高速快门横向残影（双层递减拖尾） */}
              {params.motionTrails && isMovingFast && speedBlur > 0.08 ? (
                <>
                  <div
                    style={{
                      ...cardBoxStyle,
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      opacity: Number((0.22 * speedBlur * enterP).toFixed(3)),
                      transform: `translate3d(${(totalTx + trailGap * 1.6).toFixed(1)}px, 0, 0) scale(${depthScale})`,
                      filter: 'blur(3.5px)',
                    }}
                  >
                    <ScatterCardContent
                      variant={idx}
                      cardStyle={params.cardStyle || 'wireframe'}
                      title={titleText}
                      accent={accent}
                      imageUrl={imgUrl}
                    />
                  </div>
                  <div
                    style={{
                      ...cardBoxStyle,
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      opacity: Number((0.36 * speedBlur * enterP).toFixed(3)),
                      transform: `translate3d(${(totalTx + trailGap * 0.8).toFixed(1)}px, 0, 0) scale(${depthScale})`,
                      filter: 'blur(2px)',
                    }}
                  >
                    <ScatterCardContent
                      variant={idx}
                      cardStyle={params.cardStyle || 'wireframe'}
                      title={titleText}
                      accent={accent}
                      imageUrl={imgUrl}
                    />
                  </div>
                </>
              ) : null}

              {/* 主体清晰散落卡 */}
              <div
                style={{
                  ...cardBoxStyle,
                  position: 'relative',
                  opacity: Number((enterP * (1 - exitP * 0.65)).toFixed(3)),
                  transform: `translate3d(${totalTx.toFixed(1)}px, 0, 0) scale(${depthScale})`,
                  filter:
                    anc.depth === 0
                      ? `brightness(${depthBright}) blur(0.8px)`
                      : depthBright < 1
                      ? `brightness(${depthBright})`
                      : undefined,
                }}
              >
                <ScatterCardContent
                  variant={idx}
                  cardStyle={params.cardStyle || 'wireframe'}
                  title={titleText}
                  accent={accent}
                  imageUrl={imgUrl}
                />
              </div>
            </FloatingModule>
          </div>
        );
      })}

      {/* 左下角保护渐变与分节大标题 */}
      {hasOverlay ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: isPortrait ? 540 : 400,
            background:
              'linear-gradient(180deg, transparent 0%, rgba(6, 8, 12, 0.78) 38%, rgba(6, 8, 12, 0.96) 100%)',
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
              padding: '12px 26px 12px 0',
              background:
                'radial-gradient(580px 210px at 20% 65%, rgba(6, 8, 12, 0.92), transparent 80%)',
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
                  textShadow: '0 10px 28px rgba(0, 0, 0, 0.85)',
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

export const effectDef: EffectDef<DepthScatterCardsParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    {
      key: 'cardStyle',
      label: '卡片视觉材质',
      type: 'select',
      options: [
        { label: '灰白 UI 骨架白模', value: 'wireframe' },
        { label: '深黑科技面板', value: 'dark-ui' },
        { label: '暖纸编辑手稿', value: 'editorial' },
      ],
    },
    { key: 'cardCount', label: '散落卡片数量', type: 'range', min: 5, max: 10, step: 1 },
    { key: 'seed', label: '散落分布种子', type: 'range', min: 1, max: 999, step: 1 },
    { key: 'parallaxIntensity', label: '景深视差强度', type: 'range', min: 0.4, max: 2.2, step: 0.05 },
    { key: 'motionTrails', label: '高速横向残影层次', type: 'toggle' },
    {
      key: 'cardTitles',
      label: '卡片标签列表',
      type: 'textarea',
      rows: 2,
      help: '用 | 分隔多张卡片标题',
    },
    {
      key: 'cardImages',
      label: '自定义卡面图片（可选）',
      type: 'textarea',
      rows: 2,
      help: '留空渲染内置骨架白模；填路径时用 | 分隔',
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
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '珊瑚红', value: 'coral' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
