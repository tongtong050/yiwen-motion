import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT_MONO } from '../../core/themes';
import type { StyleBackdropProps } from '../../core/types';

/**
 * 冲印暗房底片工作台动态底板：
 * 极暗暗房黑 + 安全灯暗红微光晕 + 左右 35mm 胶片齿孔暗条 + 接触印样帧号刻度（与华尔街黑金彻底区隔）。
 */
const DarkroomArchiveBackdrop: React.FC<StyleBackdropProps> = ({
  tokens,
  accentColor,
  fps,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const t = frame / (fps || 30);
  const isPortrait = aspectRatio === '9:16';

  const lampPulse = 0.86 + Math.sin(t * 1.1) * 0.14;
  const sprocketStep = 56;
  const sprocketShift = (t * 28) % sprocketStep;
  const holeCount = isPortrait ? 38 : 22;

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* 安全灯暗红顶部光源 + 显影槽低沉暗角 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: [
            `radial-gradient(960px 580px at 18% 12%, rgba(220, 38, 38, ${(0.22 * lampPulse).toFixed(3)}), transparent 68%)`,
            `radial-gradient(840px 520px at 84% 86%, rgba(185, 28, 28, ${(0.14 * lampPulse).toFixed(3)}), transparent 72%)`,
            'radial-gradient(1280px 780px at 50% 50%, rgba(28, 16, 18, 0.35), transparent 82%)',
          ].join(', '),
        }}
      />

      {/* 极克制暗房红线放大尺标网格 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(${tokens.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${tokens.gridColor} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />

      {/* 左右 35mm 胶片边轨与齿孔（真实暗房视觉指纹） */}
      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            [side]: 0,
            width: isPortrait ? 30 : 42,
            background: 'rgba(6, 4, 5, 0.82)',
            borderRight: side === 'left' ? '1px solid rgba(239, 68, 68, 0.18)' : undefined,
            borderLeft: side === 'right' ? '1px solid rgba(239, 68, 68, 0.18)' : undefined,
            overflow: 'hidden',
          }}
        >
          {Array.from({ length: holeCount }, (_, i) => {
            const y = i * sprocketStep - sprocketStep + sprocketShift;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: isPortrait ? 7 : 10,
                  top: y,
                  width: isPortrait ? 16 : 22,
                  height: 26,
                  borderRadius: 4,
                  background: '#1C1113',
                  border: '1px solid rgba(239, 68, 68, 0.22)',
                }}
              />
            );
          })}
        </div>
      ))}

      {/* 顶部接触印样胶片标号栏 */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 44 : 62,
          right: isPortrait ? 44 : 62,
          top: 22,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: 2.2,
          color: accentColor,
          opacity: 0.72,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: accentColor,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
          />
          SAFELIGHT ON · CONTACT SHEET 35MM
        </span>
        <span>ISO 400 · EXP 04A ▸ 05A</span>
      </div>

      {/* 四角放大机取景裁切角标 */}
      {[
        { top: 52, left: isPortrait ? 46 : 64, borderTop: `1.5px solid ${accentColor}`, borderLeft: `1.5px solid ${accentColor}` },
        { top: 52, right: isPortrait ? 46 : 64, borderTop: `1.5px solid ${accentColor}`, borderRight: `1.5px solid ${accentColor}` },
        { bottom: 38, left: isPortrait ? 46 : 64, borderBottom: `1.5px solid ${accentColor}`, borderLeft: `1.5px solid ${accentColor}` },
        { bottom: 38, right: isPortrait ? 46 : 64, borderBottom: `1.5px solid ${accentColor}`, borderRight: `1.5px solid ${accentColor}` },
      ].map((cornerStyle, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            width: 22,
            height: 22,
            opacity: 0.5,
            ...cornerStyle,
          }}
        />
      ))}

      {/* 底部底片显影编号标尺 */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 46 : 64,
          bottom: 18,
          fontFamily: FONT_MONO,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          color: tokens.sub,
          opacity: 0.65,
        }}
      >
        DARKROOM ARCHIVE // FILM ROLL #09 · SILVER GELATIN
      </div>
    </AbsoluteFill>
  );
};

export default DarkroomArchiveBackdrop;
