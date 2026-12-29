import React from 'react';
import { Easing, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  clamp01,
  computeWhipPan,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';
import meta from './meta.json';

interface CardHandoffRelayParams {
  relayMode: 'whip' | 'match-cut' | 'rack-focus';
  overlapSec: number;
  cardATitle: string;
  cardBTitle: string;
}

const CardHandoffRelayPreview: React.FC<MotionRenderProps<CardHandoffRelayParams>> = ({
  params,
  theme,
  accentColor,
  durationSec,
  aspectRatio,
}) => {
  const { t, progress } = useMotionTiming(durationSec || 3.0);
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const overlap = Math.max(0.25, Math.min(0.55, Number(params.overlapSec ?? 0.4)));
  const total = Math.max(2.0, durationSec || 3.0);
  const bridgeStart = total * 0.5 - overlap * 0.5;
  const bridgeEnd = bridgeStart + overlap;
  const inBridge = t >= bridgeStart && t <= bridgeEnd;
  const bridgeP = clamp01((t - bridgeStart) / Math.max(0.05, overlap));

  const cardW = isPortrait ? 820 : 880;
  const cardH = isPortrait ? 460 : 400;

  let aOp = t <= bridgeEnd ? 1 : 0;
  let aTx = 0;
  let aScale = 1;
  let aBlur = 0;

  let bOp = t >= bridgeStart ? 1 : 0;
  let bTx = 0;
  let bScale = 1;
  let bBlur = 0;

  if (params.relayMode === 'whip') {
    const whip = computeWhipPan(bridgeP, isPortrait ? 760 : 960);
    if (inBridge) {
      aTx = whip.outX * 0.65;
      aBlur = Math.min(18, whip.blurPx);
      aOp = clamp01((1 - bridgeP) * 1.9);
      bTx = whip.inX * 0.65;
      bBlur = Math.min(18, whip.blurPx);
      bOp = clamp01(bridgeP * 1.9);
    }
  } else if (params.relayMode === 'match-cut') {
    if (inBridge) {
      const eOut = Easing.in(Easing.cubic)(bridgeP);
      const eIn = MOTION_EASINGS.expoOut(bridgeP);
      aScale = interpolate(eOut, [0, 1], [1, 1.38]);
      aBlur = eOut * 12;
      aOp = clamp01((1 - bridgeP) * 1.8);
      bScale = interpolate(eIn, [0, 1], [0.68, 1]);
      bBlur = (1 - eIn) * 10;
      bOp = clamp01(bridgeP * 2.2);
    }
  } else {
    if (inBridge) {
      const e = MOTION_EASINGS.smoothInOut(bridgeP);
      aBlur = e * 16;
      aScale = 1 + e * 0.04;
      aOp = clamp01((1 - bridgeP) * 1.7);
      bBlur = (1 - e) * 16;
      bScale = 1 + (1 - e) * 0.04;
      bOp = clamp01(bridgeP * 1.7);
    }
  }

  const renderCard = (
    badge: string,
    title: string,
    sub: string,
    accent: string,
    op: number,
    tx: number,
    sc: number,
    blur: number
  ) =>
    op <= 0.01 ? null : (
      <div
        style={{
          ...motionCardStyle(theme, accent),
          position: 'absolute',
          width: cardW,
          height: cardH,
          padding: '34px 38px',
          borderColor: `${accent}88`,
          opacity: op,
          transform: `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${sc.toFixed(4)})`,
          filter: blur >= 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: 1.5,
              color: accent,
            }}
          >
            {badge}
          </span>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              background: `${accent}22`,
              border: `1px solid ${accent}66`,
              fontFamily: FONT_MONO,
              fontSize: 12,
              fontWeight: 800,
              color: accent,
            }}
          >
            {params.relayMode.toUpperCase()}
          </span>
        </div>
        <div>
          <div style={{ fontSize: isPortrait ? 38 : 42, fontWeight: 900, color: theme.ink }}>
            {title}
          </div>
          <div style={{ fontSize: 18, color: theme.sub, marginTop: 10 }}>{sub}</div>
        </div>
        <div
          style={{
            height: 4,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${accent}, transparent)`,
          }}
        />
      </div>
    );

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: cardW,
          height: cardH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {renderCard(
          'CARD A · EXITING',
          params.cardATitle,
          '退场自动抑制干淡出，保持运动势能交接给下一张卡片',
          theme.cyan,
          aOp,
          aTx,
          aScale,
          aBlur
        )}
        {renderCard(
          'CARD B · ENTERING',
          params.cardBTitle,
          '在交叠窗内同向接住视觉焦点，消除 PPT 式停顿硬切',
          accentColor,
          bOp,
          bTx,
          bScale,
          bBlur
        )}
      </div>

      {/* 底部双轨交叠时间条 */}
      <div
        style={{
          marginTop: 34,
          width: cardW,
          padding: '12px 18px',
          borderRadius: 12,
          background: theme.glassBg,
          border: `1px solid ${inBridge ? accentColor : theme.borderStrong}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 12,
              fontWeight: 900,
              color: inBridge ? accentColor : theme.sub,
            }}
          >
            {inBridge
              ? `BRIDGE OVERLAP ACTIVE · ${overlap.toFixed(2)}s`
              : 'TIMELINE HANDOFF MONITOR'}
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: theme.sub }}>
            t = {t.toFixed(2)}s
          </span>
        </div>
        <div style={{ position: 'relative', height: 22 }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: `${(bridgeEnd / total) * 100}%`,
              top: 0,
              height: 9,
              borderRadius: 999,
              background: `${theme.cyan}88`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `${(bridgeStart / total) * 100}%`,
              right: 0,
              bottom: 0,
              height: 9,
              borderRadius: 999,
              background: `${accentColor}aa`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `${progress * 100}%`,
              top: -2,
              bottom: -2,
              width: 2,
              background: theme.ink,
            }}
          />
        </div>
      </div>
    </div>
  );
};

type MotionMetaShape = Omit<MotionDef<CardHandoffRelayParams>, 'defaults' | 'controls' | 'Component'>;

const def: MotionDef<CardHandoffRelayParams> = {
  ...(meta as MotionMetaShape),
  defaults: {
    relayMode: 'whip',
    overlapSec: 0.4,
    cardATitle: '上一张卡片：甩镜推走',
    cardBTitle: '下一张卡片：同向承接',
  },
  controls: [
    {
      key: 'relayMode',
      label: '接力转场模式',
      type: 'select',
      options: [
        { label: '同向甩镜模糊 (whip)', value: 'whip' },
        { label: '穿梭匹配推镜 (match-cut)', value: 'match-cut' },
        { label: '光学移焦叠化 (rack-focus)', value: 'rack-focus' },
      ],
    },
    { key: 'overlapSec', label: '交叠接力窗', type: 'range', min: 0.25, max: 0.55, step: 0.05, unit: 's' },
    { key: 'cardATitle', label: '前卡标题', type: 'text' },
    { key: 'cardBTitle', label: '后卡标题', type: 'text' },
  ],
  Component: CardHandoffRelayPreview,
};

export default def;
