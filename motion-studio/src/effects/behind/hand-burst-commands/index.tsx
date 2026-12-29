import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  clamp01,
  easeOut,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface HandBurstCommandsParams {
  burstAtSec: number;
  items: string;
  accent: string;
  secondaryAccent: string;
}

const defaults: HandBurstCommandsParams = {
  burstAtSec: 1.1,
  items:
    '--agent :: 4× CLI参数 | .agents/agents/* :: 自定义目录 | Plugin Agent :: 插件自带 | Subagent :: 自定义子代理 | CLI 1.5.17 :: 高权重扣费 | 4× QUOTA :: 极速见底',
  accent: 'red',
  secondaryAccent: 'amber',
};

interface ParsedCmdItem {
  cmd: string;
  tag: string;
}

function parseItems(raw: string): ParsedCmdItem[] {
  return (raw || '')
    .split(/\r?\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const idx = s.indexOf('::');
      if (idx !== -1) {
        return { cmd: s.slice(0, idx).trim(), tag: s.slice(idx + 2).trim() };
      }
      return { cmd: s, tag: '4× BILLING' };
    })
    .slice(0, 6);
}

// 严格避开居中人脸 x:[36%..64%] 的 6 个散落靶点
const SLOTS_16_9 = [
  { xPct: 16, yPct: 22, rot: -7, scale: 1.04 },
  { xPct: 83, yPct: 21, rot: 6, scale: 1.04 },
  { xPct: 14, yPct: 48, rot: -4, scale: 1.08 },
  { xPct: 86, yPct: 47, rot: 5, scale: 1.08 },
  { xPct: 18, yPct: 74, rot: 4, scale: 1.0 },
  { xPct: 82, yPct: 74, rot: -5, scale: 1.0 },
];

const SLOTS_9_16 = [
  { xPct: 25, yPct: 17, rot: -5, scale: 0.96 },
  { xPct: 75, yPct: 19, rot: 5, scale: 0.96 },
  { xPct: 24, yPct: 30, rot: 3, scale: 0.95 },
  { xPct: 76, yPct: 32, rot: -4, scale: 0.95 },
  { xPct: 26, yPct: 72, rot: -3, scale: 0.96 },
  { xPct: 74, yPct: 75, rot: 4, scale: 0.96 },
];

