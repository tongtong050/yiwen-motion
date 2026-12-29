import React from 'react';
import { FONT_MONO, FONT_SANS } from '../../../core/themes';
import type { MotionDef, MotionRenderProps } from '../../../core/types';
import {
  motionCardStyle,
  useMotionStageMetrics,
  useMotionTiming,
} from '../../primitives';

interface ParallaxParams {
  centerTitle: string;
  depthSpread: number;
  orbitSpeed: number;
}

const ParallaxOrbitPreview: React.FC<MotionRenderProps<ParallaxParams>> = ({
  params,
  theme,
  accentColor,
  aspectRatio,
}) => {
  const { t } = useMotionTiming();
  const { width, height, isPortrait } = useMotionStageMetrics(aspectRatio);

  const omega = ((Math.PI * 2) / 3.6) * params.orbitSpeed;
  const baseX = Math.sin(t * omega) * 46 * params.depthSpread;
  const baseY = Math.cos(t * omega * 0.85) * 24 * params.depthSpread;

  const farX = baseX * 0.35;
  const farY = baseY * 0.35;
  const midX = baseX * 1.0;
  const midY = baseY * 1.0;
  const nearX = baseX * 1.65;
  const nearY = baseY * 1.65;

  const cardW = isPortrait ? 760 : 820;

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
      {/* 远景层 (0.35x) */}
      <div
        style={{
          position: 'absolute',
          inset: -60,
          transform: `translate3d(${farX.toFixed(2)}px, ${farY.toFixed(2)}px, 0)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          opacity: 0.45,
          pointerEvents: 'none',
        }}
      >
        {['LAYER 01', 'DEPTH BG', 'GRID 0.35×'].map((label, idx) => (
          <div
            key={label}
            style={{
              width: isPortrait ? 220 : 320,
              height: isPortrait ? 320 : 420,
              borderRadius: 24,
              border: `1.5px dashed ${theme.borderStrong}`,
              background: theme.surface,
              display: 'flex',
              alignItems: 'flex-end',
              padding: 20,
              fontFamily: FONT_MONO,
              fontSize: 13,
              color: theme.sub,
              transform: `translateY(${(idx - 1) * 65}px)`,
            }}
          >
            {label}
          </div>
        ))}
      </div>

      {/* 中景核心卡 (1.0x) */}
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          position: 'relative',
          width: cardW,
          padding: isPortrait ? '44px 36px' : '46px 52px',
          transform: `translate3d(${midX.toFixed(2)}px, ${midY.toFixed(2)}px, 0)`,
          zIndex: 3,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 800, color: accentColor }}>
          MIDGROUND · 1.00× ORTHOGONAL PARALLAX
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: isPortrait ? 46 : 52,
            fontWeight: 900,
            color: theme.ink,
            fontFamily: theme.fontDisplay ?? FONT_SANS,
          }}
        >
          {params.centerTitle}
        </div>
        <div style={{ marginTop: 12, fontSize: 20, color: theme.sub, lineHeight: 1.5 }}>
          纯正交多景深错速平移，兼具空间呼吸感与零锯齿清晰度。
        </div>
      </div>

      {/* 前景浮动徽章 (1.65x) */}
      <div
        style={{
          ...motionCardStyle(theme, accentColor),
          position: 'absolute',
          top: isPortrait ? 250 : 165,
          right: isPortrait ? 68 : 160,
          padding: '14px 22px',
          borderColor: accentColor,
          transform: `translate3d(${nearX.toFixed(2)}px, ${nearY.toFixed(2)}px, 0)`,
          zIndex: 5,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 12, color: accentColor, fontWeight: 800 }}>
          FOREGROUND · 1.65×
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, color: theme.ink, marginTop: 4 }}>
          +420% 纵深层次
        </div>
      </div>

      <div
        style={{
          ...motionCardStyle(theme, theme.sky),
          position: 'absolute',
          bottom: isPortrait ? 270 : 155,
          left: isPortrait ? 68 : 165,
          padding: '14px 22px',
          transform: `translate3d(${(-nearX * 0.85).toFixed(2)}px, ${(-nearY * 0.85).toFixed(2)}px, 0)`,
          zIndex: 5,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 12, color: theme.sky, fontWeight: 800 }}>
          ZERO JAGGY BORDER
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: theme.ink, marginTop: 4 }}>
          无 3D 细边闪烁
        </div>
      </div>
    </div>
  );
};

const def: MotionDef<ParallaxParams> = {
  id: 'parallax-orbit',
  name: '多景深视差环绕',
  enName: 'Parallax & 2.5D Orbit',
  category: 'camera',
  status: 'ready',
  tagline: '前中后三层错速位移 · 正交防闪烁纵深',
  summary:
    '按 0.35× / 1.0× / 1.65× 速率驱动远中近三层元素正交平移，构建清透空间纵深同时彻底避免薄边框闪烁。',
  applicableTo: ['mg', 'broll'],
  motionPrompt:
    '【多景深视差环绕执行规范】1.分层速率：远景 0.35×、中景 1.0×、前景 1.65×。2.防闪烁铁律：薄边框卡片严禁逐帧 rotateX/rotateY，统一纯正交 translate3d。3.避忌：控制幅度避免遮挡口播字幕。',
  flowPrompt:
    'smooth 2.5D parallax camera orbit around layered floating elements, distinct foreground midground and background depth separation, silky motorized slider movement',
  recipe: '远景 0.35× · 中景 1.0× · 前景 1.65× · 正交三角函数 · 3.6s',
  triggers: ['功能矩阵展示', '产品特性巡礼', '空间层级拆解', '工具生态总览'],
  tags: ['2.5D纵深', '无闪烁', '双轨通用'],
  defaultDurationSec: 3.6,
  supportedRatios: ['16:9', '9:16'],
  defaults: {
    centerTitle: '三层视差空间架构',
    depthSpread: 1.0,
    orbitSpeed: 1.0,
  },
  controls: [
    { key: 'centerTitle', label: '主卡片标题', type: 'text' },
    { key: 'depthSpread', label: '视差位移幅度', type: 'range', min: 0.3, max: 1.8, step: 0.1 },
    { key: 'orbitSpeed', label: '环绕速度倍率', type: 'range', min: 0.4, max: 2.0, step: 0.1 },
  ],
  Component: ParallaxOrbitPreview,
};

export default def;
