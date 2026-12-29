import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { useEffectMotion } from '../../shared/primitives';

export interface WipeFlashTransitionParams {
  style: 'sweep' | 'flash' | 'blinds';
  accent: string;
}

const defaults: WipeFlashTransitionParams = {
  style: 'sweep',
  accent: 'cyan',
};

const Component: React.FC<EffectRenderProps<WipeFlashTransitionParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
}) => {
  const { progress } = useEffectMotion(fps, durationInFrames, 1);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  if (params.style === 'flash') {
    const flashOp = interpolate(progress, [0, 0.35, 1], [0, 0.88, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.quad),
    });
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at center, #FFFDF7 0%, ${accent}44 100%)`,
          opacity: flashOp,
          pointerEvents: 'none',
        }}
      />
    );
  }

  if (params.style === 'blinds') {
    const bars = Array.from({ length: 10 }, (_, i) => i);
    return (
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'row', pointerEvents: 'none' }}>
        {bars.map((i) => {
          const delay = i * 0.035;
          const localP = interpolate(progress, [delay, delay + 0.55], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const op = Math.sin(localP * Math.PI);
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: '100%',
                background: i % 2 === 0 ? theme.bg : accent,
                opacity: op * 0.85,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  // sweep
  const xPct = interpolate(progress, [0, 1], [-45, 145], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          bottom: '-10%',
          left: `${xPct}%`,
          width: '36%',
          transform: 'skewX(-16deg)',
          background: `linear-gradient(90deg, transparent, ${accent}CC, #FFFFFFEE, ${accent}CC, transparent)`,
          filter: 'blur(4px)',
          opacity: 0.92,
        }}
      />
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<WipeFlashTransitionParams> = {
  ...(meta as EffectDef<WipeFlashTransitionParams>),
  defaults,
  controls: [
    {
      key: 'style',
      label: '转场样式',
      type: 'select',
      options: [
        { label: '极光斜扫 (Sweep)', value: 'sweep' },
        { label: '暖白闪切 (Flash)', value: 'flash' },
        { label: '百叶切片 (Blinds)', value: 'blinds' },
      ],
    },
    {
      key: 'accent',
      label: '光效主色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