const Component: React.FC<EffectRenderProps<HandBurstCommandsParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { width, height, isPortrait } = useStageMetrics(aspectRatio);
  const primary = resolveAccentColor(theme, params.accent, accentColor);
  const secondary = resolveAccentColor(theme, params.secondaryAccent, theme.amber);

  const burstAt = Math.max(0.2, Number(params.burstAtSec ?? 1.1));
  const isBursted = t >= burstAt;
  const elapsed = Math.max(0, t - burstAt);

  // 蓄力提示（burstAt 前微亮呼吸）
  const chargeP = clamp01(t / burstAt);
  const chargeGlowOp = !isBursted ? 0.16 + 0.28 * Math.sin(chargeP * Math.PI * 3) ** 2 : 0;

  // 冲击波与径向能量线
  const waveP = isBursted ? clamp01(elapsed / 0.55) : 0;
  const waveRadius = 80 + waveP * (isPortrait ? 920 : 1280);
  const waveOp = isBursted ? (1 - waveP) * 0.85 : 0;
  const flashOp = isBursted && elapsed <= 0.28 ? Math.sin((elapsed / 0.28) * Math.PI) * 0.22 : 0;

  const originX = width * 0.5;
  const originY = height * (isPortrait ? 0.54 : 0.62);
  const slots = isPortrait ? SLOTS_9_16 : SLOTS_16_9;
  const list = parseItems(params.items);

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* 爆发瞬间边缘暗角与冲击闪光 */}
      {flashOp > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 60%, ${primary}66 0%, transparent 72%)`,
            opacity: flashOp,
          }}
        />
      ) : null}

      {/* 蓄力中心微光 */}
      {chargeGlowOp > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: originX,
            top: originY,
            width: 220,
            height: 220,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${secondary}55 0%, transparent 70%)`,
            transform: 'translate(-50%, -50%)',
            opacity: chargeGlowOp,
          }}
        />
      ) : null}

      {/* 冲击波双圆环 */}
      {waveOp > 0.01 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: originX,
              top: originY,
              width: waveRadius,
              height: waveRadius,
              borderRadius: '50%',
              border: `4px solid ${primary}`,
              boxShadow: `0 0 32px ${primary}88`,
              transform: 'translate(-50%, -50%)',
              opacity: waveOp,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: originX,
              top: originY,
              width: waveRadius * 0.72,
              height: waveRadius * 0.72,
              borderRadius: '50%',
              border: `2.5px dashed ${secondary}`,
              transform: 'translate(-50%, -50%)',
              opacity: waveOp * 0.75,
            }}
          />
        </>
      ) : null}

      {/* 6 枚命令卡从掌心向四周 3D 抛射爆散 */}
      {isBursted
        ? list.map((item, idx) => {
            const slot = slots[idx % slots.length];
            const delay = (idx % 3) * 0.045;
            const flyP = interpolate(elapsed, [delay, delay + 0.44], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });

            const targetX = (slot.xPct / 100) * width;
            const targetY = (slot.yPct / 100) * height;
            const curX = interpolate(flyP, [0, 1], [originX, targetX]);
            const curY = interpolate(flyP, [0, 1], [originY, targetY]);
            const curScale = interpolate(flyP, [0, 0.7, 1], [0.22, slot.scale * 1.12, slot.scale]);
            const curRot = interpolate(flyP, [0, 1], [0, slot.rot]);

            const cardCol = idx % 2 === 0 ? primary : secondary;
            const stampAt = burstAt + delay + 0.55;
            const showCross = t >= stampAt;
            const crossScale = showCross ? slamScale(t, stampAt) : 1;
            const crossOp = easeOut(t, stampAt, 0.18);
            const shakeX =
              t >= stampAt && t <= stampAt + 0.3
                ? Math.sin((t - stampAt) * 48 + idx) * 4
                : 0;

            return (
              <React.Fragment key={`${item.cmd}-${idx}`}>
                {/* 中心到卡片的抛射轨迹残影光束 */}
                {flyP > 0.05 && flyP < 0.95 ? (
                  <svg
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      overflow: 'visible',
                    }}
                  >
                    <line
                      x1={originX}
                      y1={originY}
                      x2={curX}
                      y2={curY}
                      stroke={cardCol}
                      strokeWidth={2}
                      strokeDasharray="6 6"
                      strokeOpacity={(1 - flyP) * 0.65}
                    />
                  </svg>
                ) : null}

                <div
                  style={{
                    position: 'absolute',
                    left: curX + shakeX,
                    top: curY,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <FloatingModule
                    t={t}
                    phase={idx * 0.95}
                    ampY={6}
                    ampX={1.8}
                    period={3.8}
                    enabled={theme.floatingEnabled}
                    ampScale={theme.floatingAmpScale}
                  >
                    <div
                      style={{
                        position: 'relative',
                        minWidth: isPortrait ? 280 : 320,
                        padding: '15px 20px',
                        borderRadius: 16,
                        background: theme.glassBg,
                        border: `2px solid ${cardCol}`,
                        boxShadow: `0 22px 48px rgba(0,0,0,0.58), 0 0 28px ${cardCol}44`,
                        opacity: clamp01(flyP * 1.6),
                        transform: `rotate(${curRot.toFixed(2)}deg) scale(${curScale.toFixed(3)})`,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: FONT_MONO,
                            fontSize: 12,
                            fontWeight: 900,
                            letterSpacing: 1.2,
                            color: cardCol,
                          }}
                        >
                          {item.tag}
                        </span>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: `${primary}28`,
                            color: primary,
                            fontFamily: FONT_MONO,
                            fontSize: 11,
                            fontWeight: 900,
                          }}
                        >
                          DISABLE
                        </span>
                      </div>

                      <div
                        style={{
                          marginTop: 8,
                          fontFamily: FONT_MONO,
                          fontSize: isPortrait ? 22 : 26,
                          fontWeight: 900,
                          color: theme.ink,
                          textDecoration: showCross ? 'line-through' : 'none',
                          textDecorationColor: primary,
                          textDecorationThickness: '3px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.cmd}
                      </div>

                      {/* 禁用红叉印章 */}
                      {showCross ? (
                        <div
                          style={{
                            position: 'absolute',
                            right: -12,
                            top: -12,
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            background: primary,
                            color: '#FFFFFF',
                            border: '2px solid #FFFFFF',
                            boxShadow: `0 6px 18px ${primary}88`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: FONT_SANS,
                            fontSize: 18,
                            fontWeight: 900,
                            opacity: crossOp,
                            transform: `scale(${crossScale.toFixed(3)})`,
                          }}
                        >
                          ✕
                        </div>
                      ) : null}
                    </div>
                  </FloatingModule>
                </div>
              </React.Fragment>
            );
          })
        : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<HandBurstCommandsParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'burstAtSec', label: '摊手爆散卡点 (s)', type: 'range', min: 0.2, max: 5.0, step: 0.05, unit: 's' },
    {
      key: 'items',
      label: '散落命令卡片 (| 分隔)',
      type: 'textarea',
      rows: 3,
      help: '最多 6 条，格式：命令名 :: 右上标签',
    },
    {
      key: 'accent',
      label: '警示主色',
      type: 'select',
      options: [
        { label: '警示红', value: 'red' },
        { label: '琥珀金', value: 'amber' },
        { label: '暖陶橙', value: 'coral' },
      ],
    },
    {
      key: 'secondaryAccent',
      label: '辅助高亮色',
      type: 'select',
      options: [
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
