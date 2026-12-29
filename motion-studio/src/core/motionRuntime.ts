import { Easing, interpolate } from 'remotion';
import type {
  EffectInstance,
  EffectLayer,
  EffectMotionKind,
  LayoutSegment,
  MotionFeel,
} from './types';
import {
  MOTION_EASINGS,
  clamp01,
  computeAnticipationOvershoot,
  computeWhipPan,
} from '../motions/primitives';

export const PERSISTENT_EFFECT_KINDS = new Set([
  'chapter-bar',
  'monitor-timecode-bar',
  'side-vertical-rail',
  'brand-watermark-bg',
]);

export type StageTransitionKind = 'whip-left' | 'whip-right' | 'match-cut' | 'rack-focus';

export interface FeelProfile {
  feel: MotionFeel;
  cardDur: number;
  bridgeOverlap: number;
  stageDur: number;
  camTransDur: number;
  pulseScaleDefault: number;
  blurMaxPx: number;
  overshoot: number;
  easing: (t: number) => number;
}

export function getFeelProfile(feel?: MotionFeel): FeelProfile {
  switch (feel) {
    case 'bouncy':
      return {
        feel: 'bouncy',
        cardDur: 0.30,
        bridgeOverlap: 0.32,
        stageDur: 0.38,
        camTransDur: 0.32,
        pulseScaleDefault: 1.22,
        blurMaxPx: 18,
        overshoot: 0.14,
        easing: MOTION_EASINGS.backOut,
      };
    case 'punchy':
      return {
        feel: 'punchy',
        cardDur: 0.34,
        bridgeOverlap: 0.36,
        stageDur: 0.44,
        camTransDur: 0.34,
        pulseScaleDefault: 1.24,
        blurMaxPx: 20,
        overshoot: 0.12,
        easing: MOTION_EASINGS.snapOut,
      };
    case 'crisp':
      return {
        feel: 'crisp',
        cardDur: 0.38,
        bridgeOverlap: 0.38,
        stageDur: 0.48,
        camTransDur: 0.38,
        pulseScaleDefault: 1.18,
        blurMaxPx: 14,
        overshoot: 0.06,
        easing: MOTION_EASINGS.expoOut,
      };
    case 'smooth':
      return {
        feel: 'smooth',
        cardDur: 0.52,
        bridgeOverlap: 0.46,
        stageDur: 0.62,
        camTransDur: 0.56,
        pulseScaleDefault: 1.15,
        blurMaxPx: 10,
        overshoot: 0.04,
        easing: MOTION_EASINGS.smoothInOut,
      };
    case 'snappy':
    default:
      return {
        feel: 'snappy',
        cardDur: 0.38,
        bridgeOverlap: 0.4,
        stageDur: 0.48,
        camTransDur: 0.4,
        pulseScaleDefault: 1.2,
        blurMaxPx: 16,
        overshoot: 0.08,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      };
  }
}

export interface MotionPools {
  cardPool: Exclude<EffectMotionKind, 'auto' | 'none'>[];
  behindPool: Exclude<EffectMotionKind, 'auto' | 'none'>[];
  stagePool: StageTransitionKind[];
}

