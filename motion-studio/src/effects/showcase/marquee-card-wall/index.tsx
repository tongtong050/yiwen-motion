import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps, ThemeTokens } from '../../../core/types';
import meta from './meta.json';
import { clamp01, easeOut, useEffectMotion, useStageMetrics } from '../../shared/primitives';

export interface MarqueeCardWallParams {
  layoutMode: string;
  rows: number;
  speed: number;
  alternateDir: boolean;
  motionTrails: boolean;
  cardTitles: string;
  cardImages: string;
  overlayKicker: string;
  overlayTitle: string;
  overlaySubtitle: string;
  accent: string;
}

const defaults: MarqueeCardWallParams = {
  layoutMode: 'horizontal-wall',
  rows: 4,
  speed: 1.25,
  alternateDir: true,
  motionTrails: true,
  cardTitles:
    '排版网格 · 01 | 波形数据 · 02 | 视觉色板 · 03 | 交互组件 · 04 | 曲线节奏 · 05 | 双栏对比 · 06 | 封面构图 · 07 | 字幕规范 · 08',
  cardImages: '',
  overlayKicker: '01 / 04',
  overlayTitle: '风格与模板矩阵',
  overlaySubtitle: '多维视觉包装一次看清',
  accent: 'amber',
};

function resolveMediaUrl(raw: string): string {
  const s = (raw || '').trim();
  if (!s) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(s)) return s;
  if (s.startsWith('/assets/')) return staticFile(s.slice(1));
  if (s.startsWith('assets/')) return staticFile(s);
  return staticFile(s.replace(/^\/+/, ''));
}

interface MiniCardPalette {
  bg: string;
  ink: string;
  tagBg: string;
  tagInk: string;
  line: string;
}

function getMiniCardPalette(variant: number, theme: ThemeTokens, accent: string): MiniCardPalette {
  const palettes: MiniCardPalette[] = [
    { bg: '#F7F3EA', ink: '#14171F', tagBg: '#EF4444', tagInk: '#FFFFFF', line: 'rgba(20,23,31,0.16)' },
    { bg: '#131A29', ink: '#F8FAFC', tagBg: accent, tagInk: '#111318', line: 'rgba(255,255,255,0.15)' },
    { bg: '#FDE047', ink: '#111318', tagBg: '#111318', tagInk: '#FDE047', line: 'rgba(17,19,24,0.18)' },
    { bg: '#0F2526', ink: '#ECFEFF', tagBg: theme.cyan, tagInk: '#091A1B', line: 'rgba(60,216,190,0.25)' },
    { bg: '#FFFFFF', ink: '#0F172A', tagBg: '#2563EB', tagInk: '#FFFFFF', line: 'rgba(15,23,42,0.12)' },
    { bg: '#221528', ink: '#FDF2F8', tagBg: theme.coral, tagInk: '#111318', line: 'rgba(242,99,134,0.28)' },
  ];
  return palettes[variant % palettes.length];
}

