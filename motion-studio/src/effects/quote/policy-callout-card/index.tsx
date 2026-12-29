import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  HighlightText,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  monoKickerStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface PolicyCalloutCardParams {
  kicker: string;
  badgeText: string;
  body: string;
  tags: string;
  position: string;
  accent: string;
}

const defaults: PolicyCalloutCardParams = {
  kicker: 'OFFICIAL DOC · 官方补充说明',
  badgeText: 'HIGHER RATE',
  body: '由*自定义 Agent*（包括 `.agents/agents/*` 下的自定义 Agent、*插件 Agent* 及其*子 Agent*）运行的对话，将作为*自定义 Agent 请求*按*更高的费率*计费。',
  tags: '.agents/agents/* | 插件 Agent | 自定义子 Agent',
  position: 'left',
  accent: 'amber',
};

function renderInlineRichText(text: string, accent: string, themeInk: string, codeBg: string, codeBorder: string) {
  // Split by `code` spans first, then render *highlight* inside each non-code chunk
  const parts = (text || '').split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          style={{
            display: 'inline-block',
            margin: '0 4px',
            padding: '1px 8px',
            borderRadius: 6,
            background: codeBg,
            border: `1px solid ${codeBorder}`,
            fontFamily: FONT_MONO,
            fontSize: '0.86em',
            fontWeight: 800,
            color: accent,
            verticalAlign: 'baseline',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return (
      <span key={idx} style={{ color: themeInk }}>
        <HighlightText text={part} accentColor={accent} />
      </span>
    );
  });
}

const Component: React.FC<EffectRenderProps<PolicyCalloutCardParams>> = ({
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

  const cardIn = easeOut(t, 0, 0.34);
  const bodyIn = easeOut(t, 0.14, 0.36);
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 620);

  const tagItems = (params.tags || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule
          t={t}
          ampY={4.5}
          ampX={1.2}
          period={4.2}
          enabled={theme.floatingEnabled}
          ampScale={theme.floatingAmpScale}
        >
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: isPortrait ? '22px 24px' : '22px 26px',
              borderLeft: `4px solid ${accent}`,
              borderColor: `${accent}66`,
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 18}px, 0)`,
            }}
          >
            {/* 顶部栏：Kicker + 警示徽章 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span style={monoKickerStyle(accent)}>{params.kicker}</span>
              {params.badgeText ? (
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: `${accent}24`,
                    border: `1px solid ${accent}88`,
                    fontFamily: FONT_MONO,
                    fontSize: 11,
                    fontWeight: 900,
                    letterSpacing: 1,
                    color: accent,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {params.badgeText}
                </span>
              ) : null}
            </div>

            {/* 补充说明正文 */}
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SANS,
                fontSize: isPortrait ? 23 : 22,
                fontWeight: 800,
                lineHeight: 1.52,
                color: theme.ink,
                opacity: bodyIn,
                transform: `translate3d(0, ${(1 - bodyIn) * 12}px, 0)`,
              }}
            >
              {renderInlineRichText(
                params.body,
                accent,
                theme.ink,
                theme.surface2,
                `${accent}55`
              )}
            </div>

            {/* 底部适用范围标签 */}
            {tagItems.length > 0 ? (
              <div
                style={{
                  marginTop: 16,
                  paddingTop: 12,
                  borderTop: `1px solid ${theme.border}`,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                {tagItems.map((tag, idx) => {
                  const tp = easeOut(t, 0.28 + idx * 0.14, 0.28);
                  return (
                    <span
                      key={`${tag}-${idx}`}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 8,
                        background: theme.surface2,
                        border: `1px solid ${accent}44`,
                        fontFamily: FONT_MONO,
                        fontSize: 12,
                        fontWeight: 700,
                        color: theme.ink,
                        opacity: tp,
                        transform: `translate3d(0, ${(1 - tp) * 8}px, 0)`,
                      }}
                    >
                      {tag}
                    </span>
                  );
                })}
              </div>
            ) : null}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<PolicyCalloutCardParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'kicker', label: '顶部英文小标', type: 'text' },
    { key: 'badgeText', label: '右上角徽章', type: 'text' },
    {
      key: 'body',
      label: '补充原文正文',
      type: 'textarea',
      rows: 3,
      help: '支持 *高亮* 与 `等宽代码` 语法',
    },
    {
      key: 'tags',
      label: '底部范围标签（| 分隔）',
      type: 'text',
    },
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
      label: '高亮色',
      type: 'select',
      options: [
        { label: '琥珀金', value: 'amber' },
        { label: '警示红', value: 'red' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
