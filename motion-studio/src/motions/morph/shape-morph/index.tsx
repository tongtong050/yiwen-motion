import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  type Point2D,
  interpolateShapePoints,
  pointsToSvgPath,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface ShapeMorphParams {
  strokeWidth: number;
  fillMode: 'solid' | 'outline';
}

const N = 48;

function sampleCircle(r: number): Point2D[] {
  return Array.from({ length: N }).map((_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
}

function sampleSquircle(r: number): Point2D[] {
  // Superellipse |x|^4 + |y|^4 = r^4
  return Array.from({ length: N }).map((_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const denom = Math.pow(Math.pow(Math.abs(ca), 4) + Math.pow(Math.abs(sa), 4), 0.25);
    return { x: (ca / denom) * r, y: (sa / denom) * r };
  });
}

function sampleDiamond(r: number): Point2D[] {
  return Array.from({ length: N }).map((_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const denom = Math.pow(Math.pow(Math.abs(ca), 1.15) + Math.pow(Math.abs(sa), 1.15), 1 / 1.15);
    return { x: (ca / denom) * r * 1.15, y: (sa / denom) * r * 1.15 };
  });
}

function sampleStar(r: number): Point2D[] {
  return Array.from({ length: N }).map((_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const wave = 0.72 + 0.34 * Math.cos(a * 4);
    return { x: Math.cos(a) * r * wave, y: Math.sin(a) * r * wave };
  });
}

const SHAPES = [
  { label: '01 · 圆形原点', pts: sampleCircle(150) },
  { label: '02 · 苹果超椭圆', pts: sampleSquircle(150) },
  { label: '03 · 聚焦菱形', pts: sampleDiamond(150) },
  { label: '04 · 星芒高光', pts: sampleStar(165) },
];

const ShapeMorphPreview: React.FC<MotionRenderProps<ShapeMorphParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  // Cycle through 4 shapes smoothly with brief holds
  const totalSegs = 4;
  const scaled = progress * totalSegs;
  const idx = Math.min(totalSegs - 1, Math.floor(scaled));
  const local = scaled - idx;
  const blend = MOTION_EASINGS.backOut(
    interpolate(local, [0.35, 0.92], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const curShape = SHAPES[idx];
  const nextShape = SHAPES[(idx + 1) % SHAPES.length];
  const pts = interpolateShapePoints(curShape.pts, nextShape.pts, blend);
  const svgPath = pointsToSvgPath(pts, true);

  const activeLabel = blend > 0.5 ? nextShape.label : curShape.label;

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
        gap: 28,
        fontFamily: FONT_SANS,
      }}
    >
      <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: accentColor }}>
        48-POINT CONTINUOUS MORPH · {activeLabel}
      </div>

      <svg
        width={isPortrait ? 440 : 460}
        height={isPortrait ? 440 : 460}
        viewBox="-230 -230 460 460"
        style={{ overflow: 'visible' }}
      >
        {/* Outer guide ring */}
        <circle
          cx={0}
          cy={0}
          r={195}
          fill="none"
          stroke={theme.borderStrong}
          strokeDasharray="6 8"
          strokeWidth={1.5}
        />
        <path
          d={svgPath}
          fill={params.fillMode === 'solid' ? `${accentColor}26` : 'none'}
          stroke={accentColor}
          strokeWidth={params.strokeWidth}
          strokeLinejoin="round"
        />
        {/* Vertex dots */}
        {pts
          .filter((_, i) => i % 4 === 0)
          .map((pt, i) => (
            <circle key={i} cx={pt.x} cy={pt.y} r={4.5} fill={theme.ink} opacity={0.75} />
          ))}
      </svg>

      <div style={{ fontSize: 20, fontWeight: 700, color: theme.sub }}>
        相同顶点数与方位角采样 · 圆形 ⇄ 超椭圆 ⇄ 菱形 ⇄ 星芒丝滑过渡
      </div>
    </div>
  );
};

const def: MotionDef<ShapeMorphParams> = {
  id: 'shape-morph',
  name: '形状变形',
  enName: 'Shape Morphing',
  category: 'morph',
  status: 'ready',
  tagline: '等点数轮廓插值 · 形态流畅蜕变',
  summary:
    '通过 48 个等角度对齐采样点在圆形、超椭圆、菱形与星芒之间平滑插值过渡，呈现苹果发布会级的连贯形态蜕变。',
  applicableTo: ['mg'],
  motionPrompt:
    '【形状变形执行规范】1.等点数采样：所有目标 SVG 路径必须按统一方位角采样等长点阵，逐点插值防撕裂。2.节奏：形态切换用 Back-Out/Smooth，每态停留≥0.4s。3.避忌：禁用多孔复杂路径直接硬变形。',
  recipe: '48点等长轮廓插值 · 圆形⇄超椭圆⇄菱形⇄星芒 · Back-Out · 3.4s',
  triggers: ['产品能力蜕变', '同一核心多种形态', '状态升级切换', '发布会极简图形'],
  tags: ['SVG形变', '发布会质感', '纯MG'],
  defaultDurationSec: 3.4,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    strokeWidth: 5,
    fillMode: 'solid',
  },
  controls: [
    { key: 'strokeWidth', label: '描边粗细 (px)', type: 'range', min: 2, max: 12, step: 1 },
    {
      key: 'fillMode',
      label: '填充模式',
      type: 'select',
      options: [
        { label: '半透着色填充 + 描边', value: 'solid' },
        { label: '纯线条轮廓 (Outline)', value: 'outline' },
      ],
    },
  ],
  Component: ShapeMorphPreview,
};

export default def;
