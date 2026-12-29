import React from 'react';
import { Check, X } from 'lucide-react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface VersusSplitParams {
  aKicker: string;
  aTitle: string;
  aDesc: string;
  bKicker: string;
  bTitle: string;
  bDesc: string;
  winner: 'a' | 'b' | 'none';
  position: string;
}

const defaults: VersusSplitParams = {
  aKicker: 'OPTION A · OLD',
  aTitle: '纯手动逐帧改代码',
  aDesc: '微调字号、位置都要等重新构建导出，试错成本高',
  bKicker: 'OPTION B · NEW',
  bTitle: '编辑台微调 + AI 编排',
  bDesc: '大结构交给 AI，细节自己在编辑台秒级拖拽搞定',
  winner: 'b',
  position: 'center',
};

const Component: React.FC<EffectRenderProps<VersusSplitParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const variant = theme.surfaceVariant ?? 'glass';
  const isBrutalist = variant === 'brutalist';
  const isHardEdge = isBrutalist || variant === 'clipping';

  const leftIn = easeOut(t, 0.05, 0.34);
  const vsIn = easeOut(t, 0.18, 0.26);
  const rightIn = easeOut(t, 0.24, 0.34);

  const winA = params.winner === 'a';
  const winB = params.winner === 'b';
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 880);
  const titleFont = theme.fontDisplay ?? FONT_SANS;

  const renderSide = (
    kicker: string,
    title: string,
    desc: string,
    isWinner: boolean,
    isLoser: boolean,
    prog: number,
    slideDir: number
  ) => {
    const baseShell = cardShellStyle(theme, accentColor);
    const sideOverride: React.CSSProperties = isBrutalist
      ? isWinner
        ? {
            border: `4px solid ${accentColor}`,
            boxShadow: `10px 10px 0 ${accentColor}`,
            background: theme.surface,
          }
        : {
            border: '3px solid #4A4A4A',
            boxShadow: '7px 7px 0 #000000',
            background: '#161616',
          }
      : isWinner
      ? {
          borderColor: accentColor,
          boxShadow:
            variant === 'clean' || variant === 'paper' || variant === 'clipping'
              ? baseShell.boxShadow
              : `${baseShell.boxShadow ?? ''}, 0 0 28px ${accentColor}30`,
        }
      : {
          borderColor: theme.border,
        };

    return (
      <div
        style={{
          ...baseShell,
          ...sideOverride,
          flex: 1,
          padding: isBrutalist ? '28px 30px' : '26px 28px',
          opacity: prog * (isLoser ? (isBrutalist ? 0.78 : 0.72) : 1),
          transform: `translate3d(${((1 - prog) * slideDir * 36).toFixed(1)}px, 0, 0)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: 1.6,
              color: isWinner ? accentColor : theme.sub,
            }}
          >
            {kicker}
          </span>
          {isWinner ? (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: isHardEdge ? '4px 10px' : '3px 10px',
                borderRadius: isHardEdge ? 2 : 999,
                background: accentColor,
                color: '#0e1318',
                fontFamily: FONT_MONO,
                fontSize: 12,
                fontWeight: 900,
                boxShadow: isBrutalist ? '3px 3px 0 #000000' : undefined,
              }}
            >
              <Check size={13} strokeWidth={3} />
              WINNER
            </span>
          ) : isLoser ? (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
                borderRadius: isHardEdge ? 2 : 999,
                background: theme.surface2,
                border: `1.5px solid ${theme.border}`,
                color: theme.sub,
              }}
            >
              <X size={13} strokeWidth={2.6} />
            </span>
          ) : null}
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: titleFont,
            fontSize: isBrutalist ? 32 : 28,
            fontWeight: 900,
            lineHeight: 1.2,
            color: theme.ink,
            letterSpacing: isBrutalist ? -0.5 : 0,
          }}
        >
          {title}
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 18, lineHeight: 1.5, color: theme.sub }}>
          {desc}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={5} ampX={1.2} period={4.2}>
          <div
            style={{
              display: 'flex',
              flexDirection: isPortrait ? 'column' : 'row',
              alignItems: 'stretch',
              gap: isBrutalist ? 22 : 18,
              position: 'relative',
            }}
          >
            {renderSide(params.aKicker, params.aTitle, params.aDesc, winA, winB, leftIn, -1)}
            <div
              style={{
                alignSelf: 'center',
                width: isBrutalist ? 60 : 54,
                height: isBrutalist ? 60 : 54,
                borderRadius: isHardEdge ? 4 : '50%',
                background: isBrutalist ? accentColor : theme.surface2,
                border: isBrutalist ? '3px solid #FFFFFF' : `2px solid ${accentColor}`,
                boxShadow: isBrutalist ? '5px 5px 0 #000000' : undefined,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontWeight: 900,
                fontSize: isBrutalist ? 20 : 18,
                color: isBrutalist ? '#111111' : accentColor,
                flexShrink: 0,
                opacity: vsIn,
                transform: `scale(${(0.5 + 0.5 * vsIn).toFixed(3)})`,
              }}
            >
              VS
            </div>
            {renderSide(params.bKicker, params.bTitle, params.bDesc, winB, winA, rightIn, 1)}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<VersusSplitParams> = {
  ...(meta as EffectDef<VersusSplitParams>),
  defaults,
  controls: [
    { key: 'aKicker', label: 'A 侧英文标', type: 'text' },
    { key: 'aTitle', label: 'A 侧标题', type: 'text' },
    { key: 'aDesc', label: 'A 侧说明', type: 'textarea', rows: 2 },
    { key: 'bKicker', label: 'B 侧英文标', type: 'text' },
    { key: 'bTitle', label: 'B 侧标题', type: 'text' },
    { key: 'bDesc', label: 'B 侧说明', type: 'textarea', rows: 2 },
    {
      key: 'winner',
      label: '高亮胜出方',
      type: 'select',
      options: [
        { label: 'B 侧胜出', value: 'b' },
        { label: 'A 侧胜出', value: 'a' },
        { label: '双方平级', value: 'none' },
      ],
    },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '居中', value: 'center' },
        { label: '左侧', value: 'left' },
        { label: '右侧', value: 'right' },
      ],
    },
  ],
  Component,
};

export default effectDef;
