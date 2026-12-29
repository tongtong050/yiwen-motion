import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  HighlightText,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface HudHeadlineParams {
  kicker: string;
  title: string;
  subtitle: string;
  position: string;
  accent: string;
  fontSize: number;
}

const defaults: HudHeadlineParams = {
  kicker: 'MOVE 01 · DISTRIBUTION',
  title: '真正决定结果的\n不是工具，是*工作流*',
  subtitle: '先建立可复用结构，再叠加 AI 效率',
  position: 'left',
  accent: 'auto',
  fontSize: 58,
};

const Component: React.FC<EffectRenderProps<HudHeadlineParams>> = ({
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

  const kickerIn = easeOut(t, 0, 0.28);
  const lineW = easeOut(t, 0.08, 0.36);
  const titleIn = easeOut(t, 0.14, 0.38);
  const subIn = easeOut(t, 0.28, 0.34);

  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 700);
  const lines = (params.title || '').split('\n');

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={5} ampX={1.5} period={4.2}>
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 20 }}>
            <div
              style={{
                width: 4,
                borderRadius: 4,
                background: accent,
                boxShadow: `0 0 18px ${accent}`,
                transform: `scaleY(${kickerIn.toFixed(3)})`,
                transformOrigin: 'top',
              }}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  ...monoKickerStyle(accent),
                  opacity: kickerIn,
                  transform: `translate3d(0, ${(1 - kickerIn) * 14}px, 0)`,
                }}
              >
                {params.kicker}
              </div>

              <div
                style={{
                  marginTop: 10,
                  height: 2,
                  width: `${Math.round(lineW * 160)}px`,
                  background: `linear-gradient(90deg, ${accent}, transparent)`,
                }}
              />

              <div
                style={{
                  marginTop: 16,
                  fontFamily: theme.fontDisplay ?? FONT_SANS,
                  fontSize: isPortrait ? Math.round((params.fontSize || 58) * 0.9) : params.fontSize || 58,
                  fontWeight: 900,
                  lineHeight: 1.18,
                  color: theme.ink,
                  opacity: titleIn,
                  transform: `translate3d(0, ${(1 - titleIn) * 20}px, 0)`,
                  textShadow: theme.isDark ? '0 8px 24px rgba(0,0,0,0.45)' : 'none',
                }}
              >
                {lines.map((ln, idx) => (
                  <div key={idx}>
                    <HighlightText text={ln} accentColor={accent} glow={theme.isDark} />
                  </div>
                ))}
              </div>

              {params.subtitle ? (
                <div
                  style={{
                    marginTop: 14,
                    fontFamily: FONT_SANS,
                    fontSize: 22,
                    fontWeight: 500,
                    color: theme.sub,
                    opacity: subIn,
                    transform: `translate3d(0, ${(1 - subIn) * 12}px, 0)`,
                  }}
                >
                  {params.subtitle}
                </div>
              ) : null}
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<HudHeadlineParams> = {
  ...(meta as EffectDef<HudHeadlineParams>),
  defaults,
  controls: [
    { key: 'kicker', label: '英文小标 (Kicker)', type: 'text' },
    {
      key: 'title',
      label: '中文主标题',
      type: 'textarea',
      rows: 3,
      help: '支持换行；用 *关键词* 包裹需要强调点亮的词',
    },
    { key: 'subtitle', label: '副说明行', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '左侧主信息区', value: 'left' },
        { label: '右侧区', value: 'right' },
        { label: '居中焦点', value: 'center' },
      ],
    },
    {
      key: 'accent',
      label: '强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
        { label: '琥珀金', value: 'amber' },
        { label: '暖陶橙', value: 'coral' },
        { label: '翠绿', value: 'green' },
        { label: '警示红', value: 'red' },
      ],
    },
    { key: 'fontSize', label: '标题字号', type: 'range', min: 38, max: 82, step: 2, unit: 'px' },
  ],
  Component,
};

export default effectDef;
