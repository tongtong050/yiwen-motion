import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface BilingualGlossaryListParams {
  countBadge: string;
  countUnit: string;
  heading: string;
  rows: string;
  staggerSec: number;
  position: string;
  accent: string;
}

const defaults: BilingualGlossaryListParams = {
  countBadge: '192',
  countUnit: '项',
  heading: '标准视觉术语',
  rows: '希区柯克变焦 :: Dolly zoom\n焦点转移 :: Rack focus\n轮廓背光 :: Rim light\n过冲回弹 :: Overshoot',
  staggerSec: 0.36,
  position: 'center',
  accent: 'cyan',
};

interface GlossaryRow {
  cn: string;
  en: string;
}

function parseGlossaryRows(raw: string): GlossaryRow[] {
  return (raw || '')
    .split(/\r?\n|\|/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf('::');
      if (idx !== -1) {
        return {
          cn: line.slice(0, idx).trim(),
          en: line.slice(idx + 2).trim(),
        };
      }
      const parts = line.split(/\s{2,}/);
      if (parts.length >= 2) {
        return { cn: parts[0].trim(), en: parts.slice(1).join(' ').trim() };
      }
      return { cn: line, en: '' };
    })
    .slice(0, 7);
}

const Component: React.FC<EffectRenderProps<BilingualGlossaryListParams>> = ({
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

  const rows = parseGlossaryRows(params.rows);
  const stagger = Number(params.staggerSec ?? 0.36);
  const headIn = easeOut(t, 0, 0.34);
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 840);

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule
          t={t}
          ampY={4}
          ampX={1.2}
          period={4.6}
          enabled={theme.floatingEnabled}
          ampScale={theme.floatingAmpScale}
        >
          <div
            style={{
              ...cardShellStyle(theme, accent),
              padding: isPortrait ? '28px 26px' : '32px 44px',
              borderColor: `${accent}55`,
              opacity: headIn,
              transform: `translate3d(0, ${(1 - headIn) * 18}px, 0)`,
            }}
          >
            {/* 顶部计数徽章 + 居中发光主标题 */}
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 68,
                paddingBottom: 20,
                borderBottom: `1px solid ${theme.border}`,
              }}
            >
              {params.countBadge ? (
                <div
                  style={{
                    position: isPortrait ? 'static' : 'absolute',
                    left: 0,
                    top: 0,
                    marginRight: isPortrait ? 14 : 0,
                    display: 'inline-flex',
                    alignItems: 'baseline',
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: isPortrait ? 38 : 48,
                      fontWeight: 900,
                      lineHeight: 1,
                      color: theme.ink,
                      textShadow: theme.isDark ? `0 0 24px ${accent}55` : undefined,
                    }}
                  >
                    {params.countBadge}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 16,
                      fontWeight: 800,
                      color: accent,
                    }}
                  >
                    {params.countUnit}
                  </span>
                </div>
              ) : null}

              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? 36 : 44,
                  fontWeight: 900,
                  color: accent,
                  letterSpacing: 1,
                  textShadow: theme.isDark ? `0 0 26px ${accent}66` : undefined,
                  textAlign: 'center',
                }}
              >
                {params.heading}
              </div>
            </div>

            {/* 对称双栏中英词条轴 */}
            <div
              style={{
                marginTop: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: isPortrait ? 14 : 16,
              }}
            >
              {rows.map((row, idx) => {
                const startT = 0.18 + idx * stagger;
                const p = easeOut(t, startT, 0.34);
                const isLatest =
                  t >= startT &&
                  (idx === rows.length - 1 || t < 0.18 + (idx + 1) * stagger);

                return (
                  <div
                    key={`${row.cn}-${idx}`}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto 1fr',
                      alignItems: 'center',
                      gap: isPortrait ? 14 : 24,
                      padding: '8px 14px',
                      borderRadius: 10,
                      background: isLatest ? `${accent}18` : 'transparent',
                      borderLeft: isLatest ? `3px solid ${accent}` : '3px solid transparent',
                      opacity: p,
                      transform: `translate3d(0, ${(1 - p) * 14}px, 0)`,
                    }}
                  >
                    <div
                      style={{
                        textAlign: 'right',
                        fontFamily: FONT_SANS,
                        fontSize: isPortrait ? 24 : 28,
                        fontWeight: 800,
                        color: theme.ink,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {row.cn}
                    </div>

                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: accent,
                        opacity: isLatest ? 1 : 0.45,
                        boxShadow: isLatest ? `0 0 10px ${accent}` : undefined,
                      }}
                    />

                    <div
                      style={{
                        textAlign: 'left',
                        fontFamily: FONT_MONO,
                        fontSize: isPortrait ? 22 : 26,
                        fontWeight: 700,
                        color: accent,
                        textShadow: theme.isDark && isLatest ? `0 0 16px ${accent}55` : undefined,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {row.en}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<BilingualGlossaryListParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'countBadge', label: '左上统计数字', type: 'text' },
    { key: 'countUnit', label: '统计单位', type: 'text' },
    { key: 'heading', label: '居中主标题', type: 'text' },
    {
      key: 'rows',
      label: '双语对照词条',
      type: 'textarea',
      rows: 4,
      help: '每行一条，格式：中文术语 :: English Term（最多 7 行）',
    },
    {
      key: 'staggerSec',
      label: '逐行错峰间隔',
      type: 'range',
      min: 0.15,
      max: 1.5,
      step: 0.05,
      unit: 's',
    },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '居中舞台', value: 'center' },
        { label: '右侧展示区', value: 'right' },
        { label: '左侧展示区', value: 'left' },
      ],
    },
    {
      key: 'accent',
      label: '高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '冰青', value: 'sky' },
        { label: '珊瑚红', value: 'coral' },
      ],
    },
  ],
  Component,
};

export default effectDef;