export function buildMotionPools(motionIds?: string[]): MotionPools {
  const ids = motionIds ?? [];
  const cardPool: Exclude<EffectMotionKind, 'auto' | 'none'>[] = [];
  const behindPool: Exclude<EffectMotionKind, 'auto' | 'none'>[] = [];
  const stagePool: StageTransitionKind[] = [];

  const pushUnique = <T,>(arr: T[], val: T) => {
    if (!arr.includes(val)) arr.push(val);
  };

  for (const id of ids) {
    if (id === 'push-in-focus' || id === 'dolly-zoom') {
      pushUnique(cardPool, 'push-zoom');
      pushUnique(behindPool, 'push-zoom');
      pushUnique(stagePool, 'match-cut');
    } else if (id === 'whip-pan') {
      pushUnique(cardPool, 'whip-left');
      pushUnique(cardPool, 'whip-right');
      pushUnique(stagePool, 'whip-left');
      pushUnique(stagePool, 'whip-right');
    } else if (id === 'match-cut-zoom') {
      pushUnique(cardPool, 'match-cut');
      pushUnique(stagePool, 'match-cut');
    } else if (id === 'rack-focus') {
      pushUnique(cardPool, 'rack-focus');
      pushUnique(behindPool, 'rack-focus');
      pushUnique(stagePool, 'rack-focus');
    } else if (id === 'anticipation-overshoot' || id === 'squash-stretch') {
      pushUnique(cardPool, 'pop-spring');
    } else if (id === 'mask-reveal-wipe') {
      pushUnique(cardPool, 'mask-wipe');
      pushUnique(behindPool, 'slide-up');
    } else if (id === 'stagger-cascade' || id === 'easing-curves' || id === 'parallax-orbit') {
      pushUnique(cardPool, 'slide-up');
      pushUnique(cardPool, 'slide-left');
      pushUnique(behindPool, 'slide-up');
    } else if (id === 'shape-morph' || id === 'kinetic-typography') {
      pushUnique(cardPool, 'slide-right');
    } else if (id === 'speaker-zoom-pulse') {
      pushUnique(cardPool, 'push-zoom');
      pushUnique(cardPool, 'pop-spring');
      pushUnique(behindPool, 'push-zoom');
    } else if (id === 'split-frame-reframe') {
      pushUnique(cardPool, 'slide-left');
      pushUnique(cardPool, 'slide-right');
    } else if (id === 'card-handoff-relay') {
      pushUnique(cardPool, 'whip-left');
      pushUnique(cardPool, 'match-cut');
      pushUnique(cardPool, 'rack-focus');
      pushUnique(stagePool, 'whip-left');
      pushUnique(stagePool, 'match-cut');
      pushUnique(stagePool, 'rack-focus');
    }
  }

  if (cardPool.length === 0) {
    cardPool.push('push-zoom', 'whip-left', 'rack-focus', 'pop-spring', 'slide-left');
  }
  if (behindPool.length === 0) {
    behindPool.push('push-zoom', 'rack-focus', 'slide-up');
  }
  if (stagePool.length === 0) {
    stagePool.push('whip-left', 'match-cut', 'rack-focus', 'whip-right');
  }

  return { cardPool, behindPool, stagePool };
}

export interface ResolvedEffectMotionPlan {
  effectId: string;
  renderStart: number;
  renderEnd: number;
  enterKind: Exclude<EffectMotionKind, 'auto'>;
  exitKind: Exclude<EffectMotionKind, 'auto'>;
  enterDur: number;
  exitDur: number;
  bridgedIn: boolean;
  bridgedOut: boolean;
}

function pairEnterForExit(
  exitKind: Exclude<EffectMotionKind, 'auto'>
): Exclude<EffectMotionKind, 'auto'> {
  if (exitKind === 'whip-left') return 'whip-left';
  if (exitKind === 'whip-right') return 'whip-right';
  if (exitKind === 'slide-left') return 'slide-left';
  if (exitKind === 'slide-right') return 'slide-right';
  if (exitKind === 'match-cut') return 'match-cut';
  if (exitKind === 'push-zoom') return 'push-zoom';
  if (exitKind === 'rack-focus') return 'rack-focus';
  if (exitKind === 'pop-spring') return 'pop-spring';
  if (exitKind === 'mask-wipe') return 'mask-wipe';
  return 'slide-up';
}

