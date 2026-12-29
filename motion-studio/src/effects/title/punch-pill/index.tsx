import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  HighlightText,
  cardShellStyle,
  easeOut,
  getAnchoredBoxStyle,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface PunchPillParams {
  kicker: string;
  text: string;
  position: string;
  accent: string;
}

const defaults: PunchPillParams = {
  kicker: 'KEY TAKEAWAY',
  text: '细节自己拖，重活交给 *AI*',
  position: 'right',
  accent: 'auto',
};

const Component: React.FC<EffectRenderProps<PunchPillParams>> = ({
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
  const p = easeOut(t, 0, 0.3);
  const sc = slamScale(t, 0);
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 560);

  const variant = theme.surfaceVariant ?? 'glass';
  const isHard = variant === 'brutalist' || variant === 'clipping';

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div style={boxStyle}>
        <FloatingModule t={t} theme={theme} ampY={5} ampX={1.5} period={3.8}>
          <div
            style={{
              ...cardShellStyle(theme, accent),
              display: 'inline-flex',
              flexDirection: 'column',
              gap: 6,
              padding: isHard ? '20px 30px' : '18px 28px',
              borderRadius: isHard ? 4 : variant === 'collage' ? 6 : 999,
              opacity: p,
              transform: `scale(${sc.toFixed(3)})`,
            }}
          >
            {params.kicker ? (
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: 2,
                  color: accent,
                }}
              >
                {params.kicker}
              </span>
            ) : null}
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: isPortrait ? 30 : 32,
                fontWeight: 900,
                color: theme.ink,
                whiteSpace: 'nowrap',
              }}
            >
              <HighlightText text={params.text} accentColor={accent} />
            </span>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<PunchPillParams> = {
  ...(meta as EffectDef<PunchPillParams>),
  defaults,
  controls: [
    { key: 'kicker', label: '英文小签', type: 'text' },
    { key: 'text', label: '金句内容', type: 'text' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '右侧', value: 'right' },
        { label: '左侧', value: 'left' },
        { label: '底部居中', value: 'bottom' },
        { label: '顶部右侧', value: 'top-right' },
      ],
    },
    {
      key: 'accent',
      label: '边框高亮色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '翠绿', value: 'green' },
        { label: '警示红', value: 'red' },
      ],
    },
  ],
  Component,
};

export default effectDef;
