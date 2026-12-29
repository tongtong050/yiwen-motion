import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF } from '../core/themes';
import { parseHighlightSegments } from '../core/srt';
import type { ThemeTokens } from '../core/types';

export const StyledCaptionBar: React.FC<{
  text: string;
  en?: string;
  tokens: ThemeTokens;
  accentColor: string;
  baseW: number;
  bottomMargin: number;
  fontSize: number;
  showEn?: boolean;
}> = ({
  text,
  en,
  tokens,
  accentColor,
  baseW,
  bottomMargin,
  fontSize,
  showEn = true,
}) => {
  const kind = tokens.captionStyle ?? 'capsule';
  const fontFam =
    kind === 'paper-bar'
      ? tokens.fontDisplay ?? FONT_SERIF
      : tokens.fontBody ?? FONT_SANS;

  const boxStyle: React.CSSProperties = (() => {
    if (kind === 'paper-bar') {
      return {
        padding: '12px 28px',
        borderRadius: 6,
        background: 'rgba(255, 253, 248, 0.94)',
        border: `1.5px solid ${tokens.borderStrong}`,
        boxShadow: '0 8px 24px rgba(28, 25, 23, 0.12)',
        color: tokens.ink,
      };
    }
    if (kind === 'marker-strip') {
      return {
        padding: '10px 26px',
        borderRadius: 2,
        background: '#171716',
        border: '1.5px solid rgba(238, 237, 237, 0.18)',
        borderLeft: `5px solid ${tokens.amber}`,
        boxShadow: '3px 6px 14px rgba(23, 23, 22, 0.30)',
        color: '#EEEDED',
      };
    }
    if (kind === 'clean-glass') {
      return {
        padding: '12px 28px',
        borderRadius: 999,
        background: 'rgba(255, 255, 255, 0.72)',
        border: '1.5px solid rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(20px) saturate(160%)',
        WebkitBackdropFilter: 'blur(20px) saturate(160%)',
        boxShadow: '0 14px 36px rgba(15, 23, 42, 0.10)',
        color: '#0F172A',
      };
    }
    if (kind === 'terminal-bar') {
      return {
        padding: '11px 26px',
        borderRadius: 8,
        background: 'rgba(9, 11, 14, 0.92)',
        border: `1px solid ${accentColor}66`,
        boxShadow: `0 12px 32px rgba(0,0,0,0.6), inset 0 1px 0 ${accentColor}44`,
        color: '#F8FAFC',
      };
    }
    if (kind === 'brutalist-block') {
      return {
        padding: '11px 26px',
        borderRadius: 2,
        background: accentColor,
        border: '3px solid #FFFFFF',
        boxShadow: '8px 8px 0 #000000',
        color: '#111111',
      };
    }
    if (kind === 'collage-cutout') {
      return {
        padding: '11px 28px',
        borderRadius: 4,
        background: 'rgba(17, 27, 46, 0.94)',
        border: '3px solid #EFECE6',
        boxShadow: '0 14px 32px rgba(4, 9, 18, 0.65)',
        color: '#F4EFE6',
      };
    }
    if (kind === 'darkroom-strip') {
      return {
        padding: '10px 26px',
        borderRadius: 4,
        background: 'rgba(14, 8, 9, 0.94)',
        border: `1.5px solid ${accentColor}88`,
        borderLeft: `5px solid ${accentColor}`,
        boxShadow: `0 14px 34px rgba(0, 0, 0, 0.72), 0 0 22px ${accentColor}26`,
        color: '#F5EFEA',
      };
    }
    return {
      padding: '12px 26px',
      borderRadius: 14,
      background: 'rgba(12, 15, 20, 0.84)',
      border: '1px solid rgba(255,255,255,0.14)',
      backdropFilter: 'blur(8px)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
      color: '#F5F7FA',
    };
  })();

  const highlightColor =
    kind === 'brutalist-block'
      ? '#FFFFFF'
      : kind === 'marker-strip'
      ? '#171716'
      : accentColor;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: bottomMargin,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 64px',
        zIndex: 40,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          ...boxStyle,
          textAlign: 'center',
          maxWidth: baseW - 140,
        }}
      >
        <div
          style={{
            fontFamily: fontFam,
            fontSize,
            fontWeight: 900,
            lineHeight: 1.24,
          }}
        >
          {parseHighlightSegments(text).map((s, idx) =>
            s.highlight ? (
              <span
                key={idx}
                style={{
                  color: highlightColor,
                  background:
                    kind === 'marker-strip'
                      ? tokens.amber
                      : kind === 'brutalist-block'
                      ? '#111111'
                      : undefined,
                  padding:
                    kind === 'marker-strip' || kind === 'brutalist-block'
                      ? '1px 8px'
                      : undefined,
                  borderRadius: kind === 'marker-strip' ? 2 : undefined,
                  textShadow:
                    tokens.isDark && kind !== 'brutalist-block'
                      ? `0 0 18px ${accentColor}55`
                      : undefined,
                }}
              >
                {s.text}
              </span>
            ) : (
              <React.Fragment key={idx}>{s.text}</React.Fragment>
            )
          )}
        </div>
        {showEn && en ? (
          <div
            style={{
              marginTop: 4,
              fontFamily:
                kind === 'terminal-bar' || kind === 'darkroom-strip' || kind === 'marker-strip'
                  ? FONT_MONO
                  : FONT_SANS,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 1.3,
              opacity: 0.72,
            }}
          >
            {en}
          </div>
        ) : null}
      </div>
    </div>
  );
};
