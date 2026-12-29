import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor, resolveMediaUrl } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  clamp01,
  easeOut,
  mulberry32,
  slamScale,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface OrbitPreviewShowcaseParams {
  renderPass: 'behind' | 'front';
  cardImages: string;
  cardLabels: string;
  cardPrices: string;
  spotlightCues: string;
  orbitSpeed: number;
  radiusX: number;
  radiusY: number;
  cardWidth: number;
  particleDensity: number;
  accent: string;
}

const defaults: OrbitPreviewShowcaseParams = {
  renderPass: 'front',
  cardImages:
    'media/screens/dr-export.png | media/screens/nlm-main.png | media/screens/ag-models.png | media/screens/flow-home.png | media/screens/github-mcp.png | media/screens/colab-a100.png | media/screens/aistudio-limit.png',
  cardLabels:
    'Deep Research | NotebookLM | 反重力IDE | Google Flow | Flow MCP | Colab A100 | AI Studio',
  cardPrices:
    '值 ¥140/月 | 含在工作台 | 值 ¥140/月 | 值 ¥70/月 | 0额度联动 | 值 ¥200+/月 | 送 ¥70 API',
  spotlightCues:
    '0.4:0:AI 工作台:单买值 ¥140/月 | 2.6:3:全能创作间:单买值 ¥70/月 | 4.8:5:算力大礼包:单买值 ¥390+/月',
  orbitSpeed: 0.48,
  radiusX: 640,
  radiusY: 175,
  cardWidth: 270,
  particleDensity: 48,
  accent: 'amber',
};

interface SpotlightCue {
  atSec: number;
  cardIdx: number;
  word: string;
  price: string;
}

function parseList(raw: string): string[] {
  return (raw || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSpotlights(raw: string): SpotlightCue[] {
  return (raw || '')
    .split('|')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const parts = chunk.split(':').map((p) => p.trim());
      return {
        atSec: Number(parts[0]) || 0,
        cardIdx: Math.max(0, Math.round(Number(parts[1]) || 0)),
        word: parts[2] || '',
        price: parts[3] || '',
      };
    });
}

