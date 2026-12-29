import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  getAnchoredBoxStyle,
  mulberry32,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface MetricTagCloudParams {
  targetNumber: number;
  unit: string;
  subtitle: string;
  tags: string;
  seed: number;
  position: string;
  accent: string;
}

const defaults: MetricTagCloudParams = {
  targetNumber: 504,
  unit: '种',
  subtitle: '视觉语法与经典画面机制',
  tags: '半调网点 | 蓝晒显影 | 逐帧转描 | 镜头划像 | 焦点转移 | 动态模糊 | 网格排版 | 拼贴剪报 | 像素抖动 | 胶片颗粒 | 轮廓背光 | 过冲回弹',
  seed: 42,
  position: 'center',
  accent: 'amber',
};

interface RingSlot {
  xPct: number;
  yPct: number;
  ampY: number;
  phase: number;
  delay: number;
  scale: number;
}

function buildOrbitSlots(count: number, seed: number, isPortrait: boolean): RingSlot[] {
  const rng = mulberry32(Math.max(1, Math.round(seed || 42)));
  const slots: RingSlot[] = [];
  const rx = isPortrait ? 39 : 41;
  const ry = isPortrait ? 40 : 41;

  for (let i = 0; i < count; i++) {
    // 沿椭圆周向均匀划分扇区，再加小幅确定性微抖动，确保避开中心巨字与副标区且彼此不重影
    const baseAngle = (i / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
    const jitterAngle = (rng() - 0.5) * 0.22;
    const radialScale = 0.88 + rng() * 0.2;
    const angle = baseAngle + jitterAngle;

    let xPct = 50 + Math.cos(angle) * rx * radialScale;
    let yPct = 49 + Math.sin(angle) * ry * radialScale;

    // 防止落入中间主文字带（x in [30..70], y in [33..65]）
    if (Math.abs(xPct - 50) < 22 && Math.abs(yPct - 49) < 18) {
      yPct = yPct < 49 ? 20 + rng() * 8 : 74 + rng() * 8;
    }

    slots.push({
      xPct: Math.max(11, Math.min(89, xPct)),
      yPct: Math.max(11, Math.min(89, yPct)),
      ampY: 3.5 + rng() * 3.5,
      phase: rng() * Math.PI * 2,
      delay: 0.12 + (i % 6) * 0.08 + rng() * 0.08,
      scale: 0.92 + rng() * 0.14,
    });
  }
  return slots;
}

const Component: React.FC<EffectRenderProps<MetricTagCloudParams>> = ({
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

  const target = Math.max(0, Number(params.targetNumber ?? 504));
  const countP = interpolate(t, [0.05, 1.35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const displayNum = Math.round(target * countP);
  const heroIn = easeOut(t, 0, 0.38);

  const tagList = (params.tags || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
  const slots = buildOrbitSlots(tagList.length, params.seed ?? 42, isPortrait);

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 1020);
  const stageHeight = isPortrait ? 660 : 540;
  const pillBg = theme.isDark ? 'rgba(22, 26, 34, 0.88)' : 'rgba(255, 255, 255, 0.92)';

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: stageHeight,
          }}
        >
          {/* 中心柔光底晕 */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              width: isPortrait ? 380 : 460,
              height: isPortrait ? 240 : 260,
              transform: 'translate(-50%, -50%)',
              background: `radial-gradient(closest-side, ${accent}32, transparent 78%)`,
              filter: 'blur(18px)',
              opacity: heroIn,
            }}
          />

          {/* 环绕胶囊标签云 */}
          {tagList.map((label, idx) => {
            const slot = slots[idx];
            const p = easeOut(t, slot.delay, 0.34);
            const blurPx = interpolate(p, [0, 1], [8, 0]);
            return (
              <div
                key={`${label}-${idx}`}
                style={{
                  position: 'absolute',
                  left: `${slot.xPct.toFixed(1)}%`,
                  top: `${slot.yPct.toFixed(1)}%`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: 2,
                }}
              >
                <FloatingModule
                  t={t}
                  phase={slot.phase}
                  ampY={slot.ampY}
                  ampX={1.6}
                  period={4.2}
                  enabled={theme.floatingEnabled}
                  ampScale={theme.floatingAmpScale}
                >
                  <div
                    style={{
                      padding: isPortrait ? '8px 16px' : '8px 18px',
                      borderRadius: 999,
                      background: pillBg,
                      border: `1.5px solid ${accent}88`,
                      boxShadow: `0 8px 24px rgba(0, 0, 0, 0.32), 0 0 14px ${accent}2E`,
                      fontFamily: FONT_MONO,
                      fontSize: isPortrait ? 16 : 17,
                      fontWeight: 700,
                      color: theme.isDark ? '#FFF7E0' : theme.ink,
                      whiteSpace: 'nowrap',
                      opacity: p * 0.94,
                      filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                      transform: `scale(${((0.76 + 0.24 * p) * slot.scale).toFixed(3)})`,
                    }}
                  >
                    {label}
                  </div>
                </FloatingModule>
              </div>
            );
          })}

          {/* 中心巨字数字与副标题 */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * heroIn).toFixed(3)})`,
              zIndex: 6,
              textAlign: 'center',
              opacity: heroIn,
            }}
          >
            <FloatingModule
              t={t}
              ampY={4}
              ampX={0.8}
              period={4.8}
              enabled={theme.floatingEnabled}
              ampScale={theme.floatingAmpScale}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? 128 : 156,
                  fontWeight: 900,
                  lineHeight: 0.95,
                  letterSpacing: -3,
                  color: accent,
                  textShadow: theme.isDark
                    ? `0 0 42px ${accent}77, 0 10px 28px rgba(0,0,0,0.65)`
                    : '0 8px 20px rgba(15,23,42,0.12)',
                }}
              >
                {displayNum}
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? 28 : 34,
                  fontWeight: 900,
                  color: theme.ink,
                  letterSpacing: 0.5,
                  textShadow: theme.isDark ? '0 4px 18px rgba(0,0,0,0.8)' : undefined,
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ color: accent, marginRight: 6 }}>{params.unit}</span>
                <span>{params.subtitle}</span>
              </div>
            </FloatingModule>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<MetricTagCloudParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'targetNumber', label: '中心目标数字', type: 'range', min: 1, max: 99999, step: 1 },
    { key: 'unit', label: '单位量词 (种/项/套)', type: 'text' },
    { key: 'subtitle', label: '中心副说明', type: 'text' },
    {
      key: 'tags',
      label: '环绕标签列表',
      type: 'textarea',
      rows: 3,
      help: '用 | 分隔，最多显示 12 个环绕胶囊',
    },
    { key: 'seed', label: '轨道排布种子', type: 'range', min: 1, max: 999, step: 1 },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '居中视觉焦点', value: 'center' },
        { label: '右侧展示区', value: 'right' },
        { label: '左侧展示区', value: 'left' },
      ],
    },
    {
      key: 'accent',
      label: '高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '珊瑚红', value: 'coral' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
