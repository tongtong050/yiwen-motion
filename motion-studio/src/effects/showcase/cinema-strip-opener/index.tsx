import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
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

export interface CinemaStripOpenerParams {
  partTitle: string;
  monthlyValue: string;
  track1AtSec: number;
  track2AtSec: number;
  track3AtSec: number;
  unifyAtSec: number;
  accent: string;
}

const defaults: CinemaStripOpenerParams = {
  partTitle: 'PART 02 · 全能创作间（Google Flow 一站搞定）',
  monthlyValue: '每月稳值 $10 / 月',
  track1AtSec: 7.8,
  track2AtSec: 10.1,
  track3AtSec: 12.2,
  unifyAtSec: 15.2,
  accent: 'amber',
};

const TRACKS = [
  {
    code: 'TRK 01',
    role: '做封面设计',
    tool: 'Nano Banana 3',
    quota: '每天 100 张图 · 0 视频点消耗',
    col: '#2DD4BF',
  },
  {
    code: 'TRK 02',
    role: '生成 B-roll 视频',
    tool: 'Flow 视频',
    quota: '月 1000 点 + 日送 50 点 · ≈ 150 条/月',
    col: '#38BDF8',
  },
  {
    code: 'TRK 03',
    role: '配无版权 BGM',
    tool: 'Flow Music',
    quota: '月 10,000 点 · 可生 200 首配乐',
    col: '#F5B82E',
  },
];

