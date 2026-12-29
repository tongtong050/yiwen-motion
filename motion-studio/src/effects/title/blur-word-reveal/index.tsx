import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  HighlightText,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface BlurWordRevealParams {
  text: string;
  staggerSec: number;
  position: string;
  accent: string;
  showGlass: boolean;
}

const defaults: BlurWordRevealParams = {
  text: '你以为在拼手速 | 其实在拼*系统沉淀*',
  staggerSec: 0.24,
  position: 'left',
  accent: 'auto',
  showGlass: true,
};

const Component: React.FC<EffectRenderProps<BlurWordRevealParams>> = ({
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
  const chunks = (params.text || '').split('|').map((s) => s.trim()).filter(Boolean);
  const stagger = params.staggerSec ?? 0.24;

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 760);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <div
          style={{
            ...(params.showGlass ? cardShellStyle(theme, accent) : {}),
            padding: params.showGlass ? '26px 32px' : '12px 0',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '10px 18px',
          }}
        >
          {chunks.map((chunk, idx) => {
            const p = easeOut(t, idx * stagger, 0.42);
            const blur = (1 - p) * 14;
            const y = (1 - p) * 18;
            return (
              <span
                key={idx}
                style={{
                  fontFamily: theme.fontDisplay ?? FONT_SANS,
                  fontSize: isPortrait ? 44 : 48,
                  fontWeight: 900,
                  lineHeight: 1.28,
                  color: theme.ink,
                  opacity: p,
                  filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
                  transform: `translate3d(0, ${y.toFixed(1)}px, 0)`,
                }}
              >
                <HighlightText text={chunk} accentColor={accent} glow={theme.isDark} />
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<BlurWordRevealParams> = {
  ...(meta as EffectDef<BlurWordRevealParams>),
  defaults,
  controls: [
    {
      key: 'text',
      label: '词块文案',
      type: 'textarea',
      rows: 2,
      help: '用 | 分隔逐段浮现的词块；用 *关键词* 标出强调色',
    },
    { key: 'staggerSec', label: '词块错峰间隔', type: 'range', min: 0.08, max: 0.8, step: 0.02, unit: 's' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '左侧', value: 'left' },
        { label: '右侧', value: 'right' },
        { label: '居中', value: 'center' },
        { label: '底部安全区上', value: 'bottom' },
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
        { label: '警示红', value: 'red' },
      ],
    },
    { key: 'showGlass', label: '启用毛玻璃底板', type: 'toggle' },
  ],
  Component,
};

export default effectDef;