export function resolveEffectMotionPlans(
  effects: EffectInstance[],
  getLayerOf: (eff: EffectInstance) => EffectLayer,
  motionIds: string[] | undefined,
  feel?: MotionFeel,
  totalDurationSec?: number
): Map<string, ResolvedEffectMotionPlan> {
  const profile = getFeelProfile(feel);
  const pools = buildMotionPools(motionIds);
  const plans = new Map<string, ResolvedEffectMotionPlan>();

  // Initialize base plan for every effect
  for (let i = 0; i < effects.length; i++) {
    const eff = effects[i];
    const layer = getLayerOf(eff);
    const isPersistent = PERSISTENT_EFFECT_KINDS.has(eff.kind);
    const isTransition = layer === 'transition';
    const rawDur = Math.max(0.1, eff.end - eff.start);
    const defaultDur = eff.motionDur ?? profile.cardDur;
    const clampedDur = Math.min(defaultDur, rawDur * 0.42);

    if (isPersistent || isTransition) {
      plans.set(eff.id, {
        effectId: eff.id,
        renderStart: eff.start,
        renderEnd: eff.end,
        enterKind: eff.enterMotion && eff.enterMotion !== 'auto' ? eff.enterMotion : 'none',
        exitKind: eff.exitMotion && eff.exitMotion !== 'auto' ? eff.exitMotion : 'none',
        enterDur: 0,
        exitDur: 0,
        bridgedIn: false,
        bridgedOut: false,
      });
      continue;
    }

    const pool = layer === 'behind' ? pools.behindPool : pools.cardPool;
    const autoKind = pool[i % pool.length];
    const enterKind =
      eff.enterMotion && eff.enterMotion !== 'auto' ? eff.enterMotion : autoKind;
    const exitKind =
      eff.exitMotion && eff.exitMotion !== 'auto' ? eff.exitMotion : autoKind;

    plans.set(eff.id, {
      effectId: eff.id,
      renderStart: eff.start,
      renderEnd: eff.end,
      enterKind,
      exitKind,
      enterDur: enterKind === 'none' ? 0 : clampedDur,
      exitDur: exitKind === 'none' ? 0 : clampedDur,
      bridgedIn: false,
      bridgedOut: false,
    });
  }

  // Build adjacent handoff bridges among front / fullscreen content cards
  const contentCards = effects
    .filter((eff) => {
      const layer = getLayerOf(eff);
      return (
        !PERSISTENT_EFFECT_KINDS.has(eff.kind) &&
        (layer === 'front' || layer === 'fullscreen')
      );
    })
    .sort((a, b) => a.start - b.start || a.end - b.end);

  let lastPairKind: Exclude<EffectMotionKind, 'auto' | 'none'> | null = null;
  let pairCursor = 0;

  for (let i = 0; i < contentCards.length - 1; i++) {
    const prev = contentCards[i];
    const curr = contentCards[i + 1];
    const prevDur = prev.end - prev.start;
    const currDur = curr.end - curr.start;
    const gap = curr.start - prev.end;

    const canBridge =
      gap >= -0.1 &&
      gap <= 0.35 &&
      prevDur >= 1.1 &&
      currDur >= 1.1 &&
      prev.bridgeNext !== false &&
      prev.exitMotion !== 'none' &&
      curr.enterMotion !== 'none';

    if (!canBridge) continue;

    const prevPlan = plans.get(prev.id);
    const currPlan = plans.get(curr.id);
    if (!prevPlan || !currPlan) continue;

    const prevAuto = !prev.exitMotion || prev.exitMotion === 'auto';
    const currAuto = !curr.enterMotion || curr.enterMotion === 'auto';

    let chosenExit: Exclude<EffectMotionKind, 'auto' | 'none'>;
    let chosenEnter: Exclude<EffectMotionKind, 'auto' | 'none'>;

    if (!prevAuto && currAuto) {
      chosenExit = prev.exitMotion as Exclude<EffectMotionKind, 'auto' | 'none'>;
      chosenEnter = pairEnterForExit(chosenExit) as Exclude<EffectMotionKind, 'auto' | 'none'>;
    } else if (prevAuto && !currAuto) {
      chosenEnter = curr.enterMotion as Exclude<EffectMotionKind, 'auto' | 'none'>;
      chosenExit = chosenEnter;
    } else if (!prevAuto && !currAuto) {
      chosenExit = prev.exitMotion as Exclude<EffectMotionKind, 'auto' | 'none'>;
      chosenEnter = curr.enterMotion as Exclude<EffectMotionKind, 'auto' | 'none'>;
    } else {
      // Pick from pool avoiding back-to-back repetition
      const pool = pools.cardPool;
      let candidate = pool[pairCursor % pool.length];
      if (pool.length > 1 && candidate === lastPairKind) {
        pairCursor += 1;
        candidate = pool[pairCursor % pool.length];
      }
      pairCursor += 1;
      lastPairKind = candidate;
      chosenExit = candidate;
      chosenEnter = pairEnterForExit(candidate) as Exclude<EffectMotionKind, 'auto' | 'none'>;
    }

    const overlap = Math.min(profile.bridgeOverlap, prevDur * 0.32, currDur * 0.32);
    const ext = Math.max(0, overlap * 0.45);
    const maxEnd = totalDurationSec ?? Math.max(prev.end + ext, curr.end);
    const nextRenderEnd = Math.min(maxEnd, Math.max(prev.end, prev.end + ext));

    prevPlan.exitKind = chosenExit;
    prevPlan.exitDur = Math.min(prev.motionDur ?? overlap, (nextRenderEnd - prevPlan.renderStart) * 0.45);
    prevPlan.renderEnd = nextRenderEnd;
    prevPlan.bridgedOut = true;

    currPlan.enterKind = chosenEnter;
    currPlan.enterDur = Math.min(curr.motionDur ?? overlap, (currPlan.renderEnd - currPlan.renderStart) * 0.45);
    currPlan.bridgedIn = true;
  }

  return plans;
}

