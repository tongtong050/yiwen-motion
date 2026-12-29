import React from 'react';
import { Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  clamp01,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface EasingCurvesParams {
  highlightCurve: 'expoOut' | 'backOut' | 'smoothInOut' | 'linear';
  durationRatio: number;
}

const CURVES = [
  {
    id: 'linear',
    label: 'Linear (匀速)',
    desc: '机械感 · 仅适合跑马灯/进度条',
    fn: (t: number) => t,
    bezierText: 'cubic-bezier(0, 0, 1, 1)',
  },
  {
    id: 'expoOut',
    label: 'Expo-Out (极速丝滑)',
    desc: '科技/商业口播首选 · 快进慢停',
    fn: MOTION_EASINGS.expoOut,
    bezierText: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  {
    id: 'backOut',
    label: 'Back-Spring (弹性过冲)',
    desc: '强观点高亮 · 微超终点再回弹',
    fn: MOTION_EASINGS.backOut,
    bezierText: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  {
    id: 'smoothInOut',
    label: 'Smooth S-Curve (编辑室)',
    desc: '杂志/镜头移位 · 慢起慢落',
    fn: Easing.inOut(Easing.sin),
    bezierText: 'inOut(sin)',
  },
] as const;

const EasingCurvesPreview: React.FC<MotionRenderProps<EasingCurvesParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const cycle = clamp01(
    interpolate(progress, [0.06, 0.06 + 0.72 * params.durationRatio], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const activeCurve = CURVES.find((c) => c.id === params.highlightCurve) ?? CURVES[1];

  // Build SVG path for active curve
  const graphSize = isPortrait ? 320 : 340;
  const pad = 34;
  const inner = graphSize - pad * 2;
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const xNorm = i / 40;
    const yNorm = activeCurve.fn(xNorm);
    const sx = pad + xNorm * inner;
    const sy = pad + (1 - yNorm) * inner;
    pts.push(`${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  }
  const dotX = pad + cycle * inner;
  const dotY = pad + (1 - activeCurve.fn(cycle)) * inner;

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
        padding: isPortrait ? 52 : 80,
        boxSizing: 'border-box',
        fontFamily: FONT_SANS,
      }}
    >
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          width: isPortrait ? 940 : 1440,
          padding: isPortrait ? 36 : 44,
          display: 'grid',
          gridTemplateColumns: isPortrait ? '1fr' : '380px 1fr',
          gap: isPortrait ? 28 : 44,
          alignItems: 'center',
        }}
      >
        {/* 左侧：SVG 曲线示波器 */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            padding: 20,
            borderRadius: 16,
            background: theme.bg,
            border: `1px solid ${theme.border}`,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: accentColor }}>
            {activeCurve.label}
          </div>
          <svg width={graphSize} height={graphSize} style={{ overflow: 'visible' }}>
            {/* Reference grid */}
            <rect
              x={pad}
              y={pad}
              width={inner}
              height={inner}
              fill="none"
              stroke={theme.borderStrong}
              strokeDasharray="4 4"
            />
            <line
              x1={pad}
              y1={pad + inner}
              x2={pad + inner}
              y2={pad}
              stroke={theme.border}
              strokeWidth={1.5}
            />
            <path
              d={pts.join(' ')}
              fill="none"
              stroke={accentColor}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <circle cx={dotX} cy={dotY} r={10} fill={accentColor} />
            <circle cx={dotX} cy={dotY} r={18} fill={accentColor} opacity={0.22} />
          </svg>
          <div style={{ fontFamily: FONT_MONO, fontSize: 12, color: theme.sub }}>
            {activeCurve.bezierText}
          </div>
        </div>

        {/* 右侧：4 条轨道同步竞速 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: theme.ink }}>
            经典缓动曲线竞速对照
          </div>
          {CURVES.map((c) => {
            const val = c.fn(cycle);
            const isActive = c.id === activeCurve.id;
            const trackW = isPortrait ? 780 : 860;
            const pillW = 68;
            const tx = val * (trackW - pillW - 16);

            return (
              <div
                key={c.id}
                style={{
                  padding: '14px 18px',
                  borderRadius: 12,
                  background: isActive ? `${accentColor}16` : theme.surface2,
                  border: `1.5px solid ${isActive ? accentColor : theme.border}`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                    fontSize: 15,
                    fontWeight: 800,
                    color: isActive ? accentColor : theme.ink,
                  }}
                >
                  <span>{c.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: theme.sub }}>{c.desc}</span>
                </div>
                <div
                  style={{
                    position: 'relative',
                    height: 36,
                    width: '100%',
                    borderRadius: 999,
                    background: theme.bg,
                    border: `1px solid ${theme.border}`,
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 8px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      width: pillW,
                      height: 22,
                      borderRadius: 999,
                      background: isActive ? accentColor : theme.sub,
                      transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const def: MotionDef<EasingCurvesParams> = {
  id: 'easing-curves',
  name: '经典缓动曲线图谱',
  enName: 'Easing Curves',
  category: 'physics',
  status: 'ready',
  tagline: '拒绝死板线性 · 四大黄金曲线定质感',
  summary:
    '可视化对比 Linear、Expo-Out、Back-Spring 与 Smooth S-Curve 四种核心时间曲线，是确立全片高级运动手感的基础词典。',
  applicableTo: ['mg'],
  motionPrompt:
    '【经典缓动曲线执行规范】1.禁用 Linear（除匀速循环底纹外）：卡片/字卡入场默认 Expo-Out (0.16, 1, 0.3, 1)，强调弹跳用 Back-Out (0.34, 1.56, 0.64, 1)，双机位平移用 inOut(sin)。2.入出配比：入场 0.32s–0.45s，退场 0.24s–0.32s。3.避忌：避免全片混用冲突曲线。',
  recipe: 'Expo-Out (0.16,1,0.3,1) · Back-Out (0.34,1.56,0.64,1) · 入0.36s/出0.28s',
  triggers: ['建立高级运动质感', '杂志风克制入场', '产品发布丝滑过渡', '组件物理阻尼规范'],
  tags: ['运动基石', '贝塞尔', '纯MG'],
  defaultDurationSec: 3.4,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    highlightCurve: 'expoOut',
    durationRatio: 1.0,
  },
  controls: [
    {
      key: 'highlightCurve',
      label: '焦点对比曲线',
      type: 'select',
      options: [
        { label: 'Expo-Out (科技丝滑)', value: 'expoOut' },
        { label: 'Back-Spring (弹性过冲)', value: 'backOut' },
        { label: 'Smooth S-Curve (杂志呼吸)', value: 'smoothInOut' },
        { label: 'Linear (线性对照)', value: 'linear' },
      ],
    },
    { key: 'durationRatio', label: '曲线执行速率', type: 'range', min: 0.5, max: 1.2, step: 0.1 },
  ],
  Component: EasingCurvesPreview,
};

export default def;
