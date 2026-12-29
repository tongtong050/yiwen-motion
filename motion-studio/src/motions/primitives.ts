import type React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_SANS, getDesignDimensions } from '../core/themes';
import type { AspectRatio, ThemeTokens } from '../core/types';

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const MOTION_EASINGS = {
  /** Fast launch, crisp exponential settle */
  expoOut: Easing.bezier(0.16, 1, 0.3, 1),
  /** Slight overshoot snap */
  backOut: Easing.bezier(0.34, 1.56, 0.64, 1),
  /** Pull-back anticipation then sharp release */
  anticipate: Easing.bezier(0.68, -0.55, 0.265, 1.55),
  /** Smooth editorial sine S-curve */
  smoothInOut: Easing.inOut(Easing.sin),
  /** Punchy sharp snap-out */
  snapOut: Easing.bezier(0.08, 0.92, 0.2, 1),
} as const;

export function useMotionTiming(durationSecOverride?: number) {
  const frame = useCurrentFrame();
  const vc = useVideoConfig();
  const fps = vc.fps || 30;
  const totalFrames = Math.max(1, vc.durationInFrames);
  const totalSec = durationSecOverride ?? totalFrames / fps;
  const t = frame / fps;
  const progress = clamp01(frame / Math.max(1, totalFrames - 1));
  return { frame, fps, totalFrames, totalSec, t, progress };
}

export function useMotionStageMetrics(aspectRatio?: AspectRatio) {
  const vc = useVideoConfig();
  const ratio: AspectRatio = aspectRatio ?? (vc.height > vc.width ? '9:16' : '16:9');
  const dims = getDesignDimensions(ratio);
  const isPortrait = ratio === '9:16';
  return {
    width: dims.width,
    height: dims.height,
    isPortrait,
    safeTop: isPortrait ? 140 : 96,
    safeBottom: isPortrait ? 240 : 120,
    safeSide: isPortrait ? 64 : 84,
  };
}

