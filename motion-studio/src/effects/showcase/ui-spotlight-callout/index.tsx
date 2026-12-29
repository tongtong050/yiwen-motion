import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { easeOut, useEffectMotion } from '../../shared/primitives';

export interface UiSpotlightCalloutParams {
  tag: string;
  label: string;
  boxWidth: number;
  boxHeight: number;
  labelSide: 'top' | 'bottom' | 'left' | 'right';
  accent: string;
  position: string;
}

const defaults: UiSpotlightCalloutParams = {
  tag: 'CLICK HERE',
  label: '点击这里切换订阅区域',
  boxWidth: 320,
  boxHeight: 110,
  labelSide: 'top',
  accent: 'amber',
  position: 'center',
};

const Component: React.FC<EffectRenderProps<UiSpotlightCalloutParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const p = easeOut(t, 0, 0.28);
  const pulse = 1 + Math.sin(t * 5.2) * 0.025;
  const w = params.boxWidth || 320;
  const h = params.boxHeight || 110;

  const badgePos: React.CSSProperties =
    params.labelSide === 'bottom'
      ? { left: 0, top: h + 16 }
      : params.labelSide === 'left'
      ? { right: w + 16, top: 0 }
      : params.labelSide === 'right'
      ? { left: w + 16, top: 0 }
      : { left: 0, bottom: h + 16 };

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: w,
          height: h,
          transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * p) * pulse})`,
          opacity: p,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 16,
            border: `3.5px solid ${accent}`,
            background: `${accent}14`,
            boxShadow: `0 0 0 6px ${accent}22, 0 0 28px ${accent}55`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            ...badgePos,
            padding: '10px 18px',
            borderRadius: 12,
            background: theme.glassBg,
            border: `2px solid ${accent}`,
            boxShadow: '0 14px 36px rgba(0,0,0,0.52)',
            whiteSpace: 'nowrap',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {params.tag ? (
            <span style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 900, color: accent }}>
              {params.tag}
            </span>
          ) : null}
          <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 900, color: theme.ink }}>
            {params.label}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<UiSpotlightCalloutParams> = {
  ...(meta as EffectDef<UiSpotlightCalloutParams>),
  defaults,
  controls: [
    { key: 'tag', label: '英文小标', type: 'text' },
    { key: 'label', label: '标注文案', type: 'text' },
    { key: 'boxWidth', label: '框宽度', type: 'range', min: 80, max: 900, step: 10, unit: 'px' },
    { key: 'boxHeight', label: '框高度', type: 'range', min: 50, max: 600, step: 10, unit: 'px' },
    {
      key: 'labelSide',
      label: '标签方位',
      type: 'select',
      options: [
        { label: '框上方', value: 'top' },
        { label: '框下方', value: 'bottom' },
        { label: '框右侧', value: 'right' },
        { label: '框左侧', value: 'left' },
      ],
    },
    {
      key: 'accent',
      label: '框选颜色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '警示红', value: 'red' },
        { label: '翠绿', value: 'green' },
      ],
    },
  ],
  Component,
};

export default effectDef;
