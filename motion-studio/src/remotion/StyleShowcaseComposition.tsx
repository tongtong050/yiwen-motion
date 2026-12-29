import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  getRemotionEnvironment,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { getDesignDimensions } from '../core/themes';
import type { AspectRatio, ThemeTokens } from '../core/types';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { StyleGrainOverlay } from '../styles/shared/Backdrops';
import { resolveStyleDef } from '../styles/registry.generated';
import { StyledCaptionBar } from './StyledCaptionBar';

export interface StyleShowcaseProps {
  styleId: string;
  tokenOverrides?: Partial<ThemeTokens>;
  aspectRatio?: AspectRatio;
}

export const StyleShowcaseComposition: React.FC<StyleShowcaseProps> = ({
  styleId,
  tokenOverrides,
  aspectRatio = '16:9',
}) => {
  const frame = useCurrentFrame();
  const { width, fps, durationInFrames } = useVideoConfig();
  const isRendering = getRemotionEnvironment().isRendering;
  const t = frame / fps;

  const styleDef = resolveStyleDef(styleId);
  const tokens: ThemeTokens = {
    ...styleDef.tokens,
    ...(tokenOverrides ?? {}),
  };
  const accentColor = tokens.accent;
  const { width: baseW, height: baseH } = getDesignDimensions(aspectRatio);
  const scale = width / baseW;
  const BackdropComp = styleDef.BackdropComponent;

  const showcaseIds =
    styleDef.showcaseEffects && styleDef.showcaseEffects.length > 0
      ? styleDef.showcaseEffects
      : ['hud-headline', 'stat-counter', 'versus-split'];

  const slots = [
    { from: 0, dur: 84, id: showcaseIds[0] ?? 'hud-headline' },
    { from: 81, dur: 84, id: showcaseIds[1] ?? showcaseIds[0] ?? 'stat-counter' },
    { from: 162, dur: 78, id: showcaseIds[2] ?? showcaseIds[0] ?? 'versus-split' },
  ];

  const transDef = EFFECTS_MAP.get('wipe-flash-transition');
  const transKind = tokens.defaultTransition ?? 'sweep';

  const captionCues = [
    {
      start: 0,
      end: 2.75,
      text: `${styleDef.name} · *${styleDef.tagline.split('·')[0].trim()}*`,
      en: styleDef.suitableTopics.slice(0, 3).join(' · '),
    },
    {
      start: 2.75,
      end: 5.5,
      text: `推荐动效与材质自动匹配 · *所见即所得*`,
      en: `SURFACE: ${tokens.surfaceVariant ?? 'glass'} · FEEL: ${tokens.motionFeel ?? 'snappy'}`,
    },
    {
      start: 5.5,
      end: 8.5,
      text: `一键套用到本期时间轴 · *4K 30fps 直出*`,
      en: `${styleDef.recommendedEffects.length} SIGNATURE TEMPLATES READY`,
    },
  ];
  const activeCap = captionCues.find((c) => t >= c.start && t < c.end) ?? captionCues[0];

  const renderSlotEffect = (slotId: string, dur: number, slotIdx: number) => {
    const def = EFFECTS_MAP.get(slotId);
    if (!def) return null;
    const Comp = def.Component;
    const customParams: Record<string, unknown> = { ...def.defaults };
    if ('accent' in customParams) {
      customParams.accent = 'auto';
    }
    if (slotIdx === 0 && slotId === 'hud-headline') {
      customParams.kicker = `STYLE · ${styleDef.id.toUpperCase()}`;
      customParams.title = `${styleDef.name}\n*${styleDef.tagline.split('·')[0].trim()}*`;
      customParams.subtitle = styleDef.summary.slice(0, 32);
      customParams.position = 'center';
    } else if (slotIdx === 0 && slotId === 'blur-word-reveal') {
      customParams.text = `${styleDef.name} | *${styleDef.tagline.split('·')[0].trim()}*`;
      customParams.position = 'center';
    } else if ('position' in customParams) {
      customParams.position = 'center';
    }

    return (
      <Comp
        params={customParams}
        theme={tokens}
        accentColor={accentColor}
        durationSec={dur / fps}
        durationInFrames={dur}
        fps={fps}
        aspectRatio={aspectRatio}
        isRendering={isRendering}
      />
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden' }}>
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
          backgroundColor: tokens.bg,
        }}
      >
        <AbsoluteFill style={{ zIndex: 1 }}>
          <BackdropComp
            tokens={tokens}
            accentColor={accentColor}
            watermarkLabel="一文同学"
            durationSec={durationInFrames / fps}
            durationInFrames={durationInFrames}
            fps={fps}
            aspectRatio={aspectRatio}
          />
        </AbsoluteFill>

        <AbsoluteFill style={{ zIndex: 18, pointerEvents: 'none', transform: 'translate3d(0, -48px, 0)' }}>
          {slots.map((slot, idx) => (
            <Sequence key={`${slot.id}-${idx}`} from={slot.from} durationInFrames={slot.dur}>
              {renderSlotEffect(slot.id, slot.dur, idx)}
            </Sequence>
          ))}
        </AbsoluteFill>

        {transDef ? (
          <AbsoluteFill style={{ zIndex: 35, pointerEvents: 'none' }}>
            {[74, 154].map((fromF) => {
              const TComp = transDef.Component;
              return (
                <Sequence key={fromF} from={fromF} durationInFrames={18}>
                  <TComp
                    params={{ ...transDef.defaults, style: transKind, accent: 'auto' }}
                    theme={tokens}
                    accentColor={accentColor}
                    durationSec={18 / fps}
                    durationInFrames={18}
                    fps={fps}
                    aspectRatio={aspectRatio}
                    isRendering={isRendering}
                  />
                </Sequence>
              );
            })}
          </AbsoluteFill>
        ) : null}

        <StyledCaptionBar
          text={activeCap.text}
          en={activeCap.en}
          tokens={tokens}
          accentColor={accentColor}
          baseW={baseW}
          bottomMargin={aspectRatio === '9:16' ? 120 : 52}
          fontSize={aspectRatio === '9:16' ? 34 : 36}
          showEn
        />

        <StyleGrainOverlay opacity={tokens.grainOpacity} />
      </div>
    </AbsoluteFill>
  );
};
