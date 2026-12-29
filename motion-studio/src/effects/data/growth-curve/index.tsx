import React from 'react';
import { scaleLinear, scalePoint } from 'd3-scale';
import { area, curveMonotoneX, line } from 'd3-shape';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  HighlightText,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface GrowthCurveParams {
  kicker: string;
  title: string;
  points: string;
  unit: string;
  caption: string;
  position: string;
  accent: string;
}

const defaults: GrowthCurveParams = {
  kicker: 'COMPOUND GROWTH',
  title: '动效库资产随期数*持续复利*',
  points: 'W1 12 | W2 24 | W4 41 | W8 68 | W12 105',
  unit: '张',
  caption: 'VERIFIED LIBRARY VELOCITY',
  position: 'right',
  accent: 'auto',
};

function parsePoints(raw: string): { label: string; value: number }[] {
  const list = (raw || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((chunk) => {
      const m = chunk.match(/^(.*?)\s+(-?\d+(?:\.\d+)?)$/);
      return m ? { label: m[1].trim(), value: Number(m[2]) } : { label: chunk, value: 0 };
    });
  return list.length >= 2
    ? list
    : [
        { label: 'T1', value: 10 },
        { label: 'T2', value: 45 },
      ];
}

const Component: React.FC<EffectRenderProps<GrowthCurveParams>> = ({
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
  const variant = theme.surfaceVariant ?? 'glass';

  const cardIn = easeOut(t, 0, 0.34);
  const drawP = interpolate(t, [0.16, 1.55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const pts = parsePoints(params.points);
  const values = pts.map((p) => p.value);
  const maxVal = Math.max(1, ...values);
  const minVal = Math.min(0, ...values);

  const W = 560;
  const H = 228;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 30;
  const plotW = W - padLeft - padRight;

  // D3 scalePoint + scaleLinear 计算精确比例尺与平滑单调曲线
  const xScale = scalePoint<string>()
    .domain(pts.map((p) => p.label))
    .range([padLeft, W - padRight]);

  const yScale = scaleLinear()
    .domain([minVal, maxVal * 1.08])
    .nice(4)
    .range([H - padBottom, padTop]);

  const yTicks = yScale.ticks(4);

  const coords = pts.map((p) => ({
    ...p,
    x: xScale(p.label) ?? padLeft,
    y: yScale(p.value),
  }));

  const lineGen = line<{ x: number; y: number }>()
    .x((d) => d.x)
    .y((d) => d.y)
    .curve(curveMonotoneX);

  const areaGen = area<{ x: number; y: number }>()
    .x((d) => d.x)
    .y0(H - padBottom)
    .y1((d) => d.y)
    .curve(curveMonotoneX);

  const linePath = lineGen(coords) ?? '';
  const areaPath = areaGen(coords) ?? '';

  const first = coords[0];
  const last = coords[coords.length - 1];
  const deltaPct =
    Math.abs(first.value) > 1e-6
      ? ((last.value - first.value) / Math.abs(first.value)) * 100
      : 0;
  const isPositive = last.value >= first.value;
  const trendColor = isPositive ? theme.green : theme.red;

  const clipW = padLeft + plotW * drawP + 18;
  const gradId = `gc-area-${theme.id}`;
  const clipId = `gc-clip-${theme.id}`;

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 640);
  const titleFont = theme.fontDisplay ?? FONT_SANS;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={5} ampX={1.5} period={4.3}>
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: '26px 32px',
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 20}px, 0)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={monoKickerStyle(accent)}>{params.kicker}</div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 10px',
                  borderRadius: variant === 'brutalist' || variant === 'clipping' ? 2 : 999,
                  background: `${trendColor}22`,
                  border: `1px solid ${trendColor}66`,
                  color: trendColor,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                  opacity: easeOut(t, 0.3, 0.28),
                }}
              >
                {isPositive ? <TrendingUp size={14} strokeWidth={2.6} /> : <TrendingDown size={14} strokeWidth={2.6} />}
                <span>
                  {isPositive ? '+' : ''}
                  {deltaPct.toFixed(0)}%
                </span>
              </div>
            </div>

            <div
              style={{
                marginTop: 8,
                fontFamily: titleFont,
                fontSize: 28,
                fontWeight: 900,
                color: theme.ink,
              }}
            >
              <HighlightText text={params.title} accentColor={accent} />
            </div>

            <div style={{ marginTop: 16 }}>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accent} stopOpacity={variant === 'paper' || variant === 'clipping' ? 0.24 : 0.36} />
                    <stop offset="100%" stopColor={accent} stopOpacity={0.01} />
                  </linearGradient>
                  <clipPath id={clipId}>
                    <rect x={0} y={0} width={clipW} height={H + 40} />
                  </clipPath>
                </defs>

                {yTicks.map((tick) => {
                  const ty = yScale(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padLeft}
                        x2={W - padRight}
                        y1={ty}
                        y2={ty}
                        stroke={theme.border}
                        strokeDasharray="4 4"
                      />
                      <text
                        x={padLeft - 10}
                        y={ty + 4}
                        textAnchor="end"
                        fill={theme.sub}
                        fontSize={12}
                        fontFamily={FONT_MONO}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                <g clipPath={`url(#${clipId})`}>
                  <path d={areaPath} fill={`url(#${gradId})`} />
                  <path
                    d={linePath}
                    fill="none"
                    stroke={accent}
                    strokeWidth={variant === 'brutalist' ? 5 : 4.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      filter:
                        theme.isDark && variant !== 'brutalist'
                          ? `drop-shadow(0 0 10px ${accent}66)`
                          : undefined,
                    }}
                  />
                </g>

                {coords.map((c, idx) => {
                  const ptVis = drawP >= idx / (coords.length - 1) - 0.04 ? 1 : 0;
                  const isLast = idx === coords.length - 1;
                  return (
                    <g key={idx} style={{ opacity: ptVis }}>
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={isLast ? 7.5 : 4.8}
                        fill={isLast ? accent : theme.surface}
                        stroke={accent}
                        strokeWidth={3}
                      />
                      <text
                        x={c.x}
                        y={H - 6}
                        textAnchor="middle"
                        fill={theme.sub}
                        fontSize={13}
                        fontFamily={FONT_MONO}
                      >
                        {c.label}
                      </text>
                    </g>
                  );
                })}

                {drawP > 0.88 ? (
                  <text
                    x={last.x - 10}
                    y={Math.max(18, last.y - 14)}
                    textAnchor="end"
                    fill={accent}
                    fontSize={22}
                    fontWeight={900}
                    fontFamily={FONT_MONO}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {last.value}
                    {params.unit}
                  </text>
                ) : null}
              </svg>
            </div>

            {params.caption ? (
              <div
                style={{
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: `1px solid ${theme.border}`,
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  letterSpacing: 1,
                  color: theme.sub,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {params.caption}
              </div>
            ) : null}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<GrowthCurveParams> = {
  ...(meta as EffectDef<GrowthCurveParams>),
  defaults,
  controls: [
    { key: 'kicker', label: '英文小标', type: 'text' },
    { key: 'title', label: '标题', type: 'text' },
    {
      key: 'points',
      label: '节点序列',
      type: 'textarea',
      rows: 2,
      help: '格式：标签 数值 | 标签 数值',
    },
    { key: 'unit', label: '单位', type: 'text' },
    { key: 'caption', label: '底部数据口径', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '右侧', value: 'right' },
        { label: '左侧', value: 'left' },
        { label: '居中', value: 'center' },
      ],
    },
    {
      key: 'accent',
      label: '曲线强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
        { label: '翠绿', value: 'green' },
      ],
    },
  ],
  Component,
};

export default effectDef;
