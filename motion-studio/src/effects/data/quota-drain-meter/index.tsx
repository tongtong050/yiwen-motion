import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  HighlightText,
  cardShellStyle,
  clamp01,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface QuotaDrainMeterParams {
  kicker: string;
  title: string;
  normalLabel: string;
  normalTime: string;
  burnLabel: string;
  burnTime: string;
  multiplier: string;
  position: string;
  accent: string;
}

const defaults: QuotaDrainMeterParams = {
  kicker: 'QUOTA DRAIN MONITOR',
  title: '自定义 Agent 扣费飙至 *4倍*',
  normalLabel: '默认内置 Agent (1×)',
  normalTime: '可用 4–5 小时',
  burnLabel: '自定义 Agent (4×)',
  burnTime: '十几分钟干见底',
  multiplier: '4.0×',
  position: 'right',
  accent: 'red',
};

const Component: React.FC<EffectRenderProps<QuotaDrainMeterParams>> = ({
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
  const badgeScale = slamScale(t, 0.25);

  // 上槽缓慢消耗 100% -> 82%；下槽 2.2s 内断崖式狂泻 100% -> 4%
  const normalPct = interpolate(t, [0.35, 3.2], [100, 82], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const burnPct = interpolate(t, [0.45, 2.65], [100, 4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const isEmpty = t >= 2.35;
  const emptyPulse = isEmpty ? 0.58 + 0.42 * Math.sin((t - 2.35) * 10) : 0;
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 650);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule
          t={t}
          ampY={5}
          ampX={1.2}
          period={4.1}
          enabled={theme.floatingEnabled}
          ampScale={theme.floatingAmpScale}
        >
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: isPortrait ? '24px 26px' : '26px 32px',
              borderColor: `${accent}66`,
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 20}px, 0)`,
            }}
          >
            {/* 头部：小标 + 标题 + 巨号倍率警报徽章 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
              <div>
                <div style={monoKickerStyle(accent)}>{params.kicker}</div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: FONT_SANS,
                    fontSize: isPortrait ? 26 : 30,
                    fontWeight: 900,
                    lineHeight: 1.25,
                    color: theme.ink,
                  }}
                >
                  <HighlightText text={params.title} accentColor={accent} glow={theme.isDark} />
                </div>
              </div>

              <div
                style={{
                  padding: '10px 16px',
                  borderRadius: 14,
                  background: `${accent}22`,
                  border: `2px solid ${accent}`,
                  boxShadow: `0 0 24px ${accent}44`,
                  transform: `scale(${badgeScale.toFixed(3)})`,
                  textAlign: 'center',
                  flexShrink: 0,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 34, fontWeight: 900, lineHeight: 1, color: accent }}>
                  {params.multiplier}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 10, fontWeight: 800, color: theme.ink, marginTop: 4 }}>
                  BURN RATE
                </div>
              </div>
            </div>

            {/* 对比条 1：正常 1x */}
            <div style={{ marginTop: 26 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 18, fontWeight: 800, color: theme.ink }}>
                  {params.normalLabel}
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: theme.cyan }}>
                  {params.normalTime} · {Math.round(normalPct)}%
                </span>
              </div>
              <div
                style={{
                  height: 18,
                  borderRadius: 999,
                  background: theme.surface2,
                  border: `1px solid ${theme.border}`,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${clamp01(normalPct / 100) * 100}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${theme.cyan}, ${theme.green})`,
                    boxShadow: `0 0 14px ${theme.cyan}66`,
                  }}
                />
              </div>
            </div>

            {/* 对比条 2：4x 极速见底 */}
            <div style={{ marginTop: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 18, fontWeight: 900, color: accent }}>
                  {params.burnLabel}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {isEmpty ? (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: accent,
                        color: '#FFFFFF',
                        fontFamily: FONT_MONO,
                        fontSize: 11,
                        fontWeight: 900,
                        opacity: emptyPulse,
                      }}
                    >
                      EMPTY! 15 MIN
                    </span>
                  ) : null}
                  <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 900, color: accent }}>
                    {params.burnTime} · {Math.round(burnPct)}%
                  </span>
                </div>
              </div>
              <div
                style={{
                  position: 'relative',
                  height: 22,
                  borderRadius: 999,
                  background: theme.surface2,
                  border: `1.5px solid ${accent}88`,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${clamp01(burnPct / 100) * 100}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundImage: `repeating-linear-gradient(-45deg, ${accent}, ${accent} 10px, ${theme.amber} 10px, ${theme.amber} 20px)`,
                    boxShadow: `0 0 18px ${accent}88`,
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

export const effectDef: EffectDef<QuotaDrainMeterParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'kicker', label: '英文小标', type: 'text' },
    { key: 'title', label: '卡片标题', type: 'text' },
    { key: 'normalLabel', label: '正常通道名称', type: 'text' },
    { key: 'normalTime', label: '正常续航描述', type: 'text' },
    { key: 'burnLabel', label: '高耗通道名称', type: 'text' },
    { key: 'burnTime', label: '见底耗时描述', type: 'text' },
    { key: 'multiplier', label: '倍率角标 (如 4.0×)', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '右侧', value: 'right' },
        { label: '左侧', value: 'left' },
        { label: '居中', value: 'center' },
      ],
    },
    {
      key: 'accent',
      label: '警示强调色',
      type: 'select',
      options: [
        { label: '警示红', value: 'red' },
        { label: '琥珀金', value: 'amber' },
        { label: '暖陶橙', value: 'coral' },
      ],
    },
  ],
  Component,
};

export default effectDef;
