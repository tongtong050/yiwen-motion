import React from 'react';
import { Bookmark, Quote } from 'lucide-react';
import { AbsoluteFill } from 'remotion';
import { parseHighlightSegments } from '../../../core/srt';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  HighlightText,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  stepTime,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface QuoteEvidenceParams {
  quote: string;
  author: string;
  position: string;
  accent: string;
}

const defaults: QuoteEvidenceParams = {
  quote: '真正决定内容产能上限的\n不是你会多少个炫技特效\n而是你能不能*三分钟改完并上线*',
  author: 'SOURCE · EDITORIAL NOTES · 2026',
  position: 'left',
  accent: 'auto',
};

const Component: React.FC<EffectRenderProps<QuoteEvidenceParams>> = ({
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
  const variant = theme.surfaceVariant ?? 'glass';
  const isClipping = variant === 'clipping';
  const isPaper = variant === 'paper';
  const titleFont = theme.fontDisplay ?? FONT_SANS;

  const animT = isClipping ? stepTime(t, 12) : t;
  const cardIn = isClipping ? (t >= 0.02 ? 1 : 0) : easeOut(t, 0, 0.34);
  const lines = (params.quote || '').split('\n').filter(Boolean);
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 700);
  const shell = cardShellStyle(theme, accent);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={5} ampX={1.2} period={4.2}>
          <div
            style={{
              ...shell,
              position: 'relative',
              padding: isPaper ? '34px 40px' : '28px 34px',
              borderLeft: variant === 'brutalist' ? shell.border : `5px solid ${accent}`,
              opacity: cardIn,
              transform: isClipping ? 'rotate(-0.6deg)' : `translate3d(0, ${(1 - cardIn) * 20}px, 0)`,
            }}
          >
            {/* Vox clipping 模式：右上角半透明纸胶带贴片 */}
            {isClipping ? (
              <div
                style={{
                  position: 'absolute',
                  top: -12,
                  right: 36,
                  width: 92,
                  height: 24,
                  background: 'rgba(235, 226, 198, 0.74)',
                  border: '1px solid rgba(23,23,22,0.12)',
                  transform: 'rotate(7deg)',
                  boxShadow: '0 2px 6px rgba(23,23,22,0.12)',
                }}
              />
            ) : null}

            <div style={{ marginBottom: 14, color: accent, opacity: 0.85, display: 'flex', alignItems: 'center' }}>
              <Quote size={28} strokeWidth={2.2} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: isPaper ? 14 : 10 }}>
              {lines.map((ln, idx) => {
                const p = easeOut(animT, 0.08 + idx * 0.24, 0.32);
                const sweepP = easeOut(animT, 0.28 + idx * 0.25, 0.48);
                return (
                  <div
                    key={idx}
                    style={{
                      fontFamily: titleFont,
                      fontSize: isPortrait ? 30 : isPaper ? 36 : 32,
                      fontWeight: isPaper ? 700 : 900,
                      lineHeight: isPaper ? 1.42 : 1.32,
                      color: theme.ink,
                      opacity: isClipping ? 1 : p,
                      transform: isClipping ? 'none' : `translate3d(0, ${(1 - p) * 14}px, 0)`,
                    }}
                  >
                    {isClipping ? (
                      parseHighlightSegments(ln).map((seg, sIdx) =>
                        seg.highlight ? (
                          <span
                            key={sIdx}
                            style={{
                              position: 'relative',
                              display: 'inline-block',
                              padding: '0 6px',
                              color: '#171716',
                              background: `linear-gradient(90deg, rgba(218, 207, 8, 0.88) ${(sweepP * 100).toFixed(0)}%, transparent ${(sweepP * 100).toFixed(0)}%)`,
                            }}
                          >
                            {seg.text}
                          </span>
                        ) : (
                          <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                        )
                      )
                    ) : (
                      <HighlightText text={ln} accentColor={accent} />
                    )}
                  </div>
                );
              })}
            </div>

            {params.author ? (
              <div
                style={{
                  marginTop: 22,
                  paddingTop: 12,
                  borderTop: `1px solid ${theme.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 1.1,
                  color: isClipping ? '#EEEDED' : theme.sub,
                  background: isClipping ? '#171716' : 'transparent',
                  padding: isClipping ? '5px 10px' : '12px 0 0 0',
                  width: isClipping ? 'fit-content' : undefined,
                  opacity: easeOut(animT, 0.32, 0.28),
                }}
              >
                <Bookmark size={13} strokeWidth={2.2} color={isClipping ? theme.amber : accent} />
                <span>{params.author}</span>
              </div>
            ) : null}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<QuoteEvidenceParams> = {
  ...(meta as EffectDef<QuoteEvidenceParams>),
  defaults,
  controls: [
    {
      key: 'quote',
      label: '引用正文',
      type: 'textarea',
      rows: 3,
      help: '支持多行逐行揭示；*关键词* 可点亮重点',
    },
    { key: 'author', label: '出处署名 (SOURCE)', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '左侧', value: 'left' },
        { label: '右侧', value: 'right' },
        { label: '居中', value: 'center' },
      ],
    },
    {
      key: 'accent',
      label: '强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
