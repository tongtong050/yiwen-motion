import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface SignalRowsParams {
  kicker: string;
  rows: string;
  staggerSec: number;
  position: string;
  accent: string;
}

const defaults: SignalRowsParams = {
  kicker: 'SIGNALS · KEY POINTS',
  rows: '先定分镜节奏再配特效 | 保留手调锁定不被覆盖 | 所见即所得直接出 4K',
  staggerSec: 0.75,
  position: 'left',
  accent: 'cyan',
};

const Component: React.FC<EffectRenderProps<SignalRowsParams>> = ({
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

  const items = (params.rows || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const stagger = params.staggerSec ?? 0.75;
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 640);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} ampY={4} ampX={1.2} period={4.4}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {params.kicker ? (
              <div style={{ ...monoKickerStyle(accent), opacity: easeOut(t, 0, 0.25) }}>
                {params.kicker}
              </div>
            ) : null}
            {items.map((text, idx) => {
              const p = easeOut(t, 0.08 + idx * stagger, 0.36);
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '14px 20px',
                    background: `linear-gradient(90deg, ${accent}24 0%, ${theme.glassBg} 42%, transparent 100%)`,
                    borderLeft: `4px solid ${accent}`,
                    borderBottom: `1px solid ${theme.border}`,
                    opacity: p,
                    transform: `translate3d(${((1 - p) * -28).toFixed(1)}px, 0, 0)`,
                  }}
                >
                  <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 900, color: accent }}>
                    0{idx + 1}
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 800, color: theme.ink }}>
                    {text}
                  </span>
                </div>
              );
            })}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<SignalRowsParams> = {
  ...(meta as EffectDef<SignalRowsParams>),
  defaults,
  controls: [
    { key: 'kicker', label: '英文小标', type: 'text' },
    {
      key: 'rows',
      label: '要点列表',
      type: 'textarea',
      rows: 3,
      help: '用 | 分隔每条要点，按错峰间隔依次出现',
    },
    { key: 'staggerSec', label: '逐条错峰间隔', type: 'range', min: 0.2, max: 3.0, step: 0.05, unit: 's' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '左侧', value: 'left' },
        { label: '右侧', value: 'right' },
      ],
    },
    {
      key: 'accent',
      label: '信号高亮色',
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
