import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT_MONO } from '../../core/themes';
import type { StyleBackdropProps } from '../../core/types';

/**
 * 暗夜纸艺拼贴叙事底板：
 * 深海军蓝拼接布纹夜幕 + 暗色缝线与隐约海图罗盘弧线 + 左上角剪纸圆月 + 底部一拍二错位撕纸浪边。
 */
const MidnightCollageBackdrop: React.FC<StyleBackdropProps> = ({
  tokens,
  fps,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const t = frame / (fps || 30);
  // 12fps 一拍二量化，保持手工定格拼贴质感
  const steppedT = Math.floor(t * 12) / 12;
  const isPortrait = aspectRatio === '9:16';

  const waveA = Math.sin(steppedT * 1.4) * 14;
  const waveB = Math.cos(steppedT * 1.1) * 18;

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
      <svg
        viewBox={isPortrait ? '0 0 1080 1920' : '0 0 1920 1080'}
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          {/* 斜向牛仔/帆布拼布织纹 */}
          <pattern id="mc-cloth-weave" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 14 L14 0 M-4 4 L4 -4 M10 18 L18 10" stroke="rgba(239,236,230,0.042)" strokeWidth="1" />
            <path d="M0 0 L14 14" stroke="rgba(4,9,18,0.18)" strokeWidth="0.7" />
          </pattern>
          <radialGradient id="mc-vignette" cx="50%" cy="46%" r="68%">
            <stop offset="0%" stopColor="rgba(34, 56, 88, 0.24)" />
            <stop offset="100%" stopColor="rgba(5, 10, 19, 0.62)" />
          </radialGradient>
        </defs>

        <rect width="100%" height="100%" fill={tokens.bg} />

        {/* 不规则深蓝拼布色块 */}
        <polygon points="0,0 640,0 540,460 0,380" fill="#15243B" />
        <polygon points="640,0 1340,0 1240,420 540,460" fill="#0E192B" />
        <polygon points="1340,0 1920,0 1920,480 1240,420" fill="#142339" />
        <polygon points="0,380 540,460 660,1080 0,1080" fill="#101D31" />
        <polygon points="540,460 1240,420 1380,1080 660,1080" fill="#16263E" />
        <polygon points="1240,420 1920,480 1920,1080 1380,1080" fill="#0C1626" />

        {/* 布纹与边缘暗角 */}
        <rect width="100%" height="100%" fill="url(#mc-cloth-weave)" />
        <rect width="100%" height="100%" fill="url(#mc-vignette)" />

        {/* 拼接缝线 + 隐约海图罗盘射线 */}
        <g stroke="rgba(239, 236, 230, 0.11)" strokeWidth="1.2" strokeDasharray="6 6" fill="none">
          <path d="M640 0 L540 460 L660 1080" />
          <path d="M1340 0 L1240 420 L1380 1080" />
          <path d="M0 380 L540 460 L1240 420 L1920 480" />
          <circle cx="960" cy="310" r="240" strokeOpacity="0.42" />
          <circle cx="960" cy="310" r="145" strokeOpacity="0.28" />
          <line x1="720" y1="310" x2="1200" y2="310" strokeOpacity="0.3" />
          <line x1="960" y1="70" x2="960" y2="550" strokeOpacity="0.3" />
          <line x1="790" y1="140" x2="1130" y2="480" strokeOpacity="0.24" />
          <line x1="1130" y1="140" x2="790" y2="480" strokeOpacity="0.24" />
        </g>

        {/* 左上角拼贴纸质感圆月 */}
        <circle cx={isPortrait ? 130 : 168} cy={isPortrait ? 124 : 112} r="46" fill="#DDD7C8" opacity="0.72" />
      </svg>

      {/* 底部两层撕纸纤维白边波浪（低矮，承托画面不抢前景与字幕） */}
      <svg
        viewBox="0 0 2020 120"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          left: -50 + waveA,
          bottom: 18,
          width: '106%',
          height: isPortrait ? 90 : 78,
          opacity: 0.72,
        }}
      >
        <path
          d="M0 64 L130 48 L240 70 L390 42 L540 66 L700 44 L860 68 L1020 40 L1180 62 L1340 46 L1510 68 L1670 42 L1830 64 L2020 48 L2020 120 L0 120 Z"
          fill="#19364E"
          stroke="#EFECE6"
          strokeWidth="2.6"
          strokeLinejoin="bevel"
        />
      </svg>
      <svg
        viewBox="0 0 2020 90"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          left: -50 + waveB,
          bottom: -4,
          width: '106%',
          height: isPortrait ? 66 : 54,
          opacity: 0.85,
        }}
      >
        <path
          d="M0 36 L145 52 L290 28 L440 48 L600 26 L770 46 L930 30 L1090 50 L1260 28 L1430 46 L1590 30 L1760 48 L1920 30 L2020 42 L2020 90 L0 90 Z"
          fill="#11273A"
          stroke="#EFECE6"
          strokeWidth="2.4"
          strokeLinejoin="bevel"
        />
      </svg>

      {/* 右上角极克制剧场编码 */}
      <div
        style={{
          position: 'absolute',
          right: isPortrait ? 34 : 52,
          top: isPortrait ? 40 : 34,
          fontFamily: FONT_MONO,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2.2,
          color: '#EFECE6',
          opacity: 0.45,
        }}
      >
        DIORAMA COLLAGE · 2.5D · 12FPS
      </div>
    </AbsoluteFill>
  );
};

export default MidnightCollageBackdrop;
