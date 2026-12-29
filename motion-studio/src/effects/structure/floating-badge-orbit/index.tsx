import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface FloatingBadgeOrbitParams {
  arrangement: string;
  countPrefix: string;
  countTarget: number;
  countLabel: string;
  items: string;
  accent: string;
}

const defaults: FloatingBadgeOrbitParams = {
  arrangement: 'orbit',
  countPrefix: '×',
  countTarget: 128,
  countLabel: '已积累的脚本与预设',
  items:
    '配色规范.json :: 已收藏 · 昨天\n分镜模板_v2.md :: 已收藏 · 3天前\n镜头语言库 :: 已收藏 · 上个月\n动态排版.tsx :: 已收藏 · 刚刚\n转场预设.zip :: 已收藏 · 本周\n节奏卡点.md :: 已收藏 · 2小时前',
  accent: 'amber',
};

interface ParsedBadge {
  title: string;
  meta: string;
}

function parseBadgeItems(raw: string): ParsedBadge[] {
  return (raw || '')
    .split(/\r?\n|\|/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf('::');
      if (idx !== -1) {
        return { title: line.slice(0, idx).trim(), meta: line.slice(idx + 2).trim() };
      }
      return { title: line, meta: '已就绪' };
    })
    .slice(0, 8);
}

const ORBIT_SLOTS_16_9 = [
  { xPct: 24, yPct: 16, rot: -3 },
  { xPct: 72, yPct: 14, rot: 3 },
  { xPct: 13, yPct: 44, rot: -4 },
  { xPct: 87, yPct: 44, rot: 4 },
  { xPct: 17, yPct: 77, rot: -3 },
  { xPct: 83, yPct: 77, rot: 3 },
  { xPct: 13, yPct: 28, rot: -2 },
  { xPct: 87, yPct: 62, rot: 2 },
];

const STACK_SLOTS_16_9 = [
  { xPct: 16, yPct: 36, rot: -4 },
  { xPct: 15, yPct: 50, rot: 3 },
  { xPct: 17, yPct: 64, rot: -2 },
  { xPct: 84, yPct: 36, rot: 4 },
  { xPct: 85, yPct: 50, rot: -3 },
  { xPct: 83, yPct: 64, rot: 2 },
  { xPct: 16, yPct: 77, rot: -3 },
  { xPct: 84, yPct: 77, rot: 3 },
];

const ORBIT_SLOTS_9_16 = [
  { xPct: 26, yPct: 16, rot: -3 },
  { xPct: 74, yPct: 18, rot: 3 },
  { xPct: 24, yPct: 68, rot: -3 },
  { xPct: 76, yPct: 70, rot: 3 },
  { xPct: 25, yPct: 79, rot: 2 },
  { xPct: 75, yPct: 81, rot: -2 },
  { xPct: 25, yPct: 26, rot: -2 },
  { xPct: 75, yPct: 28, rot: 2 },
];

const BADGE_GLYPHS = ['{}', 'MD', '◆', 'Aa', '▶', '⊞', '★', '✦'];

