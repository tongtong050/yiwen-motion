import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface PowerVaultOpenerParams {
  partTitle: string;
  targetDollars: number;
  chip1AtSec: number;
  accent: string;
}

const defaults: PowerVaultOpenerParams = {
  partTitle: 'PART 03 · 压轴存储与算力',
  targetDollars: 50,
  chip1AtSec: 8.2,
  accent: 'amber',
};

const CHIPS = [
  { id: '01', name: 'Colab A100 企业显卡', val: '单卡十几万算力', col: '#2DD4BF' },
  { id: '02', name: 'AI Studio API', val: '每月白送 $10', col: '#F5B82E' },
  { id: '03', name: '5TB + YouTube 全家桶', val: '单买 $40/月', col: '#38BDF8' },
];

const Component: React.FC<EffectRenderProps<PowerVaultOpenerParams>> = ({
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
  const cyan = theme.cyan || '#2DD4BF';
  const amber = theme.amber || '#F5B82E';

  const panelIn = easeOut(t, 0, 0.36);
  const gaugeP = interpolate(t, [0.4, 5.6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const dollarNum = Math.round(gaugeP * (params.targetDollars || 50));
  const c1At = params.chip1AtSec ?? 8.2;
  const chip1Focus = easeOut(t, c1At, 0.34);
  const lockSlam = t >= 5.5 ? slamScale(t - 5.5, 0) : 0;

  // Semi-circle gauge SVG geometry
  const radius = 155;
  const stroke = 24;
  const arcLen = Math.PI * radius;
  const dashOffset = arcLen * (1 - gaugeP);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 48 : 84,
          top: isPortrait ? 136 : 128,
          width: isPortrait ? 984 : 1380,
          display: 'grid',
          gridTemplateColumns: isPortrait ? '1fr' : '1.05fr 1fr',
          gap: 28,
          alignItems: 'center',
          opacity: panelIn,
          transform: `translate3d(0, ${((1 - panelIn) * 24).toFixed(1)}px, 0)`,
        }}
      >
        {/* Left: Cyber Power Gauge Card */}
        <FloatingModule t={t} ampY={5} ampX={1} period={4.0}>
          <div
            style={{
              borderRadius: 24,
              background: 'rgba(17, 21, 28, 0.94)',
              border: `2px solid ${amber}77`,
              boxShadow: `0 26px 64px rgba(0,0,0,0.68), 0 0 36px ${amber}22`,
              padding: '28px 32px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 800, color: cyan, letterSpacing: '0.14em' }}>
              COMPUTE & STORAGE OVERLOAD
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 34, fontWeight: 900, color: '#F8FAFC', marginTop: 6 }}>
              {params.partTitle || defaults.partTitle}
            </div>

            <div style={{ position: 'relative', width: 380, height: 220, marginTop: 18 }}>
              <svg width="380" height="220" viewBox="0 0 380 220">
                <defs>
                  <linearGradient id="pwGaugeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={cyan} />
                    <stop offset="65%" stopColor={amber} />
                    <stop offset="100%" stopColor="#F87171" />
                  </linearGradient>
                </defs>
                <path
                  d={`M ${190 - radius} 195 A ${radius} ${radius} 0 0 1 ${190 + radius} 195`}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth={stroke}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${190 - radius} 195 A ${radius} ${radius} 0 0 1 ${190 + radius} 195`}
                  fill="none"
                  stroke="url(#pwGaugeGrad)"
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={arcLen}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 14,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 66, fontWeight: 900, color: amber, lineHeight: 1 }}>
                  ${dollarNum}+
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 19, fontWeight: 800, color: '#CBD5E1', marginTop: 6 }}>
                  {lockSlam > 0.02 ? '💥 价值直接爆表 · 超过 50 刀！' : '正在统计压轴硬核价值…'}
                </div>
              </div>
            </div>
          </div>
        </FloatingModule>

        {/* Right: 3 Compute Chips (Chip 01 Colab A100 explodes & zooms at 8.2s) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {CHIPS.map((ch, idx) => {
            const cIn = easeOut(t, 0.4 + idx * 0.35, 0.34);
            const isHero = idx === 0;
            const scale = isHero ? 1.0 + chip1Focus * 0.12 : 1.0 - chip1Focus * 0.08;
            const alpha = isHero ? 1.0 : 1.0 - chip1Focus * 0.46;
            return (
              <FloatingModule key={ch.id} t={t} phase={idx * 1.4} ampY={4} ampX={1} period={3.8}>
                <div
                  style={{
                    borderRadius: 18,
                    padding: '18px 22px',
                    background: isHero && chip1Focus > 0.3 ? 'rgba(18, 34, 38, 0.96)' : 'rgba(20, 25, 34, 0.90)',
                    border: `2px solid ${isHero && chip1Focus > 0.3 ? cyan : ch.col + '66'}`,
                    boxShadow:
                      isHero && chip1Focus > 0.3
                        ? `0 22px 54px rgba(0,0,0,0.75), 0 0 34px ${cyan}66`
                        : '0 14px 32px rgba(0,0,0,0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: cIn * alpha,
                    transform: `scale(${(cIn * scale).toFixed(3)}) translate3d(${(isHero ? chip1Focus * -12 : 0).toFixed(1)}px, 0, 0)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: `${ch.col}1E`,
                        border: `1.5px solid ${ch.col}88`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {idx === 0 ? (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                          <path d="M8.5 16.5C5.5 16.5 3.5 14.5 3.5 12C3.5 9.5 5.5 7.5 8.5 7.5C10.5 7.5 12 9 12 9M15.5 7.5C18.5 7.5 20.5 9.5 20.5 12C20.5 14.5 18.5 16.5 15.5 16.5C13.5 16.5 12 15 12 15" stroke={ch.col} strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      ) : idx === 1 ? (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                          <path d="M12 4L14.2 9.8L20 12L14.2 14.2L12 20L9.8 14.2L4 12L9.8 9.8L12 4Z" fill={ch.col} />
                        </svg>
                      ) : (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                          <path d="M7 18H17.5C19.4 18 21 16.4 21 14.5C21 12.7 19.6 11.2 17.8 11C17.2 8.2 14.8 6 11.8 6C8.5 6 5.8 8.7 5.8 12C4.2 12.4 3 13.8 3 15.5C3 17.4 4.8 18 7 18Z" stroke={ch.col} strokeWidth="2.1" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span
                      style={{
                        padding: '5px 11px',
                        borderRadius: 8,
                        background: ch.col,
                        color: '#0F172A',
                        fontFamily: FONT_MONO,
                        fontSize: 14,
                        fontWeight: 900,
                      }}
                    >
                      {ch.id}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 900, color: '#F8FAFC' }}>
                      {ch.name}
                    </span>
                  </div>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 800, color: ch.col }}>
                    {ch.val}
                  </span>
                </div>
              </FloatingModule>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<PowerVaultOpenerParams> = {
  ...(meta as EffectMeta),
  defaults,
  controls: [
    { key: 'partTitle', label: '章节主标', type: 'text' },
    { key: 'targetDollars', label: '目标美元估值', type: 'range', min: 10, max: 200, step: 5 },
    { key: 'chip1AtSec', label: '突出A100芯片秒数', type: 'range', min: 3.0, max: 12.0, step: 0.1 },
    {
      key: 'accent',
      label: '强调色',
      type: 'select',
      options: [
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
      ],
    },
  ],
  Component,
};

export default effectDef;
