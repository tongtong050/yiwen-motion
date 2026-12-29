import React from 'react';
import { TrendingUp } from 'lucide-react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  HighlightText,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface BarCompareParams {
  kicker: string;
  title: string;
  aLabel: string;
  aValue: number;
  bLabel: string;
  bValue: number;
  unit: string;
  sticker: string;
  position: string;
  accent: string;
}

const defaults: BarCompareParams = {
  kicker: 'BEFORE VS AFTER',
  title: '交付周期从天级压缩到*小时级*',
  aLabel: '传统改代码',
  aValue: 18,
  bLabel: 'Motion Studio',
  bValue: 64,
  unit: '%',
  sticker: '+255% 效率提升',
  position: 'left',
  accent: 'auto',
};

const Component: React.FC<EffectRenderProps<BarCompareParams>> = ({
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
  const barAP = interpolate(t, [0.22, 0.85], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const barBP = interpolate(t, [0.65, 1.35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const stickerIn = easeOut(t, 1.32, 0.28);
  const stickerScale = slamScale(t, 1.32);

  const valA = Number(params.aValue ?? 18);
  const valB = Number(params.bValue ?? 64);
  const fmtVal = (v: number, p: number) => (v % 1 !== 0 ? (v * p).toFixed(1) : String(Math.round(v * p)));
  const maxVal = Math.max(1, valA, valB);
  const maxH = 210;
  const hA = (valA / maxVal) * maxH * barAP;
  const hB = (valB / maxVal) * maxH * barBP;

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 620);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={5} ampX={1.5} period={4.2}>
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: '26px 32px',
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 20}px, 0)`,
            }}
          >
            <div style={monoKickerStyle(accent)}>{params.kicker}</div>
            <div style={{ marginTop: 8, fontSize: 30, fontWeight: 900, color: theme.ink }}>
              <HighlightText text={params.title} accentColor={accent} />
            </div>

            <div
              style={{
                marginTop: 26,
                height: maxH + 74,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-around',
                gap: 36,
                padding: '0 24px',
                borderBottom: `1.5px solid ${theme.borderStrong}`,
                position: 'relative',
              }}
            >
              {/* Bar A */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 150 }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 800, color: theme.sub, marginBottom: 8, fontVariantNumeric: 'tabular-nums' }}>
                  {fmtVal(valA, barAP)}
                  {params.unit}
                </div>
                <div
                  style={{
                    width: 112,
                    height: Math.max(4, hA),
                    borderRadius: '12px 12px 0 0',
                    background: theme.isDark ? 'rgba(148,158,174,0.34)' : 'rgba(91,100,114,0.28)',
                    border: `1.5px solid ${theme.borderStrong}`,
                    borderBottom: 'none',
                  }}
                />
                <div style={{ marginTop: 12, marginBottom: 12, fontSize: 18, fontWeight: 700, color: theme.sub }}>
                  {params.aLabel}
                </div>
              </div>

              {/* Bar B */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 165, position: 'relative' }}>
                {params.sticker ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: Math.max(0, maxH - hB - 58),
                      padding: '6px 14px',
                      borderRadius: theme.surfaceVariant === 'brutalist' || theme.surfaceVariant === 'clipping' ? 2 : 999,
                      background: accent,
                      color: theme.isDark ? '#0d1117' : '#FFFFFF',
                      fontFamily: FONT_SANS,
                      fontSize: 15,
                      fontWeight: 900,
                      whiteSpace: 'nowrap',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      opacity: stickerIn,
                      transform: `scale(${stickerScale.toFixed(3)})`,
                      boxShadow:
                        theme.surfaceVariant === 'brutalist'
                          ? '4px 4px 0 #000000'
                          : `0 8px 24px ${accent}44`,
                    }}
                  >
                    <TrendingUp size={14} strokeWidth={2.6} />
                    {params.sticker}
                  </div>
                ) : null}
                <div style={{ fontFamily: FONT_MONO, fontSize: 34, fontWeight: 900, color: accent, marginBottom: 8, fontVariantNumeric: 'tabular-nums' }}>
                  {fmtVal(valB, barBP)}
                  {params.unit}
                </div>
                <div
                  style={{
                    width: 116,
                    height: Math.max(4, hB),
                    borderRadius: '12px 12px 0 0',
                    background: `linear-gradient(180deg, ${accent}, ${accent}99)`,
                    boxShadow: theme.isDark ? `0 0 28px ${accent}44` : 'none',
                  }}
                />
                <div style={{ marginTop: 12, marginBottom: 12, fontSize: 19, fontWeight: 900, color: theme.ink }}>
                  {params.bLabel}
                </div>
              </div>
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<BarCompareParams> = {
  ...(meta as EffectDef<BarCompareParams>),
  defaults,
  controls: [
    { key: 'kicker', label: '英文小标', type: 'text' },
    { key: 'title', label: '图表标题', type: 'text' },
    { key: 'aLabel', label: '旧项名称', type: 'text' },
    { key: 'aValue', label: '旧项数值', type: 'range', min: 0, max: 10000, step: 1 },
    { key: 'bLabel', label: '新项名称', type: 'text' },
    { key: 'bValue', label: '新项数值', type: 'range', min: 0, max: 10000, step: 1 },
    { key: 'unit', label: '单位', type: 'text' },
    { key: 'sticker', label: '涨幅贴纸', type: 'text' },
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
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '翠绿', value: 'green' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
