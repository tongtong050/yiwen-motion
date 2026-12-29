import React from 'react';
import { Easing, Img, OffthreadVideo, interpolate, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { FONT_MONO, FONT_SANS, resolveMediaUrl } from '../../core/themes';
import type { ThemeTokens } from '../../core/types';
import { FloatingModule, clamp01, easeOut, mulberry32 } from './primitives';

/** Safely converts a hex color (#RGB or #RRGGBB) to rgba(r, g, b, alpha). */
export function hexToRgba(color: string | undefined, alpha: number): string {
  const a = clamp01(alpha);
  if (!color) return `rgba(245, 184, 46, ${a})`;
  const trimmed = color.trim();
  if (trimmed.startsWith('rgb(')) {
    return trimmed.replace('rgb(', 'rgba(').replace(')', `, ${a})`);
  }
  if (trimmed.startsWith('rgba(')) {
    return trimmed.replace(/,\s*[\d.]+\)$/, `, ${a})`);
  }
  let hex = trimmed.replace(/^#/, '');
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    return `rgba(245, 184, 46, ${a})`;
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/** Deterministic camera micro-shake using mulberry32 (no Math.random). */
export function computeShake(
  t: number,
  start: number,
  dur: number,
  amp: number,
  seed: number
): { x: number; y: number } {
  if (t < start || t > start + dur || dur <= 0 || amp <= 0) {
    return { x: 0, y: 0 };
  }
  const p = clamp01((t - start) / dur);
  const decay = 1 - p;
  const bucket = Math.floor(t * 30);
  const rng = mulberry32((seed ^ (bucket * 2654435761)) >>> 0);
  const angle = rng() * Math.PI * 2;
  const mag = (0.35 + rng() * 0.65) * amp * decay;
  return {
    x: Math.cos(angle) * mag,
    y: Math.sin(angle) * mag,
  };
}

/** Mixes two hex colors linearly by ratio t in [0, 1]. */
export function mixHex(hexA: string, hexB: string, ratio: number): string {
  const t = clamp01(ratio);
  const parse = (raw: string): [number, number, number] => {
    let h = raw.trim().replace(/^#/, '');
    if (h.length === 3) {
      h = h
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return [139, 92, 246];
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Computes screen-space focus coordinates under the same camera transform used by UiMediaBackdrop.
 * The camera scales around (focusX%, focusY%) and translates that anchor slightly toward center.
 */
export function computeCameraTransform(
  width: number,
  height: number,
  focusX: number,
  focusY: number,
  scale: number,
  centerPull = 0.55,
  shakeX = 0,
  shakeY = 0
): {
  originX: number;
  originY: number;
  tx: number;
  ty: number;
  screenX: number;
  screenY: number;
} {
  const fx = clamp01(focusX / 100) * width;
  const fy = clamp01(focusY / 100) * height;
  const pull = clamp01((scale - 1) * centerPull);
  const tx = (width * 0.5 - fx) * pull + shakeX;
  const ty = (height * 0.48 - fy) * pull + shakeY;
  return {
    originX: fx,
    originY: fy,
    tx,
    ty,
    screenX: fx + tx,
    screenY: fy + ty,
  };
}

export const UiMediaBackdrop: React.FC<{
  mediaSrc?: string;
  mediaKind?: 'auto' | 'image' | 'video';
  isRendering: boolean;
  width: number;
  height: number;
  originX: number;
  originY: number;
  scale: number;
  tx: number;
  ty: number;
  fallback: React.ReactNode;
}> = ({
  mediaSrc,
  mediaKind = 'auto',
  isRendering,
  width,
  height,
  originX,
  originY,
  scale,
  tx,
  ty,
  fallback,
}) => {
  const resolved = resolveMediaUrl(mediaSrc, isRendering, staticFile);
  const isVideo =
    mediaKind === 'video' ||
    (mediaKind === 'auto' && !!resolved && /\.(mp4|webm|mov)(\?|$)/i.test(resolved));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height,
        transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        transformOrigin: `${originX.toFixed(1)}px ${originY.toFixed(1)}px`,
        willChange: 'transform',
      }}
    >
      {resolved ? (
        isVideo ? (
          isRendering ? (
            <OffthreadVideo
              src={resolved}
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <Video
              src={resolved}
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )
        ) : (
          <Img src={resolved} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        )
      ) : (
        fallback
      )}
    </div>
  );
};

/** Oversized crisp Screen-Studio-style cursor with arrow/hand switching and click ripple. */
export const StylizedCursor: React.FC<{
  x: number;
  y: number;
  mode?: 'arrow' | 'hand';
  pressed?: boolean;
  clickRipple?: number; // 0..1 progress, undefined = no ripple
  accentColor: string;
  size?: number;
  opacity?: number;
}> = ({
  x,
  y,
  mode = 'arrow',
  pressed = false,
  clickRipple,
  accentColor,
  size = 54,
  opacity = 1,
}) => {
  if (opacity <= 0.01) return null;
  const pressScale = pressed ? 0.88 : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        opacity,
        zIndex: 45,
      }}
    >
      {clickRipple !== undefined && clickRipple > 0 && clickRipple < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 110,
            height: 110,
            borderRadius: '50%',
            border: `3px solid ${accentColor}`,
            background: hexToRgba(accentColor, 0.18 * (1 - clickRipple)),
            transform: `translate(-50%, -50%) scale(${0.25 + clickRipple * 1.15})`,
            opacity: 1 - clickRipple,
          }}
        />
      ) : null}

      <div
        style={{
          transform: `translate(-6px, -4px) scale(${pressScale})`,
          transformOrigin: '6px 4px',
          filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.65))',
        }}
      >
        {mode === 'hand' ? (
          <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
            <path
              d="M12.5 5.5C12.5 4.1 13.6 3 15 3C16.4 3 17.5 4.1 17.5 5.5V13.2C18.1 12.6 18.9 12.2 19.8 12.2C21.1 12.2 22.1 13.1 22.3 14.3C22.9 13.9 23.6 13.7 24.4 13.7C25.9 13.7 27 14.9 27 16.4V21.5C27 25.6 23.8 29 19.6 29H15.8C12.7 29 10.2 27.3 8.7 24.7L5.6 19.2C4.9 18 5.3 16.4 6.5 15.7C7.6 15.1 9 15.4 9.8 16.4L12.5 19.6V5.5Z"
              fill="#0E1117"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
            <path
              d="M6.5 4.2L25.8 17.6L16.8 19.4L21.1 27.6L17.4 29.5L13.1 21.3L7.2 26.2L6.5 4.2Z"
              fill="#0E1117"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
};

export const ClimaxBadgeCard: React.FC<{
  t: number;
  appearAt: number;
  kicker: string;
  headline: string;
  subline?: string;
  borderColor: string;
  theme: ThemeTokens;
  style?: React.CSSProperties;
}> = ({ t, appearAt, kicker, headline, subline, borderColor, theme, style }) => {
  const p = easeOut(t, appearAt, 0.32);
  if (p <= 0.01) return null;
  const scale = interpolate(p, [0, 0.7, 1], [0.84, 1.04, 1.0]);

  return (
    <div
      style={{
        ...style,
        opacity: p,
        transform: `translate3d(0, ${(1 - p) * 18}px, 0) scale(${scale.toFixed(3)})`,
        zIndex: 35,
      }}
    >
      <FloatingModule t={t} ampY={5} ampX={1.6} period={3.8}>
        <div
          style={{
            padding: '16px 26px',
            borderRadius: 16,
            background: theme.isDark ? 'rgba(10, 12, 18, 0.92)' : 'rgba(20, 24, 34, 0.92)',
            border: `2px solid ${borderColor}`,
            boxShadow: `0 18px 46px rgba(0, 0, 0, 0.62), 0 0 28px ${hexToRgba(borderColor, 0.35)}`,
            backdropFilter: 'blur(12px)',
            display: 'inline-flex',
            flexDirection: 'column',
            gap: 5,
            maxWidth: 680,
          }}
        >
          {kicker ? (
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 1.8,
                color: borderColor,
                textTransform: 'uppercase',
              }}
            >
              {kicker}
            </span>
          ) : null}
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 34,
              fontWeight: 900,
              lineHeight: 1.18,
              color: '#FFFFFF',
              letterSpacing: 0.4,
            }}
          >
            {headline}
          </span>
          {subline ? (
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 18,
                fontWeight: 600,
                color: 'rgba(241, 245, 249, 0.78)',
              }}
            >
              {subline}
            </span>
          ) : null}
        </div>
      </FloatingModule>
    </div>
  );
};

