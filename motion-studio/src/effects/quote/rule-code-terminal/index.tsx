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
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface RuleCodeTerminalParams {
  filename: string;
  badgeText: string;
  codeLines: string;
  footerStatus: string;
  position: string;
  accent: string;
}

const defaults: RuleCodeTerminalParams = {
  filename: 'user_global.md',
  badgeText: '可直接复制保存',
  codeLines:
    '### 1. 全局回复语言\n*引导思考推理链（Thinking）、方案规划*\n*工具摘要与回复全程使用简体中文。*\n\n// 零插件侵入 · 不怕反重力高频更新',
  footerStatus: '✓ 官方原生规则生效 · AI 绝不突然蹦英文',
  position: 'left',
  accent: 'cyan',
};

const Component: React.FC<EffectRenderProps<RuleCodeTerminalParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const cardIn = easeOut(t, 0, 0.34);
  const lines = (params.codeLines || '').split('\n');
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 700);

  // 按时间逐字揭露文本（保留 * 高亮标记完整性）
  const plainJoined = lines.map((l) => l.replace(/\*/g, '')).join('\n');
  const totalChars = Math.max(1, plainJoined.length);
  const typeEnd = Math.min(totalSec * 0.62, 3.6);
  const revealedTotal = Math.round(
    easeOut(t, 0.25, Math.max(0.8, typeEnd)) * totalChars
  );
  const cursorBlink = Math.sin(t * 9) > 0;

  let accChars = 0;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule
          t={t}
          ampY={5}
          ampX={1.2}
          period={4.3}
          enabled={theme.floatingEnabled}
          ampScale={theme.floatingAmpScale}
        >
          <div
            style={{
              ...cardShellStyle(theme, accent),
              borderColor: `${accent}66`,
              overflow: 'hidden',
              opacity: cardIn,
              transform: `translate3d(0, ${(1 - cardIn) * 20}px, 0)`,
            }}
          >
            {/* 终端顶栏 */}
            <div
              style={{
                height: 46,
                padding: '0 18px',
                background: theme.isDark ? '#181C24' : '#E8ECEF',
                borderBottom: `1px solid ${theme.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#F87171' }} />
                <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#FBBF24' }} />
                <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#34D399' }} />
                <span
                  style={{
                    marginLeft: 10,
                    fontFamily: FONT_MONO,
                    fontSize: 14,
                    fontWeight: 800,
                    color: theme.ink,
                  }}
                >
                  {params.filename}
                </span>
              </div>

              {params.badgeText ? (
                <span
                  style={{
                    padding: '4px 12px',
                    borderRadius: 8,
                    background: `${theme.amber}22`,
                    border: `1px solid ${theme.amber}88`,
                    fontFamily: FONT_SANS,
                    fontSize: 12,
                    fontWeight: 800,
                    color: theme.amber,
                  }}
                >
                  {params.badgeText}
                </span>
              ) : null}
            </div>

            {/* 代码正文区 */}
            <div
              style={{
                padding: '22px 26px',
                background: theme.isDark ? 'rgba(13, 16, 23, 0.92)' : theme.surface,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {lines.map((rawLine, idx) => {
                const clean = rawLine.replace(/\*/g, '');
                const lineStart = accChars;
                accChars += clean.length + 1;

                const visLen = Math.max(0, Math.min(clean.length, revealedTotal - lineStart));
                const isDone = revealedTotal >= lineStart + clean.length;
                const isActiveLine = revealedTotal >= lineStart && !isDone;
                const isHeading = clean.startsWith('#');
                const isComment = clean.startsWith('//');

                // 完全打完当前行则使用 HighlightText 渲染强调色；打字中逐字显示
                const content = isDone ? (
                  <HighlightText text={rawLine} accentColor={accent} glow={theme.isDark} />
                ) : (
                  clean.slice(0, visLen)
                );

                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 16,
                      minHeight: 28,
                      fontFamily: isHeading || isComment ? FONT_MONO : FONT_SANS,
                      fontSize: isHeading ? 21 : isComment ? 17 : isPortrait ? 22 : 24,
                      fontWeight: isHeading ? 900 : isComment ? 600 : 800,
                      lineHeight: 1.4,
                      color: isHeading ? theme.amber : isComment ? theme.sub : theme.ink,
                    }}
                  >
                    <span
                      style={{
                        width: 24,
                        textAlign: 'right',
                        fontFamily: FONT_MONO,
                        fontSize: 13,
                        color: theme.sub,
                        opacity: 0.55,
                        userSelect: 'none',
                        flexShrink: 0,
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span>
                      {content}
                      {isActiveLine && cursorBlink ? (
                        <span style={{ color: accent, fontFamily: FONT_MONO }}>▌</span>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 底部状态条 */}
            {params.footerStatus ? (
              <div
                style={{
                  padding: '12px 24px',
                  background: `${theme.green}16`,
                  borderTop: `1px solid ${theme.green}44`,
                  fontFamily: FONT_SANS,
                  fontSize: 16,
                  fontWeight: 800,
                  color: theme.green,
                  opacity: easeOut(t, 0.9, 0.35),
                }}
              >
                {params.footerStatus}
              </div>
            ) : null}
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<RuleCodeTerminalParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'filename', label: '终端文件名', type: 'text' },
    { key: 'badgeText', label: '右上角提示标', type: 'text' },
    {
      key: 'codeLines',
      label: '代码/规则内容',
      type: 'textarea',
      rows: 5,
      help: '支持多行；用 *关键词* 包裹高亮文字',
    },
    { key: 'footerStatus', label: '底栏校验状态', type: 'text' },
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
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '冰青', value: 'sky' },
        { label: '翠绿', value: 'green' },
      ],
    },
  ],
  Component,
};

export default effectDef;