export interface ComputedEffectStyle {
  opacity: number;
  translateX: number;
  translateY: number;
  scale: number;
  blurPx: number;
  clipPath?: string;
}

export function computeEffectMotionStyle(
  kind: Exclude<EffectMotionKind, 'auto'>,
  phase: 'enter' | 'exit',
  progress01: number,
  feel: MotionFeel | undefined,
  baseW: number,
  baseH: number
): ComputedEffectStyle {
  const p = clamp01(progress01);
  if (kind === 'none') {
    return { opacity: 1, translateX: 0, translateY: 0, scale: 1, blurPx: 0 };
  }

  const profile = getFeelProfile(feel);
  const isEnter = phase === 'enter';
  const rem = isEnter ? 1 - p : p; // 0 at rest, 1 at offscreen edge

  switch (kind) {
    case 'whip-left': {
      const dist = Math.round(baseW * 0.42);
      const e = isEnter ? MOTION_EASINGS.expoOut(p) : Easing.in(Easing.cubic)(p);
      const tx = isEnter ? (1 - e) * dist : -e * dist;
      const blur = (isEnter ? 1 - e : e) * profile.blurMaxPx;
      const op = isEnter ? clamp01(p * 3.2) : clamp01((1 - p) * 2.8);
      return { opacity: op, translateX: tx, translateY: 0, scale: 1, blurPx: blur };
    }
    case 'whip-right': {
      const dist = Math.round(baseW * 0.42);
      const e = isEnter ? MOTION_EASINGS.expoOut(p) : Easing.in(Easing.cubic)(p);
      const tx = isEnter ? -(1 - e) * dist : e * dist;
      const blur = (isEnter ? 1 - e : e) * profile.blurMaxPx;
      const op = isEnter ? clamp01(p * 3.2) : clamp01((1 - p) * 2.8);
      return { opacity: op, translateX: tx, translateY: 0, scale: 1, blurPx: blur };
    }
    case 'slide-left': {
      const dist = Math.round(baseW * 0.14);
      const e = isEnter ? profile.easing(p) : Easing.in(Easing.quad)(p);
      const tx = isEnter ? (1 - e) * dist : -e * dist;
      const op = isEnter ? clamp01(p * 2.4) : clamp01((1 - p) * 2.4);
      return { opacity: op, translateX: tx, translateY: 0, scale: 1, blurPx: 0 };
    }
    case 'slide-right': {
      const dist = Math.round(baseW * 0.14);
      const e = isEnter ? profile.easing(p) : Easing.in(Easing.quad)(p);
      const tx = isEnter ? -(1 - e) * dist : e * dist;
      const op = isEnter ? clamp01(p * 2.4) : clamp01((1 - p) * 2.4);
      return { opacity: op, translateX: tx, translateY: 0, scale: 1, blurPx: 0 };
    }
    case 'slide-up': {
      const dist = Math.round(baseH * 0.065);
      const e = isEnter ? profile.easing(p) : Easing.in(Easing.quad)(p);
      const ty = isEnter ? (1 - e) * dist : -e * dist * 0.85;
      const op = isEnter ? clamp01(p * 2.4) : clamp01((1 - p) * 2.4);
      return { opacity: op, translateX: 0, translateY: ty, scale: 1, blurPx: 0 };
    }
    case 'push-zoom': {
      const e = isEnter ? MOTION_EASINGS.expoOut(p) : Easing.in(Easing.cubic)(p);
      const scale = isEnter
        ? interpolate(e, [0, 1], [0.86, 1])
        : interpolate(e, [0, 1], [1, 1.14]);
      const blur = (isEnter ? 1 - e : e) * (profile.blurMaxPx * 0.45);
      const op = isEnter ? clamp01(p * 2.6) : clamp01((1 - p) * 2.4);
      return { opacity: op, translateX: 0, translateY: 0, scale, blurPx: blur };
    }
    case 'match-cut': {
      const e = isEnter ? MOTION_EASINGS.expoOut(p) : Easing.in(Easing.exp)(p);
      const scale = isEnter
        ? interpolate(e, [0, 1], [0.58, 1])
        : interpolate(e, [0, 1], [1, 1.48]);
      const blur = (isEnter ? 1 - e : e) * (profile.blurMaxPx * 0.65);
      const op = isEnter ? clamp01(p * 3.0) : clamp01((1 - p) * 2.2);
      return { opacity: op, translateX: 0, translateY: 0, scale, blurPx: blur };
    }
    case 'rack-focus': {
      const e = isEnter ? MOTION_EASINGS.smoothInOut(p) : MOTION_EASINGS.smoothInOut(p);
      const factor = isEnter ? 1 - e : e;
      const blur = factor * Math.max(10, profile.blurMaxPx * 0.85);
      const scale = 1 + factor * 0.04;
      const op = isEnter ? clamp01(p * 1.9) : clamp01((1 - p) * 1.9);
      return { opacity: op, translateX: 0, translateY: 0, scale, blurPx: blur };
    }
    case 'pop-spring': {
      if (isEnter) {
        const res = computeAnticipationOvershoot(p, 0.04, profile.overshoot);
        const scale = clamp01(res.value) * 0.12 + 0.88 + Math.max(0, res.value - 1) * 0.65;
        const op = clamp01(p * 3.2);
        return { opacity: op, translateX: 0, translateY: 0, scale, blurPx: 0 };
      }
      const e = Easing.in(Easing.back(1.2))(p);
      return {
        opacity: clamp01((1 - p) * 2.4),
        translateX: 0,
        translateY: 0,
        scale: 1 - e * 0.16,
        blurPx: 0,
      };
    }
    case 'mask-wipe': {
      const e = isEnter ? MOTION_EASINGS.expoOut(p) : Easing.in(Easing.cubic)(p);
      const insetPct = isEnter ? (1 - e) * 100 : e * 100;
      const clipPath = isEnter
        ? `inset(0 ${insetPct.toFixed(1)}% 0 0)`
        : `inset(0 0 0 ${insetPct.toFixed(1)}%)`;
      return {
        opacity: isEnter ? clamp01(p * 4) : clamp01((1 - p) * 4),
        translateX: (isEnter ? (1 - e) : -e) * 26 * (rem >= 0 ? 1 : 1),
        translateY: 0,
        scale: 1,
        blurPx: 0,
        clipPath,
      };
    }
  }
}

