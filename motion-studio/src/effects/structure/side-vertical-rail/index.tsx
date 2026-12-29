import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface SideVerticalRailParams {
  steps: string;
  activeIndex: number;
  autoAdvance: boolean;
  position: string;
  accent: string;
}

const defaults: SideVerticalRailParams = {
  steps: '选区比价 | 绑定银行卡 | 激活学生优惠 | 验证模型额度',
  activeIndex: 1,
  autoAdvance: true,
  position: 'right',
  accent: 'sky',
};

const Component: React.FC<EffectRenderProps<SideVerticalRailParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const items = (params.steps || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const count = Math.max(1, items.length);

  const computedIdx = params.autoAdvance
    ? Math.min(count - 1, Math.floor((t / Math.max(0.5, totalSec)) * count))
    : Math.max(0, Math.min(count - 1, Math.round(params.activeIndex ?? 0)));

  const fillPct = count > 1 ? (computedIdx / (count - 1)) * 100 : 100;
  const enter = easeOut(t, 0, 0.34);

  const anchorStyle: React.CSSProperties = isPortrait
    ? { position: 'absolute', left: 68, top: 240 }
    : params.position === 'left'
    ? { position: 'absolute', left: 84, top: 230 }
    : { position: 'absolute', right: 84, top: 230 };

  return (
    <AbsoluteFill style={{ opacity: opacity * enter, pointerEvents: 'none' }}>
      <div style={anchorStyle}>
        <FloatingModule t={t} phase={1.4} ampY={5} ampX={1.2} period={4.2}>
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 36, paddingLeft: 28 }}>
            <div
              style={{
                position: 'absolute',
                left: 7,
                top: 10,
                bottom: 10,
                width: 3,
                borderRadius: 2,
                background: theme.borderStrong,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: `${fillPct}%`,
                  borderRadius: 2,
                  background: accent,
                  boxShadow: `0 0 12px ${accent}`,
                }}
              />
            </div>
            {items.map((label, idx) => {
              const isLit = idx <= computedIdx;
              const isCurr = idx === computedIdx;
              return (
                <div key={idx} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      position: 'absolute',
                      left: -27,
                      width: isCurr ? 14 : 10,
                      height: isCurr ? 14 : 10,
                      marginLeft: isCurr ? -2 : 0,
                      borderRadius: '50%',
                      background: isCurr ? accent : isLit ? theme.ink : theme.sub,
                      boxShadow: isCurr ? `0 0 16px ${accent}` : 'none',
                      opacity: isLit ? 1 : 0.45,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: isCurr ? 23 : 19,
                      fontWeight: isCurr ? 900 : 600,
                      color: isCurr ? accent : isLit ? theme.ink : theme.sub,
                      opacity: isLit ? 1 : 0.5,
                      textShadow: isCurr && theme.isDark ? `0 0 18px ${accent}55` : 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {label}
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

export const effectDef: EffectDef<SideVerticalRailParams> = {
  ...(meta as EffectDef<SideVerticalRailParams>),
  defaults,
  controls: [
    {
      key: 'steps',
      label: '步骤标签',
      type: 'textarea',
      rows: 2,
      help: '用 | 分隔竖向步骤标签',
    },
    { key: 'autoAdvance', label: '随卡时长自动推进', type: 'toggle' },
    { key: 'activeIndex', label: '固定高亮索引 (关自动时)', type: 'range', min: 0, max: 6, step: 1 },
    {
      key: 'position',
      label: '画布侧边',
      type: 'select',
      options: [
        { label: '右侧', value: 'right' },
        { label: '左侧', value: 'left' },
      ],
    },
    {
      key: 'accent',
      label: '点亮颜色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '冰青', value: 'sky' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
      ],
    },
  ],
  Component,
};

export default effectDef;
