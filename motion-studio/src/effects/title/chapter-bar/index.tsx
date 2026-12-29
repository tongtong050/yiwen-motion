import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { clamp01, useStageMetrics } from '../../shared/primitives';

export interface ChapterBarParams {
  chapters: string;
  showProgress: boolean;
  accent: string;
}

const defaults: ChapterBarParams = {
  chapters: '01 开篇痛点 0 | 02 核心数据 8 | 03 对比分析 16 | 04 实战总结 24',
  showProgress: true,
  accent: 'cyan',
};

function parseChapters(raw: string): { label: string; at: number }[] {
  return (raw || '')
    .split('|')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const m = chunk.match(/^(.*?)\s+(\d+(?:\.\d+)?)$/);
      if (m) return { label: m[1].trim(), at: Number(m[2]) };
      return { label: chunk, at: 0 };
    });
}

function formatMmSs(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

const Component: React.FC<EffectRenderProps<ChapterBarParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const t = frame / fps;
  const totalSec = Math.max(0.1, durationInFrames / fps);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);
  const items = parseChapters(params.chapters);

  let activeIdx = 0;
  for (let i = 0; i < items.length; i++) {
    if (t >= items[i].at) activeIdx = i;
  }

  const segments = items.map((item, i) => {
    const segStart = item.at;
    const segEnd = i < items.length - 1 ? items[i + 1].at : totalSec;
    const segDur = Math.max(0.5, segEnd - segStart);
    const isActive = i === activeIdx;
    const isPast = i < activeIdx;
    const segProgress = isPast ? 1 : isActive ? clamp01((t - segStart) / segDur) : 0;
    return { item, idx: i, segDur, isActive, isPast, segProgress };
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 28 : 56,
          right: isPortrait ? 28 : 56,
          top: isPortrait ? 44 : 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: isPortrait ? 8 : 12,
          padding: isPortrait ? '8px 12px' : '8px 16px',
          borderRadius: 14,
          background: theme.glassBg,
          border: `1px solid ${theme.borderStrong}`,
          backdropFilter: 'blur(10px)',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            flex: 1,
            minWidth: 0,
            gap: isPortrait ? 4 : 6,
          }}
        >
          {segments.map(({ item, idx, segDur, isActive, isPast, segProgress }) => (
            <div
              key={`${item.label}-${idx}`}
              style={{
                position: 'relative',
                flex: isPortrait ? '1 1 0' : `${segDur} 1 0`,
                minWidth: isPortrait ? 0 : items.length <= 6 ? 124 : 122,
                display: 'flex',
                alignItems: 'center',
                gap: isPortrait ? 4 : 7,
                padding: isPortrait ? '5px 6px' : '6px 10px',
                borderRadius: 9,
                background: isActive
                  ? theme.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(15,23,42,0.05)'
                  : theme.isDark
                    ? 'rgba(255,255,255,0.025)'
                    : 'rgba(15,23,42,0.025)',
                border: `1px solid ${isActive ? `${accent}88` : theme.border}`,
                overflow: 'hidden',
                boxSizing: 'border-box',
              }}
            >
              {params.showProgress && segProgress > 0 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${(segProgress * 100).toFixed(2)}%`,
                    background: isActive
                      ? `linear-gradient(90deg, ${accent}1F 0%, ${accent}3D 90%, ${accent}66 100%)`
                      : theme.isDark
                        ? 'rgba(255,255,255,0.045)'
                        : 'rgba(15,23,42,0.04)',
                    pointerEvents: 'none',
                  }}
                />
              ) : null}

              <span
                style={{
                  position: 'relative',
                  zIndex: 1,
                  width: isPortrait ? 5 : 7,
                  height: isPortrait ? 5 : 7,
                  borderRadius: '50%',
                  flexShrink: 0,
                  background: isActive ? accent : isPast ? theme.ink : theme.sub,
                  boxShadow: isActive ? `0 0 10px ${accent}` : 'none',
                  opacity: isActive ? 1 : isPast ? 0.72 : 0.35,
                }}
              />
              <span
                style={{
                  position: 'relative',
                  zIndex: 1,
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? (items.length > 5 ? 13 : 14) : 15,
                  fontWeight: isActive ? 900 : 600,
                  color: isActive ? accent : isPast ? theme.ink : theme.sub,
                  opacity: isActive ? 1 : isPast ? 0.78 : 0.48,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  minWidth: 0,
                }}
              >
                {item.label}
              </span>

              {params.showProgress && segProgress > 0 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    bottom: 0,
                    height: 3,
                    width: `${(segProgress * 100).toFixed(2)}%`,
                    background: isActive ? accent : `${accent}66`,
                    boxShadow: isActive ? `0 0 8px ${accent}` : 'none',
                    pointerEvents: 'none',
                  }}
                />
              ) : null}
            </div>
          ))}
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontVariantNumeric: 'tabular-nums',
            fontSize: isPortrait ? 12 : 13,
            fontWeight: 700,
            color: theme.sub,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {formatMmSs(t)} / {formatMmSs(totalSec)}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<ChapterBarParams> = {
  ...(meta as EffectDef<ChapterBarParams>),
  defaults,
  controls: [
    {
      key: 'chapters',
      label: '章节时间表',
      type: 'textarea',
      rows: 2,
      help: '格式：章名 起始秒 | 章名 起始秒',
    },
    { key: 'showProgress', label: '显示底部进度线', type: 'toggle' },
    {
      key: 'accent',
      label: '高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
        { label: '琥珀金', value: 'amber' },
      ],
    },
  ],
  Component,
};

export default effectDef;
