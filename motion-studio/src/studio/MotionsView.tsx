import React, { useEffect, useMemo, useState } from 'react';
import { Player } from '@remotion/player';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  Film,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { ControlDef, EffectStatus, MotionCategory, MotionScope } from '../core/types';
import { MOTIONS_LIST, MOTIONS_MAP } from '../motions/registry.generated';
import { MotionPreviewComposition } from '../remotion/MotionPreviewComposition';
import {
  STYLES_LIST,
  isMotionRecommended,
  resolveStyleDef,
} from '../styles/registry.generated';
import { useStudioStore } from './store';

const CATEGORY_LABELS: Record<string, string> = {
  all: '全部分类',
  camera: '镜头运镜',
  physics: '物理缓动',
  typography: '文字数字',
  morph: '形态焦点',
};

const SCOPE_LABELS: Record<string, string> = {
  all: '全部轨道',
  mg: 'MG 动效',
  broll: 'Flow B-roll',
  transition: '镜头转场',
};

const SCOPE_BADGES: Record<MotionScope, { label: string; color: string }> = {
  mg: { label: 'MG', color: '#2dd4bf' },
  broll: { label: 'B-roll', color: '#38bdf8' },
  transition: { label: '转场', color: '#f5b82e' },
};

export const MotionsView: React.FC = () => {
  const {
    project,
    focusedMotionId,
    setFocusedMotionId,
    setMode,
    toggleProjectMotion,
    applyStyleRecommendedMotions,
    clearProjectMotions,
    approveMotionStatus,
    approveMotionsBatch,
    deleteMotion,
    motionStatusOverrides,
    deletedMotionIds,
    showToast,
  } = useStudioStore();

  const activeStyle = resolveStyleDef(project.styleId || project.theme);
  const effectiveMotionIds = useMemo(() => {
    if (Array.isArray(project.motionIds)) return project.motionIds;
    return activeStyle.recommendedMotions ?? [];
  }, [project.motionIds, activeStyle.recommendedMotions]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EffectStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MotionCategory>('all');
  const [scopeFilter, setScopeFilter] = useState<'all' | MotionScope>('all');
  const [focusedId, setFocusedId] = useState<string>(focusedMotionId || MOTIONS_LIST[0]?.id || '');
  const [previewStyleId, setPreviewStyleId] = useState<string>(activeStyle.id);
  const [sandboxParams, setSandboxParams] = useState<Record<string, unknown>>({});
  const [playerKey, setPlayerKey] = useState(0);
  const [selectedDraftIds, setSelectedDraftIds] = useState<string[]>([]);
  const [batchApproving, setBatchApproving] = useState(false);
  const [deletingMotion, setDeletingMotion] = useState(false);

  useEffect(() => {
    setPreviewStyleId(activeStyle.id);
  }, [activeStyle.id]);

  useEffect(() => {
    if (focusedMotionId) {
      setFocusedId(focusedMotionId);
      setSandboxParams({});
      setPlayerKey((k) => k + 1);
      setFocusedMotionId(null);
    }
  }, [focusedMotionId, setFocusedMotionId]);

  const getEffectiveStatus = (id: string, orig: EffectStatus): EffectStatus =>
    motionStatusOverrides[id] ?? orig;

  const availableMotions = useMemo(
    () => MOTIONS_LIST.filter((def) => !deletedMotionIds.includes(def.id)),
    [deletedMotionIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = availableMotions.filter((def) => {
      const st = getEffectiveStatus(def.id, def.status);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (categoryFilter !== 'all' && def.category !== categoryFilter) return false;
      if (scopeFilter !== 'all' && !def.applicableTo.includes(scopeFilter)) return false;
      if (!q) return true;
      const hay = [
        def.id,
        def.name,
        def.enName,
        def.tagline,
        def.summary,
        ...def.triggers,
        ...def.tags,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    return [...list].sort((a, b) => {
      const ra = isMotionRecommended(activeStyle, a.id) ? 0 : 1;
      const rb = isMotionRecommended(activeStyle, b.id) ? 0 : 1;
      if (ra !== rb) return ra - rb;
      return 0;
    });
  }, [search, statusFilter, categoryFilter, scopeFilter, activeStyle, motionStatusOverrides, availableMotions]);

  const focusedDef =
    availableMotions.find((d) => d.id === focusedId) ?? filtered[0] ?? availableMotions[0];
  const focusedStatus = focusedDef
    ? getEffectiveStatus(focusedDef.id, focusedDef.status)
    : 'ready';
  const mergedSandboxParams = focusedDef ? { ...focusedDef.defaults, ...sandboxParams } : {};
  const isFocusedInPack = focusedDef ? effectiveMotionIds.includes(focusedDef.id) : false;

  const totalDraftCount = useMemo(
    () => availableMotions.filter((d) => getEffectiveStatus(d.id, d.status) === 'draft').length,
    [availableMotions, motionStatusOverrides]
  );

  const totalArchivedCount = useMemo(
    () => availableMotions.filter((d) => getEffectiveStatus(d.id, d.status) === 'archived').length,
    [availableMotions, motionStatusOverrides]
  );

  const visibleDraftIds = useMemo(
    () => filtered.filter((d) => getEffectiveStatus(d.id, d.status) === 'draft').map((d) => d.id),
    [filtered, motionStatusOverrides]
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
    const updated = await approveMotionsBatch(ids, nextStatus);
    setBatchApproving(false);
    if (updated.length > 0) {
      const updatedSet = new Set(updated);
      setSelectedDraftIds((prev) => prev.filter((id) => !updatedSet.has(id)));
    }
  };

  const handleSelectCard = (id: string) => {
    setFocusedId(id);
    setSandboxParams({});
    setPlayerKey((k) => k + 1);
  };

  const handleDeleteMotion = async () => {
    if (!focusedDef || deletingMotion) return;
    if (
      !window.confirm(
        `确定要永久删除运镜模板「${focusedDef.name}」（${focusedDef.id}）吗？此操作会移除磁盘上的运镜目录，不可撤销。`
      )
    ) {
      return;
    }
    setDeletingMotion(true);
    const ok = await deleteMotion(focusedDef.id);
    setDeletingMotion(false);
    if (ok) {
      const next = availableMotions.find((d) => d.id !== focusedDef.id);
      if (next) handleSelectCard(next.id);
    }
  };

  const copyMotionPrompt = async () => {
    if (!focusedDef) return;
    const text = `【运镜模板：${focusedDef.name} (${focusedDef.id})】\n配方：${focusedDef.recipe}\n适用轨道：${focusedDef.applicableTo.join(', ')}\n\n${focusedDef.motionPrompt}`;
    await navigator.clipboard.writeText(text);
    showToast(`已复制「${focusedDef.name}」MG 提示词`, 'success');
  };

  const copyFlowPrompt = async () => {
    if (!focusedDef?.flowPrompt) return;
    await navigator.clipboard.writeText(focusedDef.flowPrompt);
    showToast(`已复制「${focusedDef.name}」Flow B-roll 英文运镜词`, 'success');
  };

  const copyStyleAndMotionPackForAi = async () => {
    const motionLines = effectiveMotionIds
      .map((id) => {
        const m = MOTIONS_MAP.get(id);
        if (!m) return `- ${id}`;
        const flowPart = m.flowPrompt ? `\n  Flow 英文运镜：${m.flowPrompt}` : '';
        return `- ${m.id}（${m.name} · ${m.applicableTo.join('/')}）\n  执行规范：${m.motionPrompt}${flowPart}`;
      })
      .join('\n');

    const text = [
      `请使用 motion-studio skill 制作本期视频：`,
      `1. 锁定风格：${activeStyle.id}（${activeStyle.name}）`,
      `   风格规范：${activeStyle.stylePrompt}`,
      `2. 本期锁定运镜包（${effectiveMotionIds.length} 种）：`,
      motionLines || '（暂未勾选运镜，请结合风格推荐自动选配）',
      `3. 请先结合真实 SRT 与以上风格/运镜词典输出 plan/01-segment-plan.md，再细化分镜与选卡。`,
    ].join('\n');

    await navigator.clipboard.writeText(text);
    showToast(`已打包复制「${activeStyle.name} + ${effectiveMotionIds.length} 个运镜」发给 AI`, 'success');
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

  return (
    <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
      {/* 左侧：筛选与运镜卡片列表 */}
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
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
            background: 'var(--panel)',
          }}
        >
          <div style={{ position: 'relative', width: 220 }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--sub)',
              }}
            />
            <input
              className="ms-input"
              style={{ paddingLeft: 30 }}
              placeholder="搜索运镜、镜头词、曲线..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
              <button
                key={k}
                className={`ms-chip ${categoryFilter === k ? 'active' : ''}`}
                onClick={() => setCategoryFilter(k as 'all' | MotionCategory)}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            className="ms-select"
            style={{ width: 132 }}
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value as 'all' | MotionScope)}
          >
            {Object.entries(SCOPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            className="ms-select"
            style={{ width: 148 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | EffectStatus)}
          >
            <option value="all">全部状态 ({availableMotions.length})</option>
            <option value="ready">已入库 Ready</option>
            <option value="draft">草稿待审 Draft ({totalDraftCount})</option>
            <option value="archived">审核未通过 ({totalArchivedCount})</option>
          </select>

          <button
            className="ms-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => applyStyleRecommendedMotions(activeStyle.id)}
            title="一键将当前风格的推荐运镜写入本期运镜包"
          >
            <Sparkles size={13} color="#f5b82e" /> 采用「{activeStyle.name}」推荐运镜
          </button>
        </div>

        {/* 批量审草稿条 */}
        {visibleDraftIds.length > 0 ? (
          <div
            style={{
              padding: '8px 16px',
              borderBottom: '1px solid var(--border)',
              background: 'rgba(245, 184, 46, 0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--amber)' }}>
              当前列表有 {visibleDraftIds.length} 个草稿运镜待审
            </span>
            <button className="ms-btn" onClick={toggleSelectAllVisibleDrafts}>
              {allVisibleDraftsSelected ? <CheckSquare size={13} /> : <Square size={13} />}
              {allVisibleDraftsSelected ? '取消全选' : '全选本页草稿'}
            </button>
            <button
              className="ms-btn ms-btn-primary"
              disabled={selectedVisibleDraftIds.length === 0 || batchApproving}
              onClick={() => handleBatchStatus(selectedVisibleDraftIds, 'ready')}
            >
              <CheckCircle2 size={13} /> 批量通过 ({selectedVisibleDraftIds.length})
            </button>
            <button
              className="ms-btn ms-btn-danger"
              disabled={selectedVisibleDraftIds.length === 0 || batchApproving}
              onClick={() => handleBatchStatus(selectedVisibleDraftIds, 'archived')}
            >
              <XCircle size={13} /> 批量不通过
            </button>
          </div>
        ) : null}

        {/* 卡片网格 */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            paddingBottom: effectiveMotionIds.length > 0 ? 84 : 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(256px, 1fr))',
            gap: 14,
            alignContent: 'start',
          }}
        >
          {filtered.map((def) => {
            const st = getEffectiveStatus(def.id, def.status);
            const isSelected = focusedDef?.id === def.id;
            const isRec = isMotionRecommended(activeStyle, def.id);
            const inPack = effectiveMotionIds.includes(def.id);
            const isDraftSelected = st === 'draft' && selectedDraftIds.includes(def.id);

            return (
              <div
                key={def.id}
                onClick={() => handleSelectCard(def.id)}
                className={`ms-card ${isSelected ? 'selected' : ''}`}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 9,
                  padding: 13,
                  boxShadow: isDraftSelected ? '0 0 0 1.5px rgba(245, 184, 46, 0.78)' : undefined,
                }}
              >
                <div
                  style={{
                    height: 92,
                    borderRadius: 8,
                    background:
                      'radial-gradient(circle at 22% 24%, rgba(56,189,248,0.16), transparent 60%), #0e1118',
                    border: '1px solid var(--border)',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 10,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--ink)' }}>{def.name}</div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', marginTop: 4 }}>
                    {def.enName}
                  </div>

                  {st === 'draft' ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDraftSelection(def.id);
                      }}
                      style={{
                        position: 'absolute',
                        top: 6,
                        left: 6,
                        padding: '2px 8px',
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
                      {isDraftSelected ? <CheckSquare size={10} /> : <Square size={10} />}
                      DRAFT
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
                      background: inPack ? 'var(--accent)' : 'rgba(13,15,19,0.8)',
                      color: inPack ? '#0b1116' : 'var(--ink)',
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleProjectMotion(def.id);
                    }}
                    title="加入或移出本期运镜包"
                  >
                    {inPack ? <Check size={11} /> : <Plus size={11} />} 本期选用
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}>
                    {isRec ? <Star size={12} fill="#f5b82e" color="#f5b82e" /> : null}
                    {def.tagline}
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

                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                  {def.applicableTo.map((sc) => {
                    const badge = SCOPE_BADGES[sc];
                    return (
                      <span
                        key={sc}
                        className="mono"
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: 4,
                          background: `${badge.color}1e`,
                          color: badge.color,
                          border: `1px solid ${badge.color}44`,
                        }}
                      >
                        {badge.label}
                      </span>
                    );
                  })}
                  <span className="mono" style={{ fontSize: 10, color: 'var(--sub)', marginLeft: 'auto' }}>
                    {CATEGORY_LABELS[def.category]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧：实时 Remotion 运镜演示 + 双轨提示词 + 参数沙盒 */}
      {focusedDef ? (
        <aside
          style={{
            width: 470,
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
                <div style={{ fontSize: 15, fontWeight: 900 }}>
                  {focusedDef.name}{' '}
                  <span className="mono" style={{ fontSize: 11, color: 'var(--sub)', fontWeight: 600 }}>
                    {focusedDef.enName}
                  </span>
                </div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', marginTop: 2 }}>
                  {focusedDef.id} · {CATEGORY_LABELS[focusedDef.category]} · {focusedDef.defaultDurationSec}s
                </div>
              </div>
              <select
                className="ms-select"
                style={{ width: 155 }}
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
                maxHeight: 255,
                marginInline: 'auto',
              }}
            >
              <Player
                key={`${focusedDef.id}-${previewStyleId}-${project.aspectRatio}-${playerKey}`}
                component={MotionPreviewComposition as unknown as React.FC<Record<string, unknown>>}
                inputProps={{
                  motionId: focusedDef.id,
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
                className={`ms-btn ${isFocusedInPack ? '' : 'ms-btn-primary'}`}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => toggleProjectMotion(focusedDef.id)}
              >
                {isFocusedInPack ? <Check size={14} /> : <Plus size={14} />}
                {isFocusedInPack ? '已在本期运镜包（点击移出）' : '加入本期运镜包'}
              </button>
              <button
                className="ms-btn"
                onClick={() => setMode('library')}
                title="带着已选风格与运镜进入 ③ 动效库"
              >
                去 ③ 动效库 <ArrowRight size={13} />
              </button>
              <button
                className="ms-btn"
                onClick={() => {
                  setSandboxParams({});
                  setPlayerKey((k) => k + 1);
                }}
                title="重置参数并重播"
              >
                <RotateCcw size={13} />
              </button>
              <button
                className="ms-btn ms-btn-danger"
                onClick={handleDeleteMotion}
                disabled={deletingMotion || availableMotions.length <= 1}
                title={availableMotions.length <= 1 ? '至少保留 1 个运镜' : '永久删除此运镜'}
              >
                <Trash2 size={13} />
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
                  草稿运镜待审：确认演示效果与提示词后入库
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    className="ms-btn ms-btn-danger"
                    onClick={() => approveMotionStatus(focusedDef.id, 'archived')}
                  >
                    <XCircle size={13} /> 不通过
                  </button>
                  <button
                    className="ms-btn ms-btn-primary"
                    onClick={() => approveMotionStatus(focusedDef.id, 'ready')}
                  >
                    <CheckCircle2 size={13} /> 通过入库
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
                }}
              >
                <span style={{ fontSize: 11, color: 'var(--red)' }}>审核未通过</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="ms-btn" onClick={() => approveMotionStatus(focusedDef.id, 'draft')}>
                    恢复待审
                  </button>
                  <button
                    className="ms-btn ms-btn-primary"
                    onClick={() => approveMotionStatus(focusedDef.id, 'ready')}
                  >
                    通过入库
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
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {/* 配方摘要 */}
            <div
              style={{
                padding: '9px 12px',
                borderRadius: 8,
                background: 'var(--bg)',
                border: '1px solid var(--border)',
              }}
            >
              <div className="mono" style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 800 }}>
                参数配方 RECIPE
              </div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--ink)', marginTop: 4 }}>
                {focusedDef.recipe}
              </div>
            </div>

            {/* 轨道 1：MG 与分镜提示词 */}
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--accent)' }}>
                  MG 代码与分镜提示词 (`motionPrompt`)
                </span>
                <button
                  className="ms-btn"
                  style={{ padding: '3px 9px', fontSize: 11 }}
                  onClick={copyMotionPrompt}
                >
                  <Copy size={11} /> 复制
                </button>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink)', lineHeight: 1.55 }}>
                {focusedDef.motionPrompt}
              </div>
            </div>

            {/* 轨道 2：Flow B-roll 英文提示词 / 护栏 */}
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: focusedDef.flowPrompt
                  ? 'rgba(56, 189, 248, 0.06)'
                  : 'rgba(245, 184, 46, 0.06)',
                border: focusedDef.flowPrompt
                  ? '1px solid rgba(56, 189, 248, 0.28)'
                  : '1px solid rgba(245, 184, 46, 0.28)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: focusedDef.flowPrompt ? 'var(--sky)' : 'var(--amber)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Film size={12} />
                  {focusedDef.flowPrompt ? 'Google Flow B-roll 英文运镜词' : '仅限 MG 动效使用'}
                </span>
                {focusedDef.flowPrompt ? (
                  <button
                    className="ms-btn"
                    style={{ padding: '3px 9px', fontSize: 11 }}
                    onClick={copyFlowPrompt}
                  >
                    <Copy size={11} /> 复制英文词
                  </button>
                ) : null}
              </div>
              {focusedDef.flowPrompt ? (
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink)', lineHeight: 1.5 }}>
                  {focusedDef.flowPrompt}
                </div>
              ) : (
                <div style={{ fontSize: 11, color: 'var(--sub)', lineHeight: 1.45 }}>
                  该运镜属于文字/数字/图形物理规范，严禁直接交给 Flow AI 视频生成屏幕文字（需设置 `on_screen_text: false` 并由 Remotion 渲染）。
                </div>
              )}
            </div>

            {/* 沙盒试调参数 */}
            {focusedDef.controls.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sub)', letterSpacing: 1 }}>
                  实时演示参数试调 ({focusedDef.controls.length})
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
            ) : null}

            {/* 适用语义标签 */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {focusedDef.triggers.map((tr) => (
                <span
                  key={tr}
                  style={{
                    fontSize: 10,
                    padding: '3px 8px',
                    borderRadius: 5,
                    background: 'var(--bg)',
                    color: 'var(--sub)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {tr}
                </span>
              ))}
            </div>
          </div>
        </aside>
      ) : null}

      {/* 底部浮动：本期运镜包汇总条 */}
      {effectiveMotionIds.length > 0 ? (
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
            gap: 10,
            boxShadow: '0 18px 44px rgba(0,0,0,0.6)',
            zIndex: 30,
            maxWidth: 'calc(100% - 510px)',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 800 }}>
            本期已选运镜包 <span style={{ color: 'var(--accent)' }}>{effectiveMotionIds.length}</span> 种
          </span>
          <button className="ms-btn ms-btn-primary" onClick={copyStyleAndMotionPackForAi}>
            <Copy size={13} /> 打包复制「风格 + 本期运镜」给 AI
          </button>
          <button className="ms-btn" onClick={() => setMode('library')}>
            去 ③ 动效库 <ArrowRight size={13} />
          </button>
          <button className="ms-btn" onClick={clearProjectMotions}>
            <Trash2 size={13} /> 清空
          </button>
        </div>
      ) : null}
    </div>
  );
};