export function computeSpeakerIntraMotion(
  seg: LayoutSegment | undefined,
  t: number,
  feel?: MotionFeel
): number {
  if (!seg || !seg.cameraMotion || seg.cameraMotion === 'none') return 1;
  const dur = Math.max(0.2, seg.end - seg.start);
  const progress = clamp01((t - seg.start) / dur);
  const profile = getFeelProfile(feel);
  const strength = Math.max(0.25, Math.min(2.0, seg.cameraMotionStrength ?? 1));

  if (seg.cameraMotion === 'zoom-pulse') {
    const peak = Math.max(0.15, Math.min(0.85, seg.cameraPulsePeak ?? 0.42));
    const holdHalf = Math.min(0.08, 0.22 / dur);
    const peakStart = Math.max(0.05, peak - holdHalf);
    const peakEnd = Math.min(0.95, peak + holdHalf);
    const amp = (profile.pulseScaleDefault - 1) * strength;

    if (progress <= peakStart) {
      const k = clamp01(progress / peakStart);
      return 1 + amp * MOTION_EASINGS.expoOut(k);
    }
    if (progress <= peakEnd) {
      return 1 + amp;
    }
    const k = clamp01((progress - peakEnd) / Math.max(0.05, 1 - peakEnd));
    return 1 + amp * (1 - MOTION_EASINGS.smoothInOut(k));
  }

  if (seg.cameraMotion === 'push-in') {
    const amp = 0.085 * strength;
    return 1 + amp * MOTION_EASINGS.smoothInOut(progress);
  }

  if (seg.cameraMotion === 'pull-out') {
    const amp = 0.085 * strength;
    return 1 + amp * (1 - MOTION_EASINGS.smoothInOut(progress));
  }

  if (seg.cameraMotion === 'dolly-breath') {
    const amp = 0.045 * strength;
    return 1 + amp * Math.sin(progress * Math.PI);
  }

  return 1;
}

