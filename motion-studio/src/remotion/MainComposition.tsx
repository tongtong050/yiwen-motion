import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  getRemotionEnvironment,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Audio, Video } from '@remotion/media';
import {
  FONT_SANS,
  getDesignDimensions,
  resolveAccentColor,
  resolveMediaUrl,
} from '../core/themes';
import type {
  EffectInstance,
  LayoutSegment,
  MotionFeel,
  MotionProject,
  ThemeTokens,
} from '../core/types';
import {
  type FeelProfile,
  type ResolvedEffectMotionPlan,
  computeEffectMotionStyle,
  computeSpeakerIntraMotion,
  computeStageTransition,
  getFeelProfile,
  resolveEffectMotionPlans,
} from '../core/motionRuntime';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { EffectTransitionProvider } from '../effects/shared/primitives';
import { MOTION_EASINGS } from '../motions/primitives';
import { StyleGrainOverlay } from '../styles/shared/Backdrops';
import { resolveStyleDef } from '../styles/registry.generated';
import { StyledCaptionBar } from './StyledCaptionBar';

interface PoseBox {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  ring: number;
  opacity: number;
  faceCx: number;
  faceCy: number;
  pipZoom: number;
  showPipTag: number;
  cameraScale: number;
  cameraOffsetX: number;
  cameraOffsetY: number;
  isSplit: number;
}

function getLayoutPose(seg: LayoutSegment | undefined, baseW: number, baseH: number): PoseBox {
  const mode = seg?.mode ?? 'fullscreen';
  const isPortrait = baseW < baseH;
  const pipSize = seg?.pipSize ?? (isPortrait ? 240 : 304);
  const pipW = pipSize;
  const pipH = seg?.pipShape === 'rounded' ? Math.round(pipSize * 0.78) : pipSize;
  const r = seg?.pipShape === 'rounded' ? 28 : Math.round(pipSize / 2);
  const faceCx = seg?.faceCx ?? 0.5;
  const faceCy = seg?.faceCy ?? 0.38;
  const pipZoom = seg?.pipZoom ?? 1.65;
  const showPipTag = seg?.showPipTag === false ? 0 : 1;
  const cameraScale = Math.max(1, Math.min(1.8, seg?.cameraScale ?? 1));
  const cameraOffsetX = Math.max(-0.4, Math.min(0.4, seg?.cameraOffsetX ?? 0));
  const cameraOffsetY = Math.max(-0.3, Math.min(0.3, seg?.cameraOffsetY ?? 0));

  const marginX = isPortrait ? 40 : 54;
  const marginTop = isPortrait ? 130 : 96;
  const marginBottom = isPortrait ? 260 : 120;

  switch (mode) {
    case 'split-left': {
      const splitW = isPortrait ? baseW - 80 : Math.round(baseW * 0.4);
      const splitH = isPortrait ? Math.round(baseH * 0.4) : baseH - 186;
      return {
        x: isPortrait ? 40 : 54,
        y: isPortrait ? 124 : 86,
        w: splitW,
        h: splitH,
        r: 26,
        ring: 1,
        opacity: 1,
        faceCx,
        faceCy,
        pipZoom: Math.max(1.18, seg?.cameraScale ?? 1.18),
        showPipTag: seg?.showPipTag ? 1 : 0,
        cameraScale: Math.max(1.18, cameraScale),
        cameraOffsetX,
        cameraOffsetY,
        isSplit: 1,
      };
    }
    case 'split-right': {
      const splitW = isPortrait ? baseW - 80 : Math.round(baseW * 0.4);
      const splitH = isPortrait ? Math.round(baseH * 0.4) : baseH - 186;
      return {
        x: isPortrait ? 40 : baseW - splitW - 54,
        y: isPortrait ? 124 : 86,
        w: splitW,
        h: splitH,
        r: 26,
        ring: 1,
        opacity: 1,
        faceCx,
        faceCy,
        pipZoom: Math.max(1.18, seg?.cameraScale ?? 1.18),
        showPipTag: seg?.showPipTag ? 1 : 0,
        cameraScale: Math.max(1.18, cameraScale),
        cameraOffsetX,
        cameraOffsetY,
        isSplit: 1,
      };
    }
    case 'pip-br':
      return {
        x: baseW - pipW - marginX,
        y: baseH - pipH - marginBottom,
        w: pipW,
        h: pipH,
        r,
        ring: 1,
        opacity: 1,
        faceCx,
        faceCy,
        pipZoom,
        showPipTag,
        cameraScale: 1,
        cameraOffsetX: 0,
        cameraOffsetY: 0,
        isSplit: 0,
      };
    case 'pip-bl':
      return {
        x: marginX,
        y: baseH - pipH - marginBottom,
        w: pipW,
        h: pipH,
        r,
        ring: 1,
        opacity: 1,
        faceCx,
        faceCy,
        pipZoom,
        showPipTag,
        cameraScale: 1,
        cameraOffsetX: 0,
        cameraOffsetY: 0,
        isSplit: 0,
      };
    case 'pip-tr':
      return {
        x: baseW - pipW - marginX,
        y: marginTop,
        w: pipW,
        h: pipH,
        r,
        ring: 1,
        opacity: 1,
        faceCx,
        faceCy,
        pipZoom,
        showPipTag,
        cameraScale: 1,
        cameraOffsetX: 0,
        cameraOffsetY: 0,
        isSplit: 0,
      };
    case 'pip-tl':
      return {
        x: marginX,
        y: marginTop,
        w: pipW,
        h: pipH,
        r,
        ring: 1,
        opacity: 1,
        faceCx,
        faceCy,
        pipZoom,
        showPipTag,
        cameraScale: 1,
        cameraOffsetX: 0,
        cameraOffsetY: 0,
        isSplit: 0,
      };
    case 'screen-only':
      return {
        x: baseW - pipW - marginX,
        y: baseH - pipH - marginBottom,
        w: pipW,
        h: pipH,
        r,
        ring: 0,
        opacity: 0,
        faceCx,
        faceCy,
        pipZoom: 1,
        showPipTag: 0,
        cameraScale: 1,
        cameraOffsetX: 0,
        cameraOffsetY: 0,
        isSplit: 0,
      };
    case 'watermark':
    case 'fullscreen':
    default:
      return {
        x: 0,
        y: 0,
        w: baseW,
        h: baseH,
        r: 0,
        ring: 0,
        opacity: 1,
        faceCx,
        faceCy,
        pipZoom: 1,
        showPipTag: 0,
        cameraScale,
        cameraOffsetX,
        cameraOffsetY,
        isSplit: 0,
      };
  }
}

