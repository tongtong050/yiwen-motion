import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  getAnchoredBoxStyle,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface CornerChapterSlateParams {
  partMeta: string;
  indexNum: string;
  title: string;
  subtitle: string;
  cardTone: string;
  dimBackdrop: boolean;
  position: string;
}

const defaults: CornerChapterSlateParams = {
  partMeta: 'PART 01 / 03',
  indexNum: '01',
  title: '建立审美坐标系',
  subtitle: '从零散素材走向结构化图鉴',
  cardTone: 'coral',
  dimBackdrop: true,
  position: 'center',
};

function resolveSlatePalette(tone: string, themeAccent: string, themeAmber: string, themeCyan: string, themeCoral: string) {
  if (tone === 'mint') {
    return {
      bg: `linear-gradient(135deg, #4CE2C8 0%, ${themeCyan} 55%, #22B29A 100%)`,
      corner: themeAmber,
      ink: '#11151C',
      subInk: 'rgba(17, 21, 28, 0.72)',
      glow: themeCyan,
    };
  }
  if (tone === 'amber') {
    return {
      bg: `linear-gradient(135deg, #FAD05A 0%, ${themeAmber} 55%, #DC9A18 100%)`,
      corner: '#11151C',
      ink: '#11151C',
      subInk: 'rgba(17, 21, 28, 0.72)',
      glow: themeAmber,
    };
  }
  if (tone === 'theme') {
    return {
      bg: `linear-gradient(135deg, ${themeAccent} 0%, ${themeAccent}DD 100%)`,
      corner: '#FFFFFF',
      ink: '#101319',
      subInk: 'rgba(16, 19, 25, 0.75)',
      glow: themeAccent,
    };
  }
  return {
    bg: `linear-gradient(135deg, #FF7597 0%, ${themeCoral} 52%, #DE486F 100%)`,
    corner: themeAmber,
    ink: '#12151C',
    subInk: 'rgba(18, 21, 28, 0.72)',
    glow: themeCoral,
  };
}

const Component: React.FC<EffectRenderProps<CornerChapterSlateParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const palette = resolveSlatePalette(
    params.cardTone || 'coral',
    accentColor,
    theme.amber,
    theme.cyan,
    theme.coral
  );

  const cardIn = easeOut(t, 0, 0.32);
  const scaleIn = slamScale(t, 0.02);
  const titleText = params.title || '建立审美坐标系';
  const chars = Array.from(titleText);
  const boxStyle = getAnchoredBoxStyle(params.position, isPortrait, 860);
  const cardHeight = isPortrait ? 520 : 480;
  const cornerSize = isPortrait ? 34 : 38;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {/* 可选压暗背板聚焦中心卡片 */}
      {params.dimBackdrop ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: theme.isDark
              ? `rgba(7, 9, 13, ${(cardIn * 0.56).toFixed(3)})`
              : `rgba(15, 23, 42, ${(cardIn * 0.24).toFixed(3)})`,
          }}
        />
      ) : null}

      <div style={boxStyle}>
        <FloatingModule t={t} ampY={5} ampX={1.2} period={4.5} enabled={theme.floatingEnabled} ampScale={theme.floatingAmpScale}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              minHeight: cardHeight,
              borderRadius: isPortrait ? 20 : 22,
              background: palette.bg,
              boxShadow: `0 28px 72px rgba(0, 0, 0, 0.52), 0 0 42px ${palette.glow}35`,
              padding: isPortrait ? '42px 42px' : '44px 56px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: cardIn,
              transform: `scale(${scaleIn.toFixed(3)})`,
              overflow: 'hidden',
            }}
          >
            {/* 四角 L 型取景器角标 */}
            {[
              { top: 18, left: 18, borderTop: `4px solid ${palette.corner}`, borderLeft: `4px solid ${palette.corner}` },
              { top: 18, right: 18, borderTop: `4px solid ${palette.corner}`, borderRight: `4px solid ${palette.corner}` },
              { bottom: 18, left: 18, borderBottom: `4px solid ${palette.corner}`, borderLeft: `4px solid ${palette.corner}` },
              { bottom: 18, right: 18, borderBottom: `4px solid ${palette.corner}`, borderRight: `4px solid ${palette.corner}` },
            ].map((cs, idx) => (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  width: cornerSize,
                  height: cornerSize,
                  borderRadius: 2,
                  ...cs,
                }}
              />
            ))}

            {/* 顶部信息与大号两位数编号 */}
            <div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: isPortrait ? 18 : 20,
                  fontWeight: 800,
                  letterSpacing: 2,
                  color: palette.subInk,
                }}
              >
                {params.partMeta}
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SANS,
                  fontSize: isPortrait ? 78 : 92,
                  fontWeight: 900,
                  lineHeight: 0.95,
                  letterSpacing: -2,
                  color: palette.ink,
                }}
              >
                {params.indexNum}
              </div>
            </div>

            {/* 中部大号逐字清焦显现标题 */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'center',
                gap: isPortrait ? 2 : 4,
                marginTop: -12,
                textAlign: 'center',
              }}
            >
              {chars.map((ch, idx) => {
                const p = easeOut(t, 0.14 + idx * 0.055, 0.28);
                const blurPx = interpolate(p, [0, 1], [10, 0]);
                const ty = interpolate(p, [0, 1], [14, 0]);
                return (
                  <span
                    key={`${ch}-${idx}`}
                    style={{
                      display: 'inline-block',
                      fontFamily: FONT_SANS,
                      fontSize: isPortrait ? 64 : chars.length > 7 ? 74 : 88,
                      fontWeight: 900,
                      lineHeight: 1.12,
                      color: palette.ink,
                      opacity: p,
                      filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                      transform: `translate3d(0, ${ty.toFixed(1)}px, 0)`,
                      whiteSpace: ch === ' ' ? 'pre' : undefined,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>

            {/* 底部副标题 */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: isPortrait ? 17 : 19,
                fontWeight: 700,
                letterSpacing: 1.2,
                color: palette.subInk,
                opacity: easeOut(t, 0.34, 0.32),
              }}
            >
              {params.subtitle}
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<CornerChapterSlateParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    { key: 'partMeta', label: '分幕标记 (PART)', type: 'text' },
    { key: 'indexNum', label: '章节编号', type: 'text' },
    { key: 'title', label: '章节主标题', type: 'text' },
    { key: 'subtitle', label: '底部副说明', type: 'text' },
    {
      key: 'cardTone',
      label: '撞色卡片主题',
      type: 'select',
      options: [
        { label: '珊瑚玫红', value: 'coral' },
        { label: '薄荷青', value: 'mint' },
        { label: '琥珀金', value: 'amber' },
        { label: '跟随全局主色', value: 'theme' },
      ],
    },
    { key: 'dimBackdrop', label: '轻压暗背景遮罩', type: 'toggle' },
    {
      key: 'position',
      label: '画布落位',
      type: 'select',
      options: [
        { label: '居中打板', value: 'center' },
        { label: '右侧避让', value: 'right' },
        { label: '左侧避让', value: 'left' },
      ],
    },
  ],
  Component,
};

export default effectDef;