const Component: React.FC<EffectRenderProps<CinemaStripOpenerParams>> = ({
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
  const amber = theme.amber || '#F5B82E';

  const t1 = params.track1AtSec ?? 7.8;
  const t2 = params.track2AtSec ?? 10.1;
  const t3 = params.track3AtSec ?? 12.2;
  const tunify = params.unifyAtSec ?? 15.2;

  const headIn = easeOut(t, 0, 0.36);
  const valSlam = t >= 2.6 ? slamScale(t - 2.6, 0) : 0;
  const unifyP = easeOut(t, tunify, 0.45);
  const times = [t1, t2, t3];

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {/* Top Cinema Header Strip */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 48 : 84,
          top: isPortrait ? 132 : 118,
          width: isPortrait ? 984 : 1420,
          padding: '18px 24px',
          borderRadius: 18,
          background: 'linear-gradient(90deg, rgba(24,28,36,0.95) 0%, rgba(16,18,24,0.88) 100%)',
          border: `1.5px solid ${amber}77`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: headIn,
          transform: `translate3d(${((1 - headIn) * -36).toFixed(1)}px, 0, 0)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              background: amber,
              color: '#111318',
              fontFamily: FONT_MONO,
              fontSize: 14,
              fontWeight: 900,
            }}
          >
            VIDEO STUDIO SUITE
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: isPortrait ? 26 : 34, fontWeight: 900, color: '#F8FAFC' }}>
            {params.partTitle || defaults.partTitle}
          </div>
        </div>
        {valSlam > 0.02 ? (
          <div
            style={{
              padding: '8px 20px',
              borderRadius: 999,
              background: 'rgba(245,184,46,0.2)',
              border: `2px solid ${amber}`,
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 900,
              color: amber,
              transform: `scale(${valSlam.toFixed(3)})`,
            }}
          >
            {params.monthlyValue || defaults.monthlyValue}
          </div>
        ) : null}
      </div>

      {/* 3 Horizontal Film-strip Tracks */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 48 : 84,
          top: isPortrait ? 270 : 238,
          width: isPortrait ? 984 : 1380,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {TRACKS.map((trk, idx) => {
          const actAt = times[idx];
          const nextAt = idx < 2 ? times[idx + 1] : tunify;
          const actP = easeOut(t, actAt, 0.32);
          const relOut = easeOut(t, nextAt, 0.25);
          const focusMix = Math.max(0, Math.min(1, actP - relOut));
          const revealP = easeOut(t, Math.min(actAt, 0.8 + idx * 0.4), 0.38);
          const lit = t >= actAt || t >= tunify;
          const sweepX = interpolate((t + idx * 0.7) % 3.2, [0, 1.2], [-160, 1380], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <FloatingModule key={trk.code} t={t} phase={idx * 1.1} ampY={4} ampX={1} period={3.9}>
              <div
                style={{
                  position: 'relative',
                  borderRadius: 18,
                  padding: '20px 26px',
                  background: lit ? 'rgba(20, 26, 36, 0.94)' : 'rgba(17, 20, 26, 0.76)',
                  border: `2px solid ${focusMix > 0.3 || unifyP > 0.4 ? trk.col : lit ? trk.col + '88' : 'rgba(255,255,255,0.12)'}`,
                  boxShadow:
                    focusMix > 0.3
                      ? `0 22px 54px rgba(0,0,0,0.72), 0 0 36px ${trk.col}44`
                      : '0 14px 32px rgba(0,0,0,0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  overflow: 'hidden',
                  opacity: revealP * (lit ? 1 : 0.62),
                  transform: `scale(${(1.0 + focusMix * 0.045 + unifyP * 0.02).toFixed(3)}) translate3d(${(focusMix * 18).toFixed(1)}px, 0, 0)`,
                }}
              >
                {lit ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: sweepX,
                      top: -20,
                      width: 140,
                      height: 160,
                      background: `linear-gradient(90deg, transparent, ${trk.col}1C, transparent)`,
                      transform: 'rotate(16deg)',
                    }}
                  />
                ) : null}
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: `${trk.col}1E`,
                      border: `1.5px solid ${trk.col}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {idx === 0 ? (
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                        <rect x="4" y="6" width="20" height="16" rx="3" stroke={trk.col} strokeWidth="2.2" />
                        <circle cx="10.5" cy="11.5" r="2" fill={trk.col} />
                        <path d="M5 19L11 13L15.5 17L19 14L23 18" stroke={trk.col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : idx === 1 ? (
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                        <rect x="4" y="8" width="14" height="12" rx="2.5" stroke={trk.col} strokeWidth="2.2" />
                        <path d="M18 12L24 9V19L18 16V12Z" fill={trk.col} />
                      </svg>
                    ) : (
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                        <path d="M6 15V13M10 18V10M14 21V7M18 17V11M22 15V13" stroke={trk.col} strokeWidth="2.6" strokeLinecap="round" />
                      </svg>
                    )}
                  </div>
                  <div
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      background: `${trk.col}22`,
                      border: `1.5px solid ${trk.col}`,
                      fontFamily: FONT_MONO,
                      fontSize: 15,
                      fontWeight: 900,
                      color: trk.col,
                    }}
                  >
                    {trk.code}
                  </div>
                  <div>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: '#94A3B8', fontWeight: 700 }}>
                      {trk.role}
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 900, color: '#F8FAFC', marginTop: 2 }}>
                      {trk.tool}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    padding: '10px 20px',
                    borderRadius: 999,
                    background: lit ? trk.col : 'rgba(255,255,255,0.08)',
                    color: lit ? '#0F172A' : '#CBD5E1',
                    fontFamily: FONT_SANS,
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  {trk.quota}
                </div>
              </div>
            </FloatingModule>
          );
        })}
      </div>

      {/* Unified Google Flow Footer Badge */}
      {unifyP > 0.02 ? (
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 48 : 84,
            top: isPortrait ? 780 : 668,
            padding: '14px 28px',
            borderRadius: 16,
            background: 'rgba(16, 22, 30, 0.94)',
            border: `2px solid ${accent}`,
            boxShadow: `0 20px 44px rgba(0,0,0,0.68), 0 0 32px ${accent}44`,
            fontFamily: FONT_SANS,
            fontSize: 26,
            fontWeight: 900,
            color: '#F8FAFC',
            opacity: unifyP,
            transform: `translate3d(0, ${((1 - unifyP) * 20).toFixed(1)}px, 0)`,
          }}
        >
          ✦ 全部统一收口进 <span style={{ color: accent }}>Google Flow</span> 一站式完成
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<CinemaStripOpenerParams> = {
  ...(meta as EffectMeta),
  defaults,
  controls: [
    { key: 'partTitle', label: '章节主标', type: 'text' },
    { key: 'monthlyValue', label: '月价值印章', type: 'text' },
    { key: 'track1AtSec', label: '第1轨激活(秒)', type: 'range', min: 1.0, max: 14.0, step: 0.1 },
    { key: 'track2AtSec', label: '第2轨激活(秒)', type: 'range', min: 2.0, max: 16.0, step: 0.1 },
    { key: 'track3AtSec', label: '第3轨激活(秒)', type: 'range', min: 3.0, max: 17.0, step: 0.1 },
    { key: 'unifyAtSec', label: '一站合流提示(秒)', type: 'range', min: 4.0, max: 18.0, step: 0.1 },
    {
      key: 'accent',
      label: '高亮色',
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
