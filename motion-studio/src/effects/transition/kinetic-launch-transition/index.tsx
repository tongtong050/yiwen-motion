import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { clamp01, slamScale, useEffectMotion, useStageMetrics } from '../../shared/primitives';

export interface KineticLaunchTransitionParams {
  title: string;
  subTag: string;
  accent: string;
  secondaryAccent: string;
}

const defaults: KineticLaunchTransitionParams = {
  title: '直接开干',
  subTag: "YIWEN AI · LET'S GO",
  accent: 'cyan',
  secondaryAccent: 'amber',
};

const SPEED_STREAKS = [
  { top: '18%', width: 420, height: 3, delay: 0.02, fromLeft: true },
  { top: '31%', width: 580, height: 2, delay: 0.06, fromLeft: false },
  { top: '67%', width: 520, height: 3, delay: 0.04, fromLeft: true },
  { top: '81%', width: 460, height: 2, delay: 0.08, fromLeft: false },
];

const Component: React.FC<EffectRenderProps<KineticLaunchTransitionParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { progress } = useEffectMotion(fps, durationInFrames, 1);
  const { width, height, isPortrait } = useStageMetrics(aspectRatio);
  const primary = resolveAccentColor(theme, params.accent, accentColor);
  const secondary = resolveAccentColor(theme, params.secondaryAccent, theme.amber);

  // 三段电影级转场节奏：0..0.28 聚能压黑 -> 0.28..0.65 斜刃切屏+印章 -> 0.65..1.00 双幕撕裂拉开
  const gatherP = interpolate(progress, [0, 0.28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const slashP = interpolate(progress, [0.24, 0.44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const splitP = interpolate(progress, [0.65, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });

  // 宽银幕上下黑边随聚能压入，最后随撕裂退出
  const barHeight = Math.round((isPortrait ? 190 : 128) * gatherP * (1 - splitP));

  // 背景黑幕覆盖度
  const curtainOp = interpolate(progress, [0, 0.22, 0.65, 0.96], [0, 0.92, 0.92, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 左右斜切双幕位移
  const shiftX = splitP * (width * 0.68);
  const shiftY = splitP * (height * 0.32);

  // 印章居中大字出场与退场
  const stampVisible = progress >= 0.25 && progress <= 0.92;
  const stampLocalT = clamp01((progress - 0.25) / 0.28);
  const stampScale = slamScale(stampLocalT * 0.3, 0);
  const stampFade = interpolate(progress, [0.25, 0.31, 0.72, 0.9], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 瞬态闪白 + 扩散光环
  const flashOp =
    progress >= 0.26 && progress <= 0.48
      ? Math.sin(((progress - 0.26) / 0.22) * Math.PI) * 0.42
      : 0;
  const ringP = clamp01((progress - 0.27) / 0.4);
  const ringRadius = 120 + ringP * (isPortrait ? 860 : 1120);

  const bracketInset = Math.round(140 - gatherP * 76 + splitP * 110);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
      {/* 双幕斜切幕布（左上半与右下半向两侧拉开） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#090B10',
          opacity: curtainOp,
          clipPath: 'polygon(0 0, 100% 0, 66% 100%, 0 100%)',
          transform: `translate3d(${(-shiftX).toFixed(1)}px, ${(-shiftY).toFixed(1)}px, 0)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#0D1017',
          opacity: curtainOp,
          clipPath: 'polygon(100% 0, 100% 100%, 34% 100%, 66% 0)',
          transform: `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0)`,
        }}
      />

      {/* 聚能高速流光线 */}
      {SPEED_STREAKS.map((st, idx) => {
        const lp = clamp01((progress - st.delay) / 0.38);
        const op = Math.sin(lp * Math.PI) * (1 - splitP);
        const startX = st.fromLeft ? -st.width : width + 80;
        const endX = st.fromLeft ? width + 80 : -st.width;
        const x = interpolate(lp, [0, 1], [startX, endX]);
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              top: st.top,
              left: x,
              width: st.width,
              height: st.height,
              background: `linear-gradient(90deg, transparent, ${idx % 2 === 0 ? primary : secondary}, transparent)`,
              opacity: op,
            }}
          />
        );
      })}

      {/* 四角聚能取景括号 */}
      {gatherP > 0.05 && splitP < 0.95 ? (
        <div
          style={{
            position: 'absolute',
            inset: bracketInset,
            opacity: gatherP * (1 - splitP),
          }}
        >
          {[
            { top: 0, left: 0, borderTop: `4px solid ${primary}`, borderLeft: `4px solid ${primary}` },
            { top: 0, right: 0, borderTop: `4px solid ${secondary}`, borderRight: `4px solid ${secondary}` },
            { bottom: 0, left: 0, borderBottom: `4px solid ${secondary}`, borderLeft: `4px solid ${secondary}` },
            { bottom: 0, right: 0, borderBottom: `4px solid ${primary}`, borderRight: `4px solid ${primary}` },
          ].map((b, i) => (
            <div key={i} style={{ position: 'absolute', width: 42, height: 42, ...b }} />
          ))}
        </div>
      ) : null}

      {/* 双色斜刃切屏光束 */}
      {slashP > 0 && splitP < 0.98 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: isPortrait ? 18 : 22,
            height: Math.round((isPortrait ? 2200 : 1800) * slashP),
            background: `linear-gradient(180deg, ${secondary}, #FFFFFF, ${primary})`,
            boxShadow: `0 0 36px ${primary}, 0 0 64px ${secondary}`,
            transform: `translate(-50%, -50%) rotate(19deg)`,
            opacity: (1 - splitP) * 0.95,
          }}
        />
      ) : null}

      {/* 扩散能量光环 */}
      {ringP > 0 && ringP < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: ringRadius,
            height: ringRadius,
            borderRadius: '50%',
            border: `4px solid ${primary}`,
            boxShadow: `0 0 42px ${primary}88`,
            transform: 'translate(-50%, -50%)',
            opacity: (1 - ringP) * 0.85,
          }}
        />
      ) : null}

      {/* 居中倾斜巨字印章「直接开干」 */}
      {stampVisible ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(-4deg) scale(${(stampScale * (1 + splitP * 0.28)).toFixed(3)})`,
            opacity: stampFade,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            zIndex: 8,
          }}
        >
          <div
            style={{
              padding: '6px 18px',
              borderRadius: 999,
              background: secondary,
              color: '#0B0E14',
              fontFamily: FONT_MONO,
              fontSize: isPortrait ? 16 : 18,
              fontWeight: 900,
              letterSpacing: 3,
              boxShadow: `0 8px 28px ${secondary}66`,
            }}
          >
            {params.subTag}
          </div>

          <div style={{ position: 'relative' }}>
            {/* 双层色差残影 */}
            <div
              style={{
                position: 'absolute',
                left: -6,
                top: 4,
                fontFamily: FONT_SANS,
                fontSize: isPortrait ? 108 : 138,
                fontWeight: 900,
                letterSpacing: 6,
                color: primary,
                opacity: 0.45,
                whiteSpace: 'nowrap',
              }}
            >
              {params.title}
            </div>
            <div
              style={{
                position: 'relative',
                fontFamily: FONT_SANS,
                fontSize: isPortrait ? 108 : 138,
                fontWeight: 900,
                letterSpacing: 6,
                color: '#FFFFFF',
                textShadow: `0 14px 40px rgba(0,0,0,0.8), 0 0 36px ${primary}99`,
                whiteSpace: 'nowrap',
              }}
            >
              {params.title}
            </div>
          </div>
        </div>
      ) : null}

      {/* 宽银幕上下黑边 */}
      {barHeight > 1 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: barHeight,
              background: '#050608',
              borderBottom: `1.5px solid ${primary}66`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: barHeight,
              background: '#050608',
              borderTop: `1.5px solid ${secondary}66`,
            }}
          />
        </>
      ) : null}

      {/* 切屏瞬间高能闪白 */}
      {flashOp > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at center, #FFFFFF 0%, ${primary}66 100%)`,
            opacity: flashOp,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<KineticLaunchTransitionParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'title', label: '核心冲击大字', type: 'text' },
    { key: 'subTag', label: '顶部英文小标', type: 'text' },
    {
      key: 'accent',
      label: '主光刃色',
      type: 'select',
      options: [
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
        { label: '琥珀金', value: 'amber' },
        { label: '警示红', value: 'red' },
      ],
    },
    {
      key: 'secondaryAccent',
      label: '辅光刃色',
      type: 'select',
      options: [
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '珊瑚红', value: 'coral' },
      ],
    },
  ],
  Component,
};

export default effectDef;
