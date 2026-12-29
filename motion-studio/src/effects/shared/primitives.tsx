import React, { createContext, useContext } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_MONO, FONT_SANS, getDesignDimensions } from '../../core/themes';
import { parseHighlightSegments } from '../../core/srt';
import type { AspectRatio, EffectRenderProps, ThemeTokens } from '../../core/types';

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Quantizes time to discrete stepped frames (e.g. 12fps "on twos" for Vox & paper collage elements). */
export const stepTime = (t: number, stepFps = 12): number =>
  Math.floor(Math.max(0, t) * stepFps) / stepFps;

export const easeOut = (t: number, start: number, dur = 0.36): number =>
  interpolate(t, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

export const easeInOut = (t: number, start: number, dur = 0.55): number =>
  interpolate(t, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

export const slamScale = (t: number, start: number): number => {
  if (t < start) return 1.38;
  const p = clamp01((t - start) / 0.24);
  if (p < 0.65) {
    return interpolate(p, [0, 0.65], [1.38, 0.96], { easing: Easing.out(Easing.cubic) });
  }
  return interpolate(p, [0.65, 1], [0.96, 1.0], { easing: Easing.out(Easing.quad) });
};

/** Deterministic seeded PRNG (no Math.random inside Remotion renders). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ep26 validated orthogonal-only floating module.
 * Strictly forbids per-frame rotateX/Y/Z on thin borders to prevent jagged shimmer.
 */
export const FloatingModule: React.FC<{
  t: number;
  phase?: number;
  ampY?: number;
  ampX?: number;
  period?: number;
  enabled?: boolean;
  ampScale?: number;
  theme?: ThemeTokens;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  t,
  phase = 0,
  ampY = 6,
  ampX = 2,
  period = 4.0,
  enabled,
  ampScale,
  theme,
  style,
  children,
}) => {
  const omega = (Math.PI * 2) / period;
  const isEnabled = enabled ?? theme?.floatingEnabled ?? true;
  const resolvedScale = ampScale ?? theme?.floatingAmpScale ?? 1;
  const effScale = isEnabled ? resolvedScale : 0;
  const dy = Math.sin(t * omega + phase) * ampY * effScale;
  const dx = Math.cos(t * omega * 0.65 + phase) * ampX * effScale;
  const baseTransform = style?.transform ? `${style.transform} ` : '';
  return (
    <div
      style={{
        ...style,
        transform: `${baseTransform}translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`,
        backfaceVisibility: 'hidden',
        WebkitFontSmoothing: 'antialiased',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
};

export interface EffectTransitionOverride {
  suppressEnterOpacity?: boolean;
  suppressExitOpacity?: boolean;
}

export const EffectTransitionContext = createContext<EffectTransitionOverride>({});

export const EffectTransitionProvider = EffectTransitionContext.Provider;

/** Shared normalized timing hook for every effect component. */
export function useEffectMotion(fps: number, durationInFrames: number, speed = 1) {
  const frame = useCurrentFrame();
  const override = useContext(EffectTransitionContext);
  const safeSpeed = Math.max(0.25, Math.min(4, speed || 1));
  const t = (frame / fps) * safeSpeed;
  const totalSec = durationInFrames / fps;
  const exitDur = Math.min(0.32, totalSec * 0.22);
  const rawT = frame / fps;
  const enterOpacity = override.suppressEnterOpacity
    ? 1
    : easeOut(rawT, 0, Math.min(0.34, totalSec * 0.25));
  const exitOpacity =
    !override.suppressExitOpacity && rawT > totalSec - exitDur
      ? 1 - easeOut(rawT, totalSec - exitDur, exitDur)
      : 1;
  return {
    frame,
    t,
    rawT,
    totalSec,
    progress: clamp01(frame / Math.max(1, durationInFrames - 1)),
    opacity: clamp01(enterOpacity * exitOpacity),
  };
}

export function useStageMetrics(aspectRatio?: AspectRatio) {
  const vc = useVideoConfig();
  const ratio: AspectRatio =
    aspectRatio ?? (vc.height > vc.width ? '9:16' : '16:9');
  const dims = getDesignDimensions(ratio);
  const isPortrait = ratio === '9:16';
  return {
    width: dims.width,
    height: dims.height,
    isPortrait,
    safeTop: isPortrait ? 140 : 96,
    safeBottom: isPortrait ? 280 : 155,
    safeSide: isPortrait ? 64 : 84,
  };
}

/** Renders text with `*keyword*` segments lit in accent color. */
export const HighlightText: React.FC<{
  text: string;
  accentColor: string;
  glow?: boolean;
}> = ({ text, accentColor, glow = false }) => {
  const segs = parseHighlightSegments(text);
  return (
    <>
      {segs.map((s, idx) =>
        s.highlight ? (
          <span
            key={idx}
            style={{
              color: accentColor,
              textShadow: glow ? `0 0 22px ${accentColor}66` : undefined,
            }}
          >
            {s.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{s.text}</React.Fragment>
        )
      )}
    </>
  );
};

/** Computes container positioning style for standard 'left' | 'right' | 'center' cards across 16:9 and 9:16. */
export function getAnchoredBoxStyle(
  position: string | undefined,
  isPortrait: boolean,
  widthDesktop = 680
): React.CSSProperties {
  const pos = position || 'left';
  if (isPortrait) {
    const w = 952;
    if (pos === 'top' || pos === 'top-left' || pos === 'top-right') {
      return { position: 'absolute', left: 64, top: 150, width: w };
    }
    if (pos === 'bottom' || pos === 'right') {
      return { position: 'absolute', left: 64, bottom: 300, width: w };
    }
    return { position: 'absolute', left: 64, top: 320, width: w };
  }

  if (pos === 'right') {
    return { position: 'absolute', right: 84, top: 170, width: widthDesktop };
  }
  if (pos === 'center') {
    return {
      position: 'absolute',
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -52%)',
      width: Math.max(widthDesktop, 780),
    };
  }
  if (pos === 'bottom') {
    return {
      position: 'absolute',
      left: '50%',
      bottom: 175,
      transform: 'translateX(-50%)',
      width: widthDesktop,
    };
  }
  if (pos === 'top') {
    return {
      position: 'absolute',
      left: '50%',
      top: 96,
      transform: 'translateX(-50%)',
      width: 'max-content',
      maxWidth: Math.max(widthDesktop, 1080),
    };
  }
  if (pos === 'top-right') {
    return { position: 'absolute', right: 84, top: 112, width: widthDesktop };
  }
  if (pos === 'top-left') {
    return { position: 'absolute', left: 84, top: 112, width: widthDesktop };
  }
  return { position: 'absolute', left: 84, top: 170, width: widthDesktop };
}

export function cardShellStyle(theme: ThemeTokens, accentColor: string): React.CSSProperties {
  const variant = theme.surfaceVariant ?? 'glass';
  const bodyFont = theme.fontBody ?? FONT_SANS;

  if (variant === 'paper') {
    return {
      borderRadius: theme.borderRadius ?? 8,
      background: theme.surface,
      border: `1.5px solid ${theme.borderStrong}`,
      boxShadow: theme.cardShadow ?? '0 14px 34px rgba(28, 25, 23, 0.08)',
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }

  if (variant === 'clipping') {
    return {
      borderRadius: theme.borderRadius ?? 2,
      background: theme.surface,
      border: `1.5px solid ${theme.borderStrong}`,
      boxShadow: theme.cardShadow ?? '3px 6px 14px rgba(23, 23, 22, 0.22)',
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }

  if (variant === 'clean') {
    return {
      borderRadius: theme.borderRadius ?? 28,
      background: theme.glassBg,
      border: `1.5px solid rgba(255, 255, 255, 0.78)`,
      boxShadow:
        theme.cardShadow ??
        '0 24px 60px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255,255,255,0.95)',
      backdropFilter: 'blur(22px) saturate(160%)',
      WebkitBackdropFilter: 'blur(22px) saturate(160%)',
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }

  if (variant === 'terminal') {
    return {
      borderRadius: theme.borderRadius ?? 10,
      background: theme.glassBg,
      border: `1px solid ${theme.borderStrong}`,
      boxShadow:
        theme.cardShadow ??
        `0 20px 52px rgba(0, 0, 0, 0.65), inset 0 1px 0 ${accentColor}44`,
      backdropFilter: 'blur(10px)',
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }

  if (variant === 'brutalist') {
    return {
      borderRadius: theme.borderRadius ?? 2,
      background: theme.surface,
      border: `3.5px solid ${accentColor}`,
      boxShadow: theme.cardShadow ?? `10px 10px 0 ${accentColor}`,
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }

  if (variant === 'collage') {
    return {
      borderRadius: theme.borderRadius ?? 6,
      background: theme.surface,
      border: `4px solid ${theme.borderStrong}`,
      boxShadow:
        theme.cardShadow ??
        '0 18px 42px rgba(4, 9, 18, 0.62), 0 0 0 1px rgba(239, 236, 230, 0.28)',
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }

  if (variant === 'darkroom') {
    return {
      borderRadius: theme.borderRadius ?? 6,
      background: theme.glassBg,
      border: `1.5px solid ${theme.borderStrong}`,
      boxShadow:
        theme.cardShadow ??
        `0 22px 54px rgba(0, 0, 0, 0.78), inset 0 1px 0 ${accentColor}40, 0 0 28px ${accentColor}16`,
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }

  return {
    borderRadius: theme.borderRadius ?? 22,
    background: theme.glassBg,
    border: `1.5px solid ${theme.borderStrong}`,
    boxShadow: theme.isDark
      ? '0 24px 56px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.08)'
      : '0 20px 44px rgba(15,23,42,0.10), inset 0 1px 0 rgba(255,255,255,0.8)',
    backdropFilter: 'blur(12px)',
    color: theme.ink,
    fontFamily: bodyFont,
    boxSizing: 'border-box',
  };
}

export function monoKickerStyle(accentColor: string): React.CSSProperties {
  return {
    fontFamily: FONT_MONO,
    fontSize: 15,
    fontWeight: 800,
    letterSpacing: 1.8,
    color: accentColor,
    textTransform: 'uppercase',
  };
}

export type AnyEffectProps = EffectRenderProps<Record<string, unknown>>;
