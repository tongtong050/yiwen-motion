import React, { useMemo, useState } from 'react';
import { Player } from '@remotion/player';
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Copy,
  Palette,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Square,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  CaptionStyleKind,
  EffectStatus,
  SurfaceVariant,
  ThemeTokens,
} from '../core/types';
import { EFFECTS_LIST, EFFECTS_MAP } from '../effects/registry.generated';
import { MOTIONS_MAP } from '../motions/registry.generated';
import { StyleShowcaseComposition } from '../remotion/StyleShowcaseComposition';
import { STYLES_LIST, resolveStyleDef } from '../styles/registry.generated';
import { useStudioStore } from './store';

const SURFACE_OPTIONS: { label: string; value: SurfaceVariant }[] = [
  { label: '磨砂玻璃 (glass)', value: 'glass' },
  { label: '暖纸细边 (paper)', value: 'paper' },
  { label: '调查剪报白边 (clipping)', value: 'clipping' },
  { label: '极净通透磨砂 (clean)', value: 'clean' },
  { label: '精密金融终端 (terminal)', value: 'terminal' },
  { label: '粗野撞色硬影 (brutalist)', value: 'brutalist' },
  { label: '纸艺模切厚白边 (collage)', value: 'collage' },
  { label: '冲印暗房安全红 (darkroom)', value: 'darkroom' },
];

const CAPTION_OPTIONS: { label: string; value: CaptionStyleKind }[] = [
  { label: '暗半透胶囊 (capsule)', value: 'capsule' },
  { label: '纸感编辑框 (paper-bar)', value: 'paper-bar' },
  { label: '调查黑条荧光标 (marker-strip)', value: 'marker-strip' },
  { label: '浅色极简胶囊 (clean-glass)', value: 'clean-glass' },
  { label: '终端细线框 (terminal-bar)', value: 'terminal-bar' },
  { label: '粗野实色块 (brutalist-block)', value: 'brutalist-block' },
  { label: '纸艺模切白边条 (collage-cutout)', value: 'collage-cutout' },
  { label: '暗房胶片红标条 (darkroom-strip)', value: 'darkroom-strip' },
];