const Component: React.FC<EffectRenderProps<FloatingBadgeOrbitParams>> = ({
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

  const items = parseBadgeItems(params.items);
  const paletteCycle = [accent, theme.cyan, theme.coral, theme.sky, theme.green, theme.amber];
  const slots = isPortrait
    ? ORBIT_SLOTS_9_16
    : params.arrangement === 'side-stack'
    ? STACK_SLOTS_16_9
    : ORBIT_SLOTS_16_9;

  const targetNum = Math.max(0, Math.round(Number(params.countTarget) || 0));
  const countP = interpolate(t, [0.15, 1.55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const displayCount = Math.round(targetNum * countP);
  const counterIn = easeOut(t, 0.08, 0.34);

  const cardBg = theme.isDark ? 'rgba(18, 22, 30, 0.90)' : 'rgba(255, 255, 255, 0.94)';

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {/* 顶部汇总计数徽章 */}
      {targetNum > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: isPortrait ? 132 : 66,
            transform: `translate(-50%, 0) scale(${(0.86 + 0.14 * counterIn).toFixed(3)})`,
            opacity: counterIn,
            zIndex: 10,
          }}
        >
          <FloatingModule
            t={t}
            ampY={4}
            ampX={0.8}
            period={3.8}
            enabled={theme.floatingEnabled}
            ampScale={theme.floatingAmpScale}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 22px',
                borderRadius: 16,
                background: cardBg,
                border: `1.5px solid ${accent}88`,
                boxShadow: `0 16px 38px rgba(0,0,0,0.45), 0 0 24px ${accent}2E`,
                backdropFilter: 'blur(12px)',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: accent,
                  color: '#111318',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  fontWeight: 900,
                }}
              >
                ★
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 900,
                    color: theme.ink,
                    lineHeight: 1.05,
                  }}
                >
                  {params.countPrefix}
                  {displayCount}
                </div>
                {params.countLabel ? (
                  <div
                    style={{
                      marginTop: 2,
                      fontFamily: FONT_SANS,
                      fontSize: 13,
                      fontWeight: 600,
                      color: theme.sub,
                    }}
                  >
                    {params.countLabel}
                  </div>
                ) : null}
              </div>
            </div>
          </FloatingModule>
        </div>
      ) : null}

      {/* 四周 / 两侧错落悬浮文件胶囊卡 */}
      {items.map((item, idx) => {
        const slot = slots[idx % slots.length];
        const color = paletteCycle[idx % paletteCycle.length];
        const p = easeOut(t, 0.08 + idx * 0.14, 0.34);

        return (
          <div
            key={`${item.title}-${idx}`}
            style={{
              position: 'absolute',
              left: `${slot.xPct}%`,
              top: `${slot.yPct}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: 6,
            }}
          >
            <FloatingModule
              t={t}
              phase={idx * 0.85}
              ampY={5}
              ampX={1.6}
              period={4.1 + (idx % 3) * 0.4}
              enabled={theme.floatingEnabled}
              ampScale={theme.floatingAmpScale}
            >
              <div
                style={{
                  width: isPortrait ? 310 : 326,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 18px',
                  borderRadius: 16,
                  background: cardBg,
                  border: `1.5px solid ${color}88`,
                  boxShadow: `0 16px 36px rgba(0, 0, 0, 0.44), 0 0 20px ${color}26`,
                  backdropFilter: 'blur(10px)',
                  opacity: p,
                  transform: `rotate(${slot.rot}deg) scale(${(0.84 + 0.16 * p).toFixed(3)})`,
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 11,
                    background: color,
                    color: '#101319',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: 15,
                    fontWeight: 900,
                  }}
                >
                  {BADGE_GLYPHS[idx % BADGE_GLYPHS.length]}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 19,
                      fontWeight: 800,
                      color: theme.ink,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      marginTop: 3,
                      fontFamily: FONT_SANS,
                      fontSize: 13,
                      fontWeight: 600,
                      color: theme.sub,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.meta}
                  </div>
                </div>
              </div>
            </FloatingModule>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<FloatingBadgeOrbitParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    {
      key: 'arrangement',
      label: '排布队形',
      type: 'select',
      options: [
        { label: '人像四周环绕', value: 'orbit' },
        { label: '左右两侧堆叠', value: 'side-stack' },
      ],
    },
    { key: 'countPrefix', label: '汇总符号 (×/+)', type: 'text' },
    { key: 'countTarget', label: '顶部计数目标（0隐藏）', type: 'range', min: 0, max: 9999, step: 1 },
    { key: 'countLabel', label: '汇总说明文案', type: 'text' },
    {
      key: 'items',
      label: '悬浮文件卡列表',
      type: 'textarea',
      rows: 4,
      help: '每行一张，格式：文件名 :: 状态说明（最多 8 张）',
    },
    {
      key: 'accent',
      label: '主高亮色',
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
