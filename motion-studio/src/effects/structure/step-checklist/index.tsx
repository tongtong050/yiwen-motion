import React from 'react';
import { Check } from 'lucide-react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface StepChecklistParams {
  title: string;
  items: string;
  stepSec: number;
  position: string;
  accent: string;
}

const defaults: StepChecklistParams = {
  title: '实操核对清单',
  items: '准备粗剪视频与 SRT | 生成分段动效编排 | 编辑台微调锁定 | 导出 4K GPU 成片',
  stepSec: 0.9,
  position: 'left',
  accent: 'auto',
};

const Component: React.FC<EffectRenderProps<StepChecklistParams>> = ({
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

  const cardIn = easeOut(t, 0, 0.32);
  const list = (params.items || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const stepSec = params.stepSec ?? 0.9;
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 580);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={5} ampX={1.2} period={4.0}>
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: '24px 28px',
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 18}px, 0)`,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 900, color: theme.ink }}>
              {params.title}
            </div>
            <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {list.map((item, idx) => {
                const checkAt = 0.28 + idx * stepSec;
                const checked = easeOut(t, checkAt, 0.25);
                const isDone = checked > 0.5;
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: isDone ? `${accent}18` : theme.surface2,
                      border: `1px solid ${isDone ? `${accent}66` : theme.border}`,
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: isDone ? accent : 'transparent',
                        border: `2px solid ${isDone ? accent : theme.sub}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#0e1318',
                        fontFamily: FONT_MONO,
                        fontSize: 16,
                        fontWeight: 900,
                        flexShrink: 0,
                      }}
                    >
                      {isDone ? <Check size={16} strokeWidth={3.2} /> : idx + 1}
                    </div>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 21,
                        fontWeight: isDone ? 800 : 600,
                        color: isDone ? theme.ink : theme.sub,
                      }}
                    >
                      {item}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<StepChecklistParams> = {
  ...(meta as EffectDef<StepChecklistParams>),
  defaults,
  controls: [
    { key: 'title', label: '清单标题', type: 'text' },
    {
      key: 'items',
      label: '步骤条目',
      type: 'textarea',
      rows: 3,
      help: '用 | 分隔多个步骤，自动按间隔依次打勾',
    },
    { key: 'stepSec', label: '每步推进间隔', type: 'range', min: 0.3, max: 3.5, step: 0.1, unit: 's' },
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
      label: '勾选强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '翠绿', value: 'green' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
      ],
    },
  ],
  Component,
};

export default effectDef;
