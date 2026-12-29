import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { FONT_MONO, FONT_SANS, resolveAccentColor } from '../../../core/themes';
import type { EffectDef, EffectMeta, EffectRenderProps } from '../../../core/types';
import meta from './meta.json';
import {
  FloatingModule,
  easeOut,
  useEffectMotion,
  useStageMetrics,
} from '../../shared/primitives';

export interface MasterChecklistBoardParams {
  headerTitle: string;
  headerBadge: string;
  footerText: string;
  accent: string;
}

const defaults: MasterChecklistBoardParams = {
  headerTitle: '¥30 Gemini Pro · 7 项核心权益速查清单',
  headerBadge: 'TOTAL VALUE ¥600+ / MO',
  footerText: '完整速查清单 + 直达入口放片尾 · 建议先点赞收藏防迷路',
  accent: 'cyan',
};

const VAULT_GROUPS = [
  {
    vault: '01 · AI 工作台',
    val: '值 $20 / 月',
    color: '#2DD4BF',
    items: [
      { idx: '01', name: 'Deep Research 深度调研', note: '先出方案 · 狂读200+网页' },
      { idx: '02', name: 'NotebookLM 私人资料库', note: '单本塞300+份 · 播客/PPT' },
      { idx: '03', name: 'Antigravity 反重力', note: 'Gemini最新 + Claude · 独立额度' },
    ],
  },
  {
    vault: '02 · 全能创作间',
    val: '值 $10 / 月',
    color: '#F5B82E',
    items: [
      { idx: '04', name: 'Google Flow 三合一创作台', note: 'Banana3 100张/天 · Flow 1050点 · 200首配乐 + MCP联动' },
    ],
  },
  {
    vault: '03 · 算力与大礼包',
    val: '值 $50+ / 月',
    color: '#38BDF8',
    items: [
      { idx: '05', name: 'Colab A100 企业级显卡', note: '跑开源生图/视频（优选美日区）' },
      { idx: '06', name: 'AI Studio $10 备用 API', note: '接反重力当备用油箱（设限额）' },
      { idx: '07', name: 'Google One 全家桶', note: '5TB 云盘 + YouTube + Home 会员' },
    ],
  },
];