const Component: React.FC<EffectRenderProps<OrbitPreviewShowcaseParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { width, height, isPortrait } = useStageMetrics(aspectRatio);
  const _accent = resolveAccentColor(theme, params.accent, accentColor);
  const cyan = theme.cyan || '#2DD4BF';
  const amber = theme.amber || '#F5B82E';

  const pass = params.renderPass || 'front';
  const rawImages = parseList(params.cardImages);
  const labels = parseList(params.cardLabels);
  const prices = parseList(params.cardPrices);
  const spotlights = parseSpotlights(params.spotlightCues);
  const count = Math.max(3, rawImages.length || 7);

  const cx = width * 0.5;
  const cy = isPortrait ? height * 0.42 : height * 0.47;
  const rx = isPortrait ? width * 0.42 : params.radiusX || 640;
  const ry = isPortrait ? height * 0.16 : params.radiusY || 175;
  const cardW = isPortrait ? 190 : params.cardWidth || 270;
  const cardH = Math.round(cardW * 0.5625);

  const speed = params.orbitSpeed ?? 0.48;
  const baseTheta = t * speed * Math.PI * 2 * 0.25;
  const enterP = easeOut(t, 0, 0.48);

  const cueWindow = 2.0;
  const activeCue = spotlights.find((c) => t >= c.atSec && t < c.atSec + cueWindow);

  const pCount = Math.max(0, Math.min(80, Math.round(params.particleDensity ?? 48)));
  const particles = React.useMemo(() => {
    const rng = mulberry32(20261229);
    return Array.from({ length: pCount }).map((_, idx) => ({
      angle: rng() * Math.PI * 2,
      radiusMul: 0.72 + rng() * 0.56,
      size: 2.5 + rng() * 4.5,
      speedMul: 0.5 + rng() * 0.9,
      phase: rng() * Math.PI * 2,
      isCyan: idx % 4 === 0,
    }));
  }, [pCount]);

  const cards = Array.from({ length: count }).map((_, idx) => {
    const theta = baseTheta + (idx / count) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const isBehind = sinT < 0;

    const depthFactor = (sinT + 1) * 0.5;
    const scaleBase = interpolate(depthFactor, [0, 1], [0.60, 1.06]);
    const floatY = Math.sin(t * 2.4 + idx * 1.1) * 6;

    let x = cx + cosT * rx * enterP;
    let y = cy + sinT * ry * enterP + floatY - cosT * 28;
    let finalScale = scaleBase * (0.7 + 0.3 * enterP);
    let cardOpacity = isBehind ? interpolate(depthFactor, [0, 0.5], [0.60, 0.86]) : 0.98;
    let isSpotlit = false;

    if (activeCue && idx === activeCue.cardIdx % count) {
      const localT = t - activeCue.atSec;
      const inSpot = easeOut(localT, 0, 0.34);
      const outSpot =
        localT > cueWindow - 0.35 ? easeOut(localT, cueWindow - 0.35, 0.35) : 0;
      const mix = clamp01(inSpot - outSpot);
      if (mix > 0.02) {
        isSpotlit = true;
        const targetX = isPortrait ? width * 0.5 : width * 0.22;
        const targetY = isPortrait ? height * 0.68 : height * 0.45;
        x = interpolate(mix, [0, 1], [x, targetX]);
        y = interpolate(mix, [0, 1], [y, targetY]);
        finalScale = interpolate(mix, [0, 1], [scaleBase, isPortrait ? 1.55 : 1.72]);
        cardOpacity = 1;
      }
    }

    return {
      idx,
      sinT,
      isBehind,
      isSpotlit,
      x,
      y,
      scale: finalScale,
      cardOpacity,
      imgRaw: rawImages[idx % Math.max(1, rawImages.length)] || '',
      label: labels[idx % Math.max(1, labels.length)] || `CARD 0${idx + 1}`,
      price: prices.length > 0 ? prices[idx % prices.length] : '',
    };
  });

  const visibleCards = cards
    .filter((c) => {
      const cardInFront = !c.isBehind || c.isSpotlit;
      return pass === 'front' ? cardInFront : !cardInFront;
    })
    .sort((a, b) => a.sinT - b.sinT);

  const renderSpotlightBanner = () => {
    if (pass !== 'front' || !activeCue || !activeCue.word) return null;
    const localT = t - activeCue.atSec;
    const slam = slamScale(localT, 0.05);
    const outFade =
      localT > cueWindow - 0.32
        ? interpolate(localT, [cueWindow - 0.32, cueWindow], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1;
    const scatterP = interpolate(localT, [0, 0.45], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });

    return (
      <>
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? '50%' : width * 0.09,
            top: isPortrait ? height * 0.14 : height * 0.13,
            transform: isPortrait
              ? `translate(-50%, 0) scale(${slam.toFixed(3)})`
              : `scale(${slam.toFixed(3)})`,
            opacity: outFade,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: cyan,
              marginBottom: 4,
              textShadow: '0 2px 10px rgba(0,0,0,0.85)',
            }}
          >
            VALUE BREAKDOWN // PREVIEW
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 900,
              fontSize: isPortrait ? 56 : 70,
              lineHeight: 1.04,
              color: '#FFF7E0',
              textShadow: `0 12px 32px rgba(0,0,0,0.8), 0 0 28px ${amber}88`,
              filter: scatterP > 0.08 ? `blur(${(scatterP * 8).toFixed(1)}px)` : 'none',
              letterSpacing: `${(scatterP * 14).toFixed(1)}px`,
            }}
          >
            {activeCue.word}
          </div>
        </div>
        {activeCue.price ? (
          <div
            style={{
              position: 'absolute',
              left: isPortrait ? '50%' : width * 0.11,
              top: isPortrait ? height * 0.79 : height * 0.67,
              transform: isPortrait
                ? `translate(-50%, 0) scale(${slam.toFixed(3)})`
                : `scale(${slam.toFixed(3)})`,
              opacity: outFade,
              padding: '10px 22px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, rgba(245,184,46,0.95) 0%, rgba(217,119,6,0.95) 100%)',
              boxShadow: `0 16px 36px rgba(0,0,0,0.65), 0 0 24px ${amber}77`,
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 900,
              color: '#111318',
              whiteSpace: 'nowrap',
            }}
          >
            {activeCue.price}
          </div>
        ) : null}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {particles.map((pt, i) => {
        const theta = pt.angle + t * speed * pt.speedMul * 0.8;
        const sinT = Math.sin(theta);
        const belongsHere = pass === 'front' ? sinT >= 0 : sinT < 0;
        if (!belongsHere) return null;
        const px = cx + Math.cos(theta) * rx * pt.radiusMul * enterP;
        const py = cy + sinT * ry * pt.radiusMul * enterP + Math.sin(t * 3 + pt.phase) * 14;
        const glowColor = pt.isCyan ? cyan : amber;
        const alpha = (0.35 + 0.45 * Math.abs(Math.sin(t * 2.5 + pt.phase))) * enterP;
        return (
          <div
            key={`pt-${i}`}
            style={{
              position: 'absolute',
              left: px - pt.size / 2,
              top: py - pt.size / 2,
              width: pt.size,
              height: pt.size,
              borderRadius: 2,
              background: glowColor,
              boxShadow: `0 0 ${pt.size * 2.5}px ${glowColor}`,
              opacity: alpha,
              transform: 'rotate(45deg)',
            }}
          />
        );
      })}

      {visibleCards.map((c) => {
        const url = resolveMediaUrl(c.imgRaw, isRendering, staticFile);
        const borderCol = c.isSpotlit ? amber : c.isBehind ? 'rgba(255,255,255,0.16)' : `${cyan}AA`;
        return (
          <div
            key={`orb-card-${c.idx}`}
            style={{
              position: 'absolute',
              left: c.x - cardW / 2,
              top: c.y - cardH / 2,
              width: cardW,
              height: cardH,
              borderRadius: 12,
              background: '#131720',
              border: `2px solid ${borderCol}`,
              boxShadow: c.isSpotlit
                ? `0 24px 60px rgba(0,0,0,0.82), 0 0 36px ${amber}55`
                : c.isBehind
                ? '0 10px 26px rgba(0,0,0,0.55)'
                : `0 18px 42px rgba(0,0,0,0.68), 0 0 22px ${cyan}30`,
              overflow: 'hidden',
              opacity: c.cardOpacity,
              transform: `scale(${c.scale.toFixed(3)}) translateZ(0)`,
              transformOrigin: 'center center',
            }}
          >
            {url ? (
              <Img
                src={url}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: c.isBehind ? 'brightness(0.76)' : 'brightness(1.02)',
                }}
              />
            ) : null}
            {/* Top-right price badge */}
            {c.price ? (
              <div
                style={{
                  position: 'absolute',
                  right: 7,
                  top: 7,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: c.isSpotlit ? amber : 'rgba(245, 184, 46, 0.94)',
                  color: '#111318',
                  fontFamily: FONT_MONO,
                  fontSize: 11.5,
                  fontWeight: 900,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.55)',
                }}
              >
                {c.price}
              </div>
            ) : null}
            <div
              style={{
                position: 'absolute',
                left: 8,
                bottom: 8,
                padding: '3px 9px',
                borderRadius: 6,
                background: 'rgba(10, 13, 18, 0.88)',
                border: `1px solid ${c.isSpotlit ? amber : cyan}88`,
                color: '#F8FAFC',
                fontFamily: FONT_SANS,
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              {c.label}
            </div>
          </div>
        );
      })}

      {renderSpotlightBanner()}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<OrbitPreviewShowcaseParams> = {
  ...(meta as EffectMeta),
  defaults,
  controls: [
    {
      key: 'renderPass',
      label: '渲染前后层',
      type: 'select',
      options: [
        { label: '前置环绕层 (Z=18)', value: 'front' },
        { label: '后置穿梭层 (Z=5)', value: 'behind' },
      ],
    },
    { key: 'cardImages', label: '环绕卡片素材路径（|分隔）', type: 'textarea', rows: 2 },
    { key: 'cardLabels', label: '卡片短标签（|分隔）', type: 'textarea', rows: 2 },
    { key: 'cardPrices', label: '每张卡对应价格（|分隔）', type: 'textarea', rows: 2 },
    { key: 'spotlightCues', label: '飞出特写时间点（秒:索引:大字:价格）', type: 'text' },
    { key: 'orbitSpeed', label: '公转速度', type: 'range', min: 0.1, max: 1.5, step: 0.02 },
    { key: 'radiusX', label: '横向轨道半径', type: 'range', min: 260, max: 820, step: 10 },
    { key: 'radiusY', label: '纵向倾角半径', type: 'range', min: 60, max: 320, step: 5 },
    { key: 'cardWidth', label: '单卡宽度', type: 'range', min: 160, max: 400, step: 10 },
    { key: 'particleDensity', label: '星尘微粒数量', type: 'range', min: 0, max: 80, step: 2 },
    {
      key: 'accent',
      label: '强调色',
      type: 'select',
      options: [
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
