import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  FONT_MONO,
  FONT_SANS,
  resolveAccentColor,
  resolveMediaUrl as resolveProjectMediaUrl,
} from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps, ThemeTokens } from '../../../core/types';
import meta from './meta.json';
import { clamp01, mulberry32, useStageMetrics } from '../../shared/primitives';

export interface CardWallWhipTransitionParams {
  mode: 'chapter-slate' | 'quick-whip';
  partMeta: string;
  indexNum: string;
  title: string;
  badgeText: string;
  cardTone: 'mint' | 'coral' | 'amber' | 'theme';
  panDirection: 'top-right' | 'top-left' | 'right';
  cardImages: string;
  originImage: string;
  accent: string;
}

const defaults: CardWallWhipTransitionParams = {
  mode: 'chapter-slate',
  partMeta: 'PART 02 / 03',
  indexNum: '02',
  title: '核心方法拆解',
  badgeText: '方法论',
  cardTone: 'mint',
  panDirection: 'top-right',
  cardImages: '',
  originImage: '',
  accent: 'amber',
};

function resolveSlatePalette(
  tone: string,
  themeAccent: string,
  themeAmber: string,
  themeCyan: string,
  themeCoral: string
) {
  if (tone === 'coral') {
    return {
      bg: `linear-gradient(135deg, #FF7597 0%, ${themeCoral} 52%, #DE486F 100%)`,
      corner: themeAmber,
      pulse: themeCoral,
      ink: '#12151C',
      subInk: 'rgba(18, 21, 28, 0.72)',
      glow: themeCoral,
    };
  }
  if (tone === 'amber') {
    return {
      bg: `linear-gradient(135deg, #FAD05A 0%, ${themeAmber} 55%, #DC9A18 100%)`,
      corner: '#11151C',
      pulse: themeAmber,
      ink: '#11151C',
      subInk: 'rgba(17, 21, 28, 0.72)',
      glow: themeAmber,
    };
  }
  if (tone === 'theme') {
    return {
      bg: `linear-gradient(135deg, ${themeAccent} 0%, ${themeAccent}DD 100%)`,
      corner: '#FFFFFF',
      pulse: themeAccent,
      ink: '#101319',
      subInk: 'rgba(16, 19, 25, 0.75)',
      glow: themeAccent,
    };
  }
  return {
    bg: `linear-gradient(135deg, #4FE6CA 0%, ${themeCyan} 55%, #2AC0A4 100%)`,
    corner: themeAmber,
    pulse: themeCyan,
    ink: '#10141A',
    subInk: 'rgba(16, 20, 26, 0.72)',
    glow: themeCyan,
  };
}

/** 亮米白方格纸靶卡纹理（既用于墙面靶卡，也用于大板刷色前底纹） */
const GraphPaperSurface: React.FC<{ borderRadius: number }> = ({ borderRadius }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      borderRadius,
      backgroundColor: '#EEF0E6',
      backgroundImage:
        'linear-gradient(rgba(30, 38, 48, 0.085) 1px, transparent 1px), linear-gradient(90deg, rgba(30, 38, 48, 0.085) 1px, transparent 1px)',
      backgroundSize: '25% 33.333%',
      boxShadow: 'inset 0 0 24px rgba(15, 23, 42, 0.08)',
    }}
  />
);

