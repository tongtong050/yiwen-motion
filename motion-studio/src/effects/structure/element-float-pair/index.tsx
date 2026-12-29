import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface ElementFloatPairParams {
  aAtomic: string;
  aSymbol: string;
  aTitle: string;
  aSub: string;
  aColor: string;
  bAtomic: string;
  bSymbol: string;
  bTitle: string;
  bSub: string;
  bColor: string;
  position: string;
}

const defaults: ElementFloatPairParams = {
  aAtomic: '01',
  aSymbol: 'Ne',
  aTitle: 'Gemini Neon',
  aSub: 'REASONING ENGINE',
  aColor: 'sky',
  bAtomic: '02',
  bSymbol: 'St',
  bTitle: 'Motion Studio',
  bSub: 'LIVE WORKBENCH',
  bColor: 'amber',
  position: 'right',
};

const Component: React.FC<EffectRenderProps<ElementFloatPairParams>> = ({
  params,
  theme,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const colorA = resolveAccentColor(theme, params.aColor);
  const colorB = resolveAccentColor(theme, params.bColor);

  const inA = easeOut(t, 0.04, 0.34);
  const inB = easeOut(t, 0.22, 0.34);
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 480);

  const renderCard = (
    atomic: string,
    symbol: string,
    title: string,
    sub: string,
    color: string,
    phase: number,
    prog: number
  ) => (
    <FloatingModule t={t} phase={phase} ampY={8} ampX={2} period={3.9}>
      <div
        style={{
          width: 214,
          padding: '18px 20px 20px',
          borderRadius: 18,
          background: theme.glassBg,
          border: `2px solid ${color}`,
          boxShadow: theme.isDark
            ? `0 18px 44px rgba(0,0,0,0.55), inset 0 0 24px ${color}24`
            : `0 14px 32px rgba(15,23,42,0.12)`,
          textAlign: 'center',
          opacity: prog,
          transform: `translate3d(0, ${(1 - prog) * 24}px, 0) scale(${(0.88 + 0.12 * prog).toFixed(3)})`,
        }}
      >
        <div style={{ textAlign: 'left', fontFamily: FONT_MONO, fontSize: 17, fontWeight: 900, color }}>
          {atomic}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.05,
            color: theme.ink,
            textShadow: theme.isDark ? `0 0 18px ${color}, 0 0 36px ${color}66` : 'none',
          }}
        >
          {symbol}
        </div>
        <div style={{ fontSize: 20, fontWeight: 900, color: theme.ink, marginTop: 4 }}>{title}</div>
        <div style={{ fontSize: 13, color: theme.sub, fontFamily: FONT_MONO, marginTop: 4 }}>{sub}</div>
      </div>
    </FloatingModule>
  );

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          {renderCard(params.aAtomic, params.aSymbol, params.aTitle, params.aSub, colorA, 0.2, inA)}
          {renderCard(params.bAtomic, params.bSymbol, params.bTitle, params.bSub, colorB, 1.8, inB)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<ElementFloatPairParams> = {
  ...(meta as EffectDef<ElementFloatPairParams>),
  defaults,
  controls: [
    { key: 'aAtomic', label: '左卡序号', type: 'text' },
    { key: 'aSymbol', label: '左卡符号 (1-3字)', type: 'text' },
    { key: 'aTitle', label: '左卡名称', type: 'text' },
    { key: 'aSub', label: '左卡英文副标', type: 'text' },
    {
      key: 'aColor',
      label: '左卡颜色',
      type: 'select',
      options: [
        { label: '冰青', value: 'sky' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '暖陶橙', value: 'coral' },
      ],
    },
    { key: 'bAtomic', label: '右卡序号', type: 'text' },
    { key: 'bSymbol', label: '右卡符号 (1-3字)', type: 'text' },
    { key: 'bTitle', label: '右卡名称', type: 'text' },
    { key: 'bSub', label: '右卡英文副标', type: 'text' },
    {
      key: 'bColor',
      label: '右卡颜色',
      type: 'select',
      options: [
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
        { label: '翠绿', value: 'green' },
      ],
    },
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
  ],
  Component,
};

export default effectDef;
