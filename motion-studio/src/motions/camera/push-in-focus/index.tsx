import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  MOTION_EASINGS,
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface PushInParams {
  targetLabel: string;
  zoomEnd: number;
  focusX: number;
  focusY: number;
}

const PushInPreview: React.FC<MotionRenderProps<PushInParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { progress } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const p = MOTION_EASINGS.smoothInOut(
    interpolate(progress, [0.05, 0.88], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const scale = interpolate(p, [0, 1], [1.0, params.zoomEnd]);
  const fx = params.focusX;
  const fy = params.focusY;
  const reticleOpacity = interpolate(progress, [0.15, 0.35], [0.4, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const panelW = isPortrait ? 860 : 1220;
  const panelH = isPortrait ? 920 : 660;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
      }}
    >
      {/* 推进画布容器 */}
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          position: 'relative',
          width: panelW,
          height: panelH,
          padding: 36,
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: `${fx}% ${fy}%`,
          overflow: 'hidden',
        }}
      >
        {/* 模拟软件界面骨架 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 26 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: theme.red }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: theme.amber }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: theme.green }} />
          <span
            style={{
              marginLeft: 14,
              fontFamily: FONT_MONO,
              fontSize: 15,
              color: theme.sub,
            }}
          >
            CONFIG / WORKSPACE / INSPECTOR
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '1fr 1.25fr',
            gap: 24,
            height: panelH - 120,
          }}
        >
          <div
            style={{
              borderRadius: 14,
              border: `1px solid ${theme.border}`,
              background: theme.surface2,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 700, color: theme.sub }}>模块列表</div>
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                style={{
                  height: 44,
                  borderRadius: 8,
                  background: theme.bg,
                  opacity: 0.65,
                  border: `1px solid ${theme.border}`,
                }}
              />
            ))}
          </div>

          <div
            style={{
              position: 'relative',
              borderRadius: 14,
              border: `1px solid ${theme.border}`,
              background: theme.bg,
              padding: 28,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: theme.sub }}>
                ACTIVE TARGET
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 8, color: theme.ink }}>
                关键参数开关与指标区
              </div>
            </div>

            {/* 目标高光卡片 */}
            <div
              style={{
                padding: '22px 26px',
                borderRadius: 14,
                background: `${accentColor}1a`,
                border: `2px solid ${accentColor}`,
                boxShadow: `0 0 36px ${accentColor}33`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: accentColor }}>
                  LOCKED FOCUS
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: theme.ink, marginTop: 4 }}>
                  {params.targetLabel}
                </div>
              </div>
              <div
                style={{
                  padding: '8px 16px',
                  borderRadius: 999,
                  background: accentColor,
                  color: theme.isDark ? '#0b1116' : '#ffffff',
                  fontFamily: FONT_MONO,
                  fontWeight: 900,
                  fontSize: 16,
                }}
              >
                ENABLED
              </div>
            </div>
          </div>
        </div>

        {/* 取景锚点标尺 */}
        <div
          style={{
            position: 'absolute',
            left: `${fx}%`,
            top: `${fy}%`,
            width: 190,
            height: 110,
            transform: 'translate(-50%, -50%)',
            border: `2px dashed ${accentColor}`,
            borderRadius: 12,
            opacity: reticleOpacity,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 角落运镜读数 */}
      <div
        style={{
          position: 'absolute',
          bottom: isPortrait ? 110 : 48,
          left: isPortrait ? 54 : 84,
          padding: '6px 14px',
          borderRadius: 8,
          background: theme.glassBg,
          border: `1px solid ${theme.borderStrong}`,
          fontFamily: FONT_MONO,
          fontSize: 14,
          fontWeight: 800,
          color: accentColor,
        }}
      >
        PUSH-IN · SCALE {scale.toFixed(2)}× · ORIGIN ({fx}%, {fy}%)
      </div>
    </div>
  );
};

const def: MotionDef<PushInParams> = {
  id: 'push-in-focus',
  name: '推进聚焦',
  enName: 'Push-In / Ken Burns',
  category: 'camera',
  status: 'ready',
  tagline: '稳态缓推 · 焦点坐标锁定特写',
  summary:
    '镜头向界面关键区域或主体平稳推进，利用 transformOrigin 锁定焦点坐标与微收暗角，自然引导观众视线聚焦核心证据。',
  applicableTo: ['mg', 'broll'],
  motionPrompt:
    '【推进聚焦执行规范】1.曲线：慢起稳收（zoom 1.00 -> 1.22~1.45），transformOrigin 精确锁定焦点坐标 focusX/focusY。2.视觉引导：推进至中段时在目标框点亮高光描边或局部角标。3.避忌：单段推进不超过 4.5s，严禁高频率抖动。',
  flowPrompt:
    'smooth slow push-in dolly shot toward the focal subject, subtle shallow depth of field, clean cinematic lighting, steady gimbal movement, no camera shake',
  recipe: 'scale 1.0→1.35 · transformOrigin(fx,fy) · Smooth · 3.5s',
  triggers: ['展示界面证据', '条文细节聚焦', '情绪沉浸递进', '静帧截图活化'],
  tags: ['稳重', '取景聚焦', '双轨通用'],
  defaultDurationSec: 3.5,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    targetLabel: '核心开关 · 4× 性能模式',
    zoomEnd: 1.38,
    focusX: 68,
    focusY: 64,
  },
  controls: [
    { key: 'targetLabel', label: '聚焦目标标签', type: 'text' },
    { key: 'zoomEnd', label: '推进终态倍率', type: 'range', min: 1.1, max: 1.8, step: 0.05 },
    { key: 'focusX', label: '焦点 X (%)', type: 'range', min: 20, max: 85, step: 1 },
    { key: 'focusY', label: '焦点 Y (%)', type: 'range', min: 20, max: 85, step: 1 },
  ],
  Component: PushInPreview,
};

export default def;
