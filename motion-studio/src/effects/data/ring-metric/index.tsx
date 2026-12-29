import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  cardShellStyle,
  clamp01,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface RingMetricParams {
  kicker: string;
  value: number;
  max: number;
  unit: string;
  label: string;
  note: string;
  position: string;
  accent: string;
}

const defaults: RingMetricParams = {
  kicker: 'COMPLETION RATE',
  value: 78,
  max: 100,
  unit: '%',
  label: '重复劳动被自动化替代',
  note: '实测 30 期口播工作流平均占比',
  position: 'right',
  accent: 'auto',
};

const Component: React.FC<EffectRenderProps<RingMetricParams>> = ({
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
  const totalSec = Math.max(0.5, durationInFrames / fps);
  const rollEnd = Math.min(1.25, Math.max(0.45, totalSec * 0.34));
  const ringP = interpolate(t, [0.1, rollEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const val = Number(params.value ?? 78);
  const decimals = val % 1 === 0 ? 0 : Math.min(2, (String(val).split('.')[1] || '').length);
  const max = Math.max(1, Number(params.max ?? 100));
  const ratio = clamp01(val / max) * ringP;

  const size = 210;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dashOffset = c * (1 - ratio);

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 540);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={6} ampX={1.5} period={4.1}>
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: '28px 32px',
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 20}px, 0)`,
            }}
          >
            <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
              <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={theme.borderStrong}
                  strokeWidth={stroke}
                />
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={accent}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={c}
                  strokeDashoffset={dashOffset}
                  style={{ filter: theme.isDark ? `drop-shadow(0 0 12px ${accent}88)` : undefined }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_MONO,
                  fontSize: 48,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                  color: theme.ink,
                }}
              >
                {(val * ringP).toFixed(decimals)}
                <span style={{ fontSize: 26, color: accent, marginLeft: 2 }}>{params.unit}</span>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={monoKickerStyle(accent)}>{params.kicker}</div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONT_SANS,
                  fontSize: 28,
                  fontWeight: 900,
                  lineHeight: 1.25,
                  color: theme.ink,
                }}
              >
                {params.label}
              </div>
              {params.note ? (
                <div style={{ marginTop: 10, fontSize: 16, color: theme.sub, lineHeight: 1.4 }}>
                  {params.note}
                </div>
              ) : null}
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<RingMetricParams> = {
  ...(meta as EffectDef<RingMetricParams>),
  defaults,
  controls: [
    { key: 'kicker', label: '英文小标', type: 'text' },
    { key: 'value', label: '数值', type: 'range', min: 0, max: 1000, step: 1 },
    { key: 'max', label: '满分上限', type: 'range', min: 1, max: 1000, step: 1 },
    { key: 'unit', label: '单位', type: 'text' },
    { key: 'label', label: '指标标题', type: 'text' },
    { key: 'note', label: '口径说明', type: 'text' },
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
      label: '圆环高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
        { label: '琥珀金', value: 'amber' },
        { label: '翠绿', value: 'green' },
      ],
    },
  ],
  Component,
};

export default effectDef;