/** Style-aware card container helper (no dependency on src/effects/*). */
export function motionCardStyle(theme: ThemeTokens, accentColor: string): React.CSSProperties {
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
      borderRadius: theme.borderRadius ?? 4,
      background: theme.surface,
      border: `2.5px solid ${theme.borderStrong}`,
      boxShadow: theme.cardShadow ?? `8px 8px 0 ${theme.borderStrong}`,
      color: theme.ink,
      fontFamily: bodyFont,
      boxSizing: 'border-box',
    };
  }
  if (variant === 'clean') {
    return {
      borderRadius: theme.borderRadius ?? 28,
      background: theme.glassBg,
      border: `1px solid ${theme.borderStrong}`,
      boxShadow:
        theme.cardShadow ??
        '0 24px 60px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255,255,255,0.9)',
      backdropFilter: 'blur(18px)',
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
      borderRadius: theme.borderRadius ?? 4,
      background: theme.surface,
      border: `3px solid ${accentColor}`,
      boxShadow: theme.cardShadow ?? `8px 8px 0 ${accentColor}`,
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

/**
 * Volume-preserving Squash & Stretch around impactSec.
 * Returns scaleX, scaleY (where scaleX * scaleY === 1), vertical drop offsetY, and impactRing (0..1).
 */
export function computeSquashStretch(
  t: number,
  impactSec: number,
  intensity = 0.38
): { scaleX: number; scaleY: number; offsetY: number; impactRing: number } {
  const safeIntensity = Math.max(0.05, Math.min(0.7, intensity));
  const dropDur = Math.max(0.25, impactSec);

  if (t < impactSec) {
    // Accelerating drop with vertical stretch
    const p = clamp01(t / dropDur);
    const fall = p * p;
    const offsetY = interpolate(fall, [0, 1], [-260, 0]);
    const stretch = 1 + safeIntensity * 0.65 * Math.sin(p * Math.PI * 0.65);
    return {
      scaleY: stretch,
      scaleX: 1 / stretch,
      offsetY,
      impactRing: 0,
    };
  }

  // Damped spring oscillation after impact
  const dt = t - impactSec;
  const decay = Math.exp(-5.4 * dt);
  const osc = Math.cos(dt * 18.5);
  // First 0.14s squashes wide, then settles
  const squashFactor = 1 - safeIntensity * decay * osc;
  const scaleY = Math.max(0.55, Math.min(1.55, squashFactor));
  const scaleX = 1 / scaleY;
  const bounceY = -Math.abs(Math.sin(dt * 9.2)) * 42 * Math.exp(-4.2 * dt) * (dt > 0.08 ? 1 : 0);
  const impactRing = clamp01(dt / 0.55);

  return {
    scaleX,
    scaleY,
    offsetY: bounceY,
    impactRing,
  };
}

/**
 * Anticipation (pull back) -> Fast Launch -> Overshoot -> Settle.
 * Returns normalized position value where 0 = rest start, 1 = target settled.
 */
export function computeAnticipationOvershoot(
  progress: number,
  pullBack = 0.14,
  overshoot = 0.10
): { value: number; phase: 'anticipate' | 'launch' | 'settle' } {
  const p = clamp01(progress);
  if (p < 0.24) {
    const k = p / 0.24;
    const eased = MOTION_EASINGS.smoothInOut(k);
    return { value: -pullBack * eased, phase: 'anticipate' };
  }
  if (p < 0.58) {
    const k = (p - 0.24) / 0.34;
    const eased = Easing.out(Easing.cubic)(k);
    return { value: interpolate(eased, [0, 1], [-pullBack, 1 + overshoot]), phase: 'launch' };
  }
  const k = (p - 0.58) / 0.42;
  const damp = Math.exp(-5.5 * k) * Math.cos(k * Math.PI * 2.2);
  const value = 1 + overshoot * damp;
  return { value, phase: 'settle' };
}

/**
 * Golden stagger progress for item `index`.
 */
export function computeStaggerProgress(
  t: number,
  index: number,
  staggerSec = 0.08,
  itemDurSec = 0.42
): number {
  const start = index * Math.max(0.01, staggerSec);
  return interpolate(t, [start, start + Math.max(0.08, itemDurSec)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: MOTION_EASINGS.expoOut,
  });
}

/**
 * Hitchcock Dolly Zoom: background scales aggressively while foreground counter-scales.
 */
export function computeDollyZoom(
  progress: number,
  strength = 0.65
): { bgScale: number; fgScale: number; vignetteOpacity: number; fovMm: number } {
  const p = MOTION_EASINGS.smoothInOut(clamp01(progress));
  const bgScale = 1 + strength * 0.95 * p;
  const fgScale = 1 - strength * 0.18 * p;
  const vignetteOpacity = 0.25 + 0.5 * p;
  const fovMm = Math.round(interpolate(p, [0, 1], [24, 85]));
  return { bgScale, fgScale, vignetteOpacity, fovMm };
}

/**
 * High-speed whip pan offset and directional blur intensity.
 */
export function computeWhipPan(
  progress: number,
  distancePx = 1400
): { outX: number; inX: number; blurPx: number; isSceneB: boolean } {
  const p = clamp01(progress);
  const pivot = 0.48;
  if (p < pivot) {
    const k = p / pivot;
    const eased = Easing.in(Easing.exp)(k);
    return {
      outX: -eased * distancePx,
      inX: distancePx,
      blurPx: Math.round(eased * 22),
      isSceneB: false,
    };
  }
  const k = (p - pivot) / (1 - pivot);
  const eased = Easing.out(Easing.exp)(k);
  return {
    outX: -distancePx,
    inX: (1 - eased) * distancePx,
    blurPx: Math.round((1 - eased) * 22),
    isSceneB: true,
  };
}

/**
 * Deterministic numeric counter / odometer helper.
 */
export function computeNumberRoll(
  progress: number,
  from: number,
  to: number,
  mode: 'counter' | 'odometer' = 'counter'
): { displayValue: number; speedRatio: number } {
  const p = clamp01(progress);
  const eased = mode === 'odometer' ? MOTION_EASINGS.expoOut(p) : Easing.bezier(0.12, 0.95, 0.22, 1)(p);
  const displayValue = from + (to - from) * eased;
  const dp = 0.01;
  const pNext = clamp01(p + dp);
  const easedNext =
    mode === 'odometer' ? MOTION_EASINGS.expoOut(pNext) : Easing.bezier(0.12, 0.95, 0.22, 1)(pNext);
  const speedRatio = clamp01(((easedNext - eased) / dp) * 0.35);
  return { displayValue, speedRatio };
}

export interface Point2D {
  x: number;
  y: number;
}

/** Linear interpolation between two equal-length 2D point polygons. */
export function interpolateShapePoints(
  pointsA: Point2D[],
  pointsB: Point2D[],
  t: number
): Point2D[] {
  const k = clamp01(t);
  const len = Math.min(pointsA.length, pointsB.length);
  const out: Point2D[] = [];
  for (let i = 0; i < len; i++) {
    out.push({
      x: pointsA[i].x + (pointsB[i].x - pointsA[i].x) * k,
      y: pointsA[i].y + (pointsB[i].y - pointsA[i].y) * k,
    });
  }
  return out;
}

export function pointsToSvgPath(points: Point2D[], closed = true): string {
  if (points.length === 0) return '';
  const cmds = points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`);
  if (closed) cmds.push('Z');
  return cmds.join(' ');
}
