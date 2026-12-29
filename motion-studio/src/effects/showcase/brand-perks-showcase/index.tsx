import React from 'react';
import { AbsoluteFill } from 'remotion';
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

export interface BrandPerksShowcaseParams {
  headerTitle: string;
  perk1AtSec: number;
  perk2AtSec: number;
  perk3AtSec: number;
  totalAtSec: number;
  totalLabel: string;
  accent: string;
}

const defaults: BrandPerksShowcaseParams = {
  headerTitle: 'GOOGLE ONE 附赠全家桶 · 全部白送',
  perk1AtSec: 2.6,
  perk2AtSec: 4.3,
  perk3AtSec: 5.5,
  totalAtSec: 6.8,
  totalLabel: '光这三项单买就要 $40 / 月（用不上也纯赚！）',
  accent: 'amber',
};

const DriveIcon: React.FC = () => (
  <svg width="86" height="86" viewBox="0 0 88 88" fill="none">
    <rect x="4" y="4" width="80" height="80" rx="22" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.45)" strokeWidth="2" />
    <path d="M36 20L52 20L70 51L54 51Z" fill="#FBBF24" />
    <path d="M36 20L18 51L26 65L44 34Z" fill="#34D399" />
    <path d="M26 65L62 65L70 51L34 51Z" fill="#38BDF8" />
  </svg>
);

const YouTubeIcon: React.FC = () => (
  <svg width="86" height="86" viewBox="0 0 88 88" fill="none">
    <rect x="4" y="4" width="80" height="80" rx="22" fill="rgba(239,68,68,0.12)" stroke="rgba(239,68,68,0.45)" strokeWidth="2" />
    <rect x="14" y="24" width="60" height="40" rx="12" fill="#EF4444" />
    <path d="M38 35L55 44L38 53V35Z" fill="#FFFFFF" />
  </svg>
);

const GoogleHomeIcon: React.FC = () => (
  <svg width="86" height="86" viewBox="0 0 88 88" fill="none">
    <rect x="4" y="4" width="80" height="80" rx="22" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.45)" strokeWidth="2" />
    <path d="M44 18L20 38V48L44 28L68 48V38L44 18Z" fill="#EF4444" />
    <path d="M20 42V66C20 67.7 21.3 69 23 69H36V58H28V42H20Z" fill="#FBBF24" />
    <path d="M36 69H52V58H36V69Z" fill="#34D399" />
    <path d="M52 69H65C66.7 69 68 67.7 68 66V42H60V58H52V69Z" fill="#38BDF8" />
  </svg>
);

const PERKS = [
  {
    id: 'drive',
    code: 'PERK 07-A',
    name: '5TB Google 云盘',
    sub: '海量备份素材与模型权重',
    badge: '≈ $25 / 月',
    col: '#38BDF8',
    Icon: DriveIcon,
  },
  {
    id: 'youtube',
    code: 'PERK 07-B',
    name: 'YouTube 会员',
    sub: '免广告 + 后台离线播放',
    badge: '≈ $8 / 月',
    col: '#F87171',
    Icon: YouTubeIcon,
  },
  {
    id: 'home',
    code: 'PERK 07-C',
    name: 'Google Home 会员',
    sub: '智能家居高级版控制与录制',
    badge: '≈ $8 / 月',
    col: '#2DD4BF',
    Icon: GoogleHomeIcon,
  },
];

