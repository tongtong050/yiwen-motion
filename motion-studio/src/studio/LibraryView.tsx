import React, { useEffect, useMemo, useState } from 'react';
import { Player } from '@remotion/player';
import {
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Square,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { ControlDef, EffectCategory, EffectLayer, EffectStatus } from '../core/types';
import { EFFECTS_LIST, EFFECTS_MAP } from '../effects/registry.generated';
import { EffectPreviewComposition } from '../remotion/EffectPreviewComposition';
import {
  STYLES_LIST,
  isEffectCompatible,
  isEffectRecommended,
  resolveStyleDef,
} from '../styles/registry.generated';
import { useStudioStore } from './store';

const CATEGORY_LABELS: Record<string, string> = {
  all: '全部分类',
  behind: '背后层',
  title: '标题字卡',
  data: '数据图表',
  structure: '结构流程',
  showcase: '录屏/3D展示',
  quote: '金句引用',
  transition: '镜头转场',
};

const LAYER_LABELS: Record<string, string> = {
  all: '全部图层',
  behind: '背后层 (behind)',
  front: '前景层 (front)',
  fullscreen: '全屏 (fullscreen)',
  transition: '转场 (transition)',
};

export const LibraryView: React.FC = () => {
  const {
    project,
    currentFrame,
    wishlist,
    focusedEffectId,
    setFocusedEffectId,
    setMode,
    toggleWishlist,
    clearWishlist,
    addEffectAtCurrentTime,
    approveEffectStatus,
    approveEffectsBatch,
    deleteEffect,
    effectStatusOverrides,
    deletedEffectIds,
    showToast,
  } = useStudioStore();

  const activeStyle = resolveStyleDef(project.styleId || project.theme);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EffectStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EffectCategory>('all');
  const [layerFilter, setLayerFilter] = useState<'all' | EffectLayer>('all');
  const [onlyCompatible, setOnlyCompatible] = useState(true);
  const [focusedId, setFocusedId] = useState<string>(focusedEffectId || EFFECTS_LIST[0]?.id || '');
  const [previewStyleId, setPreviewStyleId] = useState<string>(activeStyle.id);
  const [sandboxParams, setSandboxParams] = useState<Record<string, unknown>>({});
  const [playerKey, setPlayerKey] = useState(0);
  const [selectedDraftIds, setSelectedDraftIds] = useState<string[]>([]);
  const [batchApproving, setBatchApproving] = useState(false);
  const [deletingEffect, setDeletingEffect] = useState(false);

  useEffect(() => {
    setPreviewStyleId(activeStyle.id);
  }, [activeStyle.id]);

  useEffect(() => {
    if (focusedEffectId) {
      setFocusedId(focusedEffectId);
      setSandboxParams({});
      setPlayerKey((k) => k + 1);
      setFocusedEffectId(null);
    }
  }, [focusedEffectId, setFocusedEffectId]);

  const getEffectiveStatus = (id: string, orig: EffectStatus): EffectStatus =>
    effectStatusOverrides[id] ?? orig;

  const availableEffects = useMemo(
    () => EFFECTS_LIST.filter((def) => !deletedEffectIds.includes(def.id)),
    [deletedEffectIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = availableEffects.filter((def) => {
      const st = getEffectiveStatus(def.id, def.status);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (categoryFilter !== 'all' && def.category !== categoryFilter) return false;
      if (layerFilter !== 'all' && def.layer !== layerFilter) return false;
      if (onlyCompatible && !isEffectCompatible(activeStyle, def.id)) return false;
      if (!q) return true;
      const hay = [def.id, def.name, def.summary, ...def.triggers, ...def.tags]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    // Sort style-recommended effects first
    return [...list].sort((a, b) => {
      const ra = isEffectRecommended(activeStyle, a.id) ? 0 : 1;
      const rb = isEffectRecommended(activeStyle, b.id) ? 0 : 1;
      if (ra !== rb) return ra - rb;
      return 0;
    });
  }, [search, statusFilter, categoryFilter, layerFilter, onlyCompatible, activeStyle, effectStatusOverrides, availableEffects]);

  const focusedDef =
    availableEffects.find((d) => d.id === focusedId) ?? filtered[0] ?? availableEffects[0];
  const focusedStatus = focusedDef
    ? getEffectiveStatus(focusedDef.id, focusedDef.status)
    : 'ready';
  const mergedSandboxParams = focusedDef
    ? { ...focusedDef.defaults, ...sandboxParams }
    : {};

  const totalDraftCount = useMemo(
    () => availableEffects.filter((d) => getEffectiveStatus(d.id, d.status) === 'draft').length,
    [availableEffects, effectStatusOverrides]
  );

  const totalArchivedCount = useMemo(
    () => availableEffects.filter((d) => getEffectiveStatus(d.id, d.status) === 'archived').length,
    [availableEffects, effectStatusOverrides]
  );

  const visibleDraftIds = useMemo(
    () => filtered.filter((d) => getEffectiveStatus(d.id, d.status) === 'draft').map((d) => d.id),
    [filtered, effectStatusOverrides]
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
    const updated = await approveEffectsBatch(ids, nextStatus);
    setBatchApproving(false);
    if (updated.length > 0) {
      const updatedSet = new Set(updated);
      setSelectedDraftIds((prev) => prev.filter((id) => !updatedSet.has(id)));
    }
  };

  const handleDeleteEffect = async () => {
    if (!focusedDef || deletingEffect) return;
    const usedCount = project.effects.filter((e) => e.kind === focusedDef.id).length;
    const tip =
      usedCount > 0
        ? `注意：当前工程中有 ${usedCount} 张卡片正在引用该模板。\n\n`
        : '';
    if (
      !window.confirm(
        `${tip}确定要永久删除模板「${focusedDef.name}」（${focusedDef.id}）吗？此操作会移除磁盘上的模板目录，不可撤销。`
      )
    ) {
      return;
    }
    setDeletingEffect(true);
    const ok = await deleteEffect(focusedDef.id);
    setDeletingEffect(false);
    if (ok) {
      const next = availableEffects.find((d) => d.id !== focusedDef.id);
      if (next) handleSelectCard(next.id);
    }
  };

  const handleSelectCard = (id: string) => {
    setFocusedId(id);
    setSandboxParams({});
    setPlayerKey((k) => k + 1);
  };

  const copyWishlistPrompt = async () => {
    const details = wishlist
      .map((id) => {
        const d = EFFECTS_MAP.get(id);
        return d ? `- ${d.id}（${d.name}，${d.layer}层）` : `- ${id}`;
      })
      .join('\n');
    const text = `请使用 motion-studio skill，本期我想优先选用以下动效：\n${details}\n请结合我的 SRT 字幕自动安排时间点、文案和布局。`;
    await navigator.clipboard.writeText(text);
    showToast(`已复制 ${wishlist.length} 个动效心愿清单，可直接粘贴给 AI`, 'success');
  };

  const renderControl = (ctrl: ControlDef) => {
    const val = mergedSandboxParams[ctrl.key];
    const update = (next: unknown) =>
      setSandboxParams((prev) => ({ ...prev, [ctrl.key]: next }));

    if (ctrl.type === 'text') {
      return (
        <input
          className="ms-input"
          value={String(val ?? '')}
          onChange={(e) => update(e.target.value)}
        />
      );
    }
    if (ctrl.type === 'textarea') {
      return (
        <textarea
          className="ms-textarea"
          rows={ctrl.rows ?? 2}
          value={String(val ?? '')}
          onChange={(e) => update(e.target.value)}
        />
      );
    }
    if (ctrl.type === 'select') {
      return (
        <select
          className="ms-select"
          value={String(val ?? '')}
          onChange={(e) => update(e.target.value)}
        >
          {ctrl.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    }
    if (ctrl.type === 'range') {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="range"
            min={ctrl.min}
            max={ctrl.max}
            step={ctrl.step}
            value={Number(val ?? ctrl.min)}
            onChange={(e) => update(Number(e.target.value))}
            style={{ flex: 1 }}
          />
          <span className="mono" style={{ fontSize: 11, color: 'var(--sub)', minWidth: 44 }}>
            {String(val ?? '')}
            {ctrl.unit ?? ''}
          </span>
        </div>
      );
    }
    if (ctrl.type === 'toggle') {
      return (
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={Boolean(val)}
            onChange={(e) => update(e.target.checked)}
          />
          <span style={{ color: 'var(--sub)', fontSize: 12 }}>{val ? '开启' : '关闭'}</span>
        </label>
      );
    }
    return (
      <input
        className="ms-input"
        value={String(val ?? '')}
        onChange={(e) => update(e.target.value)}
      />
    );
  };

  const currentSec = (currentFrame / (project.fps || 30)).toFixed(1);

  return (
    <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
      {/* 左侧：筛选与动效卡片网格 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          borderRight: '1px solid var(--border)',
        }}
      >
        {/* 筛选条 */}
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--panel)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: 10, top: 9, color: 'var(--sub)' }}
              />
              <input
                className="ms-input"
                style={{ paddingLeft: 30 }}
                placeholder="搜动效名称、ID、口播适用场景（如：数字、对比、背后大字、录屏）..."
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
                    ? '全部状态'
                    : st === 'ready'
                    ? '已入库 Ready'
                    : st === 'draft'
                    ? `草稿待审 Draft${totalDraftCount > 0 ? ` (${totalDraftCount})` : ''}`
                    : `未通过${totalArchivedCount > 0 ? ` (${totalArchivedCount})` : ''}`}
                </button>
              ))}
            </div>

            <select
              className="ms-select"
              style={{ width: 165 }}
              value={layerFilter}
              onChange={(e) => setLayerFilter(e.target.value as 'all' | EffectLayer)}
            >
              {Object.entries(LAYER_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <button
                  key={k}
                  className={`ms-chip ${categoryFilter === k ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(k as 'all' | EffectCategory)}
                >
                  {v}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                className="ms-chip"
                onClick={() => setMode('styles')}
                title="返回风格库更换风格"
              >
                <Palette size={11} /> 当前风格：{activeStyle.name}
              </button>
              <button
                className={`ms-chip ${onlyCompatible ? 'active' : ''}`}
                onClick={() => setOnlyCompatible(!onlyCompatible)}
              >
                {onlyCompatible ? '仅看本风格适配 (推荐置顶)' : '正在查看全部模板'}
              </button>
            </div>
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
                  当前有 {visibleDraftIds.length} 项待审草稿
                  {selectedVisibleDraftIds.length > 0
                    ? ` · 已勾选 ${selectedVisibleDraftIds.length} 项`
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

        {/* 卡片网格 */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: 12,
            alignContent: 'start',
          }}
        >
          {filtered.map((def) => {
            const st = getEffectiveStatus(def.id, def.status);
            const isFocused = focusedDef?.id === def.id;
            const isDraftSelected = st === 'draft' && selectedDraftIds.includes(def.id);
            const inWish = wishlist.includes(def.id);
            const isRec = isEffectRecommended(activeStyle, def.id);
            const isCompat = isEffectCompatible(activeStyle, def.id);
            return (
              <div
                key={def.id}
                onClick={() => handleSelectCard(def.id)}
                className={`ms-card-item ${isFocused ? 'selected' : ''}`}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: 12,
                  opacity: isCompat ? 1 : 0.56,
                  boxShadow: isDraftSelected ? '0 0 0 1.5px rgba(245, 184, 46, 0.78)' : undefined,
                }}
              >
                {/* 静态封面或视觉占位图 */}
                <div
                  style={{
                    height: 112,
                    borderRadius: 8,
                    background:
                      'radial-gradient(circle at 25% 25%, rgba(45,212,191,0.16), transparent 60%), #0e1118',
                    border: '1px solid var(--border)',
                    overflow: 'hidden',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 10,
                  }}
                >
                  <img
                    src={`/posters/${def.id}.png`}
                    alt={def.name}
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
                  <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                    <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--ink)' }}>{def.name}</div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', marginTop: 4 }}>
                      {def.id}
                    </div>
                  </div>

                  {st === 'draft' ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDraftSelection(def.id);
                      }}
                      title={isDraftSelected ? '取消勾选此待审动效' : '勾选此待审动效用于批量通过'}
                      style={{
                        position: 'absolute',
                        top: 6,
                        left: 6,
                        padding: '3px 8px',
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        cursor: 'pointer',
                        background: isDraftSelected ? '#f5b82e' : 'rgba(13, 15, 19, 0.86)',
                        color: isDraftSelected ? '#0b1116' : '#f5b82e',
                        border: '1px solid rgba(245, 184, 46, 0.65)',
                      }}
                    >
                      {isDraftSelected ? <CheckSquare size={11} /> : <Square size={11} />}
                      DRAFT 待审
                    </button>
                  ) : (
                    <span
                      style={{
                        position: 'absolute',
                        top: 6,
                        left: 6,
                        padding: '2px 7px',
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 800,
                        background:
                          st === 'ready'
                            ? 'rgba(52, 211, 153, 0.2)'
                            : 'rgba(248, 113, 113, 0.18)',
                        color: st === 'ready' ? '#34d399' : '#f87171',
                        border:
                          st === 'ready'
                            ? '1px solid rgba(255,255,255,0.12)'
                            : '1px solid rgba(248, 113, 113, 0.45)',
                      }}
                    >
                      {st === 'ready' ? 'READY' : '未通过'}
                    </span>
                  )}

                  <button
                    className="ms-btn"
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      padding: '3px 7px',
                      fontSize: 10,
                      background: inWish ? 'var(--accent)' : 'rgba(13,15,19,0.78)',
                      color: inWish ? '#0b1116' : 'var(--ink)',
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(def.id);
                    }}
                    title="加入本期心愿清单"
                  >
                    {inWish ? <Check size={11} /> : <Plus size={11} />} 备选
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}>
                    {isRec ? <Star size={12} fill="#f5b82e" color="#f5b82e" /> : null}
                    {def.name}
                  </span>
                  <span className="mono" style={{ fontSize: 10, color: isCompat ? 'var(--sky)' : 'var(--amber)' }}>
                    {isCompat ? def.layer : '跨风格'}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--sub)',
                    lineHeight: 1.4,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {def.summary}
                </div>

                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {def.triggers.slice(0, 3).map((tr) => (
                    <span
                      key={tr}
                      style={{
                        fontSize: 10,
                        padding: '2px 6px',
                        borderRadius: 4,
                        background: 'var(--bg)',
                        color: 'var(--sub)',
                      }}
                    >
                      {tr}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧：实时 Player 沙盒试播 + 参数试调 + 审核/入轨 */}
      {focusedDef ? (
        <aside
          style={{
            width: 440,
            background: 'var(--panel)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 900 }}>{focusedDef.name}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', marginTop: 2 }}>
                  {focusedDef.id} · {focusedDef.layer} · {focusedDef.defaultDurationSec}s
                </div>
              </div>
              <select
                className="ms-select"
                style={{ width: 165 }}
                value={previewStyleId}
                onChange={(e) => setPreviewStyleId(e.target.value)}
              >
                {STYLES_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div
              style={{
                marginTop: 12,
                borderRadius: 10,
                overflow: 'hidden',
                border: '1px solid var(--border-strong)',
                background: '#090b0f',
                aspectRatio: project.aspectRatio === '9:16' ? '9 / 16' : '16 / 9',
                maxHeight: 260,
                marginInline: 'auto',
              }}
            >
              <Player
                key={`${focusedDef.id}-${previewStyleId}-${project.aspectRatio}-${playerKey}`}
                component={EffectPreviewComposition as unknown as React.FC<Record<string, unknown>>}
                inputProps={{
                  effectId: focusedDef.id,
                  params: mergedSandboxParams,
                  styleId: previewStyleId,
                  aspectRatio: project.aspectRatio,
                  durationSec: focusedDef.defaultDurationSec,
                }}
                durationInFrames={Math.max(24, Math.round(focusedDef.defaultDurationSec * 30))}
                compositionWidth={project.aspectRatio === '9:16' ? 720 : 1280}
                compositionHeight={project.aspectRatio === '9:16' ? 1280 : 720}
                fps={30}
                controls
                autoPlay
                loop
                style={{ width: '100%', height: '100%' }}
              />
            </div>

            <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="ms-btn ms-btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => addEffectAtCurrentTime(focusedDef.id)}
              >
                <Plus size={14} /> 加入编辑台 @ {currentSec}s
              </button>
              <button
                className="ms-btn"
                onClick={() => {
                  setSandboxParams({});
                  setPlayerKey((k) => k + 1);
                }}
                title="重置预览参数与重播"
              >
                <RotateCcw size={14} />
              </button>
              <button
                className="ms-btn ms-btn-danger"
                onClick={handleDeleteEffect}
                disabled={deletingEffect || availableEffects.length <= 1}
                title={availableEffects.length <= 1 ? '至少保留 1 个动效模板' : '永久删除此模板'}
              >
                <Trash2 size={13} /> {deletingEffect ? '删除中...' : '删除'}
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
                  新复刻动效待审核：试调确认后决定是否入库
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    className="ms-btn ms-btn-danger"
                    onClick={() => approveEffectStatus(focusedDef.id, 'archived')}
                  >
                    <XCircle size={14} /> 审核不通过
                  </button>
                  <button
                    className="ms-btn ms-btn-primary"
                    onClick={() => approveEffectStatus(focusedDef.id, 'ready')}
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
                    onClick={() => approveEffectStatus(focusedDef.id, 'draft')}
                  >
                    <RotateCcw size={13} /> 恢复待审
                  </button>
                  <button
                    className="ms-btn ms-btn-primary"
                    onClick={() => approveEffectStatus(focusedDef.id, 'ready')}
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
                  onClick={() => approveEffectStatus(focusedDef.id, 'archived')}
                >
                  <XCircle size={12} /> 审核不通过
                </button>
              </div>
            )}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--sub)', lineHeight: 1.5 }}>{focusedDef.summary}</div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sub)', letterSpacing: 1 }}>
              沙盒参数试调 ({focusedDef.controls.length})
            </div>
            {focusedDef.controls.map((ctrl) => (
              <div key={ctrl.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 11, color: 'var(--sub)', fontWeight: 600 }}>
                  {ctrl.label}
                </label>
                {renderControl(ctrl)}
              </div>
            ))}
          </div>
        </aside>
      ) : null}

      {/* 底部浮动：本期心愿单 */}
      {wishlist.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 20,
            bottom: 18,
            background: 'var(--panel-2)',
            border: '1px solid var(--accent)',
            borderRadius: 12,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 18px 44px rgba(0,0,0,0.6)',
            zIndex: 30,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 800 }}>
            已选备选动效 <span style={{ color: 'var(--accent)' }}>{wishlist.length}</span> 张
          </span>
          <button className="ms-btn ms-btn-primary" onClick={copyWishlistPrompt}>
            <Copy size={13} /> 复制心愿清单给 AI
          </button>
          <button className="ms-btn" onClick={clearWishlist}>
            <Trash2 size={13} /> 清空
          </button>
        </div>
      ) : null}
    </div>
  );
};