export interface StageTransitionResult {
  active: boolean;
  kind?: StageTransitionKind;
  transform: string;
  filter?: string;
  opacity: number;
}

export function computeStageTransition(
  layouts: LayoutSegment[],
  t: number,
  motionIds: string[] | undefined,
  feel: MotionFeel | undefined,
  baseW: number
): StageTransitionResult {
  const sorted = [...layouts].sort((a, b) => a.start - b.start);
  if (sorted.length < 2) {
    return { active: false, transform: 'none', opacity: 1 };
  }

  const profile = getFeelProfile(feel);
  const pools = buildMotionPools(motionIds);

  // Locate closest cut boundary that triggers a stage transition
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    const explicit = curr.transitionIn;

    if (explicit === 'cut' || explicit === 'smooth' || explicit === 'punch') {
      continue;
    }

    const majorMediaOrStageSwitch =
      (prev.mediaSrc ?? '') !== (curr.mediaSrc ?? '') ||
      (prev.mode === 'screen-only') !== (curr.mode === 'screen-only') ||
      (prev.mode === 'watermark') !== (curr.mode === 'watermark') ||
      prev.mode.startsWith('split-') !== curr.mode.startsWith('split-');

    let kind: StageTransitionKind | undefined;
    if (
      explicit === 'whip-left' ||
      explicit === 'whip-right' ||
      explicit === 'match-cut' ||
      explicit === 'rack-focus'
    ) {
      kind = explicit;
    } else if ((!explicit || explicit === 'auto') && majorMediaOrStageSwitch) {
      kind = pools.stagePool[(i - 1) % pools.stagePool.length];
    }

    if (!kind) continue;

    const dur = Math.max(0.24, Math.min(1.1, curr.transitionDur ?? profile.stageDur));
    const cutT = curr.start;
    const winStart = Math.max(0, cutT - dur * 0.48);
    const winEnd = cutT + dur * 0.52;

    if (t < winStart || t > winEnd) continue;

    const p = clamp01((t - winStart) / Math.max(0.05, winEnd - winStart));

    if (kind === 'whip-left' || kind === 'whip-right') {
      const dir = kind === 'whip-right' ? -1 : 1;
      const whip = computeWhipPan(p, Math.round(baseW * 0.55));
      const tx = whip.isSceneB ? whip.inX * dir : whip.outX * dir;
      const blur = Math.min(profile.blurMaxPx, whip.blurPx);
      const scale = 1.03 + (blur / 24) * 0.03;
      const distRatio = clamp01(Math.abs(p - 0.48) * 3.8);
      const op = 0.55 + 0.45 * distRatio;
      return {
        active: true,
        kind,
        transform: `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${scale.toFixed(4)})`,
        filter: blur >= 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity: op,
      };
    }

    if (kind === 'match-cut') {
      const pivot = 0.48;
      if (p < pivot) {
        const k = Easing.in(Easing.exp)(p / pivot);
        const scale = interpolate(k, [0, 1], [1, 1.36]);
        const blur = k * (profile.blurMaxPx * 0.55);
        return {
          active: true,
          kind,
          transform: `scale(${scale.toFixed(4)})`,
          filter: blur >= 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
          opacity: interpolate(k, [0, 1], [1, 0.72]),
        };
      }
      const k = MOTION_EASINGS.expoOut((p - pivot) / (1 - pivot));
      const scale = interpolate(k, [0, 1], [0.84, 1]);
      const blur = (1 - k) * (profile.blurMaxPx * 0.45);
      return {
        active: true,
        kind,
        transform: `scale(${scale.toFixed(4)})`,
        filter: blur >= 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity: interpolate(k, [0, 1], [0.76, 1]),
      };
    }

    // rack-focus
    const bell = Math.sin(p * Math.PI);
    const blur = bell * Math.max(10, profile.blurMaxPx * 0.75);
    const scale = 1 + bell * 0.035;
    return {
      active: true,
      kind,
      transform: `scale(${scale.toFixed(4)})`,
      filter: blur >= 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
      opacity: 1 - bell * 0.18,
    };
  }

  return { active: false, transform: 'none', opacity: 1 };
}