/** 起始格双栏工作台缩略卡（左竖向人像剪影 + 右暗色黑板） */
const OriginWorkbenchCard: React.FC<{
  width: number;
  height: number;
  accent: string;
  originImageUrl: string;
}> = ({ width, height, accent, originImageUrl }) => (
  <div
    style={{
      width,
      height,
      borderRadius: 12,
      background: 'linear-gradient(145deg, #16181D 0%, #0E1015 100%)',
      border: `2px solid ${accent}88`,
      boxShadow: `0 10px 28px rgba(0, 0, 0, 0.55), 0 0 18px ${accent}22`,
      padding: Math.round(height * 0.08),
      boxSizing: 'border-box',
      display: 'flex',
      gap: Math.round(width * 0.03),
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    {originImageUrl ? (
      <Img
        src={originImageUrl}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
    ) : (
      <>
        <div
          style={{
            width: '27%',
            height: '100%',
            borderRadius: 8,
            background: 'linear-gradient(180deg, #32363F 0%, #1C1F26 100%)',
            border: `1.5px solid ${accent}66`,
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '52%',
              height: '62%',
              borderRadius: '50% 50% 0 0',
              background: 'rgba(210, 198, 184, 0.35)',
              marginBottom: -4,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '22%',
              width: '36%',
              height: '28%',
              borderRadius: '50%',
              background: 'rgba(235, 222, 206, 0.45)',
            }}
          />
        </div>
        <div
          style={{
            flex: 1,
            height: '100%',
            borderRadius: 8,
            background: 'linear-gradient(160deg, #1F262C 0%, #193033 100%)',
            border: '1px solid rgba(60, 216, 190, 0.22)',
            padding: Math.round(height * 0.06),
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ width: '32%', height: 6, borderRadius: 3, background: 'rgba(244,246,248,0.28)' }} />
            <div style={{ width: '14%', height: 6, borderRadius: 3, background: 'rgba(60,216,190,0.45)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ width: '68%', height: 8, borderRadius: 4, background: 'rgba(244,246,248,0.16)' }} />
            <div style={{ width: '48%', height: 8, borderRadius: 4, background: 'rgba(244,246,248,0.10)' }} />
          </div>
        </div>
      </>
    )}
  </div>
);

/** 墙面视觉参考矢量卡（确定性生成 8 种高反差视觉画风，当无外部配图时提供丰富景深与色块冲击） */
const ReferenceTileCard: React.FC<{
  variant: number;
  width: number;
  height: number;
  accent: string;
  theme: ThemeTokens;
  imageUrl?: string;
}> = ({ variant, width, height, accent, theme, imageUrl }) => {
  const kind = variant % 8;

  if (imageUrl) {
    return (
      <div
        style={{
          width,
          height,
          borderRadius: 10,
          overflow: 'hidden',
          position: 'relative',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
          background: '#11141B',
        }}
      >
        <Img src={imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }

  const tileConfigs = [
    { bg: '#1B1E28', c1: '#EF4444', c2: '#F5B82E', c3: '#3CD8BE' },
    { bg: '#D9DDE4', c1: '#181B22', c2: '#2563EB', c3: '#94A3B8' },
    { bg: '#0E172A', c1: '#38BDF8', c2: '#E11D48', c3: '#FACC15' },
    { bg: '#262320', c1: '#C29B61', c2: '#E7DFCE', c3: '#6B5B45' },
    { bg: '#101418', c1: '#E2E8F0', c2: '#64748B', c3: '#334155' },
    { bg: '#152036', c1: '#D946EF', c2: '#38BDF8', c3: '#1E293B' },
    { bg: '#E6E4DD', c1: '#111827', c2: '#3B82F6', c3: '#F97316' },
    { bg: '#14191F', c1: accent, c2: theme.cyan, c3: '#334155' },
  ];
  const pal = tileConfigs[kind];

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 10,
        background: pal.bg,
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 8px 22px rgba(0, 0, 0, 0.42)',
        overflow: 'hidden',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      {kind === 0 ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: 'repeat(3, 1fr)',
          }}
        >
          {[pal.c1, '#0F172A', '#E2E8F0', '#22C55E', '#EC4899', pal.c2, '#1E293B', '#A3E635', '#0F172A', pal.c3, '#FACC15', '#3B82F6'].map(
            (bg, i) => (
              <div key={i} style={{ background: bg, opacity: 0.92 }} />
            )
          )}
        </div>
      ) : kind === 1 ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            padding: 14,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          {[0, 1, 2, 3].map((row) => (
            <div key={row} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div style={{ flex: 2, height: 18, borderRadius: 3, background: row % 2 === 0 ? pal.c1 : pal.c2 }} />
              <div style={{ flex: 3, height: 18, borderRadius: 3, background: row % 2 === 0 ? pal.c3 : pal.c1 }} />
              <div style={{ flex: 1, height: 18, borderRadius: 3, background: pal.c2 }} />
            </div>
          ))}
        </div>
      ) : kind === 2 ? (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: 14, boxSizing: 'border-box' }}>
          <div style={{ width: '36%', height: '74%', borderRadius: 8, background: 'rgba(255,255,255,0.08)', border: `2px solid ${pal.c1}` }} />
          <div style={{ width: 22, height: 3, background: pal.c3 }} />
          <div style={{ width: '36%', height: '74%', borderRadius: 8, background: `linear-gradient(145deg, ${pal.c2}, ${pal.c1})` }} />
        </div>
      ) : kind === 3 ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `radial-gradient(circle at 46% 52%, ${pal.c1}88 0%, ${pal.c3}44 45%, ${pal.bg} 85%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: '62%', height: '54%', border: `1.5px solid ${pal.c2}55`, borderRadius: 4, transform: 'rotate(-8deg)' }} />
        </div>
      ) : kind === 4 ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            padding: 12,
            boxSizing: 'border-box',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'repeat(2, 1fr)',
            gap: 6,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((cell) => (
            <div
              key={cell}
              style={{
                borderRadius: 4,
                background: cell === 4 ? pal.c1 : pal.c3,
                opacity: cell === 4 ? 0.92 : 0.45,
              }}
            />
          ))}
        </div>
      ) : kind === 5 ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `linear-gradient(160deg, #1E293B 0%, #0F172A 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              width: '54%',
              height: '66%',
              borderRadius: 8,
              background: `linear-gradient(135deg, ${pal.c1}55, ${pal.c2}44)`,
              border: `2px solid ${pal.c2}88`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: pal.c2 }} />
          </div>
        </div>
      ) : kind === 6 ? (
        <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', overflow: 'hidden' }}>
          <div style={{ width: '32%', height: '100%', background: pal.c2 }} />
          <div style={{ flex: 1, height: '100%', background: pal.bg, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                right: -12,
                top: '18%',
                width: '72%',
                height: '38%',
                borderRadius: '40% 0 0 60%',
                background: pal.c3,
              }}
            />
          </div>
        </div>
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            padding: 14,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={{ width: 28, height: 8, borderRadius: 4, background: pal.c1 }} />
            <div style={{ width: 18, height: 8, borderRadius: 4, background: pal.c2 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: '52%' }}>
            {[36, 78, 52, 92, 64, 84].map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  borderRadius: 4,
                  background: i === 3 ? pal.c1 : pal.c3,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Component: React.FC<EffectRenderProps<CardWallWhipTransitionParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const frame = useCurrentFrame();
  const progress = clamp01(frame / Math.max(1, durationInFrames - 1));
  const { width: baseW, height: baseH, isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);
  const palette = resolveSlatePalette(
    params.cardTone || 'mint',
    accentColor,
    theme.amber,
    theme.cyan,
    theme.coral
  );

  const isQuick = params.mode === 'quick-whip';

  // 网格维度与靶卡相对偏移：四周充分铺满，保证倾斜和甩镜均不露黑边
  const cols = isPortrait ? 7 : 9;
  const rows = isPortrait ? 9 : 7;
  const centerRow = Math.floor(rows / 2);
  const centerCol = Math.floor(cols / 2);

  const panOffset = (() => {
    if (params.panDirection === 'top-left') {
      return { dr: -1, dc: isPortrait ? -1 : -2 };
    }
    if (params.panDirection === 'right') {
      return { dr: 0, dc: isPortrait ? 1 : 2 };
    }
    return { dr: -1, dc: isPortrait ? 1 : 2 };
  })();
  const targetRow = centerRow + panOffset.dr;
  const targetCol = centerCol + panOffset.dc;

  const cardW = isPortrait ? 268 : 372;
  const cardH = isPortrait ? 182 : 210;
  const gap = isPortrait ? 16 : 20;
  const stepX = cardW + gap;
  const stepY = cardH + gap;

  const imageList = (params.cardImages || '')
    .split('|')
    .map((s) => resolveProjectMediaUrl(s, isRendering, staticFile) || '')
    .filter(Boolean);
  const originImageUrl = resolveProjectMediaUrl(params.originImage || '', isRendering, staticFile) || '';

  // 确定性生成每格的卡面序号
  const gridTiles = React.useMemo(() => {
    const rng = mulberry32(20261203);
    const list: { r: number; c: number; variant: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        list.push({
          r,
          c,
          variant: Math.floor(rng() * 64),
        });
      }
    }
    return list;
  }, [rows, cols]);

  // 阶段时间节点（按模式区分）
  const tZoomEnd = isQuick ? 0.25 : 0.17;
  const tPanStart = isQuick ? 0.30 : 0.23;
  const tPanEnd = isQuick ? 0.62 : 0.37;
  const tPopStart = isQuick ? 0.62 : 0.37;
  const tPopEnd = isQuick ? 0.78 : 0.50;
  const tWipeStart = isQuick ? 0.64 : 0.38;
  const tWipeEnd = isQuick ? 0.80 : 0.49;
  const tRushStart = isQuick ? 0.82 : 0.89;

  // Stage 1: 拉远入墙
  const zoomOutP = interpolate(progress, [0, tZoomEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const startScale = Math.max(baseW / cardW, baseH / cardH) * 1.04;
  const wallScale = interpolate(zoomOutP, [0, 1], [startScale, 1]);
  const wallRotZ = interpolate(zoomOutP, [0, 1], [0, -3.2]);
  const wallRotX = interpolate(zoomOutP, [0, 1], [0, 2.4]);
  const zoomBlur =
    progress < tZoomEnd
      ? Math.sin(zoomOutP * Math.PI) * 3.5
      : 0;

  // Stage 2: 甩镜寻靶
  const panP = interpolate(progress, [tPanStart, tPanEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.76, 0, 0.24, 1),
  });
  const panShiftX = -panOffset.dc * stepX * panP;
  const panShiftY = -panOffset.dr * stepY * panP;
  const panSpeedEnv =
    progress > tPanStart && progress < tPanEnd ? Math.sin(panP * Math.PI) : 0;

  // Stage 3: 靶卡弹出 & 背景退暗
  const popP = interpolate(progress, [tPopStart, tPopEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const wallDimOpacity = interpolate(popP, [0, 1], [0, 0.42]);

  // Stage 5: 冲屏虚焦溶出
  const rushP = interpolate(progress, [tRushStart, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const wallExitOpacity = interpolate(
    progress,
    [tRushStart, Math.min(1, tRushStart + 0.05)],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const entryOpacity = interpolate(progress, [0, 0.03], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 前景章节卡几何参数
  const slateVisible = progress >= tPopStart;
  const finalCardW = isPortrait ? 920 : 1140;
  const finalCardH = isPortrait ? 560 : 640;
  const slateW = interpolate(popP, [0, 1], [cardW, finalCardW]);
  const slateH = interpolate(popP, [0, 1], [cardH, finalCardH]);
  const slateRotZ = interpolate(popP, [0, 1], [-3.2, 0]);
  const slateRadius = interpolate(popP, [0, 1], [10, 22]);
  const rushScale = interpolate(rushP, [0, 1], [1, 1.54]);
  const rushBlur = interpolate(rushP, [0, 1], [0, 10]);
  const rushOpacity = interpolate(rushP, [0, 0.35, 1], [1, 0.92, 0]);

  // 左向右柔边刷色
  const wipeEdgePct = interpolate(progress, [tWipeStart, tWipeEnd], [-18, 124], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const wipeMask = `linear-gradient(90deg, #000 0%, #000 ${(wipeEdgePct - 16).toFixed(1)}%, transparent ${(wipeEdgePct + 4).toFixed(1)}%)`;

  // 文字与脉冲光环（仅 chapter-slate 模式呈现）
  const metaAlpha = !isQuick
    ? interpolate(progress, [0.41, 0.50], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const titleChars = Array.from(params.title || defaults.title);
  const badgeAlpha =
    !isQuick && (params.badgeText || '').trim()
      ? interpolate(progress, [0.64, 0.74], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : 0;

  // 脉冲描边环
  const pulseActive = !isQuick && progress >= 0.78 && progress <= 0.94;
  const pulseP = interpolate(progress, [0.78, 0.91], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const pulseScale = interpolate(pulseP, [0, 1], [1.0, 1.11]);
  const pulseOpacity = interpolate(pulseP, [0, 0.25, 1], [0, 0.92, 0]);

  const cornerSize = isPortrait ? 34 : 42;
  const gridTotalW = cols * cardW + (cols - 1) * gap;
  const gridTotalH = rows * cardH + (rows - 1) * gap;

  const wallBackdropBg = theme.isDark ? '#06080C' : '#10131A';
  const gridLineColor = theme.isDark
    ? theme.gridColor || 'rgba(245, 184, 46, 0.08)'
    : 'rgba(255, 255, 255, 0.07)';

  const renderCardGrid = (isGhost: boolean) => (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: gridTotalW,
        height: gridTotalH,
        marginLeft: -gridTotalW / 2 + panShiftX,
        marginTop: -gridTotalH / 2 + panShiftY,
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${cardW}px)`,
        gridTemplateRows: `repeat(${rows}, ${cardH}px)`,
        gap,
      }}
    >
      {gridTiles.map(({ r, c, variant }) => {
        const isOrigin = r === centerRow && c === centerCol;
        const isTarget = r === targetRow && c === targetCol;

        if (isTarget && slateVisible && !isGhost) {
          return <div key={`${r}-${c}`} style={{ width: cardW, height: cardH }} />;
        }

        if (isOrigin) {
          return (
            <OriginWorkbenchCard
              key={`${r}-${c}`}
              width={cardW}
              height={cardH}
              accent={accent}
              originImageUrl={originImageUrl}
            />
          );
        }

        if (isTarget) {
          return (
            <div
              key={`${r}-${c}`}
              style={{
                width: cardW,
                height: cardH,
                borderRadius: 10,
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 0 28px rgba(255, 255, 255, 0.24), 0 12px 26px rgba(0,0,0,0.5)',
              }}
            >
              <GraphPaperSurface borderRadius={10} />
            </div>
          );
        }

        const imgUrl =
          imageList.length > 0 ? imageList[variant % imageList.length] : undefined;

        return (
          <ReferenceTileCard
            key={`${r}-${c}`}
            variant={variant}
            width={cardW}
            height={cardH}
            accent={accent}
            theme={theme}
            imageUrl={imgUrl}
          />
        );
      })}
    </div>
  );

  const wallBlurTotal = zoomBlur + panSpeedEnv * 4.5 + popP * 1.4;
  const ghostOffset = panOffset.dc >= 0 ? -42 * panSpeedEnv : 42 * panSpeedEnv;

  return (
    <AbsoluteFill
      style={{
        opacity: entryOpacity,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* 卡片墙空间层（退场前先行淡出，露出下层目标画面） */}
      {wallExitOpacity > 0.005 ? (
        <AbsoluteFill
          style={{
            backgroundColor: wallBackdropBg,
            backgroundImage: `linear-gradient(${gridLineColor} 1px, transparent 1px), linear-gradient(90deg, ${gridLineColor} 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
            opacity: wallExitOpacity,
            overflow: 'hidden',
          }}
        >
          {/* 甩镜峰值期水平残影层 */}
          {panSpeedEnv > 0.08 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `perspective(1400px) translate3d(${ghostOffset.toFixed(1)}px, 0, 0) scale(${wallScale.toFixed(4)}) scaleX(${(1 + panSpeedEnv * 0.06).toFixed(4)}) rotateX(${wallRotX.toFixed(2)}deg) rotateZ(${wallRotZ.toFixed(2)}deg)`,
                transformOrigin: 'center center',
                opacity: panSpeedEnv * 0.42,
                filter: 'blur(3px)',
              }}
            >
              {renderCardGrid(true)}
            </div>
          ) : null}

          {/* 主卡片墙体 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `perspective(1400px) scale(${wallScale.toFixed(4)}) scaleX(${(1 + panSpeedEnv * 0.03).toFixed(4)}) rotateX(${wallRotX.toFixed(2)}deg) rotateZ(${wallRotZ.toFixed(2)}deg)`,
              transformOrigin: 'center center',
              filter: wallBlurTotal > 0.15 ? `blur(${wallBlurTotal.toFixed(1)}px)` : undefined,
              willChange: 'transform',
            }}
          >
            {renderCardGrid(false)}
          </div>

          {/* 靶卡弹出时墙面压暗遮罩 */}
          {wallDimOpacity > 0.005 ? (
            <AbsoluteFill
              style={{
                background: `rgba(5, 7, 11, ${wallDimOpacity.toFixed(3)})`,
              }}
            />
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* 前景：中央靶卡弹出 -> 柔边刷色 -> 四角章节打板 -> 脉冲预警 -> 冲屏溶出 */}
      {slateVisible && rushOpacity > 0.005 ? (
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: slateW,
              height: slateH,
              transform: `translate3d(0, ${isPortrait ? -40 : -14}px, 0) scale(${rushScale.toFixed(4)}) rotate(${slateRotZ.toFixed(2)}deg)`,
              opacity: rushOpacity,
              filter: rushBlur > 0.15 ? `blur(${rushBlur.toFixed(1)}px)` : undefined,
              willChange: 'transform, opacity',
            }}
          >
            {/* 外缘脉冲预警描边环 */}
            {pulseActive && pulseOpacity > 0.01 ? (
              <div
                style={{
                  position: 'absolute',
                  inset: -14,
                  borderRadius: slateRadius + 10,
                  border: `3.5px solid ${palette.pulse}`,
                  boxShadow: `0 0 26px ${palette.pulse}88`,
                  transform: `scale(${pulseScale.toFixed(4)})`,
                  opacity: pulseOpacity,
                  pointerEvents: 'none',
                }}
              />
            ) : null}

            {/* 卡片主体容器 */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                borderRadius: slateRadius,
                overflow: 'hidden',
                boxShadow: `0 32px 84px rgba(0, 0, 0, 0.62), 0 0 46px ${palette.glow}38`,
              }}
            >
              {/* 底层：米白方格纸 */}
              <GraphPaperSurface borderRadius={slateRadius} />

              {/* 顶层：从左向右柔边刷色覆盖层 */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: palette.bg,
                  WebkitMaskImage: wipeMask,
                  maskImage: wipeMask,
                }}
              />

              {/* 扫色前沿柔光带 */}
              {progress >= tWipeStart && progress <= tWipeEnd ? (
                <div
                  style={{
                    position: 'absolute',
                    top: '-10%',
                    bottom: '-10%',
                    left: `${wipeEdgePct - 10}%`,
                    width: '16%',
                    background:
                      'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)',
                    filter: 'blur(8px)',
                    pointerEvents: 'none',
                  }}
                />
              ) : null}

              {/* 四角 L 型取景器角标 */}
              {popP > 0.08
                ? [
                    {
                      top: 20,
                      left: 20,
                      borderTop: `4.5px solid ${palette.corner}`,
                      borderLeft: `4.5px solid ${palette.corner}`,
                    },
                    {
                      top: 20,
                      right: 20,
                      borderTop: `4.5px solid ${palette.corner}`,
                      borderRight: `4.5px solid ${palette.corner}`,
                    },
                    {
                      bottom: 20,
                      left: 20,
                      borderBottom: `4.5px solid ${palette.corner}`,
                      borderLeft: `4.5px solid ${palette.corner}`,
                    },
                    {
                      bottom: 20,
                      right: 20,
                      borderBottom: `4.5px solid ${palette.corner}`,
                      borderRight: `4.5px solid ${palette.corner}`,
                    },
                  ].map((cs, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'absolute',
                        width: cornerSize,
                        height: cornerSize,
                        borderRadius: 2,
                        opacity: clamp01((popP - 0.08) * 1.4),
                        ...cs,
                      }}
                    />
                  ))
                : null}

              {/* 章节编号与内容排版 */}
              {!isQuick ? (
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    padding: isPortrait ? '48px 44px' : '54px 66px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* 左上角分幕标签与巨号数字 */}
                  <div style={{ opacity: metaAlpha }}>
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: isPortrait ? 19 : 21,
                        fontWeight: 800,
                        letterSpacing: 2.2,
                        color: palette.subInk,
                      }}
                    >
                      {params.partMeta}
                    </div>
                    <div
                      style={{
                        marginTop: 6,
                        fontFamily: FONT_SANS,
                        fontSize: isPortrait ? 92 : 112,
                        fontWeight: 900,
                        lineHeight: 0.92,
                        letterSpacing: -3,
                        color: palette.ink,
                      }}
                    >
                      {params.indexNum}
                    </div>
                  </div>

                  {/* 中部偏下：逐字虚焦清焦主标题 + 胶囊标签 */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: isPortrait ? 24 : 28,
                      gap: isPortrait ? 20 : 24,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: isPortrait ? 3 : 6,
                        textAlign: 'center',
                      }}
                    >
                      {titleChars.map((ch, idx) => {
                        const charStart = 0.49 + idx * 0.026;
                        const charP = interpolate(progress, [charStart, charStart + 0.07], [0, 1], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                          easing: Easing.out(Easing.cubic),
                        });
                        const charBlur = interpolate(charP, [0, 1], [10, 0]);
                        const charY = interpolate(charP, [0, 1], [14, 0]);
                        return (
                          <span
                            key={`${ch}-${idx}`}
                            style={{
                              display: 'inline-block',
                              fontFamily: FONT_SANS,
                              fontSize: isPortrait ? 66 : titleChars.length > 7 ? 78 : 96,
                              fontWeight: 900,
                              lineHeight: 1.12,
                              color: palette.ink,
                              opacity: charP,
                              filter: charBlur > 0.1 ? `blur(${charBlur.toFixed(1)}px)` : undefined,
                              transform: `translate3d(0, ${charY.toFixed(1)}px, 0)`,
                              whiteSpace: ch === ' ' ? 'pre' : undefined,
                            }}
                          >
                            {ch}
                          </span>
                        );
                      })}
                    </div>

                    {(params.badgeText || '').trim() ? (
                      <div
                        style={{
                          padding: isPortrait ? '8px 26px' : '9px 30px',
                          borderRadius: 999,
                          background: '#14171E',
                          color: '#F8FAFC',
                          fontFamily: FONT_SANS,
                          fontSize: isPortrait ? 22 : 26,
                          fontWeight: 800,
                          letterSpacing: 1.5,
                          boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
                          opacity: badgeAlpha,
                          transform: `translate3d(0, ${((1 - badgeAlpha) * 10).toFixed(1)}px, 0)`,
                        }}
                      >
                        {params.badgeText}
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<CardWallWhipTransitionParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    {
      key: 'mode',
      label: '转场模式',
      type: 'select',
      options: [
        { label: '章节打板五段式 (默认 2.9s)', value: 'chapter-slate' },
        { label: '纯甩镜快切 (无文字 1.5s)', value: 'quick-whip' },
      ],
    },
    { key: 'partMeta', label: '分幕标记 (PART)', type: 'text' },
    { key: 'indexNum', label: '章节编号', type: 'text' },
    { key: 'title', label: '章节主标题', type: 'text' },
    { key: 'badgeText', label: '底部胶囊标签（留空隐藏）', type: 'text' },
    {
      key: 'cardTone',
      label: '靶卡刷色主题',
      type: 'select',
      options: [
        { label: '薄荷青 (Mint)', value: 'mint' },
        { label: '珊瑚玫红 (Coral)', value: 'coral' },
        { label: '琥珀金 (Amber)', value: 'amber' },
        { label: '跟随全局主色', value: 'theme' },
      ],
    },
    {
      key: 'panDirection',
      label: '甩镜寻靶方向',
      type: 'select',
      options: [
        { label: '甩向右上靶卡', value: 'top-right' },
        { label: '甩向左上靶卡', value: 'top-left' },
        { label: '横向甩向右方靶卡', value: 'right' },
      ],
    },
    {
      key: 'cardImages',
      label: '墙面自定义配图（可选）',
      type: 'textarea',
      rows: 2,
      help: '留空使用内置高对比矢量参考卡；填路径时用 | 分隔',
    },
    {
      key: 'originImage',
      label: '起始中心卡截图路径（留空用矢量卡）',
      type: 'text',
    },
    {
      key: 'accent',
      label: '网格与角标强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '珊瑚红', value: 'coral' },
      ],
    },
  ],
  Component,
};

export default effectDef;
