import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_SANS } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { useEffectMotion, useStageMetrics } from '../../shared/primitives';

export interface BrandWatermarkBgParams {
  brandText: string;
  tagText: string;
  speed: number;
  watermarkOpacity: number;
  showGrid: boolean;
}

const defaults: BrandWatermarkBgParams = {
  brandText: '一文同学',
  tagText: 'ORIGINAL',
  speed: 44,
  watermarkOpacity: 0.056,
  showGrid: true,
};

const Component: React.FC<EffectRenderProps<BrandWatermarkBgParams>> = ({
  params,
  theme,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const rows = isPortrait ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const tileWidth = 760;
  const baseSpeed = params.speed || 44;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        opacity,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(960px 520px at 24% 18%, ${theme.sky}14, transparent 72%), radial-gradient(880px 520px at 78% 82%, ${theme.amber}10, transparent 74%)`,
        }}
      />
      {params.showGrid ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
            backgroundSize: '64px 64px',
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          inset: '-40px -80px',
          display: 'flex',
          flexDirection: 'column',
          gap: isPortrait ? 64 : 58,
        }}
      >
        {rows.map((r) => {
          const isRight = r % 2 === 0;
          const speed = baseSpeed + (r % 3) * 8;
          const shift = (t * speed + r * 140) % tileWidth;
          const tx = isRight ? shift - tileWidth : -shift;
          return (
            <div
              key={r}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                whiteSpace: 'nowrap',
                transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                color: theme.isDark
                  ? `rgba(255, 255, 255, ${params.watermarkOpacity ?? 0.056})`
                  : `rgba(20, 24, 31, ${params.watermarkOpacity ?? 0.045})`,
                fontFamily: FONT_SANS,
                fontWeight: 900,
                fontSize: 72,
                letterSpacing: 3,
                lineHeight: 1.05,
                userSelect: 'none',
              }}
            >
              {[0, 1, 2, 3, 4].map((c) => (
                <div
                  key={c}
                  style={{
                    width: tileWidth,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 26,
                  }}
                >
                  <span>{params.brandText || '一文同学'}</span>
                  <span style={{ fontSize: 50, fontWeight: 800, letterSpacing: 6, opacity: 0.72 }}>
                    {params.tagText || 'ORIGINAL'}
                  </span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<BrandWatermarkBgParams> = {
  ...(meta as EffectDef<BrandWatermarkBgParams>),
  defaults,
  controls: [
    { key: 'brandText', label: '品牌主字', type: 'text' },
    { key: 'tagText', label: '英文标识', type: 'text' },
    { key: 'speed', label: '滚动速度', type: 'range', min: 15, max: 110, step: 1, unit: 'px/s' },
    { key: 'watermarkOpacity', label: '暗纹透明度', type: 'range', min: 0.02, max: 0.14, step: 0.005 },
    { key: 'showGrid', label: '显示 64px 科技网格', type: 'toggle' },
  ],
  Component,
};

export default effectDef;