const VectorMiniCard: React.FC<{
  title: string;
  variant: number;
  width: number;
  height: number;
  theme: ThemeTokens;
  accent: string;
  imageUrl?: string;
}> = ({ title, variant, width, height, theme, accent, imageUrl }) => {
  const pal = getMiniCardPalette(variant, theme, accent);
  const kind = variant % 6;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 12,
        background: pal.bg,
        border: `1.5px solid ${pal.line}`,
        boxShadow: '0 14px 30px rgba(0, 0, 0, 0.44)',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 14,
        boxSizing: 'border-box',
      }}
    >
      {imageUrl ? (
        <>
          <Img
            src={imageUrl}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, transparent 42%, rgba(8,10,14,0.82) 100%)',
            }}
          />
        </>
      ) : null}

      {/* 顶部小标签与指示圆点 */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span
          style={{
            padding: '3px 9px',
            borderRadius: 999,
            background: pal.tagBg,
            color: pal.tagInk,
            fontFamily: FONT_MONO,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 0.8,
          }}
        >
          MOD·0{(variant % 9) + 1}
        </span>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: imageUrl ? accent : pal.tagBg,
            opacity: 0.85,
          }}
        />
      </div>

      {/* 中部矢量微型内容块（无外部图片时保持高颜值） */}
      {!imageUrl ? (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '8px 0',
          }}
        >
          {kind === 0 ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 7, height: 54 }}>
              {[24, 42, 32, 52, 38, 48].map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 14,
                    height: h,
                    borderRadius: 4,
                    background: i === 3 ? pal.tagBg : pal.ink,
                    opacity: i === 3 ? 1 : 0.25 + i * 0.1,
                  }}
                />
              ))}
            </div>
          ) : kind === 1 ? (
            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    height: 22,
                    borderRadius: 5,
                    background: i % 2 === 0 ? pal.tagBg : pal.line,
                    opacity: i % 2 === 0 ? 0.88 : 0.9,
                  }}
                />
              ))}
            </div>
          ) : kind === 2 ? (
            <svg viewBox="0 0 180 60" style={{ width: '88%', height: 56 }}>
              <path
                d="M 8 46 Q 48 10, 90 30 T 172 12"
                fill="none"
                stroke={pal.tagBg}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <circle cx={90} cy={30} r={6} fill={pal.ink} />
              <circle cx={172} cy={12} r={6} fill={pal.tagBg} />
            </svg>
          ) : kind === 3 ? (
            <div style={{ width: '92%', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ height: 12, width: '68%', borderRadius: 6, background: pal.tagBg }} />
              <div style={{ height: 10, width: '92%', borderRadius: 5, background: pal.line }} />
              <div style={{ height: 10, width: '54%', borderRadius: 5, background: pal.line }} />
            </div>
          ) : kind === 4 ? (
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                border: `7px solid ${pal.line}`,
                borderTopColor: pal.tagBg,
                borderRightColor: pal.tagBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 900,
                color: pal.ink,
              }}
            >
              84%
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, width: '94%', height: 52 }}>
              <div style={{ flex: 1, borderRadius: 8, background: pal.line }} />
              <div style={{ flex: 1, borderRadius: 8, background: pal.tagBg, opacity: 0.9 }} />
            </div>
          )}
        </div>
      ) : (
        <div style={{ flex: 1 }} />
      )}

      {/* 底部标题 */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          fontFamily: FONT_SANS,
          fontSize: 14,
          fontWeight: 800,
          color: imageUrl ? '#FFFFFF' : pal.ink,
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

const Component: React.FC<EffectRenderProps<MarqueeCardWallParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, rawT, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const rowCount = Math.max(3, Math.min(5, Math.round(Number(params.rows) || 4)));
  const speedMul = Math.max(0.4, Math.min(2.8, Number(params.speed) || 1.25));
  const isTilted = params.layoutMode === 'tilted-grid';

  const titles = (params.cardTitles || defaults.cardTitles)
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const safeTitles = titles.length > 0 ? titles : ['风格样本 01', '数据模块 02', '界面特写 03', '动效卡片 04'];

  const imageList = (params.cardImages || '')
    .split('|')
    .map((s) => resolveMediaUrl(s))
    .filter(Boolean);

  // 还原「高速滑入冲刺 -> 清晰慢巡航 -> 加速甩出重影切场」的非匀速推进曲线
  const surgeIn = interpolate(rawT, [0, 0.55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const exitWindow = Math.max(0, totalSec - 0.55);
  const surgeOut =
    rawT > exitWindow
      ? interpolate(rawT, [exitWindow, totalSec], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        })
      : 0;

  // 累计虚拟滑动距离（px）：入场快冲 280px，中段稳步匀速，退场快甩 640px
  const baseTravel = t * 190 * speedMul + surgeIn * 260 + surgeOut * 620;
  const trailStrength = params.motionTrails ? clamp01((1 - surgeIn) * 0.9 + surgeOut * 0.95 + 0.14) : 0;

  const cardW = isPortrait ? 270 : 300;
  const cardH = isPortrait ? 168 : 176;
  const cardGap = 18;
  const stepUnit = cardW + cardGap;
  const itemsPerCycle = 8;
  const cycleSpan = itemsPerCycle * stepUnit;

  // 固定视角透视容器（静态常量，避免细边框每帧 rotate 引起闪烁）
  const stageTransform = isTilted
    ? isPortrait
      ? 'perspective(1100px) rotateX(22deg) rotateZ(-14deg) scale(1.18)'
      : 'perspective(1200px) rotateX(26deg) rotateY(-8deg) rotateZ(-16deg) scale(1.26)'
    : isPortrait
    ? 'perspective(1400px) rotateY(-6deg) scale(1.04)'
    : 'perspective(1500px) rotateY(-7deg) rotateZ(-2.5deg) scale(1.08)';

  const rowIndexes = Array.from({ length: rowCount }, (_, i) => i);
  const hasOverlay = Boolean((params.overlayTitle || '').trim() || (params.overlayKicker || '').trim());
  const titleIn = easeOut(t, 0.24, 0.36);

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* 深色暗角底衬，增强运动卡片空间立体感 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.isDark
            ? 'radial-gradient(1200px 760px at 56% 50%, rgba(12,15,22,0.55), rgba(6,8,12,0.88) 84%)'
            : 'radial-gradient(1200px 760px at 56% 50%, rgba(240,244,248,0.45), rgba(15,23,42,0.16) 84%)',
        }}
      />

      {/* 多行卡片矩阵容器 */}
      <div
        style={{
          position: 'absolute',
          inset: isPortrait ? '-120px -180px' : '-110px -160px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: isPortrait ? 20 : 20,
          transform: stageTransform,
          transformOrigin: '55% 50%',
        }}
      >
        {rowIndexes.map((rIdx) => {
          const dir = params.alternateDir ? (rIdx % 2 === 0 ? -1 : 1) : -1;
          const rowSpeedFactor = 0.88 + (rIdx % 3) * 0.14;
          const rawOffset = baseTravel * rowSpeedFactor + rIdx * 195;
          const wrappedShift = ((rawOffset % cycleSpan) + cycleSpan) % cycleSpan;
          const tx = dir === -1 ? -wrappedShift : wrappedShift - cycleSpan;
          const ghostShift = dir * (16 + trailStrength * 48);

          const renderRowCards = (keyPrefix: string) =>
            Array.from({ length: itemsPerCycle * 2 }, (_, cIdx) => {
              const globalIdx = rIdx * 5 + (cIdx % itemsPerCycle);
              const titleText = safeTitles[globalIdx % safeTitles.length];
              const imgUrl = imageList.length > 0 ? imageList[globalIdx % imageList.length] : undefined;
              return (
                <VectorMiniCard
                  key={`${keyPrefix}-${cIdx}`}
                  title={titleText}
                  variant={globalIdx}
                  width={cardW}
                  height={cardH}
                  theme={theme}
                  accent={accent}
                  imageUrl={imgUrl}
                />
              );
            });

          return (
            <div key={rIdx} style={{ position: 'relative', height: cardH }}>
              {/* 轻微速度重影层次（仅在启用且有高速冲刺时显现） */}
              {params.motionTrails && trailStrength > 0.1 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    display: 'flex',
                    gap: cardGap,
                    transform: `translate3d(${(tx - ghostShift).toFixed(1)}px, 0, 0)`,
                    opacity: (0.28 * trailStrength).toFixed(3) as unknown as number,
                    filter: 'blur(2px)',
                    backfaceVisibility: 'hidden',
                  }}
                >
                  {renderRowCards(`ghost-${rIdx}`)}
                </div>
              ) : null}

              {/* 主清晰滚动行 */}
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  gap: cardGap,
                  transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                  backfaceVisibility: 'hidden',
                  willChange: 'transform',
                }}
              >
                {renderRowCards(`main-${rIdx}`)}
              </div>
            </div>
          );
        })}
      </div>

      {/* 可选左下角分节压底大标题 */}
      {hasOverlay ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: isPortrait ? 560 : 420,
            background:
              'linear-gradient(180deg, transparent 0%, rgba(8, 10, 14, 0.72) 32%, rgba(8, 10, 14, 0.94) 64%, rgba(8, 10, 14, 0.98) 100%)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: isPortrait ? '0 52px 260px' : '0 76px 138px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              opacity: titleIn,
              transform: `translate3d(0, ${(1 - titleIn) * 20}px, 0)`,
              padding: '16px 26px 16px 0',
              background:
                'radial-gradient(620px 220px at 22% 65%, rgba(8, 10, 14, 0.88), transparent 78%)',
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
                  textShadow: '0 10px 28px rgba(0, 0, 0, 0.75)',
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
                  color: 'rgba(241, 245, 249, 0.84)',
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

export const effectDef: EffectDef<MarqueeCardWallParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    {
      key: 'layoutMode',
      label: '墙面视角模式',
      type: 'select',
      options: [
        { label: '多行横向交错墙', value: 'horizontal-wall' },
        { label: '斜向 3D 透视网格', value: 'tilted-grid' },
      ],
    },
    { key: 'rows', label: '卡片行数', type: 'range', min: 3, max: 5, step: 1 },
    { key: 'speed', label: '滚动速度倍率', type: 'range', min: 0.4, max: 2.8, step: 0.05 },
    { key: 'alternateDir', label: '奇偶行反向交错', type: 'toggle' },
    { key: 'motionTrails', label: '高速运动重影层次', type: 'toggle' },
    {
      key: 'cardTitles',
      label: '卡片标题列表',
      type: 'textarea',
      rows: 2,
      help: '用 | 分隔多张卡片标题（自动循环填满多行）',
    },
    {
      key: 'cardImages',
      label: '自定义卡面图片（可选）',
      type: 'textarea',
      rows: 2,
      help: '留空使用内置高颜值矢量卡片；填路径时用 | 分隔',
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