function interpolatePoseAt(
  layouts: LayoutSegment[],
  t: number,
  baseW: number,
  baseH: number,
  feelProfile: FeelProfile
): { pose: PoseBox; currentSeg: LayoutSegment | undefined } {
  const sorted = [...layouts].sort((a, b) => a.start - b.start);
  if (sorted.length === 0) {
    return { pose: getLayoutPose(undefined, baseW, baseH), currentSeg: undefined };
  }

  let idx = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (t >= sorted[i].start) idx = i;
  }

  const currSeg = sorted[idx];
  const prevSeg = idx > 0 ? sorted[idx - 1] : currSeg;
  const currPose = getLayoutPose(currSeg, baseW, baseH);
  const prevPose = getLayoutPose(prevSeg, baseW, baseH);

  const transKind = currSeg.transitionIn ?? 'auto';
  const elapsed = t - currSeg.start;
  let p = 1;

  if (idx > 0 && transKind !== 'cut') {
    const transDur =
      transKind === 'punch'
        ? Math.min(0.24, (currSeg.transitionDur ?? feelProfile.camTransDur) * 0.7)
        : currSeg.transitionDur ?? feelProfile.camTransDur;
    const easingFn =
      transKind === 'punch' ? MOTION_EASINGS.backOut : feelProfile.easing;
    p =
      elapsed >= transDur
        ? 1
        : interpolate(elapsed, [0, Math.max(0.04, transDur)], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: easingFn,
          });
  }

  const mix = (k: keyof PoseBox) => prevPose[k] + (currPose[k] - prevPose[k]) * p;
  return {
    pose: {
      x: mix('x'),
      y: mix('y'),
      w: mix('w'),
      h: mix('h'),
      r: mix('r'),
      ring: mix('ring'),
      opacity: mix('opacity'),
      faceCx: mix('faceCx'),
      faceCy: mix('faceCy'),
      pipZoom: mix('pipZoom'),
      showPipTag: mix('showPipTag'),
      cameraScale: mix('cameraScale'),
      cameraOffsetX: mix('cameraOffsetX'),
      cameraOffsetY: mix('cameraOffsetY'),
      isSplit: mix('isSplit'),
    },
    currentSeg: currSeg,
  };
}

