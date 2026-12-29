import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface StatCounterParams {
  kicker: string;
  value: number;
  decimals: number;
  prefix: string;
  suffix: string;
  label: string;
  source: string;
  position: string;
  accent: string;
}

const defaults: StatCounterParams = {
  kicker: 'KEY METRIC PROOF',
  value: 100,
  decimals: 0,
  prefix: '$',
  suffix: 'K',
  label: '单月实测流水突破',
  source: 'SOURCE · VERIFIED CASE · 2026',
  position: 'left',
  accent: 'auto',
};

const Component: React.FC<EffectRenderProps<StatCounterParams>> = ({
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
  const countP = interpolate(t, [0.1, 1.35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const target = Number(params.value ?? 0);
  const decimals = Math.max(0, Math.min(3, Math.round(Number(params.decimals ?? 0))));
  const displayVal = (target * countP).toFixed(decimals);
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 580);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={6} ampX={1.5} period={4.0}>
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: '28px 34px',
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 24}px, 0)`,
            }}
          >
            <div style={monoKickerStyle(accent)}>{params.kicker}</div>
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                alignItems: 'baseline',
                gap: 6,
                fontFamily: FONT_MONO,
                fontWeight: 900,
                fontSize: isPortrait ? 84 : 96,
                lineHeight: 1.0,
                fontVariantNumeric: 'tabular-nums',
                color: theme.ink,
                textShadow: theme.isDark ? `0 0 28px ${accent}44` : 'none',
              }}
            >
              {params.prefix ? <span style={{ fontSize: '0.58em', color: accent }}>{params.prefix}</span> : null}
              <span>{displayVal}</span>
              {params.suffix ? <span style={{ fontSize: '0.52em', color: accent }}>{params.suffix}</span> : null}
            </div>
            <div
              style={{
                marginTop: 12,
                fontFamily: FONT_SANS,
                fontSize: 26,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              {params.label}
            </div>
            {params.source ? (
              <div
                style={{
                  marginTop: 16,
                  paddingTop: 12,
                  borderTop: `1px solid ${theme.border}`,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  color: theme.sub,
                  letterSpacing: 0.8,
                }}
              >
                {params.source}
              </div>
            ) : null}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<StatCounterParams> = {
  ...(meta as EffectDef<StatCounterParams>),
  defaults,
  controls: [
    { key: 'kicker', label: '顶部英文标签', type: 'text' },
    { key: 'value', label: '目标数字', type: 'range', min: 0, max: 100000, step: 0.1 },
    { key: 'decimals', label: '小数位数', type: 'range', min: 0, max: 2, step: 1 },
    { key: 'prefix', label: '前缀符号 ($/¥)', type: 'text' },
    { key: 'suffix', label: '后缀单位 (%/K/倍)', type: 'text' },
    { key: 'label', label: '指标说明', type: 'text' },
    { key: 'source', label: '来源行 (SOURCE)', type: 'text' },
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
      label: '强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
        { label: '翠绿', value: 'green' },
      ],
    },
  ],
  Component,
};

export default effectDef;