const Component: React.FC<EffectRenderProps<BrandPerksShowcaseParams>> = ({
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

  const headIn = easeOut(t, 0, 0.35);
  const cues = [params.perk1AtSec ?? 2.6, params.perk2AtSec ?? 4.3, params.perk3AtSec ?? 5.5];
  const totAt = params.totalAtSec ?? 6.8;
  const totSlam = t >= totAt ? slamScale(t - totAt, 0) : 0;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {/* Header badge */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 48 : 84,
          top: isPortrait ? 132 : 120,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          opacity: headIn,
          transform: `translate3d(0, ${((1 - headIn) * 18).toFixed(1)}px, 0)`,
        }}
      >
        <span
          style={{
            padding: '7px 15px',
            borderRadius: 999,
            background: accent,
            color: '#0F172A',
            fontFamily: FONT_MONO,
            fontSize: 13.5,
            fontWeight: 900,
          }}
        >
          FAMILY BUNDLE
        </span>
        <span style={{ fontFamily: FONT_SANS, fontSize: isPortrait ? 30 : 40, fontWeight: 900, color: '#F8FAFC' }}>
          {params.headerTitle || defaults.headerTitle}
        </span>
      </div>

      {/* 3 Brand Cards */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 48 : 84,
          top: isPortrait ? 240 : 228,
          width: isPortrait ? 984 : 1400,
          display: 'grid',
          gridTemplateColumns: isPortrait ? '1fr' : 'repeat(3, 1fr)',
          gap: 24,
        }}
      >
        {PERKS.map((pk, idx) => {
          const appear = easeOut(t, 0.2 + idx * 0.25, 0.36);
          const popP = easeOut(t, cues[idx], 0.32);
          const nextT = idx < 2 ? cues[idx + 1] : totAt;
          const popOut = easeOut(t, nextT, 0.26);
          const solo = Math.max(0, Math.min(1, popP - popOut));
          const lit = t >= cues[idx];
          const IconComp = pk.Icon;

          return (
            <FloatingModule key={pk.id} t={t} phase={idx * 1.2} ampY={6} ampX={1.2} period={3.9}>
              <div
                style={{
                  borderRadius: 22,
                  padding: '28px 24px',
                  background: lit ? 'rgba(20, 25, 34, 0.94)' : 'rgba(17, 20, 27, 0.78)',
                  border: `2.5px solid ${lit ? pk.col : 'rgba(255,255,255,0.14)'}`,
                  boxShadow:
                    solo > 0.3
                      ? `0 28px 66px rgba(0,0,0,0.8), 0 0 38px ${pk.col}55`
                      : '0 18px 42px rgba(0,0,0,0.52)',
                  opacity: appear * (lit ? 1 : 0.56),
                  transform: `scale(${(appear * (1.0 + solo * 0.1 + (t >= totAt ? 0.02 : 0))).toFixed(3)}) translate3d(0, ${(-14 * solo).toFixed(1)}px, 0)`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <IconComp />
                  <span
                    style={{
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: lit ? pk.col : 'rgba(255,255,255,0.1)',
                      color: lit ? '#0F172A' : '#CBD5E1',
                      fontFamily: FONT_MONO,
                      fontSize: 13.5,
                      fontWeight: 900,
                    }}
                  >
                    {pk.badge}
                  </span>
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 12.5, fontWeight: 800, color: '#94A3B8', marginTop: 22 }}>
                  {pk.code}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: lit ? pk.col : '#F8FAFC', marginTop: 4 }}>
                  {pk.name}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 16, fontWeight: 600, color: '#94A3B8', marginTop: 8 }}>
                  {pk.sub}
                </div>
              </div>
            </FloatingModule>
          );
        })}
      </div>

      {/* Bottom Summary Value Stamp */}
      {totSlam > 0.02 ? (
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 48 : 84,
            top: isPortrait ? 1050 : 664,
            padding: '15px 34px',
            borderRadius: 18,
            background: `linear-gradient(135deg, ${amber} 0%, #EA580C 100%)`,
            boxShadow: `0 24px 56px rgba(0,0,0,0.72), 0 0 36px ${amber}66`,
            transform: `scale(${totSlam.toFixed(3)})`,
            fontFamily: FONT_SANS,
            fontSize: 32,
            fontWeight: 900,
            color: '#111318',
          }}
        >
          ★ {params.totalLabel || defaults.totalLabel}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<BrandPerksShowcaseParams> = {
  ...(meta as EffectMeta),
  defaults,
  controls: [
    { key: 'headerTitle', label: '顶部主标', type: 'text' },
    { key: 'perk1AtSec', label: '云盘弹出秒数', type: 'range', min: 0.5, max: 10.0, step: 0.1 },
    { key: 'perk2AtSec', label: 'YouTube弹出秒数', type: 'range', min: 1.0, max: 11.0, step: 0.1 },
    { key: 'perk3AtSec', label: 'Home弹出秒数', type: 'range', min: 1.5, max: 12.0, step: 0.1 },
    { key: 'totalAtSec', label: '40刀汇总秒数', type: 'range', min: 2.0, max: 13.0, step: 0.1 },
    { key: 'totalLabel', label: '汇总印章文案', type: 'text' },
    {
      key: 'accent',
      label: '主题色',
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