interface MotionWrappedEffectProps {
  plan: ResolvedEffectMotionPlan;
  feel: MotionFeel | undefined;
  baseW: number;
  baseH: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  fps: number;
  durationInFrames: number;
  children: React.ReactNode;
}

const MotionWrappedEffect: React.FC<MotionWrappedEffectProps> = ({
  plan,
  feel,
  baseW,
  baseH,
  offsetX,
  offsetY,
  scale,
  fps,
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const localSec = frame / fps;
  const totalSec = durationInFrames / fps;

  let mOpacity = 1;
  let mTx = 0;
  let mTy = 0;
  let mScale = 1;
  let mBlur = 0;
  let mClip: string | undefined;

  if (plan.enterKind !== 'none' && plan.enterDur > 0 && localSec < plan.enterDur) {
    const p = localSec / plan.enterDur;
    const st = computeEffectMotionStyle(plan.enterKind, 'enter', p, feel, baseW, baseH);
    mOpacity *= st.opacity;
    mTx += st.translateX;
    mTy += st.translateY;
    mScale *= st.scale;
    mBlur = Math.max(mBlur, st.blurPx);
    if (st.clipPath) mClip = st.clipPath;
  }

  if (plan.exitKind !== 'none' && plan.exitDur > 0 && localSec > totalSec - plan.exitDur) {
    const p = (localSec - (totalSec - plan.exitDur)) / plan.exitDur;
    const st = computeEffectMotionStyle(plan.exitKind, 'exit', p, feel, baseW, baseH);
    mOpacity *= st.opacity;
    mTx += st.translateX;
    mTy += st.translateY;
    mScale *= st.scale;
    mBlur = Math.max(mBlur, st.blurPx);
    if (st.clipPath) mClip = st.clipPath;
  }

  return (
    <EffectTransitionProvider
      value={{
        suppressEnterOpacity: plan.enterKind !== 'none',
        suppressExitOpacity: plan.exitKind !== 'none',
      }}
    >
      <AbsoluteFill
        style={{
          opacity: mOpacity,
          transform: `translate3d(${(offsetX + mTx).toFixed(2)}px, ${(offsetY + mTy).toFixed(2)}px, 0) scale(${(scale * mScale).toFixed(4)})`,
          transformOrigin: 'center center',
          filter: mBlur >= 0.25 ? `blur(${mBlur.toFixed(1)}px)` : undefined,
          clipPath: mClip,
        }}
      >
        {children}
      </AbsoluteFill>
    </EffectTransitionProvider>
  );
};

export interface MainCompositionProps {
  project: MotionProject;
  renderQuality?: '1080p' | '4k';
}

export const MainComposition: React.FC<MainCompositionProps> = ({ project }) => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();
  const isRendering = getRemotionEnvironment().isRendering;
  const t = frame / fps;

  const { width: baseW, height: baseH } = getDesignDimensions(project.aspectRatio);
  const stageScale = width / baseW;

  const activeStyle = resolveStyleDef(project.styleId || project.theme);
  const theme: ThemeTokens = activeStyle.tokens;
  const effectiveFeel: MotionFeel | undefined = project.motionFeelOverride ?? theme.motionFeel;
  const globalAccent = project.accentOverride || theme.accent;
  const BackdropComp = activeStyle.BackdropComponent;
  const feelProfile = getFeelProfile(effectiveFeel);
  const activeMotionIds = useMemo(
    () =>
      project.motionIds && project.motionIds.length > 0
        ? project.motionIds
        : activeStyle.recommendedMotions ?? [],
    [project.motionIds, activeStyle.recommendedMotions]
  );

  const { pose, currentSeg } = interpolatePoseAt(
    project.layouts,
    t,
    baseW,
    baseH,
    feelProfile
  );
  const intraMotionScale = computeSpeakerIntraMotion(currentSeg, t, effectiveFeel);
  const stageTrans = computeStageTransition(
    project.layouts,
    t,
    activeMotionIds,
    effectiveFeel,
    baseW
  );

  const mainVideoUrl = resolveMediaUrl(
    (!isRendering && project.media?.previewMainVideo) || project.media?.mainVideo,
    isRendering,
    staticFile
  );
  const bgmUrl = resolveMediaUrl(project.media?.bgm?.src, isRendering, staticFile);
  const screenMediaUrl = resolveMediaUrl(currentSeg?.mediaSrc, isRendering, staticFile);

  const isPipWindow = pose.ring > 0.05 && pose.isSplit < 0.5;
  const isSplitOrPip = pose.ring > 0.05;
  const pipFloatY = isPipWindow ? Math.sin(t * 1.9 + 0.5) * 3.5 * pose.ring : 0;
  const radius = Math.round(pose.r * 10) / 10;

  const getLayerOf = (eff: EffectInstance) =>
    eff.layer ?? EFFECTS_MAP.get(eff.kind)?.layer ?? 'front';

  const effectPlans = useMemo(
    () =>
      resolveEffectMotionPlans(
        project.effects,
        getLayerOf,
        activeMotionIds,
        effectiveFeel,
        project.durationSec
      ),
    [project.effects, activeMotionIds, effectiveFeel, project.durationSec]
  );

  // Gather all active SFX hits (effect defaults + manual sfx cues)
  const sfxHits = useMemo(() => {
    const hits: { id: string; frame: number; src: string; volume: number }[] = [];
    for (const eff of project.effects) {
      const def = EFFECTS_MAP.get(eff.kind);
      const sfxCfg = eff.sfx;
      const sound = sfxCfg ? (sfxCfg.enabled ? sfxCfg.sound : 'none') : def?.defaultSfx ?? 'none';
      if (sound && sound !== 'none') {
        const url = resolveMediaUrl(
          sound.includes('/') || sound.includes('.') ? sound : `sfx://${sound}`,
          isRendering,
          staticFile
        );
        if (url) {
          hits.push({
            id: `esfx-${eff.id}`,
            frame: Math.max(0, Math.round(eff.start * fps)),
            src: url,
            volume: sfxCfg?.volume ?? 0.26,
          });
        }
      }
    }
    for (const cue of project.sfx ?? []) {
      const url = resolveMediaUrl(
        cue.sound.includes('/') || cue.sound.includes('.') ? cue.sound : `sfx://${cue.sound}`,
        isRendering,
        staticFile
      );
      if (url) {
        hits.push({
          id: `csfx-${cue.id}`,
          frame: Math.max(0, Math.round(cue.at * fps)),
          src: url,
          volume: cue.volume ?? 0.28,
        });
      }
    }
    return hits;
  }, [project.effects, project.sfx, fps, isRendering]);

  const getOralVolume = (f: number) => {
    const sec = f / fps;
    if (project.media?.muteRanges?.some((r) => sec >= r.start && sec <= r.end)) {
      return 0;
    }
    let vol = 1.0;
    for (const hit of sfxHits) {
      if (f >= hit.frame - 1 && f <= hit.frame + 12) {
        const env = interpolate(f, [hit.frame - 1, hit.frame + 1, hit.frame + 10, hit.frame + 12], [1, 0.9, 0.9, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        vol = Math.min(vol, env);
      }
    }
    return vol;
  };

  const getBgmVolume = (f: number) => {
    const bgm = project.media?.bgm;
    if (!bgm) return 0;
    const sec = f / fps;
    const speaking = project.captions.some((c) => sec >= c.start - 0.08 && sec <= c.end + 0.08);
    const base = speaking ? bgm.duckVolume ?? 0.14 : bgm.volume ?? 0.24;
    let dipScale = 1;
    for (const dip of bgm.dips ?? []) {
      const ramp = Math.max(0.04, dip.rampSec ?? 0.15);
      const outRamp = Math.max(0.03, ramp * 0.5);
      const targetScale = Math.min(1, Math.max(0, dip.gain) / Math.max(0.01, base));
      if (sec >= dip.start - ramp && sec <= dip.end) {
        const s =
          sec < dip.start
            ? interpolate(sec, [dip.start - ramp, dip.start], [1, targetScale], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            : sec > dip.end - outRamp
            ? interpolate(sec, [dip.end - outRamp, dip.end], [targetScale, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            : targetScale;
        dipScale = Math.min(dipScale, s);
      }
    }
    const fadeSec = Math.max(0.2, bgm.fadeOutSec ?? 2.2);
    const fadeOut = interpolate(
      sec,
      [Math.max(0, project.durationSec - fadeSec), project.durationSec],
      [1, 0.08],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    return base * dipScale * fadeOut;
  };

  const renderEffectList = (filterFn: (eff: EffectInstance) => boolean, zIndex: number) => (
    <AbsoluteFill style={{ zIndex, pointerEvents: 'none' }}>
      {project.effects.filter(filterFn).map((eff) => {
        const def = EFFECTS_MAP.get(eff.kind);
        if (!def) return null;
        const plan = effectPlans.get(eff.id) ?? {
          effectId: eff.id,
          renderStart: eff.start,
          renderEnd: eff.end,
          enterKind: 'none' as const,
          exitKind: 'none' as const,
          enterDur: 0,
          exitDur: 0,
          bridgedIn: false,
          bridgedOut: false,
        };
        const from = Math.max(0, Math.round(plan.renderStart * fps));
        const durFrames = Math.max(1, Math.round((plan.renderEnd - plan.renderStart) * fps));
        const durSec = durFrames / fps;
        const effStyle =
          eff.styleOverride || eff.themeOverride
            ? resolveStyleDef(eff.styleOverride || eff.themeOverride)
            : activeStyle;
        const effTheme = effStyle.tokens;
        const mergedParams = { ...def.defaults, ...(eff.params ?? {}) };
        const accentColor = resolveAccentColor(
          effTheme,
          typeof mergedParams.accent === 'string' ? mergedParams.accent : undefined,
          project.accentOverride || effTheme.accent
        );
        const Comp = def.Component;
        const ox = eff.offsetX ?? 0;
        const oy = eff.offsetY ?? 0;
        const sc = eff.scale ?? 1;

        return (
          <Sequence key={eff.id} from={from} durationInFrames={durFrames}>
            <MotionWrappedEffect
              plan={plan}
              feel={effectiveFeel}
              baseW={baseW}
              baseH={baseH}
              offsetX={ox}
              offsetY={oy}
              scale={sc}
              fps={fps}
              durationInFrames={durFrames}
            >
              <Comp
                params={mergedParams}
                theme={effTheme}
                accentColor={accentColor}
                durationSec={durSec}
                durationInFrames={durFrames}
                fps={fps}
                aspectRatio={project.aspectRatio}
                isRendering={isRendering}
              />
            </MotionWrappedEffect>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );

  // Active caption
  const activeCaption = project.captionsStyle?.enabled
    ? project.captions.find((c) => t >= c.start && t <= c.end)
    : undefined;

  const showWatermarkBg =
    !mainVideoUrl ||
    currentSeg?.mode === 'watermark' ||
    pose.isSplit > 0.05 ||
    (currentSeg?.mode !== 'fullscreen' && !screenMediaUrl);

  const pipBorderKind = theme.pipBorderStyle ?? 'glow-ring';
  const pipBoxShadow = (() => {
    if (!isSplitOrPip) return 'none';
    if (pipBorderKind === 'ink-frame') {
      return `0 18px 40px rgba(28,25,23,0.22), 0 0 0 ${3 * pose.ring}px ${theme.ink}`;
    }
    if (pipBorderKind === 'tape-frame') {
      return `3px 6px 14px rgba(23,23,22,0.28), 0 0 0 ${6 * pose.ring}px #F3EFE6, 0 0 0 ${7.5 * pose.ring}px rgba(23,23,22,0.22)`;
    }
    if (pipBorderKind === 'hard-black') {
      return `8px 8px 0 ${globalAccent}, 0 0 0 ${3.5 * pose.ring}px #111111`;
    }
    if (pipBorderKind === 'cutout-white') {
      return `0 14px 30px rgba(4,9,18,0.65), 0 0 0 ${7 * pose.ring}px #EFECE6`;
    }
    if (pipBorderKind === 'film-frame') {
      return `0 18px 44px rgba(0,0,0,0.78), 0 0 0 ${3 * pose.ring}px ${globalAccent}`;
    }
    if (pipBorderKind === 'silver-ring') {
      return `0 20px 48px rgba(15,23,42,0.16), 0 0 0 ${2.5 * pose.ring}px rgba(255,255,255,0.9)`;
    }
    if (pipBorderKind === 'gold-frame') {
      return `0 22px 54px rgba(0,0,0,${0.65 * pose.ring}), 0 0 0 ${2.5 * pose.ring}px ${theme.amber}`;
    }
    return `0 22px 54px rgba(0,0,0,${0.6 * pose.ring}), 0 0 0 ${3 * pose.ring}px ${globalAccent}B0`;
  })();

  // Speaker & RVM shared camera math (fullscreen zoom/offset/pulse + split + pip)
  const effectiveSpeakerZoom = isPipWindow
    ? pose.pipZoom
    : pose.isSplit > 0.5
    ? Math.max(pose.pipZoom, pose.cameraScale) * intraMotionScale
    : pose.cameraScale * intraMotionScale;
  const isFullUnclipped =
    pose.ring <= 0.01 &&
    Math.abs(pose.w - baseW) < 1 &&
    Math.abs(pose.h - baseH) < 1 &&
    effectiveSpeakerZoom <= 1.001 &&
    Math.abs(pose.cameraOffsetX) <= 0.001 &&
    Math.abs(pose.cameraOffsetY) <= 0.001;

  const speakerCoverW = Math.max(pose.w, pose.h * (16 / 9));
  const speakerCoverH = speakerCoverW * (9 / 16);
  const speakerVw = isFullUnclipped ? baseW : speakerCoverW * effectiveSpeakerZoom;
  const speakerVh = isFullUnclipped ? baseH : speakerCoverH * effectiveSpeakerZoom;
  const speakerAnchorX = isPipWindow ? 0.5 : 0.5 + pose.cameraOffsetX;
  const speakerAnchorY = isPipWindow ? 0.46 : pose.faceCy + pose.cameraOffsetY;
  const speakerDx = isFullUnclipped
    ? 0
    : Math.min(0, Math.max(pose.w - speakerVw, pose.w * speakerAnchorX - speakerVw * pose.faceCx));
  const speakerDy = isFullUnclipped
    ? 0
    : Math.min(0, Math.max(pose.h - speakerVh, pose.h * speakerAnchorY - speakerVh * pose.faceCy));

  const speakerVideoStyle: React.CSSProperties = isFullUnclipped
    ? { width: '100%', height: '100%', objectFit: 'cover' }
    : {
        position: 'absolute',
        width: speakerVw,
        height: speakerVh,
        left: speakerDx,
        top: speakerDy,
        maxWidth: 'none',
        maxHeight: 'none',
        objectFit: 'cover',
      };

  const renderSpeakerNode = (zIndex: number) => {
    if (mainVideoUrl) {
      return (
        <div
          style={{
            position: 'absolute',
            left: pose.x,
            top: pose.y + pipFloatY,
            width: pose.w,
            height: pose.h,
            borderRadius: radius,
            opacity: pose.opacity,
            boxShadow: pipBoxShadow,
            zIndex,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: radius,
              overflow: 'hidden',
              clipPath: radius > 0.5 ? `inset(0px round ${radius}px)` : undefined,
              WebkitMaskImage:
                radius > 0.5 ? '-webkit-radial-gradient(white, black)' : undefined,
              background: theme.bg,
              transform: 'translateZ(0)',
            }}
          >
            {isRendering ? (
              <OffthreadVideo
                src={mainVideoUrl}
                volume={getOralVolume}
                style={speakerVideoStyle}
              />
            ) : (
              <Video
                src={mainVideoUrl}
                volume={getOralVolume}
                style={speakerVideoStyle}
              />
            )}
          </div>
          {isPipWindow && pose.ring > 0.85 && pose.showPipTag > 0.5 ? (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: -10,
                transform: 'translateX(-50%)',
                padding: '3px 14px',
                borderRadius: 999,
                background: theme.isDark ? 'rgba(15, 18, 24, 0.94)' : 'rgba(255, 255, 255, 0.94)',
                border: `1.5px solid ${globalAccent}99`,
                boxShadow: '0 6px 16px rgba(0,0,0,0.48)',
                color: theme.ink,
                fontFamily: FONT_SANS,
                fontSize: 14,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                opacity: pose.ring,
                zIndex: 3,
              }}
            >
              @一文同学
            </div>
          ) : null}
        </div>
      );
    }

    // Elegant visual placeholder when previewing split/pip without mainVideo (e.g. Demo Project)
    if (pose.isSplit > 0.15 || (isPipWindow && pose.opacity > 0.1)) {
      return (
        <div
          style={{
            position: 'absolute',
            left: pose.x,
            top: pose.y + pipFloatY,
            width: pose.w,
            height: pose.h,
            borderRadius: radius,
            opacity: pose.opacity * 0.96,
            boxShadow: pipBoxShadow,
            background: theme.isDark
              ? `radial-gradient(circle at 50% 34%, ${globalAccent}28 0%, rgba(16,22,30,0.92) 70%)`
              : `radial-gradient(circle at 50% 34%, ${globalAccent}20 0%, rgba(241,245,249,0.94) 70%)`,
            border: `1.5px solid ${globalAccent}66`,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            zIndex,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: Math.min(120, Math.round(pose.w * 0.28)),
              height: Math.min(120, Math.round(pose.w * 0.28)),
              borderRadius: '50%',
              border: `2px solid ${globalAccent}88`,
              background: `${globalAccent}18`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_SANS,
              fontSize: Math.max(16, Math.round(pose.w * 0.055)),
              fontWeight: 900,
              color: globalAccent,
              transform: `scale(${effectiveSpeakerZoom.toFixed(3)})`,
            }}
          >
            CAM
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: isPipWindow ? 12 : 16,
              fontWeight: 800,
              color: theme.ink,
              opacity: 0.9,
            }}
          >
            {isPipWindow ? '画中画锚点' : '主讲分屏景别'} · {effectiveSpeakerZoom.toFixed(2)}×
          </div>
        </div>
      );
    }

    return null;
  };

  const renderRvmLayer = () =>
    (project.media?.rvmSegments ?? []).map((seg) => {
      const rvmUrl = resolveMediaUrl(seg.src, isRendering, staticFile);
      if (!rvmUrl) return null;
      const from = Math.max(0, Math.round(seg.start * fps));
      const dur = Math.max(1, Math.round((seg.end - seg.start) * fps));
      const startFrom = Math.max(0, Math.round((seg.sourceOffsetSec ?? 0) * fps));
      const rvmStyle: React.CSSProperties =
        !isPipWindow && !isFullUnclipped && pose.isSplit < 0.05
          ? speakerVideoStyle
          : { width: '100%', height: '100%', objectFit: 'cover' };
      return (
        <Sequence key={seg.id} from={from} durationInFrames={dur}>
          <AbsoluteFill style={{ zIndex: 8, pointerEvents: 'none', overflow: 'hidden' }}>
            {isRendering ? (
              <OffthreadVideo
                src={rvmUrl}
                startFrom={startFrom}
                muted
                transparent
                style={rvmStyle}
              />
            ) : (
              <Video
                src={rvmUrl}
                trimBefore={startFrom}
                muted
                style={rvmStyle}
              />
            )}
          </AbsoluteFill>
        </Sequence>
      );
    });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: baseW,
          height: baseH,
          flexShrink: 0,
          transform: `scale(${stageScale})`,
          transformOrigin: 'top left',
          overflow: 'hidden',
          backgroundColor: theme.bg,
        }}
      >
        {/* 舞台摄像机容器：承载底板、录屏/B-roll、非 PiP 人物与动效层，触发舞台级转场时整屏运镜 */}
        <AbsoluteFill
          style={{
            transform: stageTrans.active ? stageTrans.transform : undefined,
            filter: stageTrans.active ? stageTrans.filter : undefined,
            opacity: stageTrans.active ? stageTrans.opacity : 1,
            transformOrigin: 'center center',
          }}
        >
          {/* Layer 1: 风格专属动态底板 (Z=1) */}
          {showWatermarkBg ? (
            <AbsoluteFill style={{ zIndex: 1 }}>
              <BackdropComp
                tokens={theme}
                accentColor={globalAccent}
                watermarkLabel={project.watermarkLabel || '一文同学'}
                durationSec={project.durationSec}
                durationInFrames={Math.max(1, Math.round(project.durationSec * fps))}
                fps={fps}
                aspectRatio={project.aspectRatio}
              />
            </AbsoluteFill>
          ) : null}

          {/* 录屏 / B-roll / 素材主画面底板 (Z=3) */}
          {project.layouts
            .filter((seg) => !!seg.mediaSrc)
            .map((seg) => {
              const mediaUrl = resolveMediaUrl(seg.mediaSrc, isRendering, staticFile);
              if (!mediaUrl) return null;
              const from = Math.max(0, Math.round(seg.start * fps));
              const dur = Math.max(1, Math.round((seg.end - seg.start) * fps));
              const localFrame = frame - from;
              const fadeFrames = Math.min(
                Math.floor(dur / 2),
                Math.max(0, Math.round((seg.mediaFadeSec ?? 0) * fps))
              );
              const mediaOpacity =
                fadeFrames > 0
                  ? Math.min(
                      interpolate(localFrame, [0, fadeFrames], [0, 1], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      }),
                      interpolate(localFrame, [dur - fadeFrames, dur], [1, 0], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      })
                    )
                  : 1;
              const startFromFrames = Math.max(0, Math.round((seg.mediaStartSec ?? 0) * fps));
              const playbackRate =
                seg.mediaPlaybackRate && Number.isFinite(seg.mediaPlaybackRate) && seg.mediaPlaybackRate > 0
                  ? seg.mediaPlaybackRate
                  : 1;
              const baseVol = Math.max(0, Math.min(1, seg.mediaVolume ?? 0));
              const isMuted = baseVol <= 0.001;
              const getSegVolume = (f: number) => {
                if (fadeFrames <= 0) return baseVol;
                const env = Math.min(
                  interpolate(f, [0, fadeFrames], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  interpolate(f, [dur - fadeFrames, dur], [1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                );
                return baseVol * env;
              };
              const dim = Math.max(0, Math.min(0.75, seg.mediaDim ?? 0));
              const segIsVideo = /\.(mp4|webm|mov)(\?|$)/i.test(mediaUrl);
              return (
                <Sequence key={`screen-${seg.id}`} from={from} durationInFrames={dur}>
                  <AbsoluteFill style={{ zIndex: 3, opacity: mediaOpacity }}>
                    {segIsVideo ? (
                      isRendering ? (
                        <OffthreadVideo
                          src={mediaUrl}
                          startFrom={startFromFrames}
                          playbackRate={playbackRate}
                          muted={isMuted}
                          volume={isMuted ? undefined : getSegVolume}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <Video
                          src={mediaUrl}
                          trimBefore={startFromFrames}
                          playbackRate={playbackRate}
                          muted={isMuted}
                          volume={isMuted ? undefined : getSegVolume}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      )
                    ) : (
                      <Img
                        src={mediaUrl}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    )}
                    {dim > 0 ? (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          pointerEvents: 'none',
                          background: `linear-gradient(180deg, rgba(0,0,0,${(dim * 0.25).toFixed(3)}) 0%, rgba(0,0,0,${(dim * 0.18).toFixed(3)}) 52%, rgba(0,0,0,${Math.min(0.88, dim * 1.35).toFixed(3)}) 100%)`,
                        }}
                      />
                    ) : null}
                  </AbsoluteFill>
                </Sequence>
              );
            })}

          {/* 全屏/分屏人物随舞台过场 (Z=2 或分屏 Z=10) */}
          {!isPipWindow ? renderSpeakerNode(pose.isSplit > 0.5 ? 10 : 2) : null}

          {/* Layer 2: 背后层动效 (Z=5) */}
          {renderEffectList((e) => getLayerOf(e) === 'behind' && e.kind !== 'brand-watermark-bg', 5)}

          {/* Layer 3: RVM 透明人像前景段 (Z=8) */}
          {!isPipWindow ? renderRvmLayer() : null}

          {/* Layer 4: 前景层与全屏动效卡 (Z=18) */}
          {renderEffectList((e) => {
            const l = getLayerOf(e);
            return l === 'front' || l === 'fullscreen';
          }, 18)}
        </AbsoluteFill>

        {/* 画中画小窗悬浮层 (Z=24): 舞台转场时保持锚点稳定不乱甩 */}
        {isPipWindow ? renderSpeakerNode(24) : null}

        {/* Layer 5: 转场层 (Z=35) */}
        {renderEffectList((e) => getLayerOf(e) === 'transition', 35)}

        {/* Layer 6: 风格匹配双语字幕 (Z=40) */}
        {activeCaption ? (
          <StyledCaptionBar
            text={activeCaption.text}
            en={activeCaption.en}
            tokens={theme}
            accentColor={globalAccent}
            baseW={baseW}
            bottomMargin={project.captionsStyle?.bottomMargin ?? (baseW < baseH ? 120 : 52)}
            fontSize={project.captionsStyle?.fontSize ?? 38}
            showEn={project.captionsStyle?.showEn}
          />
        ) : null}

        <StyleGrainOverlay opacity={theme.grainOpacity} />

        {/* Audio Layer: BGM + SFX */}
        {bgmUrl ? <Audio src={bgmUrl} volume={getBgmVolume} loop /> : null}
        {sfxHits.map((hit) => (
          <Sequence key={hit.id} from={hit.frame} durationInFrames={90}>
            <Audio src={hit.src} volume={hit.volume} />
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
