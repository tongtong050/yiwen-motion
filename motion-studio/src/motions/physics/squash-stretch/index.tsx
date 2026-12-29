import React from 'react';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  computeSquashStretch,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface SquashStretchParams {
  badgeText: string;
  intensity: number;
  impactSec: number;
}

const SquashStretchPreview: React.FC<MotionRenderProps<SquashStretchParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { t } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const { scaleX, scaleY, offsetY, impactRing } = computeSquashStretch(
    t,
    params.impactSec,
    params.intensity
  );

  const groundY = isPortrait ? Math.round(height * 0.62) : Math.round(height * 0.68);
  const boxSize = isPortrait ? 240 : 220;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        fontFamily: FONT_SANS,
      }}
    >
      {/* 顶部 HUD 实时比率 */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 110 : 60,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 16,
          padding: '10px 22px',
          borderRadius: 999,
          background: theme.glassBg,
          border: `1px solid ${theme.borderStrong}`,
          fontFamily: FONT_MONO,
          fontSize: 15,
          fontWeight: 800,
        }}
      >
        <span style={{ color: theme.sky }}>scaleX: {scaleX.toFixed(2)}</span>
        <span style={{ color: theme.sub }}>×</span>
        <span style={{ color: accentColor }}>scaleY: {scaleY.toFixed(2)}</span>
        <span style={{ color: theme.sub }}>=</span>
        <span style={{ color: theme.green }}>{(scaleX * scaleY).toFixed(2)} (体积守恒)</span>
      </div>

      {/* 地面基准线 */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 90 : 220,
          right: isPortrait ? 90 : 220,
          top: groundY,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
        }}
      />

      {/* 触地冲击波纹 */}
      {impactRing > 0 && impactRing < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: groundY,
            width: boxSize * (1 + impactRing * 2.2),
            height: 36 * (1 + impactRing * 0.6),
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: `3px solid ${accentColor}`,
            opacity: 1 - impactRing,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* 弹性物理方块 */}
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          position: 'absolute',
          left: '50%',
          top: groundY - boxSize,
          width: boxSize,
          height: boxSize,
          marginLeft: -boxSize / 2,
          border: `3px solid ${accentColor}`,
          background: `linear-gradient(155deg, ${accentColor}, ${theme.sky})`,
          color: theme.isDark ? '#0b1116' : '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transformOrigin: 'center bottom',
          transform: `translate3d(0, ${offsetY.toFixed(2)}px, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`,
          boxShadow: `0 22px 48px ${accentColor}44`,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 900 }}>{params.badgeText}</div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, marginTop: 6 }}>
          SQUASH & STRETCH
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: groundY + 34,
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: 18,
          color: theme.sub,
          fontWeight: 600,
        }}
      >
        transformOrigin: center bottom · 撞击地面瞬间体积守恒压扁回弹
      </div>
    </div>
  );
};

const def: MotionDef<SquashStretchParams> = {
  id: 'squash-stretch',
  name: '挤压与伸缩',
  enName: 'Squash & Stretch',
  category: 'physics',
  status: 'ready',
  tagline: '体积守恒弹跳 · 撞击触地高弹质感',
  summary:
    '物体下落拉伸、触底瞬间体积守恒压扁（scaleX × scaleY = 1）并弹性回正，赋予图标、药丸与弹窗鲜活物理弹性。',
  applicableTo: ['mg'],
  motionPrompt:
    '【挤压与伸缩执行规范】1.体积守恒：任意帧须满足 scaleX * scaleY = 1。2.锚点：触地弹跳须设 transformOrigin: center bottom 防止悬空或穿模。3.避忌：严禁用于长段正文或严肃财务表格。',
  recipe: 'scaleX * scaleY = 1 · transformOrigin: bottom · 衰减震荡 · 2.4s',
  triggers: ['图标砸落入场', '潮牌弹窗弹跳', '关键结论重击', '实体手感强调'],
  tags: ['迪士尼法则', '弹性物理', '纯MG'],
  defaultDurationSec: 2.4,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    badgeText: 'BOOM',
    intensity: 0.4,
    impactSec: 0.55,
  },
  controls: [
    { key: 'badgeText', label: '主体标签', type: 'text' },
    { key: 'intensity', label: '形变弹性强度', type: 'range', min: 0.15, max: 0.65, step: 0.05 },
    { key: 'impactSec', label: '触地撞击时间 (s)', type: 'range', min: 0.3, max: 0.9, step: 0.05 },
  ],
  Component: SquashStretchPreview,
};

export default def;