export const TopTopicPill: React.FC<{
  text?: string;
  accentColor: string;
  isPortrait: boolean;
}> = ({ text, accentColor, isPortrait }) => {
  if (!text || !text.trim()) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: isPortrait ? 132 : 28,
        transform: 'translateX(-50%)',
        padding: '8px 22px',
        borderRadius: 999,
        background: 'rgba(10, 12, 18, 0.88)',
        border: `1.5px solid ${hexToRgba(accentColor, 0.75)}`,
        boxShadow: `0 10px 28px rgba(0,0,0,0.45), 0 0 18px ${hexToRgba(accentColor, 0.22)}`,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        whiteSpace: 'nowrap',
        zIndex: 42,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: accentColor,
          boxShadow: `0 0 10px ${accentColor}`,
        }}
      />
      <span
        style={{
          fontFamily: FONT_SANS,
          fontSize: isPortrait ? 20 : 21,
          fontWeight: 800,
          color: '#F8FAFC',
          letterSpacing: 0.4,
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** Diagonal high-intensity light sweep across the whole frame to mask cuts into the next scene. */
export const DiagonalSweepOverlay: React.FC<{
  t: number;
  totalSec: number;
  enabled?: boolean;
  energyColor: string;
  width: number;
  height: number;
}> = ({ t, totalSec, enabled = true, energyColor, width, height }) => {
  if (!enabled) return null;
  const dur = Math.min(0.62, totalSec * 0.24);
  const start = Math.max(0, totalSec - dur);
  if (t < start) return null;

  const p = clamp01((t - start) / dur);
  const eased = Easing.inOut(Easing.cubic)(p);
  const beamX = interpolate(eased, [0, 1], [-width * 0.65, width * 1.35]);
  const washAlpha = Math.sin(p * Math.PI) * 0.55;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 55,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: hexToRgba(energyColor, washAlpha * 0.42),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: beamX,
          top: -height * 0.35,
          width: width * 0.42,
          height: height * 1.7,
          transform: 'rotate(20deg)',
          background: `linear-gradient(90deg, transparent 0%, ${hexToRgba(
            energyColor,
            0.55
          )} 24%, rgba(255,255,255,0.96) 50%, ${hexToRgba(energyColor, 0.55)} 76%, transparent 100%)`,
          filter: 'blur(18px)',
        }}
      />
    </div>
  );
};
