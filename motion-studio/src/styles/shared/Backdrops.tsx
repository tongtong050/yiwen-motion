import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT_MONO, FONT_SANS, FONT_SERIF } from '../../core/themes';
import type { StyleBackdropProps } from '../../core/types';

export const DynamicStyleBackdrop: React.FC<StyleBackdropProps> = ({
  tokens,
  accentColor,
  watermarkLabel = '一文同学',
  fps,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const t = frame / (fps || 30);
  const kind = tokens.backdropKind ?? 'watermark';
  const isPortrait = aspectRatio === '9:16';

  if (kind === 'paper') {
    const breathe = Math.sin(t * 0.8) * 18;
    return (
      <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
        {/* 柔和温润纸面光源 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(960px 620px at ${30 + breathe * 0.15}% 20%, rgba(255,255,255,0.65), transparent 72%), radial-gradient(840px 560px at 78% 82%, ${accentColor}14, transparent 74%)`,
          }}
        />
        {/* 杂志编辑双边距参考框 */}
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 36 : 56,
            right: isPortrait ? 36 : 56,
            top: isPortrait ? 40 : 38,
            bottom: isPortrait ? 44 : 42,
            border: `1px solid ${tokens.border}`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 44 : 66,
            top: isPortrait ? 52 : 50,
            fontFamily: FONT_MONO,
            fontSize: 12,
            letterSpacing: 3,
            color: tokens.sub,
            opacity: 0.68,
          }}
        >
          EDITORIAL ARCHIVE · FOLIO
        </div>
        <div
          style={{
            position: 'absolute',
            right: isPortrait ? 48 : 72,
            bottom: isPortrait ? 56 : 54,
            fontFamily: FONT_SERIF,
            fontSize: 18,
            fontStyle: 'italic',
            color: tokens.sub,
            opacity: 0.52,
          }}
        >
          Notes &amp; Reflections
        </div>
      </AbsoluteFill>
    );
  }

  if (kind === 'clipping') {
    return (
      <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
        {/* 静态旧档案纸纤维底纹（Vox 桌面纸纹静止无逐帧抖动） */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: [
              'radial-gradient(1100px 720px at 50% 46%, rgba(255,253,247,0.45), rgba(168,154,132,0.18) 82%)',
              'repeating-linear-gradient(0deg, rgba(23,23,22,0.018) 0 1px, transparent 1px 6px)',
              'repeating-linear-gradient(90deg, rgba(23,23,22,0.014) 0 1px, transparent 1px 11px)',
            ].join(', '),
          }}
        />
        {/* 调查桌面四边淡墨裁切标记 */}
        <div
          style={{
            position: 'absolute',
            inset: isPortrait ? 28 : 34,
            border: '1px solid rgba(23,23,22,0.09)',
          }}
        />
        {/* Borders 风格左上黑底档案标签 */}
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 40 : 54,
            top: isPortrait ? 42 : 46,
            padding: '5px 12px',
            background: '#171716',
            color: '#EEEDED',
            fontFamily: FONT_MONO,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 2.2,
          }}
        >
          ARCHIVE DESK · CASE FILE
        </div>
      </AbsoluteFill>
    );
  }

  if (kind === 'keynote') {
    const x1 = 24 + Math.sin(t * 0.55) * 9;
    const y1 = 26 + Math.cos(t * 0.48) * 7;
    const x2 = 76 + Math.cos(t * 0.5) * 8;
    const y2 = 72 + Math.sin(t * 0.42) * 7;
    return (
      <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
        {/* 发布会大面积空气感柔光晕，让前景毛玻璃卡片呈现真实折光 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: [
              `radial-gradient(980px 680px at ${x1}% ${y1}%, ${accentColor}30, transparent 68%)`,
              `radial-gradient(920px 640px at ${x2}% ${y2}%, ${tokens.cyan}26, transparent 70%)`,
              `radial-gradient(760px 520px at 54% 48%, rgba(255,255,255,0.88), transparent 72%)`,
              `radial-gradient(640px 440px at 18% 82%, rgba(99, 102, 241, 0.14), transparent 72%)`,
            ].join(', '),
          }}
        />
      </AbsoluteFill>
    );
  }

  if (kind === 'finance') {
    const scanY = (t * 90) % (isPortrait ? 1920 : 1080);
    const tickerW = 1480;
    const tickerShift = (t * 72) % tickerW;
    return (
      <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(920px 540px at 78% 20%, ${accentColor}1A, transparent 72%), radial-gradient(760px 500px at 18% 82%, ${tokens.green}12, transparent 74%)`,
          }}
        />
        {/* 40px 细网格 + 200px 粗标尺 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${tokens.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${tokens.gridColor} 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(rgba(245,184,46,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(245,184,46,0.09) 1px, transparent 1px)`,
            backgroundSize: '200px 200px',
          }}
        />
        {/* 顶部交易终端行情滚条 */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 34,
            background: 'rgba(13, 16, 22, 0.92)',
            borderBottom: `1px solid ${accentColor}38`,
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              whiteSpace: 'nowrap',
              transform: `translate3d(${(-tickerShift).toFixed(1)}px, 0, 0)`,
              fontFamily: FONT_MONO,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1.2,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: tickerW,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 34,
                  color: tokens.sub,
                }}
              >
                <span>
                  <strong style={{ color: accentColor }}>MRR</strong> $128.4K{' '}
                  <span style={{ color: tokens.green }}>▲ +18.4%</span>
                </span>
                <span>
                  <strong style={{ color: accentColor }}>GROSS</strong> 74.2%{' '}
                  <span style={{ color: tokens.green }}>▲ +3.1%</span>
                </span>
                <span>
                  <strong style={{ color: accentColor }}>CAC</strong> $14.8{' '}
                  <span style={{ color: tokens.red }}>▼ -6.2%</span>
                </span>
                <span>
                  <strong style={{ color: accentColor }}>LTV/CAC</strong> 5.6×{' '}
                  <span style={{ color: tokens.green }}>▲ +0.9×</span>
                </span>
                <span>
                  <strong style={{ color: accentColor }}>EBITDA</strong> 41.5%{' '}
                  <span style={{ color: tokens.green }}>▲ +4.8%</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* 缓慢下扫的机构终端扫描线 */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: scanY,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${accentColor}55, transparent)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 32 : 52,
            bottom: 24,
            fontFamily: FONT_MONO,
            fontSize: 11,
            letterSpacing: 2,
            color: accentColor,
            opacity: 0.65,
          }}
        >
          TERMINAL · MARKET &amp; METRICS · TABULAR DATA
        </div>
      </AbsoluteFill>
    );
  }

  if (kind === 'brutalist') {
    const bandWidth = 1880;
    const shift = (t * 88) % bandWidth;
    return (
      <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
        {/* 斜向高对比几何网 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(${tokens.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${tokens.gridColor} 1px, transparent 1px)`,
            backgroundSize: '72px 72px',
          }}
        />
        {/* 顶部滚动跑马灯带 */}
        <div
          style={{
            position: 'absolute',
            left: -100,
            right: -100,
            top: isPortrait ? 110 : 76,
            display: 'flex',
            whiteSpace: 'nowrap',
            transform: `translate3d(${(-shift).toFixed(1)}px, 0, 0)`,
            fontFamily: FONT_MONO,
            fontSize: 88,
            fontWeight: 900,
            color: 'rgba(255,255,255,0.05)',
            letterSpacing: 6,
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ width: bandWidth, flexShrink: 0 }}>
              BOLD // KINETIC // IMPACT //
            </span>
          ))}
        </div>
        {/* 四个角落硬核十字准星 */}
        {[
          { left: 36, top: 36 },
          { right: 36, top: 36 },
          { left: 36, bottom: 36 },
          { right: 36, bottom: 36 },
        ].map((pos, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              ...pos,
              width: 24,
              height: 24,
              border: `2px solid ${accentColor}`,
              opacity: 0.65,
            }}
          />
        ))}
      </AbsoluteFill>
    );
  }

  // Default: 'watermark' (Ep26 双向错速暗纹底板)
  const rows = isPortrait ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const tileWidth = 760;
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.bg, overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(960px 520px at 24% 18%, ${tokens.sky}14, transparent 72%), radial-gradient(880px 520px at 78% 82%, ${tokens.amber}10, transparent 74%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(${tokens.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${tokens.gridColor} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '-40px -80px',
          display: 'flex',
          flexDirection: 'column',
          gap: isPortrait ? 64 : 58,
        }}
      >
        {rows.map((r) => {
          const isRight = r % 2 === 0;
          const speed = 44 + (r % 3) * 8;
          const shift = (t * speed + r * 140) % tileWidth;
          const tx = isRight ? shift - tileWidth : -shift;
          return (
            <div
              key={r}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                whiteSpace: 'nowrap',
                transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                color: tokens.watermarkColor,
                fontFamily: FONT_SANS,
                fontWeight: 900,
                fontSize: 72,
                letterSpacing: 3,
                lineHeight: 1.05,
                userSelect: 'none',
              }}
            >
              {[0, 1, 2, 3, 4].map((c) => (
                <div
                  key={c}
                  style={{
                    width: tileWidth,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 26,
                  }}
                >
                  <span>{watermarkLabel}</span>
                  <span style={{ fontSize: 50, fontWeight: 800, letterSpacing: 6, opacity: 0.72 }}>
                    ORIGINAL
                  </span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const StyleGrainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0 }) => {
  if (!opacity || opacity <= 0) return null;
  const frame = useCurrentFrame();
  const shiftX = (frame * 17) % 120;
  const shiftY = (frame * 29) % 120;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 45,
        opacity,
        backgroundImage:
          'radial-gradient(rgba(0,0,0,0.45) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.28) 1px, transparent 0)',
        backgroundSize: '18px 18px, 24px 24px',
        backgroundPosition: `${shiftX}px ${shiftY}px, ${-shiftY}px ${shiftX}px`,
      }}
    />
  );
};
