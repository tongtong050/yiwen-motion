import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  computeAnticipationOvershoot,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface AnticipationParams {
  cardTitle: string;
  pullBack: number;
  overshoot: number;
}

const AnticipationPreview: React.FC<MotionRenderProps<AnticipationParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const animP = interpolate(progress, [0.08, 0.72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const { value, phase } = computeAnticipationOvershoot(animP, params.pullBack, params.overshoot);

  const travel = isPortrait ? 320 : 540;
  const startX = -travel * 0.45;
  const endX = 0;
  const tx = startX + (endX - startX) * value;
  const scale = 0.94 + Math.min(0.14, Math.max(-0.06, (value - 0.5) * 0.08));

  const phaseLabels = [
    { key: 'anticipate', text: '1. 反向蓄力 (-14%)' },
    { key: 'launch', text: '2. 爆发过冲 (+10%)' },
    { key: 'settle', text: '3. 阻尼回正 (100%)' },
  ] as const;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
        fontFamily: FONT_SANS,
      }}
    >
      {/* 三阶段指示胶囊 */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {phaseLabels.map((item) => {
          const active = phase === item.key;
          return (
            <div
              key={item.key}
              style={{
                padding: '8px 18px',
                borderRadius: 999,
                background: active ? accentColor : theme.surface,
                color: active ? (theme.isDark ? '#0b1116' : '#ffffff') : theme.sub,
                border: `1.5px solid ${active ? accentColor : theme.border}`,
                fontFamily: FONT_MONO,
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              {item.text}
            </div>
          );
        })}
      </div>

      {/* 目标位置虚线参考框 */}
      <div style={{ position: 'relative', width: isPortrait ? 760 : 720, height: 280 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: theme.borderRadius ?? 20,
            border: `2px dashed ${theme.borderStrong}`,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            padding: 16,
            fontFamily: FONT_MONO,
            fontSize: 13,
            color: theme.sub,
          }}
        >
          TARGET ANCHOR (100%)
        </div>

        <div
          style={{
            ...motionCardStyle(theme, accentColor),
            position: 'absolute',
            inset: 0,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${scale.toFixed(4)})`,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 800, color: accentColor }}>
            PROGRESS VALUE: {(value * 100).toFixed(0)}%
          </div>
          <div
            style={{
              fontSize: isPortrait ? 42 : 46,
              fontWeight: 900,
              color: theme.ink,
              fontFamily: theme.fontDisplay ?? FONT_SANS,
            }}
          >
            {params.cardTitle}
          </div>
          <div style={{ fontSize: 18, color: theme.sub }}>
            先回撤蓄能再冲过锚点回正，彻底告别生硬滑入
          </div>
        </div>
      </div>
    </div>
  );
};

const def: MotionDef<AnticipationParams> = {
  id: 'anticipation-overshoot',
  name: '蓄力与过冲',
  enName: 'Anticipation & Overshoot',
  category: 'physics',
  status: 'ready',
  tagline: '先退一步蓄势 · 冲过终点再轻弹回位',
  summary:
    '元素先向反方向回退 14% 蓄势，再加速冲过目标锚点并弹性回正，常用于重磅结论、功能发布与 PK 对撞出场。',
  applicableTo: ['mg'],
  motionPrompt:
    '【蓄力与过冲执行规范】1.三段配比：前24%反向蓄力(-14%)、中34%高速冲过终点(+10%)、后42%阻尼回正。2.微缩联动：配合轻微 scale 放大。3.避忌：过冲振幅不超过 15%，防止撞入安全区外。',
  recipe: '反向蓄力(-14%) → 爆发过冲(+10%) → 阻尼回正 · 2.6s',
  triggers: ['功能上线发布', '二选一PK出场', '强结论抛出', '重磅按钮高亮'],
  tags: ['高张力', '三段式', '纯MG'],
  defaultDurationSec: 2.6,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    cardTitle: '一击必杀的核心结论',
    pullBack: 0.14,
    overshoot: 0.12,
  },
  controls: [
    { key: 'cardTitle', label: '演示卡片标题', type: 'text' },
    { key: 'pullBack', label: '反向蓄力比例', type: 'range', min: 0.05, max: 0.25, step: 0.02 },
    { key: 'overshoot', label: '过冲幅度', type: 'range', min: 0.04, max: 0.22, step: 0.02 },
  ],
  Component: AnticipationPreview,
};

export default def;
