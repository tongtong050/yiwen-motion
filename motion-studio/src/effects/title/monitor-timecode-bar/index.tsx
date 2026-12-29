import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { clamp01, useStageMetrics } from '../../shared/primitives';

export interface MonitorTimecodeBarParams {
  prefix: string;
  chapters: string;
  startOffsetSec: number;
  showRec: boolean;
  accent: string;
}

const defaults: MonitorTimecodeBarParams = {
  prefix: '视觉档案',
  chapters: '开篇引入 0 | 核心框架 3 | 专业词典 6 | 风格沉淀 9',
  startOffsetSec: 0,
  showRec: true,
  accent: 'amber',
};

interface ChapterItem {
  label: string;
  at: number;
}

function parseChapters(raw: string): ChapterItem[] {
  const items = (raw || '')
    .split('|')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const m = chunk.match(/^(.*?)\s+(\d+(?:\.\d+)?)$/);
      if (m) return { label: m[1].trim(), at: Number(m[2]) };
      return { label: chunk, at: 0 };
    });
  return items.length > 0 ? items : [{ label: '主段落', at: 0 }];
}

function formatSmpteTimecode(totalFrames: number, fps: number): string {
  const safeFps = Math.max(1, Math.round(fps || 30));
  const fInt = Math.max(0, Math.floor(totalFrames));
  const ff = fInt % safeFps;
  const totalSec = Math.floor(fInt / safeFps);
  const ss = totalSec % 60;
  const mm = Math.floor(totalSec / 60) % 60;
  const hh = Math.floor(totalSec / 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
}

const Component: React.FC<EffectRenderProps<MonitorTimecodeBarParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const t = frame / (fps || 30);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);
  const items = parseChapters(params.chapters);
  const totalSec = durationInFrames / (fps || 30);

  let activeIdx = 0;
  for (let i = 0; i < items.length; i++) {
    if (t >= items[i].at) activeIdx = i;
  }

  const offsetFrames = Math.round((Number(params.startOffsetSec) || 0) * (fps || 30));
  const timecode = formatSmpteTimecode(frame + offsetFrames, fps);
  const recPulse = 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(t * 4.2));

  const barBg = theme.isDark ? 'rgba(9, 11, 15, 0.90)' : 'rgba(248, 250, 252, 0.92)';
  const slotBg = theme.isDark ? 'rgba(22, 26, 34, 0.85)' : 'rgba(226, 232, 240, 0.72)';

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 20 : 28,
          right: isPortrait ? 20 : 28,
          top: isPortrait ? 28 : 14,
          height: isPortrait ? 52 : 46,
          padding: isPortrait ? '0 12px' : '0 18px',
          borderRadius: 10,
          background: barBg,
          border: `1px solid ${theme.borderStrong}`,
          backdropFilter: 'blur(12px)',
          boxShadow: theme.isDark
            ? '0 10px 28px rgba(0, 0, 0, 0.55)'
            : '0 8px 22px rgba(15, 23, 42, 0.12)',
          display: 'flex',
          alignItems: 'center',
          gap: isPortrait ? 10 : 16,
          boxSizing: 'border-box',
        }}
      >
        {/* 左侧主题标头 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexShrink: 0,
            fontFamily: FONT_MONO,
            fontSize: isPortrait ? 13 : 14,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: theme.ink,
          }}
        >
          <span style={{ color: accent }}>//</span>
          <span>{params.prefix || '视觉档案'}</span>
        </div>

        {/* 中部等宽分段章节槽 */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: isPortrait ? 6 : 8,
            minWidth: 0,
          }}
        >
          {items.map((item, idx) => {
            const isPast = idx < activeIdx;
            const isActive = idx === activeIdx;
            const segStart = item.at;
            const segEnd = idx + 1 < items.length ? Math.max(segStart + 0.2, items[idx + 1].at) : Math.max(segStart + 0.5, totalSec);
            const segFill = isPast ? 1 : isActive ? clamp01((t - segStart) / (segEnd - segStart)) : 0;

            return (
              <div
                key={`${item.label}-${idx}`}
                style={{
                  position: 'relative',
                  flex: 1,
                  height: isPortrait ? 30 : 26,
                  borderRadius: 6,
                  background: slotBg,
                  border: `1px solid ${isActive ? `${accent}AA` : isPast ? `${accent}44` : theme.border}`,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 8px',
                }}
              >
                {/* 已完成 / 当前激活渐进填充条 */}
                {segFill > 0 ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${(segFill * 100).toFixed(2)}%`,
                      background: isPast
                        ? `${accent}26`
                        : `linear-gradient(90deg, ${accent}32 0%, ${accent}88 100%)`,
                    }}
                  />
                ) : null}

                {/* 当前段亮白播放游标竖线 */}
                {isActive ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `calc(${(segFill * 100).toFixed(2)}% - 1.5px)`,
                      width: 3,
                      background: '#FFFFFF',
                      boxShadow: `0 0 10px ${accent}`,
                    }}
                  />
                ) : null}

                <span
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    fontFamily: FONT_SANS,
                    fontSize: isPortrait ? 13 : 14,
                    fontWeight: isActive ? 800 : 600,
                    color: isActive ? '#FFFFFF' : isPast ? theme.ink : theme.sub,
                    opacity: isActive ? 1 : isPast ? 0.86 : 0.6,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    textShadow: isActive && !theme.isDark ? '0 1px 4px rgba(0,0,0,0.45)' : undefined,
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* 右侧 REC 呼吸点 + SMPTE 实时时间码 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexShrink: 0,
            fontFamily: FONT_MONO,
            fontSize: isPortrait ? 13 : 14,
            fontWeight: 700,
            letterSpacing: 0.8,
            color: theme.ink,
          }}
        >
          {params.showRec ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: theme.red, fontSize: 12 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: theme.red,
                  opacity: recPulse,
                  boxShadow: `0 0 10px ${theme.red}`,
                }}
              />
              REC
            </span>
          ) : null}
          <span style={{ color: theme.ink }}>{timecode}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<MonitorTimecodeBarParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'prefix', label: '左侧标头', type: 'text' },
    {
      key: 'chapters',
      label: '章节时间表',
      type: 'textarea',
      rows: 2,
      help: '格式：章名 起始秒 | 章名 起始秒',
    },
    {
      key: 'startOffsetSec',
      label: '起始时间偏移',
      type: 'range',
      min: 0,
      max: 600,
      step: 1,
      unit: 's',
    },
    { key: 'showRec', label: '显示 REC 指示灯', type: 'toggle' },
    {
      key: 'accent',
      label: '高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '珊瑚红', value: 'coral' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
