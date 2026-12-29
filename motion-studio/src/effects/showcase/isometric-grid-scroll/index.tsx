import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { FONT_MONO, FONT_SANS, resolveAccentColor, resolveMediaUrl } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import { clamp01, easeOut, useEffectMotion, useStageMetrics } from '../../shared/primitives';

export interface IsometricGridScrollParams {
  tiltPreset: string;
  rows: number;
  speed: number;
  alternateDir: boolean;
  motionTrails: boolean;
  cardTitles: string;
  cardImages: string;
  rowVideoSrcs?: string;
  wallVideoSrc?: string;
  compactOverlay?: boolean;
  overlayKicker: string;
  overlayTitle: string;
  overlaySubtitle: string;
  accent: string;
}

const defaults: IsometricGridScrollParams = {
  tiltPreset: 'cinematic',
  rows: 4,
  speed: 1.2,
  alternateDir: true,
  motionTrails: true,
  cardTitles:
    '运镜与转场 | 柱状跃动图表 | 星标提示弹框 | 焦点缩放追踪 | 波形律动频谱 | 路径节点连线',
  cardImages: '',
  rowVideoSrcs: '',
  wallVideoSrc: '',
  compactOverlay: false,
  overlayKicker: '04 / 04',
  overlayTitle: '高频动效模块库',
  overlaySubtitle: '运镜 · 转场 · 动态图形',
  accent: 'sky',
};

const IsoMotionCard: React.FC<{
  title: string;
  variant: number;
  width: number;
  height: number;
  accent: string;
  imageUrl?: string;
}> = ({ title, variant, width, height, accent, imageUrl }) => {
  const kind = variant % 6;
  const isLightDeck = kind === 0 || kind === 3;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 16,
        background: isLightDeck
          ? 'linear-gradient(155deg, #F8FAFC 0%, #E2E8F0 100%)'
          : 'linear-gradient(155deg, #131B2E 0%, #0A101D 100%)',
        border: isLightDeck
          ? '1.5px solid rgba(15, 23, 42, 0.14)'
          : '1.5px solid rgba(56, 189, 248, 0.24)',
        boxShadow: '0 18px 36px rgba(0, 0, 0, 0.5)',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
        padding: 14,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {imageUrl ? (
        <>
          <Img
            src={imageUrl}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, transparent 48%, rgba(6, 10, 18, 0.85) 100%)',
            }}
          />
        </>
      ) : null}

      {/* 顶部蓝底小胶囊 */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            padding: '3px 10px',
            borderRadius: 999,
            background: '#2563EB',
            color: '#FFFFFF',
            fontFamily: FONT_MONO,
            fontSize: 10,
            fontWeight: 800,
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 10,
            fontWeight: 700,
            color: isLightDeck && !imageUrl ? '#475569' : '#94A3B8',
          }}
        >
          FX·0{kind + 1}
        </span>
      </div>

      {/* 中部鲜明动态图形示范 */}
      {!imageUrl ? (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 6,
          }}
        >
          {kind === 0 ? (
            <div style={{ position: 'relative', width: '92%', height: '90%', borderRadius: 10, border: '1.5px solid rgba(37, 99, 235, 0.25)', padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 10, color: '#2563EB', fontWeight: 800 }}>
                <span>● REC</span>
                <span>A → B</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <div style={{ width: 64, height: 22, borderRadius: 6, background: '#2563EB' }} />
                <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#0F172A' }} />
              </div>
            </div>
          ) : kind === 1 ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 84 }}>
              {[
                { h: 28, c: '#3B82F6' },
                { h: 42, c: '#22C55E' },
                { h: 64, c: '#EF4444' },
                { h: 78, c: '#FACC15' },
                { h: 52, c: '#3B82F6' },
                { h: 68, c: '#22C55E' },
              ].map((b, i) => (
                <div
                  key={i}
                  style={{
                    width: 18,
                    height: b.h,
                    borderRadius: 5,
                    background: b.c,
                    boxShadow: `0 6px 14px ${b.c}44`,
                  }}
                />
              ))}
            </div>
          ) : kind === 2 ? (
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 18,
                  background: 'linear-gradient(145deg, #FB7185, #E11D48)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontSize: 30,
                  fontWeight: 900,
                  boxShadow: '0 10px 24px rgba(225, 29, 72, 0.48)',
                }}
              >
                ★
              </div>
              <div
                style={{
                  position: 'absolute',
                  top: -8,
                  right: -8,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: '#FACC15',
                  color: '#111827',
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                1
              </div>
            </div>
          ) : kind === 3 ? (
            <div style={{ width: '86%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <div style={{ width: 52, height: 52, border: '3px solid #2563EB', borderRadius: 12 }} />
              <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#0F172A' }} />
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#F59E0B' }} />
            </div>
          ) : kind === 4 ? (
            <svg viewBox="0 0 220 72" style={{ width: '90%', height: 66 }}>
              <path
                d="M 10 52 C 45 14, 78 62, 114 28 C 145 4, 178 46, 210 18"
                fill="none"
                stroke={accent}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <circle cx={114} cy={28} r={7} fill="#FFFFFF" />
              <circle cx={210} cy={18} r={7} fill="#FACC15" />
            </svg>
          ) : (
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'radial-gradient(circle, #FB7185 0%, #E11D48 70%)',
                boxShadow: '0 0 28px rgba(251, 113, 133, 0.5)',
              }}
            />
          )}
        </div>
      ) : null}
    </div>
  );
};

