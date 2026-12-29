import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeInOut,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface GlassIconStageParams {
  leftBadge: string;
  leftTitle: string;
  leftSub: string;
  leftGlyph: string;
  rightBadge: string;
  rightTitle: string;
  rightSub: string;
  rightGlyph: string;
  accentLeft: string;
  accentRight: string;
  position: string;
}

const defaults: GlassIconStageParams = {
  leftBadge: 'EN',
  leftTitle: '原版客户端',
  leftSub: '官方英文原版 · 独立入口',
  leftGlyph: 'A',
  rightBadge: 'ZH',
  rightTitle: '汉化增强版',
  rightSub: '中文启动器 · 一键直达',
  rightGlyph: '文',
  accentLeft: 'sky',
  accentRight: 'amber',
  position: 'left',
};

const Component: React.FC<EffectRenderProps<GlassIconStageParams>> = ({
  params,
  theme,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const colorL = resolveAccentColor(theme, params.accentLeft);
  const colorR = resolveAccentColor(theme, params.accentRight);

  const deskIn = easeOut(t, 0, 0.34);
  const tilt = easeInOut(t, 0.4, 0.5);
  const leftLeap = easeOut(t, 0.55, 0.45);
  const rightLeap = easeOut(t, 0.8, 0.45);

  const mid = totalSec * 0.52;
  const focusL = easeInOut(t, 1.3, 0.35) * (1 - easeInOut(t, mid, 0.35));
  const focusR = easeInOut(t, mid + 0.05, 0.35);

  const sheenX = interpolate((t * 1.1) % 2.6, [0, 1.3], [-160, 380], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cursorSlide = easeInOut(t, mid, 0.55);
  const cursorX = interpolate(cursorSlide, [0, 1], [190, 560]);
  const cursorY = interpolate(cursorSlide, [0, 1], [195, 190]) + Math.sin(cursorSlide * Math.PI) * -36;
  const cursorVis = easeOut(t, 1.25, 0.25);

  const clickLP = t >= 1.75 && t < 2.45 ? (t - 1.75) / 0.7 : 0;
  const clickRP = t >= mid + 0.65 && t < mid + 1.35 ? (t - (mid + 0.65)) / 0.7 : 0;

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 780);

  const renderIconCard = (
    badge: string,
    title: string,
    sub: string,
    glyph: string,
    color: string,
    leap: number,
    focus: number,
    dim: number,
    clickP: number,
    phase: number
  ) => (
    <FloatingModule t={t} phase={phase} ampY={8} ampX={2} period={3.7}>
      <div
        style={{
          width: isPortrait ? 310 : 330,
          padding: '28px 24px',
          borderRadius: 28,
          background: theme.isDark
            ? 'linear-gradient(155deg, rgba(28,35,48,0.96) 0%, rgba(15,19,27,0.98) 100%)'
            : 'linear-gradient(155deg, rgba(255,255,255,0.96) 0%, rgba(235,240,248,0.98) 100%)',
          border: `2px solid ${focus > 0.3 ? color : theme.borderStrong}`,
          boxShadow:
            focus > 0.3
              ? `0 28px 60px rgba(0,0,0,0.55), 0 0 38px ${color}44`
              : '0 22px 48px rgba(0,0,0,0.45)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
          opacity: leap * (1 - dim * 0.42),
          transform: `translate3d(0, ${(1 - leap) * 140}px, 0) scale(${(0.45 + 0.55 * leap) * (1 + focus * 0.08 - dim * 0.08)})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -50,
            bottom: -50,
            width: 80,
            left: sheenX,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
            transform: 'rotate(24deg)',
          }}
        />
        <div
          style={{
            position: 'relative',
            width: 112,
            height: 112,
            borderRadius: 28,
            background: `${color}1C`,
            border: `2px solid ${color}66`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_SANS,
            fontSize: 54,
            fontWeight: 900,
            color: theme.ink,
            textShadow: `0 0 20px ${color}88`,
          }}
        >
          {glyph}
          <span
            style={{
              position: 'absolute',
              right: -10,
              top: -10,
              padding: '3px 10px',
              borderRadius: 999,
              background: theme.bg,
              border: `2px solid ${color}`,
              color,
              fontFamily: FONT_MONO,
              fontSize: 13,
              fontWeight: 900,
            }}
          >
            {badge}
          </span>
        </div>

        <div style={{ marginTop: 18, fontFamily: FONT_SANS, fontSize: 26, fontWeight: 900, color: theme.ink }}>
          {title}
        </div>
        <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 15, color: theme.sub }}>{sub}</div>

        {clickP > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '38%',
              width: 60 + clickP * 190,
              height: 60 + clickP * 190,
              marginLeft: -(30 + clickP * 95),
              marginTop: -(30 + clickP * 95),
              borderRadius: '50%',
              border: `3.5px solid ${color}`,
              opacity: 1 - clickP,
            }}
          />
        ) : null}
      </div>
    </FloatingModule>
  );

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <div style={{ position: 'relative', height: 470 }}>
          {/* 底部透视托台 */}
          <div
            style={{
              position: 'absolute',
              left: 70,
              right: 70,
              top: 170 + tilt * 120,
              height: 220,
              borderRadius: 24,
              background: `linear-gradient(135deg, ${theme.surface2}, ${theme.surface})`,
              border: `1.5px solid ${focusR > 0.4 ? colorR : colorL}55`,
              opacity: deskIn * 0.88,
              transform: `perspective(1000px) rotateX(${(tilt * 54).toFixed(1)}deg)`,
              boxShadow: '0 30px 70px rgba(0,0,0,0.55)',
            }}
          />

          <div
            style={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              gap: 32,
              paddingTop: 20,
            }}
          >
            {renderIconCard(
              params.leftBadge,
              params.leftTitle,
              params.leftSub,
              params.leftGlyph,
              colorL,
              leftLeap,
              focusL,
              focusR,
              clickLP,
              0.3
            )}
            {renderIconCard(
              params.rightBadge,
              params.rightTitle,
              params.rightSub,
              params.rightGlyph,
              colorR,
              rightLeap,
              focusR,
              focusL,
              clickRP,
              1.6
            )}
          </div>

          {/* 模拟白色描边指针 */}
          <div
            style={{
              position: 'absolute',
              left: cursorX,
              top: cursorY,
              opacity: cursorVis,
              filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.6))',
            }}
          >
            <svg width="32" height="36" viewBox="0 0 24 28">
              <path
                d="M2 2 L2 22 L7.5 17 L11.5 25 L14.8 23.4 L10.8 15.5 L18 15.5 Z"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<GlassIconStageParams> = {
  ...(meta as EffectDef<GlassIconStageParams>),
  defaults,
  controls: [
    { key: 'leftBadge', label: '左角标', type: 'text' },
    { key: 'leftGlyph', label: '左图标文字/符号', type: 'text' },
    { key: 'leftTitle', label: '左标题', type: 'text' },
    { key: 'leftSub', label: '左副标题', type: 'text' },
    { key: 'rightBadge', label: '右角标', type: 'text' },
    { key: 'rightGlyph', label: '右图标文字/符号', type: 'text' },
    { key: 'rightTitle', label: '右标题', type: 'text' },
    { key: 'rightSub', label: '右副标题', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '左侧', value: 'left' },
        { label: '居中', value: 'center' },
        { label: '右侧', value: 'right' },
      ],
    },
  ],
  Component,
};

export default effectDef;
