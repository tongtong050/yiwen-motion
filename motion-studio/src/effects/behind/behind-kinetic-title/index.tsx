import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { easeOut, useEffectMotion, useStageMetrics } from '../../shared/primitives';

export interface BehindKineticTitleParams {
  leftWord: string;
  rightWord: string;
  subLabel: string;
  accentLeft: string;
  accentRight: string;
  fontSize: number;
  shake: boolean;
}

const defaults: BehindKineticTitleParams = {
  leftWord: '效率',
  rightWord: '革命',
  subLabel: 'MOTION STUDIO · WORKFLOW',
  accentLeft: 'cyan',
  accentRight: 'amber',
  fontSize: 210,
  shake: false,
};

const Component: React.FC<EffectRenderProps<BehindKineticTitleParams>> = ({
  params,
  theme,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const leftColor = resolveAccentColor(theme, params.accentLeft);
  const rightColor = resolveAccentColor(theme, params.accentRight);

  const leftChars = [...(params.leftWord || '')];
  const rightChars = [...(params.rightWord || '')];
  const baseSize = isPortrait ? Math.round((params.fontSize || 210) * 0.78) : params.fontSize || 210;

  const renderChar = (
    char: string,
    idx: number,
    x: number,
    y: number,
    rot: number,
    scaleMul: number,
    color: string
  ) => {
    const enter = easeOut(t, idx * 0.045, 0.34);
    const pop = interpolate(enter, [0, 0.72, 1], [0.55, 1.09, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const floatY = Math.sin(t * 2.7 + idx * 0.8) * (params.shake ? 9 : 11);
    const floatRot = Math.cos(t * 2.0 + idx * 0.9) * (params.shake ? 3.2 : 2.0);
    const jitterX = params.shake ? Math.sin(t * 42 + idx * 2) * 3 : 0;

    return (
      <span
        key={`${char}-${idx}`}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontSize: Math.round(baseSize * scaleMul),
          lineHeight: 0.95,
          color,
          opacity: enter,
          textShadow: theme.isDark
            ? `0 2px 10px rgba(0,0,0,0.88), 0 14px 36px rgba(0,0,0,0.72), 0 0 28px ${color}45`
            : `0 12px 28px rgba(0,0,0,0.14)`,
          WebkitTextStroke: theme.isDark ? '2px rgba(8, 11, 16, 0.55)' : undefined,
          transform: `translate3d(${jitterX.toFixed(1)}px, ${floatY.toFixed(1)}px, 0) rotate(${(rot + floatRot).toFixed(2)}deg) scale(${pop.toFixed(3)})`,
          userSelect: 'none',
        }}
      >
        {char}
      </span>
    );
  };

  // 左右避让人脸中心：16:9 左(110..560) 右(1260..1580); 9:16 上方左右分列
  const leftPositions = isPortrait
    ? [
        { x: 76, y: 170, rot: -6, scale: 1.0 },
        { x: 265, y: 210, rot: 4, scale: 1.05 },
        { x: 455, y: 185, rot: -3, scale: 0.98 },
      ]
    : [
        { x: 120, y: 112, rot: -6, scale: 1.02 },
        { x: 458, y: 84, rot: 4, scale: 1.06 },
        { x: 165, y: 345, rot: -4, scale: 0.95 },
      ];

  const rightPositions = isPortrait
    ? [
        { x: 645, y: 185, rot: -5, scale: 1.03 },
        { x: 830, y: 235, rot: 6, scale: 1.07 },
        { x: 710, y: 390, rot: -3, scale: 0.96 },
      ]
    : [
        { x: 1265, y: 112, rot: -5, scale: 1.04 },
        { x: 1552, y: 192, rot: 6, scale: 1.06 },
        { x: 1365, y: 400, rot: 4, scale: 0.95 },
      ];

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {leftChars.slice(0, 3).map((ch, i) => {
        const pos = leftPositions[i] ?? leftPositions[leftPositions.length - 1];
        return renderChar(ch, i, pos.x, pos.y, pos.rot, pos.scale, i === 0 ? theme.ink : leftColor);
      })}
      {rightChars.slice(0, 3).map((ch, i) => {
        const pos = rightPositions[i] ?? rightPositions[rightPositions.length - 1];
        return renderChar(ch, i + leftChars.length, pos.x, pos.y, pos.rot, pos.scale, rightColor);
      })}
      {params.subLabel ? (
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 68 : 128,
            top: isPortrait ? 132 : 68,
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: 3,
            color: theme.sub,
            opacity: easeOut(t, 0.14, 0.3),
          }}
        >
          {params.subLabel}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<BehindKineticTitleParams> = {
  ...(meta as EffectDef<BehindKineticTitleParams>),
  defaults,
  controls: [
    { key: 'leftWord', label: '左侧大字 (1-3字)', type: 'text' },
    { key: 'rightWord', label: '右侧大字 (1-3字)', type: 'text' },
    { key: 'subLabel', label: '顶部英文小标', type: 'text' },
    {
      key: 'accentLeft',
      label: '左侧强调色',
      type: 'select',
      options: [
        { label: '薄荷青', value: 'cyan' },
        { label: '霓虹冰青', value: 'sky' },
        { label: '琥珀金', value: 'amber' },
        { label: '警示红', value: 'red' },
      ],
    },
    {
      key: 'accentRight',
      label: '右侧强调色',
      type: 'select',
      options: [
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '霓虹冰青', value: 'sky' },
        { label: '警示红', value: 'red' },
      ],
    },
    { key: 'fontSize', label: '基准字号', type: 'range', min: 130, max: 260, step: 4, unit: 'px' },
    { key: 'shake', label: '微震强调模式', type: 'toggle' },
  ],
  Component,
};

export default effectDef;
