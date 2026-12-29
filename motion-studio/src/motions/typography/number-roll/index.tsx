import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  computeNumberRoll,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface NumberRollParams {
  label: string;
  targetValue: number;
  decimals: number;
  prefix: string;
  suffix: string;
  mode: 'counter' | 'odometer';
}

const NumberRollPreview: React.FC<MotionRenderProps<NumberRollParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const rollP = interpolate(progress, [0.06, 0.72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const { displayValue } = computeNumberRoll(rollP, 0, params.targetValue, params.mode);
  const settlePulse =
    progress > 0.72
      ? 1 + 0.055 * Math.sin(Math.min(1, (progress - 0.72) / 0.14) * Math.PI)
      : 1;

  const formatted = displayValue.toFixed(Math.max(0, Math.min(2, Math.round(params.decimals))));
  const chars = formatted.split('');

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
      }}
    >
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          width: isPortrait ? 860 : 940,
          padding: isPortrait ? '48px 36px' : '52px 60px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 14px',
            borderRadius: 999,
            background: `${accentColor}1e`,
            border: `1px solid ${accentColor}66`,
            fontFamily: FONT_MONO,
            fontSize: 13,
            fontWeight: 800,
            color: accentColor,
          }}
        >
          {params.mode === 'odometer' ? 'ODOMETER ROLL' : 'TABULAR COUNTER'} · ZERO JITTER
        </div>

        <div style={{ marginTop: 20, fontSize: 26, fontWeight: 700, color: theme.sub }}>
          {params.label}
        </div>

        <div
          style={{
            marginTop: 18,
            display: 'inline-flex',
            alignItems: 'baseline',
            justifyContent: 'center',
            gap: 6,
            fontFamily: FONT_MONO,
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 900,
            transform: `scale(${settlePulse.toFixed(4)})`,
          }}
        >
          {params.prefix ? (
            <span style={{ fontSize: isPortrait ? 52 : 62, color: theme.sub }}>{params.prefix}</span>
          ) : null}

          {params.mode === 'odometer' ? (
            <div style={{ display: 'inline-flex', gap: 6 }}>
              {chars.map((ch, idx) =>
                ch === '.' ? (
                  <span key={idx} style={{ fontSize: isPortrait ? 90 : 112, color: accentColor }}>
                    .
                  </span>
                ) : (
                  <div
                    key={idx}
                    style={{
                      width: isPortrait ? 64 : 78,
                      height: isPortrait ? 104 : 126,
                      borderRadius: 14,
                      background: theme.bg,
                      border: `1.5px solid ${theme.borderStrong}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isPortrait ? 76 : 92,
                      color: theme.ink,
                      boxShadow: progress >= 0.72 ? `0 0 24px ${accentColor}33` : undefined,
                    }}
                  >
                    {ch}
                  </div>
                )
              )}
            </div>
          ) : (
            <span
              style={{
                fontSize: isPortrait ? 106 : 128,
                lineHeight: 1,
                color: theme.ink,
                textShadow: progress >= 0.72 ? `0 0 36px ${accentColor}55` : undefined,
              }}
            >
              {formatted}
            </span>
          )}

          {params.suffix ? (
            <span style={{ fontSize: isPortrait ? 44 : 52, color: accentColor }}>
              {params.suffix}
            </span>
          ) : null}
        </div>

        <div
          style={{
            marginTop: 22,
            fontFamily: FONT_MONO,
            fontSize: 14,
            color: progress >= 0.72 ? theme.green : theme.sub,
            fontWeight: 700,
          }}
        >
          {progress >= 0.72 ? '✓ TARGET LOCKED · TABULAR-NUMS VERIFIED' : 'COUNTING UP...'}
        </div>
      </div>
    </div>
  );
};

const def: MotionDef<NumberRollParams> = {
  id: 'number-roll',
  name: '数字跳动与滚动计数',
  enName: 'Number Roll / Odometer',
  category: 'typography',
  status: 'ready',
  tagline: '等宽不抖动 · 急刹计数或机械滚轮落定',
  summary:
    '强制 tabular-nums 等宽防抖，支持「急刹冲顶计数」和「机械滚轮槽」双模式，落定瞬间触发强调脉冲与高光。',
  applicableTo: ['mg'],
  motionPrompt:
    '【数字跳动执行规范】1.等宽铁律：必须设置 fontVariantNumeric: tabular-nums 防止跳变抖动。2.缓动：前快后慢精准收敛至小数点后目标值。3.落定脉冲：到达目标瞬间 1.0→1.06→1.0 轻脉冲。4.严禁交给 Flow AI 视频生字。',
  recipe: 'tabular-nums · Expo-Out 急刹定格 · 落定 1.06× 脉冲 · 2.8s',
  triggers: ['数据实证', '提速倍率', '收入/播放量里程碑', '额度消耗对比'],
  tags: ['数据硬核', '等宽防抖', '纯MG'],
  defaultDurationSec: 2.8,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    label: '全流程制作效率实测提升',
    targetValue: 23.4,
    decimals: 1,
    prefix: '',
    suffix: 'W+',
    mode: 'counter',
  },
  controls: [
    { key: 'label', label: '指标说明', type: 'text' },
    { key: 'targetValue', label: '目标数值', type: 'range', min: 1, max: 999, step: 0.5 },
    { key: 'decimals', label: '小数位数', type: 'range', min: 0, max: 2, step: 1 },
    { key: 'prefix', label: '前缀', type: 'text' },
    { key: 'suffix', label: '后缀', type: 'text' },
    {
      key: 'mode',
      label: '计数样式',
      type: 'select',
      options: [
        { label: '急刹冲顶计数 (Counter)', value: 'counter' },
        { label: '机械滚轮卡槽 (Odometer)', value: 'odometer' },
      ],
    },
  ],
  Component: NumberRollPreview,
};

export default def;
