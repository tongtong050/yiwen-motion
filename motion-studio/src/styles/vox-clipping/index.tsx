import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT_MONO, FONT_SERIF } from '../../core/themes';
import type { StyleBackdropProps } from '../../core/types';

/**
 * 真 Vox 调查桌面静态底板（遵循 y2_vox 一手调研实测）：
 * 旧档案暖纸桌 #E4DCCF，静止纸纤维与低频暗角（无逐帧颗粒抖动、无黄黑工地警示条），
 * 配极淡墨裁切标线与左上角 Borders 式黑底白字档案标牌。
 */
const VoxDeskBackdrop: React.FC<StyleBackdropProps> = ({ tokens, aspectRatio }) => {
  const isPortrait = aspectRatio === '9:16';
  const inset = isPortrait ? 26 : 36;

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
      {/* 静态旧档案桌面纸纤维与低频纸面光暗（y2_vox 实测：纸纹静止，停留帧差 0.0） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: [
            'radial-gradient(1280px 840px at 46% 42%, rgba(255, 253, 248, 0.56), transparent 68%)',
            'radial-gradient(1100px 760px at 88% 84%, rgba(164, 149, 124, 0.24), transparent 72%)',
            'repeating-linear-gradient(0deg, rgba(23, 23, 22, 0.018) 0 1px, transparent 1px 7px)',
            'repeating-linear-gradient(90deg, rgba(23, 23, 22, 0.015) 0 1px, transparent 1px 13px)',
          ].join(', '),
        }}
      />

      {/* 桌面四边极细印前裁切标线 */}
      <div
        style={{
          position: 'absolute',
          inset,
          border: '1px solid rgba(23, 23, 22, 0.11)',
        }}
      />

      {/* 四角印刷十字基准标记 */}
      {[
        { top: inset - 8, left: inset - 8 },
        { top: inset - 8, right: inset - 8 },
        { bottom: inset - 8, left: inset - 8 },
        { bottom: inset - 8, right: inset - 8 },
      ].map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            ...pos,
            width: 16,
            height: 16,
            opacity: 0.35,
          }}
        >
          <div style={{ position: 'absolute', left: 7, top: 0, bottom: 0, width: 1.5, background: '#171716' }} />
          <div style={{ position: 'absolute', top: 7, left: 0, right: 0, height: 1.5, background: '#171716' }} />
        </div>
      ))}

      {/* 左上角 Borders 式黑底白字档案索引条 */}
      <div
        style={{
          position: 'absolute',
          left: inset + 16,
          top: inset + 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '5px 12px',
          background: '#171716',
          color: '#EEEDED',
          fontFamily: FONT_MONO,
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: 2,
        }}
      >
        <span style={{ width: 7, height: 7, background: tokens.accent, display: 'inline-block' }} />
        <span>EXPLAINER · EVIDENCE DESK</span>
      </div>

      {/* 右上角衬线印刷页码注记 */}
      <div
        style={{
          position: 'absolute',
          right: inset + 18,
          top: inset + 18,
          fontFamily: FONT_SERIF,
          fontSize: 14,
          fontStyle: 'italic',
          color: tokens.sub,
          opacity: 0.65,
        }}
      >
        Archival Record · 12fps Elements
      </div>
    </AbsoluteFill>
  );
};

export default VoxDeskBackdrop;
