import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  clamp01,
  easeOut,
  mulberry32,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface HeroHookStageParams {
  renderPass: 'behind' | 'front';
  topLeftWord: string;
  topRightWord: string;
  subKicker: string;
  strikeAtSec: number;
  strikeLeftText: string;
  warningRightText: string;
  accent: string;
}

const defaults: HeroHookStageParams = {
  renderPass: 'front',
  topLeftWord: '¥30',
  topRightWord: '太香',
  subKicker: 'GEMINI PRO · 7 HIDDEN PERKS',
  strikeAtSec: 4.8,
  strikeLeftText: '只拿来聊聊天 · 写写代码',
  warningRightText: '只用 5% 功能 · 血亏 ¥570！',
  accent: 'cyan',
};

const TEASER_CHIPS = [
  { tag: '01', name: 'Deep Research', col: '#38BDF8', side: 'left', slot: 0 },
  { tag: '02', name: 'NotebookLM', col: '#2DD4BF', side: 'left', slot: 1 },
  { tag: '03', name: 'Google Flow', col: '#F5B82E', side: 'right', slot: 0 },
  { tag: '04', name: 'Colab A100', col: '#34D399', side: 'right', slot: 1 },
];

const Component: React.FC<EffectRenderProps<HeroHookStageParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { width, height, isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);
  const cyan = theme.cyan || '#2DD4BF';
  const amber = theme.amber || '#F5B82E';
  const red = '#F87171';

  const pass = params.renderPass || 'front';
  const strikeAt = Math.max(2.6, params.strikeAtSec ?? 4.8);

  const particles = React.useMemo(() => {
    const rng = mulberry32(29001);
    return Array.from({ length: 24 }).map((_, i) => ({
      x: 0.06 + rng() * 0.88,
      y: 0.06 + rng() * 0.42,
      size: 2.5 + rng() * 4.5,
      phase: rng() * Math.PI * 2,
      cyan: i % 2 === 0,
    }));
  }, []);

  if (pass === 'behind') {
    const leftIn = slamScale(t, 0.05);
    const rightIn = slamScale(t, 0.22);
    const beamX = interpolate(t, [0, 3.0], [-25, 115], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return (
      <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
        {/* Sweeping top spotlight ray */}
        <div
          style={{
            position: 'absolute',
            left: `${beamX}%`,
            top: -120,
            width: 320,
            height: 620,
            background: `linear-gradient(90deg, transparent, ${cyan}1A, ${amber}14, transparent)`,
            transform: 'rotate(22deg)',
          }}
        />
        {/* Floating behind sparks */}
        {particles.map((p, idx) => (
          <div
            key={`hk-pt-${idx}`}
            style={{
              position: 'absolute',
              left: `${(p.x * 100).toFixed(1)}%`,
              top: `${(p.y * 100 + Math.sin(t * 2.4 + p.phase) * 2.2).toFixed(1)}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: p.cyan ? cyan : amber,
              boxShadow: `0 0 ${p.size * 3}px ${p.cyan ? cyan : amber}`,
              opacity: 0.4 + 0.4 * Math.abs(Math.sin(t * 3 + p.phase)),
            }}
          />
        ))}
        {/* Top-left & Top-right kinetic words high above face zone */}
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 44 : 110,
            top: isPortrait ? 130 : 34,
            transform: `scale(${leftIn.toFixed(3)}) translate3d(0, ${(Math.sin(t * 2.4) * 6).toFixed(1)}px, 0)`,
            fontFamily: FONT_SANS,
            fontWeight: 900,
            fontSize: isPortrait ? 128 : 196,
            lineHeight: 0.95,
            color: cyan,
            textShadow: `0 18px 42px rgba(0,0,0,0.65), 0 0 36px ${cyan}55`,
          }}
        >
          {params.topLeftWord || '¥30'}
        </div>
        <div
          style={{
            position: 'absolute',
            right: isPortrait ? 44 : 120,
            top: isPortrait ? 130 : 42,
            transform: `scale(${rightIn.toFixed(3)}) translate3d(0, ${(Math.cos(t * 2.2) * 6).toFixed(1)}px, 0)`,
            fontFamily: FONT_SANS,
            fontWeight: 900,
            fontSize: isPortrait ? 120 : 186,
            lineHeight: 0.95,
            color: amber,
            textShadow: `0 18px 42px rgba(0,0,0,0.65), 0 0 36px ${amber}55`,
          }}
        >
          {params.topRightWord || '太香'}
        </div>
      </AbsoluteFill>
    );
  }

  // Front layer: strictly placed in lower wing zones (y=560..760 in 1080p) -> ZERO overlap with top behind words & center face!
  const chipsFadeOut = t > 2.45 ? 1 - easeOut(t, 2.45, 0.35) : 1;
  const phase2In = easeOut(t, 2.55, 0.36);
  const strikeP = clamp01((t - strikeAt) / 0.32);
  const warnSlam = t >= strikeAt + 0.12 ? slamScale(t - (strikeAt + 0.12), 0) : 0;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {/* Top center clean mono badge */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          top: 256,
          padding: '6px 14px',
          borderRadius: 999,
          background: 'rgba(16, 18, 22, 0.82)',
          border: `1px solid ${accent}66`,
          fontFamily: FONT_MONO,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: '0.14em',
          color: accent,
          opacity: easeOut(t, 0.1, 0.3),
        }}
      >
        {params.subKicker || defaults.subKicker}
      </div>

      {/* Phase 1 (0..2.7s): Four glowing mini perk chips popping in on left & right lower flanks */}
      {chipsFadeOut > 0.02
        ? TEASER_CHIPS.map((c, idx) => {
            const p = easeOut(t, 0.15 + idx * 0.24, 0.32);
            const isLeft = c.side === 'left';
            const x = isLeft ? 84 + c.slot * 24 : width - 354 - c.slot * 24;
            const y = (isPortrait ? height * 0.62 : 540) + c.slot * 84;
            return (
              <div
                key={c.tag}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: 270,
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'rgba(20, 24, 32, 0.90)',
                  border: `1.5px solid ${c.col}AA`,
                  boxShadow: `0 16px 36px rgba(0,0,0,0.55), 0 0 20px ${c.col}26`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  opacity: p * chipsFadeOut,
                  transform: `translate3d(${((1 - p) * (isLeft ? -48 : 48)).toFixed(1)}px, 0, 0)`,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 12,
                    fontWeight: 900,
                    padding: '4px 8px',
                    borderRadius: 6,
                    background: `${c.col}24`,
                    color: c.col,
                  }}
                >
                  {c.tag}
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 18, fontWeight: 800, color: '#F5F7FA' }}>
                  {c.name}
                </span>
              </div>
            );
          })
        : null}

      {/* Phase 2 (2.55..7.5s): Left-bottom misconception card + Animated crimson strike-through -> Right-bottom loss hammer */}
      {phase2In > 0.02 ? (
        <FloatingModule t={t} ampY={5} ampX={1.2} period={4.0}>
          <div
            style={{
              position: 'absolute',
              left: 84,
              top: isPortrait ? height * 0.66 : 610,
              width: 440,
              padding: '20px 24px',
              borderRadius: 18,
              background: 'rgba(18, 22, 29, 0.92)',
              border: `1.5px solid ${strikeP > 0.4 ? red : 'rgba(255,255,255,0.22)'}`,
              boxShadow: '0 22px 48px rgba(0,0,0,0.62)',
              opacity: phase2In,
              transform: `translate3d(0, ${(1 - phase2In) * 28}px, 0)`,
              overflow: 'hidden',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 800, color: '#94A3B8', marginBottom: 6 }}>
              COMMON MISCONCEPTION
            </div>
            <div
              style={{
                position: 'relative',
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 900,
                color: strikeP > 0.5 ? '#94A3B8' : '#F8FAFC',
              }}
            >
              {params.strikeLeftText || defaults.strikeLeftText}
              {strikeP > 0 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: -8,
                    top: '50%',
                    height: 6,
                    width: `${(strikeP * 104).toFixed(1)}%`,
                    background: `linear-gradient(90deg, ${red}, #FCA5A5)`,
                    boxShadow: `0 0 18px ${red}`,
                    borderRadius: 4,
                    transform: 'translateY(-50%) rotate(-2.5deg)',
                  }}
                />
              ) : null}
            </div>
          </div>
        </FloatingModule>
      ) : null}

      {warnSlam > 0.02 ? (
        <FloatingModule t={t} phase={1.5} ampY={6} ampX={1.4} period={3.6}>
          <div
            style={{
              position: 'absolute',
              right: 84,
              top: isPortrait ? height * 0.76 : 606,
              width: 450,
              padding: '20px 26px',
              borderRadius: 18,
              background: 'linear-gradient(135deg, rgba(127,29,29,0.92) 0%, rgba(24,20,24,0.94) 100%)',
              border: `2px solid ${amber}`,
              boxShadow: `0 24px 56px rgba(0,0,0,0.72), 0 0 32px ${red}55`,
              transform: `scale(${warnSlam.toFixed(3)})`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 900, color: amber, letterSpacing: '0.1em' }}>
              MASSIVE VALUE LOSS //
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: '#FFF7ED', marginTop: 6 }}>
              {params.warningRightText || defaults.warningRightText}
            </div>
          </div>
        </FloatingModule>
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<HeroHookStageParams> = {
  ...(meta as EffectMeta),
  defaults,
  controls: [
    {
      key: 'renderPass',
      label: '渲染层位',
      type: 'select',
      options: [
        { label: '前置警告层 (Z=18)', value: 'front' },
        { label: '背后大字层 (Z=5)', value: 'behind' },
      ],
    },
    { key: 'topLeftWord', label: '左上大字', type: 'text' },
    { key: 'topRightWord', label: '右上大字', type: 'text' },
    { key: 'subKicker', label: '英文小标', type: 'text' },
    { key: 'strikeAtSec', label: '划叉触发秒数', type: 'range', min: 1.5, max: 6.5, step: 0.1 },
    { key: 'strikeLeftText', label: '划叉误区文案', type: 'text' },
    { key: 'warningRightText', label: '右侧痛点暴击文案', type: 'text' },
    {
      key: 'accent',
      label: '主题色',
      type: 'select',
      options: [
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