const Component: React.FC<EffectRenderProps<IsometricGridScrollParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
  isRendering,
}) => {
  const { t, rawT, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);

  const rowCount = Math.max(3, Math.min(5, Math.round(Number(params.rows) || 4)));
  const speedMul = Math.max(0.4, Math.min(2.8, Number(params.speed) || 1.2));

  const titles = (params.cardTitles || defaults.cardTitles)
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const safeTitles = titles.length > 0 ? titles : ['运镜与转场', '柱状跃动', '焦点追踪'];
  const imageList = (params.cardImages || '')
    .split('|')
    .map((s) => resolveMediaUrl(s, isRendering, staticFile))
    .filter((u): u is string => Boolean(u));
  const rowVideoList = (params.rowVideoSrcs || '')
    .split('|')
    .map((s) => resolveMediaUrl(s, isRendering, staticFile))
    .filter((u): u is string => Boolean(u));
  const wallVideoUrl = resolveMediaUrl(params.wallVideoSrc, isRendering, staticFile);
  const compactOverlay = Boolean(params.compactOverlay);
  const wallDriftP = interpolate(rawT, [0, Math.max(0.5, totalSec)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const wallDriftX = interpolate(wallDriftP, [0, 1], [-26, 26]);
  const wallDriftY = interpolate(wallDriftP, [0, 1], [-18, 18]);
  const wallDriftScale = interpolate(wallDriftP, [0, 1], [1.0, 1.05]);

  // 高速斜向滑入冲刺 -> 稳定巡航 -> 加速甩出
  const surgeIn = interpolate(rawT, [0, 0.56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const exitWin = Math.max(0, totalSec - 0.52);
  const surgeOut =
    rawT > exitWin
      ? interpolate(rawT, [exitWin, totalSec], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        })
      : 0;

  const baseTravel = t * 185 * speedMul + surgeIn * 280 + surgeOut * 640;
  const trailStrength = params.motionTrails
    ? clamp01((1 - surgeIn) * 0.9 + surgeOut * 0.95 + 0.1)
    : 0;

  const cardW = isPortrait ? 300 : 350;
  const cardH = isPortrait ? 186 : 204;
  const cardGap = 24;
  const itemsPerCycle = 6;
  const cycleSpan = itemsPerCycle * (cardW + cardGap);
  const stripCycleW = isPortrait ? 1200 : 1440;
  const stripTotalW = stripCycleW * 3;
  const stripRowH = isPortrait ? 168 : 202;

  // 静态固定 3D 俯视角度（绝不每帧动画 rotate，防止锯齿闪烁）
  const tiltTransform =
    params.tiltPreset === 'steep'
      ? isPortrait
        ? 'perspective(1100px) rotateX(34deg) rotateY(8deg) rotateZ(-22deg) scale(1.25)'
        : 'perspective(1100px) rotateX(38deg) rotateY(10deg) rotateZ(-24deg) scale(1.36)'
      : params.tiltPreset === 'gentle'
      ? isPortrait
        ? 'perspective(1300px) rotateX(18deg) rotateY(-4deg) rotateZ(-10deg) scale(1.15)'
        : 'perspective(1300px) rotateX(20deg) rotateY(-6deg) rotateZ(-12deg) scale(1.22)'
      : isPortrait
      ? 'perspective(1150px) rotateX(28deg) rotateY(-6deg) rotateZ(-17deg) scale(1.22)'
      : 'perspective(1150px) rotateX(31deg) rotateY(-8deg) rotateZ(-19deg) scale(1.32)';

  const rowIndexes = Array.from({ length: rowCount }, (_, i) => i);
  const hasOverlay = Boolean(
    (params.overlayTitle || '').trim() || (params.overlayKicker || '').trim()
  );
  const titleIn = easeOut(t, 0.24, 0.36);

  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.isDark
            ? 'radial-gradient(1200px 760px at 56% 48%, rgba(11, 18, 32, 0.65), rgba(5, 8, 14, 0.96) 84%)'
            : 'radial-gradient(1200px 760px at 56% 48%, rgba(241, 245, 249, 0.5), rgba(15, 23, 42, 0.16) 84%)',
        }}
      />

      {/* 固定 3D 俯视平面：优先多行无缝滚动视频条带 -> 单路预合成视频墙 -> 默认卡片滚动 */}
      {rowVideoList.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: isPortrait ? '-220px -280px' : '-200px -260px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 20,
            transform: tiltTransform,
            transformOrigin: '52% 48%',
          }}
        >
          {rowIndexes.map((rIdx) => {
            const dir = params.alternateDir ? (rIdx % 2 === 0 ? -1 : 1) : -1;
            const speedFactor = 0.85 + (rIdx % 3) * 0.16;
            const rawOffset = baseTravel * speedFactor + rIdx * 240;
            const wrapped = ((rawOffset % stripCycleW) + stripCycleW) % stripCycleW;
            const tx = dir === -1 ? -wrapped : wrapped - stripCycleW;
            const srcUrl = rowVideoList[rIdx % rowVideoList.length];
            const vStyle: React.CSSProperties = {
              width: stripTotalW,
              height: stripRowH,
              maxWidth: 'none',
              maxHeight: 'none',
              objectFit: 'cover',
              display: 'block',
            };
            return (
              <div
                key={`vrow-${rIdx}`}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: stripRowH,
                  overflow: 'visible',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: stripTotalW,
                    height: stripRowH,
                    borderRadius: 12,
                    overflow: 'hidden',
                    borderTop: `1.5px solid ${accent}44`,
                    borderBottom: `1.5px solid ${accent}33`,
                    boxShadow: '0 18px 40px rgba(0, 0, 0, 0.58)',
                    transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                    backfaceVisibility: 'hidden',
                    willChange: 'transform',
                    background: '#0D1017',
                  }}
                >
                  {isRendering ? (
                    <OffthreadVideo src={srcUrl} muted style={vStyle} />
                  ) : (
                    <Video src={srcUrl} muted loop style={vStyle} />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      pointerEvents: 'none',
                      background:
                        'linear-gradient(180deg, rgba(8,11,17,0.12) 0%, transparent 25%, transparent 75%, rgba(8,11,17,0.28) 100%)',
                    }}
                  />
                </div>
              </div>
            );
          })}
          {/* 轻柔中心压暗光晕，突出居中 RVM 人物前景 */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                'radial-gradient(ellipse 36% 62% at 50% 48%, rgba(6, 9, 14, 0.44) 0%, rgba(6, 9, 14, 0.08) 70%, transparent 100%)',
            }}
          />
        </div>
      ) : wallVideoUrl ? (
        <div
          style={{
            position: 'absolute',
            inset: isPortrait ? '-120px -140px' : '-100px -140px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: tiltTransform,
            transformOrigin: '52% 48%',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '122%',
              height: '122%',
              overflow: 'hidden',
              borderRadius: 20,
              border: `1.5px solid ${accent}44`,
              boxShadow: '0 32px 84px rgba(0, 0, 0, 0.72)',
              transform: `translate3d(${wallDriftX.toFixed(1)}px, ${wallDriftY.toFixed(1)}px, 0) scale(${wallDriftScale.toFixed(4)})`,
              transformOrigin: 'center center',
              backfaceVisibility: 'hidden',
              willChange: 'transform',
            }}
          >
            {isRendering ? (
              <OffthreadVideo
                src={wallVideoUrl}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Video
                src={wallVideoUrl}
                muted
                loop
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(ellipse 85% 75% at 50% 48%, rgba(10,14,20,0.08) 0%, rgba(6,9,14,0.58) 100%), linear-gradient(180deg, rgba(16,18,22,0.22) 0%, transparent 28%, transparent 66%, rgba(6,8,14,0.62) 100%)`,
                boxShadow: `inset 0 0 0 1.5px ${accent}33`,
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
      ) : (
      <div
        style={{
          position: 'absolute',
          inset: isPortrait ? '-220px -280px' : '-200px -260px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 24,
          transform: tiltTransform,
          transformOrigin: '52% 48%',
        }}
      >
        {rowIndexes.map((rIdx) => {
          const dir = params.alternateDir ? (rIdx % 2 === 0 ? -1 : 1) : -1;
          const speedFactor = 0.9 + (rIdx % 3) * 0.15;
          const rawOffset = baseTravel * speedFactor + rIdx * 230;
          const wrapped = ((rawOffset % cycleSpan) + cycleSpan) % cycleSpan;
          const tx = dir === -1 ? -wrapped : wrapped - cycleSpan;
          const ghostShift = dir * (18 + trailStrength * 48);

          const renderRow = (prefix: string) =>
            Array.from({ length: itemsPerCycle * 2 }, (_, cIdx) => {
              const globalIdx = rIdx * 4 + (cIdx % itemsPerCycle);
              const titleText = safeTitles[globalIdx % safeTitles.length];
              const imgUrl =
                imageList.length > 0 ? imageList[globalIdx % imageList.length] : undefined;
              return (
                <IsoMotionCard
                  key={`${prefix}-${cIdx}`}
                  title={titleText}
                  variant={globalIdx}
                  width={cardW}
                  height={cardH}
                  accent={accent}
                  imageUrl={imgUrl}
                />
              );
            });

          return (
            <div key={rIdx} style={{ position: 'relative', height: cardH }}>
              {params.motionTrails && trailStrength > 0.1 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    display: 'flex',
                    gap: cardGap,
                    transform: `translate3d(${(tx - ghostShift).toFixed(1)}px, 0, 0)`,
                    opacity: Number((0.26 * trailStrength).toFixed(3)),
                    filter: 'blur(2.5px)',
                    backfaceVisibility: 'hidden',
                  }}
                >
                  {renderRow(`ghost-${rIdx}`)}
                </div>
              ) : null}

              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  gap: cardGap,
                  transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
                  backfaceVisibility: 'hidden',
                  willChange: 'transform',
                }}
              >
                {renderRow(`main-${rIdx}`)}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* 左下角保护渐变与分节标题 */}
      {hasOverlay ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: compactOverlay ? (isPortrait ? 460 : 320) : isPortrait ? 540 : 400,
            background: compactOverlay
              ? 'linear-gradient(180deg, transparent 0%, rgba(5, 8, 14, 0.42) 52%, rgba(5, 8, 14, 0.86) 100%)'
              : 'linear-gradient(180deg, transparent 0%, rgba(5, 8, 14, 0.78) 38%, rgba(5, 8, 14, 0.96) 100%)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: compactOverlay
              ? isPortrait
                ? '0 40px 260px'
                : '0 64px 128px'
              : isPortrait
              ? '0 52px 260px'
              : '0 76px 136px',
            boxSizing: 'border-box',
            zIndex: 45,
          }}
        >
          <div
            style={{
              opacity: titleIn,
              transform: `translate3d(0, ${(1 - titleIn) * 18}px, 0)`,
              maxWidth: compactOverlay ? (isPortrait ? 600 : 500) : undefined,
              padding: compactOverlay ? '12px 20px 12px 16px' : '12px 26px 12px 0',
              borderLeft: compactOverlay ? `3px solid ${accent}` : undefined,
              borderRadius: compactOverlay ? '0 14px 14px 0' : undefined,
              background: compactOverlay
                ? 'linear-gradient(90deg, rgba(6, 9, 15, 0.88) 0%, rgba(6, 9, 15, 0.62) 78%, transparent 100%)'
                : 'radial-gradient(580px 210px at 20% 65%, rgba(5, 8, 14, 0.9), transparent 80%)',
            }}
          >
            {params.overlayKicker ? (
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: compactOverlay ? 14 : isPortrait ? 18 : 19,
                  fontWeight: 800,
                  letterSpacing: compactOverlay ? 1.6 : 2.2,
                  color: accent,
                }}
              >
                {params.overlayKicker}
              </div>
            ) : null}
            {params.overlayTitle ? (
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SANS,
                  fontSize: compactOverlay ? (isPortrait ? 40 : 44) : isPortrait ? 54 : 66,
                  fontWeight: 900,
                  lineHeight: 1.08,
                  color: '#FFFFFF',
                  textShadow: '0 10px 28px rgba(0, 0, 0, 0.85)',
                }}
              >
                {params.overlayTitle}
              </div>
            ) : null}
            {params.overlaySubtitle ? (
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SANS,
                  fontSize: compactOverlay ? 17 : isPortrait ? 20 : 22,
                  fontWeight: 500,
                  color: 'rgba(241, 245, 249, 0.86)',
                }}
              >
                {params.overlaySubtitle}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<IsometricGridScrollParams> = {
  ...(meta as unknown as EffectMeta),
  defaults,
  controls: [
    {
      key: 'tiltPreset',
      label: '3D 俯视角度预设',
      type: 'select',
      options: [
        { label: '电影斜俯视 (Cinematic)', value: 'cinematic' },
        { label: '大倾角强透视 (Steep)', value: 'steep' },
        { label: '轻微倾斜平视 (Gentle)', value: 'gentle' },
      ],
    },
    { key: 'rows', label: '卡片行数', type: 'range', min: 3, max: 5, step: 1 },
    { key: 'speed', label: '滚动速度倍率', type: 'range', min: 0.4, max: 2.8, step: 0.05 },
    { key: 'alternateDir', label: '奇偶行反向交错', type: 'toggle' },
    { key: 'motionTrails', label: '高速运动残影层次', type: 'toggle' },
    {
      key: 'cardTitles',
      label: '卡片标签列表',
      type: 'textarea',
      rows: 2,
      help: '用 | 分隔多张卡片标签',
    },
    {
      key: 'cardImages',
      label: '自定义卡面图片（可选）',
      type: 'textarea',
      rows: 2,
      help: '留空使用内置动效展示卡；填路径时用 | 分隔',
    },
    {
      key: 'rowVideoSrcs',
      label: '多行无缝滚动视频条带列表 (|分隔，优先于单路视频墙)',
      type: 'textarea',
      rows: 2,
      help: '填入 3× 周期横向视频条带路径，每行独立反向无缝滚动',
    },
    {
      key: 'wallVideoSrc',
      label: '动态多宫格视频墙（可选）',
      type: 'media',
      accept: 'video/*',
      noun: '视频墙',
    },
    { key: 'compactOverlay', label: '紧凑左下标题（居中抠像避让）', type: 'toggle' },
    { key: 'overlayKicker', label: '左下角分节标记（留空隐藏）', type: 'text' },
    { key: 'overlayTitle', label: '左下角聚焦大标题（留空隐藏）', type: 'text' },
    { key: 'overlaySubtitle', label: '左下角副说明（留空隐藏）', type: 'text' },
    {
      key: 'accent',
      label: '主题强调色',
      type: 'select',
      options: [
        { label: '跟随全局', value: 'auto' },
        { label: '冰青', value: 'sky' },
        { label: '琥珀金', value: 'amber' },
        { label: '薄荷青', value: 'cyan' },
        { label: '珊瑚红', value: 'coral' },
      ],
    },
  ],
  Component,
};

export default effectDef;
