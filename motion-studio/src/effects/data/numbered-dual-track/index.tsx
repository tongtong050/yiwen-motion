import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  cardShellStyle,
  clamp01,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface NumberedDualTrackParams {
  kicker: string;
  cardNo: string;
  badgeText: string;
  slowLabel: string;
  slowTicks: string;
  fastLabel: string;
  position: string;
  accent: string;
}

const defaults: NumberedDualTrackParams = {
  kicker: 'ACCUMULATE · 效率对比',
  cardNo: 'No.031',
  badgeText: '系统化样本输入 · 15 套参考',
  slowLabel: '传统摸索积累',
  slowTicks: '第 1 年 | 第 2 年 | 第 3 年',
  fastLabel: '结构化方法 + 工具加速',
  position: 'right',
  accent: 'auto',
};

const Component: React.FC<EffectRenderProps<NumberedDualTrackParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const cardIn = easeOut(t, 0, 0.34);
  const badgeIn = easeOut(t, 0.16, 0.34);

  // 慢路径游标推进更缓慢，快路径分段进度疾速直达
  const slowProgress = interpolate(t, [0.35, 3.6], [0.04, 0.34], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const fastProgress = interpolate(t, [0.55, 2.35], [0.02, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const ticks = (params.slowTicks || '第 1 年 | 第 2 年 | 第 3 年')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 860);

  // 正弦波形 SVG 路径采样
  const waveW = 720;
  const waveH = 68;
  const waveMid = 34;
  const waveAmp = 18;
  const waveCycles = 3.25;
  const sampleWaveY = (u: number) => waveMid + Math.sin(u * Math.PI * 2 * waveCycles - 0.8) * waveAmp;
  const pathPoints = Array.from({ length: 65 }, (_, i) => {
    const u = i / 64;
    const x = (u * waveW).toFixed(1);
    const y = sampleWaveY(u).toFixed(1);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const slowDotX = slowProgress * waveW;
  const slowDotY = sampleWaveY(slowProgress);

  const totalSegments = 10;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule
          t={t}
          ampY={5}
          ampX={1.2}
          period={4.4}
          enabled={theme.floatingEnabled}
          ampScale={theme.floatingAmpScale}
        >
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: isPortrait ? '24px 28px' : '26px 36px',
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 20}px, 0)`,
            }}
          >
            {/* 顶部栏目与卡片编号 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 14,
                borderBottom: `1px solid ${theme.border}`,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: 1.8,
                  color: theme.sub,
                  textTransform: 'uppercase',
                }}
              >
                {params.kicker}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  color: accent,
                }}
              >
                {params.cardNo}
              </span>
            </div>

            {/* 核心输入高亮徽章 */}
            <div
              style={{
                marginTop: 22,
                display: 'flex',
                justifyContent: 'center',
                opacity: badgeIn,
                transform: `scale(${(0.92 + 0.08 * badgeIn).toFixed(3)})`,
              }}
            >
              <div
                style={{
                  padding: '9px 22px',
                  borderRadius: theme.surfaceVariant === 'darkroom' ? 4 : 999,
                  background: accent,
                  color: theme.surfaceVariant === 'darkroom' ? '#FFFFFF' : '#111318',
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? 19 : 21,
                  fontWeight: 900,
                  boxShadow: `0 8px 28px ${accent}55`,
                  letterSpacing: 0.4,
                }}
              >
                {params.badgeText}
              </div>
            </div>

            {/* 上方：曲折慢路径 */}
            <div style={{ marginTop: 28, opacity: easeOut(t, 0.25, 0.3) }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: isPortrait ? 20 : 22,
                    fontWeight: 700,
                    color: theme.sub,
                  }}
                >
                  {params.slowLabel}
                </span>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 13,
                    fontWeight: 700,
                    color: theme.sub,
                    opacity: 0.72,
                  }}
                >
                  LONG CYCLE
                </span>
              </div>

              <div style={{ position: 'relative', width: '100%', height: 68 }}>
                <svg viewBox={`0 0 ${waveW} ${waveH}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                  <path
                    d={pathPoints}
                    fill="none"
                    stroke={theme.sub}
                    strokeOpacity={0.42}
                    strokeWidth={2.5}
                    strokeDasharray="6 6"
                  />
                  {/* 已走段微亮提示 */}
                  <circle cx={slowDotX} cy={slowDotY} r={11} fill="#FFFFFF" fillOpacity={0.18} />
                  <circle cx={slowDotX} cy={slowDotY} r={5.5} fill="#FFFFFF" />
                </svg>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-around',
                  marginTop: 2,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  color: theme.sub,
                  opacity: 0.75,
                }}
              >
                {ticks.map((tk, i) => (
                  <span key={`${tk}-${i}`}>{tk}</span>
                ))}
              </div>
            </div>

            {/* 下方：分段高能直达快路径 */}
            <div style={{ marginTop: 26, opacity: easeOut(t, 0.42, 0.32) }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: isPortrait ? 22 : 24,
                    fontWeight: 900,
                    color: accent,
                    textShadow: theme.isDark ? `0 0 18px ${accent}44` : undefined,
                  }}
                >
                  {params.fastLabel}
                </span>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 13,
                    fontWeight: 800,
                    color: accent,
                  }}
                >
                  {Math.round(fastProgress * 100)}%
                </span>
              </div>

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, height: 14 }}>
                {Array.from({ length: totalSegments }, (_, idx) => {
                  const segThresh = (idx + 0.5) / totalSegments;
                  const segP = clamp01((fastProgress - idx / totalSegments) * totalSegments);
                  const isLit = fastProgress >= segThresh - 0.08;
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: 8,
                        borderRadius: 999,
                        background: isLit ? accent : theme.border,
                        opacity: isLit ? 0.45 + 0.55 * segP : 0.45,
                        boxShadow: isLit ? `0 0 12px ${accent}55` : undefined,
                      }}
                    />
                  );
                })}

                {/* 亮白高能滑块 */}
                <div
                  style={{
                    position: 'absolute',
                    left: `calc(${(fastProgress * 100).toFixed(2)}% - 8px)`,
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: `3px solid ${accent}`,
                    boxShadow: `0 0 18px ${accent}`,
                  }}
                />
              </div>
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<NumberedDualTrackParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'kicker', label: '顶栏英中标头', type: 'text' },
    { key: 'cardNo', label: '卡片编号 (No.XXX)', type: 'text' },
    { key: 'badgeText', label: '居中高亮胶囊文案', type: 'text' },
    { key: 'slowLabel', label: '慢路径名称', type: 'text' },
    {
      key: 'slowTicks',
      label: '慢路径时间刻度（| 分隔）',
      type: 'text',
    },
    { key: 'fastLabel', label: '快路径名称', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '右侧黑板位', value: 'right' },
        { label: '居中焦点', value: 'center' },
        { label: '左侧', value: 'left' },
      ],
    },
    {
      key: 'accent',
      label: '高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '珊瑚红', value: 'coral' },
        { label: '翠绿', value: 'green' },
      ],
    },
  ],
  Component,
};

export default effectDef;
