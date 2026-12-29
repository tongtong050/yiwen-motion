import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  computeStaggerProgress,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface StaggerParams {
  staggerMs: number;
  layout: 'grid' | 'rows';
  itemCount: number;
}

const ITEMS = [
  { code: '01', title: '选题定位与真实时基', tag: 'SRT ALIGN' },
  { code: '02', title: '锁定本期视觉风格', tag: 'STYLE TOKENS' },
  { code: '03', title: '挑选 3–6 种主打运镜', tag: 'MOTION PACK' },
  { code: '04', title: 'B-roll 首帧 0 积分定妆', tag: 'FLOW IMAGE' },
  { code: '05', title: '草稿动效沙盒参数精调', tag: 'SANDBOX' },
  { code: '06', title: '4K GPU 硬件加速出片', tag: 'NVENC 4K' },
];

const StaggerCascadePreview: React.FC<MotionRenderProps<StaggerParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { t } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const count = Math.max(3, Math.min(6, Math.round(params.itemCount)));
  const staggerSec = params.staggerMs / 1000;
  const cols = params.layout === 'grid' && !isPortrait ? 3 : params.layout === 'grid' && isPortrait ? 2 : 1;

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
        padding: isPortrait ? 60 : 96,
        boxSizing: 'border-box',
        fontFamily: FONT_SANS,
      }}
    >
      <div
        style={{
          width: isPortrait ? 920 : 1320,
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 800, color: accentColor }}>
            STAGGER CASCADE · Δt = {params.staggerMs}ms
          </div>
          <div style={{ fontSize: 34, fontWeight: 900, color: theme.ink, marginTop: 4 }}>
            黄金错峰级联出场
          </div>
        </div>
        <div
          style={{
            padding: '6px 14px',
            borderRadius: 999,
            background: `${accentColor}1c`,
            border: `1px solid ${accentColor}66`,
            fontFamily: FONT_MONO,
            fontSize: 13,
            color: accentColor,
            fontWeight: 800,
          }}
        >
          {count} ITEMS · EXPO-OUT
        </div>
      </div>

      <div
        style={{
          width: isPortrait ? 920 : 1320,
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: 18,
        }}
      >
        {ITEMS.slice(0, count).map((item, idx) => {
          const p = computeStaggerProgress(t - 0.12, idx, staggerSec, 0.42);
          const ty = interpolate(p, [0, 1], [34, 0]);
          const sc = interpolate(p, [0, 1], [0.94, 1]);

          return (
            <div
              key={item.code}
              style={{
                ...motionCardStyle(theme, accentColor),
                padding: params.layout === 'rows' ? '20px 28px' : '28px 26px',
                display: 'flex',
                flexDirection: params.layout === 'rows' ? 'row' : 'column',
                alignItems: params.layout === 'rows' ? 'center' : 'flex-start',
                justifyContent: 'space-between',
                gap: 14,
                opacity: p,
                transform: `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: `${accentColor}22`,
                    border: `1.5px solid ${accentColor}`,
                    color: accentColor,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_MONO,
                    fontWeight: 900,
                    fontSize: 16,
                  }}
                >
                  {item.code}
                </span>
                <span style={{ fontSize: 22, fontWeight: 800, color: theme.ink }}>
                  {item.title}
                </span>
              </div>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  color: theme.sub,
                  padding: '4px 10px',
                  borderRadius: 6,
                  background: theme.bg,
                  border: `1px solid ${theme.border}`,
                }}
              >
                +{(idx * params.staggerMs).toFixed(0)}ms · {item.tag}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const def: MotionDef<StaggerParams> = {
  id: 'stagger-cascade',
  name: '错峰级联波浪',
  enName: 'Stagger Cascade',
  category: 'physics',
  status: 'ready',
  tagline: '黄金 60–120ms 错峰 · 拒绝齐刷刷出现',
  summary:
    '多行列表、步骤节点或卡片阵列按 60–120ms 黄金时差依次波浪涌现，赋予复杂信息流以秩序与呼吸感。',
  applicableTo: ['mg'],
  motionPrompt:
    '【错峰级联波浪执行规范】1.时差：相邻项延迟 0.06s–0.11s，单元素用 Expo-Out (0.35s–0.45s)。2.位移：配合统一小幅度 translateY(24→0) + opacity。3.避忌：超过 8 项时收窄间隔至 0.04s 避免耗时过长。',
  recipe: 'stagger 85ms/项 · itemDur 0.42s · Expo-Out · translateY(34→0)',
  triggers: ['多要点列举', '工具清单展示', '术语对照表', '多卡片矩阵出场'],
  tags: ['秩序感', '列表必备', '纯MG'],
  defaultDurationSec: 3.0,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    staggerMs: 85,
    layout: 'grid',
    itemCount: 6,
  },
  controls: [
    { key: 'staggerMs', label: '单步错峰间隔 (ms)', type: 'range', min: 30, max: 180, step: 15 },
    {
      key: 'layout',
      label: '排列布局',
      type: 'select',
      options: [
        { label: '卡片矩阵 (Grid)', value: 'grid' },
        { label: '纵向列表 (Rows)', value: 'rows' },
      ],
    },
    { key: 'itemCount', label: '演示条目数量', type: 'range', min: 3, max: 6, step: 1 },
  ],
  Component: StaggerCascadePreview,
};

export default def;
