import React from 'react';
import { Composition } from 'remotion';
import { DEMO_PROJECT } from '../core/demoProject';
import { getDesignDimensions, getExportDimensions } from '../core/themes';
import type { AspectRatio, ThemeId } from '../core/types';
import { MainComposition, type MainCompositionProps } from './MainComposition';
import {
  EffectPreviewComposition,
  type EffectPreviewProps,
} from './EffectPreviewComposition';
import {
  StyleShowcaseComposition,
  type StyleShowcaseProps,
} from './StyleShowcaseComposition';
import {
  MotionPreviewComposition,
  type MotionPreviewProps,
} from './MotionPreviewComposition';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { MOTIONS_MAP } from '../motions/registry.generated';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainComposition"
        component={MainComposition as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={Math.round(DEMO_PROJECT.durationSec * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          project: DEMO_PROJECT,
          renderQuality: '4k',
        } satisfies MainCompositionProps}
        calculateMetadata={({ props }) => {
          const p = (props as unknown as MainCompositionProps) ?? {
            project: DEMO_PROJECT,
            renderQuality: '4k',
          };
          const proj = p.project ?? DEMO_PROJECT;
          const ratio: AspectRatio = proj.aspectRatio ?? '16:9';
          const dims =
            p.renderQuality === '1080p'
              ? getDesignDimensions(ratio)
              : getExportDimensions(ratio);
          const fps = proj.fps || 30;
          return {
            width: dims.width,
            height: dims.height,
            fps,
            durationInFrames: Math.max(30, Math.round((proj.durationSec || 30) * fps)),
          };
        }}
      />

      <Composition
        id="EffectPreviewComposition"
        component={EffectPreviewComposition as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          effectId: 'hud-headline',
          styleId: 'yiwen-dark',
          themeId: 'yiwen-dark' as ThemeId,
          aspectRatio: '16:9' as AspectRatio,
        } satisfies EffectPreviewProps}
        calculateMetadata={({ props }) => {
          const p = (props as unknown as EffectPreviewProps) ?? {
            effectId: 'hud-headline',
          };
          const def = EFFECTS_MAP.get(p.effectId);
          const ratio: AspectRatio = p.aspectRatio ?? '16:9';
          const dur = p.durationSec ?? def?.defaultDurationSec ?? 4;
          return {
            width: ratio === '9:16' ? 720 : 1280,
            height: ratio === '9:16' ? 1280 : 720,
            fps: 30,
            durationInFrames: Math.max(24, Math.round(dur * 30)),
          };
        }}
      />

      <Composition
        id="StyleShowcaseComposition"
        component={StyleShowcaseComposition as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={240}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          styleId: 'yiwen-dark',
          aspectRatio: '16:9' as AspectRatio,
        } satisfies StyleShowcaseProps}
        calculateMetadata={({ props }) => {
          const p = (props as unknown as StyleShowcaseProps) ?? {
            styleId: 'yiwen-dark',
          };
          const ratio: AspectRatio = p.aspectRatio ?? '16:9';
          return {
            width: ratio === '9:16' ? 720 : 1280,
            height: ratio === '9:16' ? 1280 : 720,
            fps: 30,
            durationInFrames: 240,
          };
        }}
      />

      <Composition
        id="MotionPreviewComposition"
        component={MotionPreviewComposition as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={105}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          motionId: 'dolly-zoom',
          styleId: 'yiwen-dark',
          themeId: 'yiwen-dark' as ThemeId,
          aspectRatio: '16:9' as AspectRatio,
        } satisfies MotionPreviewProps}
        calculateMetadata={({ props }) => {
          const p = (props as unknown as MotionPreviewProps) ?? {
            motionId: 'dolly-zoom',
          };
          const def = MOTIONS_MAP.get(p.motionId);
          const ratio: AspectRatio = p.aspectRatio ?? '16:9';
          const dur = p.durationSec ?? def?.defaultDurationSec ?? 3.2;
          return {
            width: ratio === '9:16' ? 720 : 1280,
            height: ratio === '9:16' ? 1280 : 720,
            fps: 30,
            durationInFrames: Math.max(24, Math.round(dur * 30)),
          };
        }}
      />
    </>
  );
};
