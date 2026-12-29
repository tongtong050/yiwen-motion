import React from 'react';
import { AbsoluteFill, getRemotionEnvironment, useVideoConfig } from 'remotion';
import { getDesignDimensions, resolveAccentColor } from '../core/themes';
import type { AspectRatio, ThemeId } from '../core/types';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { StyleGrainOverlay } from '../styles/shared/Backdrops';
import { resolveStyleDef } from '../styles/registry.generated';

export interface EffectPreviewProps {
  effectId: string;
  params?: Record<string, unknown>;
  styleId?: string;
  themeId?: ThemeId;
  aspectRatio?: AspectRatio;
  durationSec?: number;
}

export const EffectPreviewComposition: React.FC<EffectPreviewProps> = ({
  effectId,
  params,
  styleId,
  themeId = 'yiwen-dark',
  aspectRatio = '16:9',
  durationSec,
}) => {
  const { width, fps, durationInFrames } = useVideoConfig();
  const isRendering = getRemotionEnvironment().isRendering;
  const def = EFFECTS_MAP.get(effectId);
  const styleDef = resolveStyleDef(styleId || themeId);
  const theme = styleDef.tokens;
  const { width: baseW, height: baseH } = getDesignDimensions(aspectRatio);
  const scale = width / baseW;

  if (!def) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: theme.bg,
          color: theme.ink,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 28,
        }}
      >
        未找到动效: {effectId}
      </AbsoluteFill>
    );
  }

  const mergedParams = { ...def.defaults, ...(params ?? {}) };
  const accentColor = resolveAccentColor(
    theme,
    typeof mergedParams.accent === 'string' ? mergedParams.accent : undefined,
    theme.accent
  );
  const Comp = def.Component;
  const BackdropComp = styleDef.BackdropComponent;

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
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          overflow: 'hidden',
          backgroundColor: theme.bg,
        }}
      >
        {def.id !== 'brand-watermark-bg' ? (
          <BackdropComp
            tokens={theme}
            accentColor={accentColor}
            watermarkLabel="一文同学"
            durationSec={durationSec ?? def.defaultDurationSec}
            durationInFrames={durationInFrames}
            fps={fps}
            aspectRatio={aspectRatio}
          />
        ) : null}

        <Comp
          params={mergedParams}
          theme={theme}
          accentColor={accentColor}
          durationSec={durationSec ?? def.defaultDurationSec}
          durationInFrames={durationInFrames}
          fps={fps}
          aspectRatio={aspectRatio}
          isRendering={isRendering}
        />

        <StyleGrainOverlay opacity={theme.grainOpacity} />
      </div>
    </AbsoluteFill>
  );
};