export const StylesView: React.FC = () => {
  const {
    project,
    setStyleId,
    setMode,
    setFocusedEffectId,
    setFocusedMotionId,
    applyStyleRecommendedMotions,
    approveStyleStatus,
    approveStylesBatch,
    deleteStyle,
    saveCustomStyle,
    styleStatusOverrides,
    deletedStyleIds,
    showToast,
  } = useStudioStore();

  const activeStyleId = resolveStyleDef(project.styleId || project.theme).id;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EffectStatus>('all');
  const [focusedId, setFocusedId] = useState<string>(activeStyleId);
  const [tokenOverrides, setTokenOverrides] = useState<Partial<ThemeTokens>>({});
  const [customRecommended, setCustomRecommended] = useState<string[] | null>(null);
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [savingNew, setSavingNew] = useState(false);
  const [selectedDraftIds, setSelectedDraftIds] = useState<string[]>([]);
  const [batchApproving, setBatchApproving] = useState(false);
  const [deletingStyle, setDeletingStyle] = useState(false);

  const getEffectiveStatus = (id: string, orig: EffectStatus): EffectStatus =>
    styleStatusOverrides[id] ?? orig;

  const availableStyles = useMemo(
    () => STYLES_LIST.filter((st) => !deletedStyleIds.includes(st.id)),
    [deletedStyleIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return availableStyles.filter((st) => {
      const effStatus = getEffectiveStatus(st.id, st.status);
      if (statusFilter !== 'all' && effStatus !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        st.id,
        st.name,
        st.tagline,
        st.summary,
        ...st.suitableTopics,
        ...st.tags,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [search, statusFilter, styleStatusOverrides, availableStyles]);

  const focusedStyle =
    availableStyles.find((st) => st.id === focusedId) ??
    filtered[0] ??
    availableStyles[0] ??
    resolveStyleDef(focusedId);
  const focusedStatus = getEffectiveStatus(focusedStyle.id, focusedStyle.status);
  const mergedTokens: ThemeTokens = {
    ...focusedStyle.tokens,
    ...tokenOverrides,
  };
  const effectiveRecommended = customRecommended ?? focusedStyle.recommendedEffects;

  const totalDraftCount = useMemo(
    () => availableStyles.filter((s) => getEffectiveStatus(s.id, s.status) === 'draft').length,
    [availableStyles, styleStatusOverrides]
  );

  const totalArchivedCount = useMemo(
    () => availableStyles.filter((s) => getEffectiveStatus(s.id, s.status) === 'archived').length,
    [availableStyles, styleStatusOverrides]
  );

  const visibleDraftIds = useMemo(
    () => filtered.filter((s) => getEffectiveStatus(s.id, s.status) === 'draft').map((s) => s.id),
    [filtered, styleStatusOverrides]
  );

  const selectedVisibleDraftIds = useMemo(
    () => visibleDraftIds.filter((id) => selectedDraftIds.includes(id)),
    [visibleDraftIds, selectedDraftIds]
  );

  const allVisibleDraftsSelected =
    visibleDraftIds.length > 0 && selectedVisibleDraftIds.length === visibleDraftIds.length;

  const toggleDraftSelection = (id: string) => {
    setSelectedDraftIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAllVisibleDrafts = () => {
    if (allVisibleDraftsSelected) {
      const visibleSet = new Set(visibleDraftIds);
      setSelectedDraftIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedDraftIds((prev) => Array.from(new Set([...prev, ...visibleDraftIds])));
    }
  };

  const handleBatchStatus = async (ids: string[], nextStatus: EffectStatus) => {
    if (ids.length === 0 || batchApproving) return;
    setBatchApproving(true);
    const updated = await approveStylesBatch(ids, nextStatus);
    setBatchApproving(false);
    if (updated.length > 0) {
      const updatedSet = new Set(updated);
      setSelectedDraftIds((prev) => prev.filter((id) => !updatedSet.has(id)));
    }
  };

  const handleDeleteStyle = async () => {
    if (deletingStyle) return;
    const isInUse = activeStyleId === focusedStyle.id;
    const tip = isInUse
      ? `注意：当前工程正在使用风格「${focusedStyle.name}」，删除后将自动切回其他可用风格。\n\n`
      : '';
    if (
      !window.confirm(
        `${tip}确定要永久删除风格「${focusedStyle.name}」（${focusedStyle.id}）吗？此操作会移除磁盘上的风格目录，不可撤销。`
      )
    ) {
      return;
    }
    setDeletingStyle(true);
    const ok = await deleteStyle(focusedStyle.id);
    setDeletingStyle(false);
    if (ok) {
      const next = availableStyles.find((s) => s.id !== focusedStyle.id);
      if (next) handleSelectStyle(next.id);
    }
  };

  const handleSelectStyle = (id: string) => {
    setFocusedId(id);
    setTokenOverrides({});
    setCustomRecommended(null);
    setSaveAsOpen(false);
  };

  const handleApplyAndPickTemplates = () => {
    setStyleId(focusedStyle.id);
    setMode('library');
    showToast(`已设为本期风格「${focusedStyle.name}」，已优先置顶推荐模板`, 'success');
  };

  const handleApplyAndPickMotions = () => {
    setStyleId(focusedStyle.id);
    applyStyleRecommendedMotions(focusedStyle.id);
    setMode('motions');
  };

  const handleCopyForAi = async () => {
    const recs = effectiveRecommended
      .map((id) => {
        const d = EFFECTS_MAP.get(id);
        return d ? `${d.id}（${d.name}）` : id;
      })
      .join('、');
    const text = `请使用 motion-studio skill，本期视频请先采用风格「${focusedStyle.name}」（styleId: "${focusedStyle.id}"）。\n招牌推荐模板参考：${recs}\n请结合我的粗剪视频和 SRT 字幕给出分段动效编排方案。`;
    await navigator.clipboard.writeText(text);
    showToast(`已复制风格「${focusedStyle.name}」配置提示，可直接发给 AI`, 'success');
  };

  const handleSaveAs = async () => {
    if (!newId.trim() || !newName.trim()) {
      showToast('请填写新风格的英文 ID 和中文名称', 'warn');
      return;
    }
    setSavingNew(true);
    const nextCompat =
      focusedStyle.compatibleEffects.includes('*')
        ? ['*']
        : Array.from(new Set([...focusedStyle.compatibleEffects, ...effectiveRecommended]));
    const ok = await saveCustomStyle({
      id: newId.trim().toLowerCase(),
      name: newName.trim(),
      meta: {
        ...focusedStyle,
        id: newId.trim().toLowerCase(),
        name: newName.trim(),
        tagline: `${newName.trim()} · 派生风格`,
        status: 'ready',
        recommendedEffects: effectiveRecommended,
        compatibleEffects: nextCompat,
        showcaseEffects:
          effectiveRecommended.slice(0, 3).length === 3
            ? effectiveRecommended.slice(0, 3)
            : focusedStyle.showcaseEffects,
        tokens: mergedTokens,
      },
    });
    setSavingNew(false);
    if (ok) {
      setSaveAsOpen(false);
      setNewId('');
      setNewName('');
    }
  };

  const toggleRecEffect = (effId: string) => {
    const base = effectiveRecommended;
    const next = base.includes(effId) ? base.filter((x) => x !== effId) : [...base, effId];
    setCustomRecommended(next);
  };

  return (
    <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
      {/* 左侧：风格筛选与卡片网格 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          borderRight: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--panel)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 260px' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: 10, top: 9, color: 'var(--sub)' }}
              />
              <input
                className="ms-input"
                style={{ paddingLeft: 30 }}
                placeholder="搜风格名称、材质、适用选题（如：财经、杂志、Vox、科技教程、粗野）..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {(['all', 'ready', 'draft', 'archived'] as const).map((st) => (
                <button
                  key={st}
                  className={`ms-chip ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'all'
                    ? '全部风格'
                    : st === 'ready'
                    ? '已入库 Ready'
                    : st === 'draft'
                    ? `草稿待审 Draft${totalDraftCount > 0 ? ` (${totalDraftCount})` : ''}`
                    : `未通过${totalArchivedCount > 0 ? ` (${totalArchivedCount})` : ''}`}
                </button>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 11, color: 'var(--sub)' }}>
            第一步：先挑定整片视觉质感与运动气质，再进入「② 动效库」结合本风格推荐模板制作。
          </div>

          {visibleDraftIds.length > 0 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
                padding: '8px 12px',
                borderRadius: 8,
                background: 'rgba(245, 184, 46, 0.11)',
                border: '1px solid rgba(245, 184, 46, 0.36)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--amber)' }}>
                  当前有 {visibleDraftIds.length} 套待审风格
                  {selectedVisibleDraftIds.length > 0
                    ? ` · 已勾选 ${selectedVisibleDraftIds.length} 套`
                    : '（可点卡片左上角多选）'}
                </span>
                <button
                  className="ms-btn"
                  style={{ padding: '4px 10px', fontSize: 11 }}
                  onClick={toggleSelectAllVisibleDrafts}
                  disabled={batchApproving}
                >
                  {allVisibleDraftsSelected ? <CheckSquare size={12} /> : <Square size={12} />}
                  {allVisibleDraftsSelected ? '取消全选' : '全选当前待审'}
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="ms-btn ms-btn-danger"
                  style={{
                    padding: '5px 11px',
                    fontSize: 11,
                    opacity: selectedVisibleDraftIds.length === 0 || batchApproving ? 0.5 : 1,
                  }}
                  disabled={selectedVisibleDraftIds.length === 0 || batchApproving}
                  onClick={() => handleBatchStatus(selectedVisibleDraftIds, 'archived')}
                >
                  <XCircle size={12} /> 所选不通过 ({selectedVisibleDraftIds.length})
                </button>
                <button
                  className="ms-btn"
                  style={{
                    padding: '5px 11px',
                    fontSize: 11,
                    opacity: selectedVisibleDraftIds.length === 0 || batchApproving ? 0.5 : 1,
                  }}
                  disabled={selectedVisibleDraftIds.length === 0 || batchApproving}
                  onClick={() => handleBatchStatus(selectedVisibleDraftIds, 'ready')}
                >
                  <CheckCircle2 size={12} /> 通过所选 ({selectedVisibleDraftIds.length})
                </button>
                <button
                  className="ms-btn ms-btn-primary"
                  style={{ padding: '5px 12px', fontSize: 11 }}
                  disabled={batchApproving}
                  onClick={() => handleBatchStatus(visibleDraftIds, 'ready')}
                >
                  <CheckCircle2 size={12} />
                  {batchApproving ? '正在批量入库...' : `一键全部通过 (${visibleDraftIds.length})`}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: 14,
            alignContent: 'start',
          }}
        >
          {filtered.map((st) => {
            const effStatus = getEffectiveStatus(st.id, st.status);
            const isFocused = focusedStyle.id === st.id;
            const isDraftSelected = effStatus === 'draft' && selectedDraftIds.includes(st.id);
            const isProjectActive = activeStyleId === st.id;
            const sw = [st.tokens.bg, st.tokens.surface, st.tokens.ink, st.tokens.accent, st.tokens.amber];
            return (
              <div
                key={st.id}
                onClick={() => handleSelectStyle(st.id)}
                className={`ms-card-item ${isFocused ? 'selected' : ''}`}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 9,
                  padding: 12,
                  boxShadow: isDraftSelected ? '0 0 0 1.5px rgba(245, 184, 46, 0.78)' : undefined,
                }}
              >
                <div
                  style={{
                    height: 146,
                    borderRadius: 8,
                    background: st.tokens.bg,
                    border: `1px solid ${st.tokens.borderStrong}`,
                    overflow: 'hidden',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 12,
                  }}
                >
                  <img
                    src={`/style-posters/${st.id}.png`}
                    alt={st.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                  {/* Fallback preview label if poster PNG not yet rendered */}
                  <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                    <div style={{ fontSize: 16, fontWeight: 900, color: st.tokens.ink }}>{st.name}</div>
                    <div style={{ fontSize: 11, color: st.tokens.accent, marginTop: 4 }}>{st.tagline}</div>
                  </div>

                  {effStatus === 'draft' ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDraftSelection(st.id);
                      }}
                      title={isDraftSelected ? '取消勾选此待审风格' : '勾选此待审风格用于批量通过'}
                      style={{
                        position: 'absolute',
                        top: 7,
                        left: 7,
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        cursor: 'pointer',
                        background: isDraftSelected ? '#f5b82e' : 'rgba(13, 15, 19, 0.88)',
                        color: isDraftSelected ? '#0b1116' : '#f5b82e',
                        border: '1px solid rgba(245, 184, 46, 0.72)',
                      }}
                    >
                      {isDraftSelected ? <CheckSquare size={11} /> : <Square size={11} />}
                      DRAFT 待审
                    </button>
                  ) : (
                    <span
                      style={{
                        position: 'absolute',
                        top: 7,
                        left: 7,
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 800,
                        background:
                          effStatus === 'archived'
                            ? 'rgba(248, 113, 113, 0.18)'
                            : 'rgba(16, 18, 22, 0.82)',
                        color: effStatus === 'archived' ? '#f87171' : '#34d399',
                        border:
                          effStatus === 'archived'
                            ? '1px solid rgba(248, 113, 113, 0.45)'
                            : '1px solid rgba(255,255,255,0.16)',
                      }}
                    >
                      {effStatus === 'archived' ? '未通过' : 'READY'}
                    </span>
                  )}

                  {isProjectActive ? (
                    <span
                      style={{
                        position: 'absolute',
                        top: 7,
                        right: 7,
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 800,
                        background: 'var(--accent)',
                        color: '#0b1116',
                      }}
                    >
                      当前本期使用中
                    </span>
                  ) : null}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 14 }}>{st.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--sub)', marginTop: 2 }}>{st.tagline}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    {sw.map((hex, i) => (
                      <span
                        key={i}
                        title={hex}
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          background: hex,
                          border: '1px solid rgba(255,255,255,0.25)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ fontSize: 11, color: 'var(--sub)', lineHeight: 1.45 }}>{st.summary}</div>

                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {st.suitableTopics.map((tp) => (
                    <span
                      key={tp}
                      style={{
                        fontSize: 10,
                        padding: '2px 7px',
                        borderRadius: 5,
                        background: 'var(--bg)',
                        color: 'var(--ink)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      {tp}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧：8秒实时风格综合样片 + 推荐模板 + 微调另存 */}
      <aside
        style={{
          width: 470,
          background: 'var(--panel)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          flexShrink: 0,
        }}
      >
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 900 }}>{focusedStyle.name}</div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', marginTop: 2 }}>
                {focusedStyle.id} · 8 秒综合动态样片 ({project.aspectRatio})
              </div>
            </div>
            {Object.keys(tokenOverrides).length > 0 || customRecommended ? (
              <button
                className="ms-btn"
                onClick={() => {
                  setTokenOverrides({});
                  setCustomRecommended(null);
                }}
                title="重置微调预览"
              >
                <RotateCcw size={13} /> 重置
              </button>
            ) : null}
          </div>

          <div
            style={{
              marginTop: 12,
              borderRadius: 10,
              overflow: 'hidden',
              border: '1px solid var(--border-strong)',
              background: '#090b0f',
              aspectRatio: project.aspectRatio === '9:16' ? '9 / 16' : '16 / 9',
              maxHeight: 270,
              marginInline: 'auto',
            }}
          >
            <Player
              key={`${focusedStyle.id}-${project.aspectRatio}-${JSON.stringify(tokenOverrides)}`}
              component={StyleShowcaseComposition as unknown as React.FC<Record<string, unknown>>}
              inputProps={{
                styleId: focusedStyle.id,
                tokenOverrides,
                aspectRatio: project.aspectRatio,
              }}
              durationInFrames={240}
              compositionWidth={project.aspectRatio === '9:16' ? 720 : 1280}
              compositionHeight={project.aspectRatio === '9:16' ? 1280 : 720}
              fps={30}
              controls
              autoPlay
              loop
              style={{ width: '100%', height: '100%' }}
            />
          </div>

          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="ms-btn ms-btn-primary"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={handleApplyAndPickMotions}
            >
              下一步：② 配运镜包 <ArrowRight size={14} />
            </button>
            <button
              className="ms-btn"
              onClick={handleApplyAndPickTemplates}
              title="直接设为本期风格并跳转 ③ 动效库"
            >
              直接去 ③ 动效库
            </button>
            <button className="ms-btn" onClick={handleCopyForAi}>
              <Copy size={13} /> 复制风格给 AI
            </button>
            <button
              className="ms-btn ms-btn-danger"
              onClick={handleDeleteStyle}
              disabled={deletingStyle || availableStyles.length <= 1}
              title={availableStyles.length <= 1 ? '至少保留 1 套风格' : '永久删除此风格'}
            >
              <Trash2 size={13} /> {deletingStyle ? '删除中...' : '删除'}
            </button>
          </div>

          {focusedStatus === 'draft' ? (
            <div
              style={{
                marginTop: 10,
                padding: 10,
                borderRadius: 8,
                background: 'rgba(245, 184, 46, 0.12)',
                border: '1px solid rgba(245, 184, 46, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 11, color: 'var(--amber)' }}>
                新拆解风格待审：看 8 秒样片后决定是否入库
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  className="ms-btn ms-btn-danger"
                  onClick={() => approveStyleStatus(focusedStyle.id, 'archived')}
                >
                  <XCircle size={14} /> 审核不通过
                </button>
                <button
                  className="ms-btn ms-btn-primary"
                  onClick={() => approveStyleStatus(focusedStyle.id, 'ready')}
                >
                  <CheckCircle2 size={14} /> 通过入库
                </button>
              </div>
            </div>
          ) : focusedStatus === 'archived' ? (
            <div
              style={{
                marginTop: 10,
                padding: 10,
                borderRadius: 8,
                background: 'rgba(248, 113, 113, 0.1)',
                border: '1px solid rgba(248, 113, 113, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 11, color: 'var(--red)' }}>
                审核未通过（已移出 AI 自动推荐）
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  className="ms-btn"
                  onClick={() => approveStyleStatus(focusedStyle.id, 'draft')}
                >
                  <RotateCcw size={13} /> 恢复待审
                </button>
                <button
                  className="ms-btn ms-btn-primary"
                  onClick={() => approveStyleStatus(focusedStyle.id, 'ready')}
                >
                  <CheckCircle2 size={13} /> 通过入库
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                marginTop: 10,
                padding: '8px 10px',
                borderRadius: 8,
                background: 'rgba(52, 211, 153, 0.08)',
                border: '1px solid rgba(52, 211, 153, 0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <span style={{ fontSize: 11, color: 'var(--green)' }}>
                已审核入库（AI 自动推荐可用）
              </span>
              <button
                className="ms-btn ms-btn-danger"
                style={{ padding: '4px 9px', fontSize: 11 }}
                onClick={() => approveStyleStatus(focusedStyle.id, 'archived')}
              >
                <XCircle size={12} /> 审核不通过
              </button>
            </div>
          )}
        </div>

        {/* 本风格招牌推荐模板与搭配参数 */}
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={13} color="#f5b82e" /> 招牌推荐模板（点击直达动效库试调）
              </span>
              <span className="mono" style={{ fontSize: 10, color: 'var(--sub)' }}>
                兼容池：{focusedStyle.compatibleEffects.includes('*') ? '全部模板' : `${focusedStyle.compatibleEffects.length} 个`}
              </span>
            </div>

            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {effectiveRecommended.map((eid) => {
                const def = EFFECTS_MAP.get(eid);
                return (
                  <button
                    key={eid}
                    className="ms-chip active"
                    onClick={() => {
                      setStyleId(focusedStyle.id);
                      setFocusedEffectId(eid);
                      setMode('library');
                    }}
                    title="点此套用当前风格并在动效库试调该模板"
                  >
                    ★ {def?.name ?? eid}
                  </button>
                );
              })}
            </div>
          </div>

          {(focusedStyle.recommendedMotions ?? []).length > 0 ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={13} color="#38bdf8" /> 默认推荐运镜（点击直达 ② 运镜库）
                </span>
                <span className="mono" style={{ fontSize: 10, color: 'var(--sub)' }}>
                  {(focusedStyle.recommendedMotions ?? []).length} 种
                </span>
              </div>
              <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(focusedStyle.recommendedMotions ?? []).map((mid) => {
                  const mdef = MOTIONS_MAP.get(mid);
                  return (
                    <button
                      key={mid}
                      className="ms-chip"
                      style={{
                        borderColor: 'rgba(56, 189, 248, 0.45)',
                        color: 'var(--sky)',
                      }}
                      onClick={() => {
                        setStyleId(focusedStyle.id);
                        setFocusedMotionId(mid);
                        setMode('motions');
                      }}
                      title="点此套用当前风格并在运镜库试看该运镜与提示词"
                    >
                      🎬 {mdef?.name ?? mid}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div
            style={{
              padding: 10,
              borderRadius: 8,
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              fontSize: 11,
              color: 'var(--sub)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div>
              <strong>推荐密度：</strong> {focusedStyle.densityRange}
            </div>
            <div>
              <strong>建议音效调性：</strong> {focusedStyle.sfxTone}
            </div>
            {focusedStyle.signature && focusedStyle.signature.length > 0 ? (
              <div style={{ marginTop: 4 }}>
                <strong>视觉指纹：</strong> {focusedStyle.signature.join(' · ')}
              </div>
            ) : null}
            {focusedStyle.avoid && focusedStyle.avoid.length > 0 ? (
              <div style={{ marginTop: 2, color: 'var(--red)' }}>
                <strong>禁用跑偏项：</strong> {focusedStyle.avoid.join(' / ')}
              </div>
            ) : null}
            {focusedStyle.assetPrompt ? (
              <div
                style={{
                  marginTop: 6,
                  paddingTop: 6,
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <strong style={{ color: 'var(--accent)' }}>AI 生图 / Flow 风格词 (assetPrompt)</strong>
                  <button
                    className="ms-btn"
                    style={{ padding: '2px 7px', fontSize: 10 }}
                    onClick={async () => {
                      await navigator.clipboard.writeText(focusedStyle.assetPrompt ?? '');
                      showToast('已复制 AI 生图风格词 (assetPrompt)', 'success');
                    }}
                  >
                    <Copy size={10} /> 复制
                  </button>
                </div>
                <div className="mono" style={{ fontSize: 10, lineHeight: 1.4, opacity: 0.85 }}>
                  {focusedStyle.assetPrompt}
                </div>
              </div>
            ) : null}
          </div>

          {/* 轻量调参并另存为新风格 */}
          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Palette size={13} /> 微调本风格并另存派生
              </span>
              <button className="ms-btn" onClick={() => setSaveAsOpen(!saveAsOpen)}>
                <Save size={12} /> {saveAsOpen ? '收起保存' : '另存为新风格'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label style={{ fontSize: 10, color: 'var(--sub)' }}>主强调色 (accent)</label>
                <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                  <input
                    type="color"
                    value={mergedTokens.accent}
                    onChange={(e) => setTokenOverrides((p) => ({ ...p, accent: e.target.value }))}
                    style={{ width: 32, height: 28, padding: 0, border: 'none', background: 'transparent' }}
                  />
                  <input
                    className="ms-input mono"
                    value={mergedTokens.accent}
                    onChange={(e) => setTokenOverrides((p) => ({ ...p, accent: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 10, color: 'var(--sub)' }}>底板主色 (bg)</label>
                <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                  <input
                    type="color"
                    value={mergedTokens.bg}
                    onChange={(e) => setTokenOverrides((p) => ({ ...p, bg: e.target.value }))}
                    style={{ width: 32, height: 28, padding: 0, border: 'none', background: 'transparent' }}
                  />
                  <input
                    className="ms-input mono"
                    value={mergedTokens.bg}
                    onChange={(e) => setTokenOverrides((p) => ({ ...p, bg: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label style={{ fontSize: 10, color: 'var(--sub)' }}>卡片材质</label>
                <select
                  className="ms-select"
                  value={mergedTokens.surfaceVariant ?? 'glass'}
                  onChange={(e) =>
                    setTokenOverrides((p) => ({
                      ...p,
                      surfaceVariant: e.target.value as SurfaceVariant,
                    }))
                  }
                >
                  {SURFACE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 10, color: 'var(--sub)' }}>字幕条风格</label>
                <select
                  className="ms-select"
                  value={mergedTokens.captionStyle ?? 'capsule'}
                  onChange={(e) =>
                    setTokenOverrides((p) => ({
                      ...p,
                      captionStyle: e.target.value as CaptionStyleKind,
                    }))
                  }
                >
                  {CAPTION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, alignItems: 'center' }}>
              <div>
                <label style={{ fontSize: 10, color: 'var(--sub)' }}>
                  卡片圆角 ({mergedTokens.borderRadius ?? 22}px)
                </label>
                <input
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={mergedTokens.borderRadius ?? 22}
                  onChange={(e) =>
                    setTokenOverrides((p) => ({ ...p, borderRadius: Number(e.target.value) }))
                  }
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, marginTop: 12 }}>
                <input
                  type="checkbox"
                  checked={mergedTokens.floatingEnabled ?? true}
                  onChange={(e) =>
                    setTokenOverrides((p) => ({ ...p, floatingEnabled: e.target.checked }))
                  }
                />
                启用悬浮呼吸
              </label>
            </div>

            {saveAsOpen ? (
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg)',
                  border: '1px solid var(--accent)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent)' }}>
                  另存为独立风格包（自动写入 src/styles/ 并生成封面）
                </div>
                <input
                  className="ms-input mono"
                  placeholder="英文 ID（kebab-case，如 yiwen-amber）"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                />
                <input
                  className="ms-input"
                  placeholder="中文风格名称（如 暗纹科技·琥珀金专版）"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <div>
                  <div style={{ fontSize: 10, color: 'var(--sub)', marginBottom: 4 }}>
                    勾选本风格的招牌推荐模板：
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 96, overflowY: 'auto' }}>
                    {EFFECTS_LIST.map((ef) => {
                      const on = effectiveRecommended.includes(ef.id);
                      return (
                        <button
                          key={ef.id}
                          className={`ms-chip ${on ? 'active' : ''}`}
                          style={{ fontSize: 10, padding: '2px 6px' }}
                          onClick={() => toggleRecEffect(ef.id)}
                        >
                          {ef.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  className="ms-btn ms-btn-primary"
                  disabled={savingNew}
                  onClick={handleSaveAs}
                >
                  {savingNew ? '保存并同步中...' : '确认保存到风格库'}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </aside>
    </div>
  );
};