const Component: React.FC<EffectRenderProps<MasterChecklistBoardParams>> = ({
  params,
  theme,
  accentColor,
  durationInFrames,
  fps,
  aspectRatio,
}) => {
  const { t, totalSec, opacity } = useEffectMotion(fps, durationInFrames, 1);
  const { width, isPortrait } = useStageMetrics(aspectRatio);
  const accent = resolveAccentColor(theme, params.accent, accentColor);
  const amber = theme.amber || '#F5B82E';

  const boardIn = easeOut(t, 0, 0.36);
  const footerIn = easeOut(t, Math.min(2.6, totalSec * 0.55), 0.38);

  // Leave generous space at bottom-right for circular PiP
  const boardW = isPortrait ? width - 96 : 1440;
  let globalIdx = 0;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 48 : 80,
          top: isPortrait ? 140 : 122,
          width: boardW,
        }}
      >
        <FloatingModule t={t} ampY={4} ampX={1} period={4.2}>
          <div
            style={{
              borderRadius: 22,
              background: 'rgba(17, 21, 28, 0.94)',
              border: `1.5px solid ${accent}66`,
              boxShadow: `0 28px 68px rgba(0,0,0,0.68), 0 0 36px ${accent}1F`,
              padding: '24px 28px',
              opacity: boardIn,
              transform: `translate3d(0, ${((1 - boardIn) * 24).toFixed(1)}px, 0)`,
            }}
          >
            {/* Header row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 16,
                borderBottom: '1px solid rgba(255,255,255,0.12)',
                marginBottom: 18,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    width: 10,
                    height: 28,
                    borderRadius: 4,
                    background: `linear-gradient(180deg, ${accent}, ${amber})`,
                  }}
                />
                <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 900, color: '#F8FAFC' }}>
                  {params.headerTitle || defaults.headerTitle}
                </span>
              </div>
              <div
                style={{
                  padding: '6px 16px',
                  borderRadius: 999,
                  background: amber,
                  color: '#111318',
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 900,
                }}
              >
                {params.headerBadge || defaults.headerBadge}
              </div>
            </div>

            {/* 3 Vault columns */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isPortrait ? '1fr' : '1fr 0.92fr 1.08fr',
                gap: 16,
              }}
            >
              {VAULT_GROUPS.map((grp, gIdx) => {
                const grpIn = easeOut(t, 0.12 + gIdx * 0.14, 0.32);
                return (
                  <div
                    key={grp.vault}
                    style={{
                      borderRadius: 16,
                      background: 'rgba(26, 32, 42, 0.9)',
                      border: `1.5px solid ${grp.color}55`,
                      padding: '16px 18px',
                      opacity: grpIn,
                      transform: `translate3d(0, ${((1 - grpIn) * 16).toFixed(1)}px, 0)`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 20, fontWeight: 900, color: grp.color }}>
                        {grp.vault}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 13,
                          fontWeight: 800,
                          color: '#111318',
                          background: grp.color,
                          padding: '2px 9px',
                          borderRadius: 999,
                        }}
                      >
                        {grp.val}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {grp.items.map((it) => {
                        const myIdx = globalIdx++;
                        const checkP = easeOut(t, 0.45 + myIdx * 0.28, 0.28);
                        const activePulse = interpolate(checkP, [0, 0.6, 1], [0.92, 1.04, 1]);
                        return (
                          <div
                            key={it.idx}
                            style={{
                              borderRadius: 12,
                              padding: '10px 12px',
                              background: 'rgba(13, 17, 23, 0.85)',
                              border: `1px solid ${checkP > 0.5 ? grp.color + '88' : 'rgba(255,255,255,0.08)'}`,
                              display: 'flex',
                              gap: 10,
                              alignItems: 'flex-start',
                              transform: `scale(${activePulse.toFixed(3)})`,
                            }}
                          >
                            <span
                              style={{
                                minWidth: 26,
                                height: 26,
                                borderRadius: 8,
                                background: checkP > 0.5 ? grp.color : 'rgba(255,255,255,0.1)',
                                color: checkP > 0.5 ? '#0F172A' : '#94A3B8',
                                fontFamily: FONT_MONO,
                                fontSize: 13,
                                fontWeight: 900,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {checkP > 0.7 ? '✓' : it.idx}
                            </span>
                            <div>
                              <div style={{ fontFamily: FONT_SANS, fontSize: 17, fontWeight: 800, color: '#F8FAFC' }}>
                                {it.name}
                              </div>
                              <div style={{ fontFamily: FONT_SANS, fontSize: 13, color: '#94A3B8', marginTop: 2 }}>
                                {it.note}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer callout */}
            <div
              style={{
                marginTop: 16,
                padding: '11px 18px',
                borderRadius: 12,
                background: 'rgba(245, 184, 46, 0.14)',
                border: `1px solid ${amber}66`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: footerIn,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 18, fontWeight: 800, color: '#FEF3C7' }}>
                ★ {params.footerText || defaults.footerText}
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: amber }}>
                SAVE FOR LATER // 01 → 07
              </span>
            </div>
          </div>
        </FloatingModule>
      </div>
    </AbsoluteFill>
  );
};

export const effectDef: EffectDef<MasterChecklistBoardParams> = {
  ...(meta as EffectMeta),
  defaults,
  controls: [
    { key: 'headerTitle', label: '清单大标题', type: 'text' },
    { key: 'headerBadge', label: '右上价值标签', type: 'text' },
    { key: 'footerText', label: '底部提示条', type: 'text' },
    {
      key: 'accent',
      label: '主题色',
      type: 'select',
      options: [
        { label: '薄荷青', value: 'cyan' },
        { label: '琥珀金', value: 'amber' },
        { label: '冰青', value: 'sky' },
      ],
    },
  ],
  Component,
};

export default effectDef;
