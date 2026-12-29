import { create } from 'zustand';
import { DEMO_PROJECT } from '../core/demoProject';
import type {
  AspectRatio,
  CaptionCue,
  EffectInstance,
  EffectStatus,
  LayoutSegment,
  MotionProject,
  SfxCue,
  StyleMeta,
  ThemeId,
} from '../core/types';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { STYLES_LIST, resolveStyleDef } from '../styles/registry.generated';

export type StudioMode = 'styles' | 'motions' | 'library' | 'editor';
export type SelectedType = 'effect' | 'layout' | 'caption' | 'sfx' | null;

export interface ToastMsg {
  message: string;
  kind: 'info' | 'success' | 'warn' | 'error';
}

interface StudioStore {
  mode: StudioMode;
  project: MotionProject;
  projectPath: string | null;
  isDemo: boolean;
  recentProjects: string[];
  revision: string;

  selectedType: SelectedType;
  selectedId: string | null;

  currentFrame: number;
  playing: boolean;
  showSafeArea: boolean;
  projectModalOpen: boolean;

  undoStack: MotionProject[];
  redoStack: MotionProject[];
  wishlist: string[];
  focusedEffectId: string | null;
  focusedMotionId: string | null;
  effectStatusOverrides: Record<string, EffectStatus>;
  motionStatusOverrides: Record<string, EffectStatus>;
  styleStatusOverrides: Record<string, EffectStatus>;
  deletedEffectIds: string[];
  deletedMotionIds: string[];
  deletedStyleIds: string[];

  toast: ToastMsg | null;
  exportJobId: string | null;
  saving: boolean;

  setMode: (mode: StudioMode) => void;
  setProjectModalOpen: (open: boolean) => void;
  setShowSafeArea: (v: boolean) => void;
  setCurrentFrame: (frame: number) => void;
  setPlaying: (playing: boolean) => void;
  selectItem: (type: SelectedType, id: string | null) => void;
  showToast: (message: string, kind?: ToastMsg['kind']) => void;
  clearToast: () => void;

  loadInitial: () => Promise<void>;
  openProjectPath: (targetPath: string, createIfMissing?: boolean) => Promise<void>;
  switchToDemo: () => Promise<void>;
  applyExternalUpdate: (payload: {
    projectPath: string | null;
    isDemo?: boolean;
    project: MotionProject;
    revision: string;
  }) => void;

  mutateProject: (mutator: (draft: MotionProject) => void, recordUndo?: boolean) => void;
  undo: () => void;
  redo: () => void;

  updateEffect: (id: string, patch: Partial<EffectInstance>, touchedKeys?: string[]) => void;
  addEffectAtCurrentTime: (effectId: string) => void;
  deleteSelected: () => void;
  duplicateSelectedEffect: () => void;

  updateLayout: (id: string, patch: Partial<LayoutSegment>) => void;
  addLayoutSegment: () => void;
  deleteLayoutSegment: (id: string) => void;

  importCaptions: (cues: CaptionCue[]) => void;
  updateCaption: (id: string, patch: Partial<CaptionCue>) => void;

  addSfxCue: (
    at: number,
    sound?: string,
    options?: { volume?: number; label?: string; selectNew?: boolean }
  ) => void;
  updateSfxCue: (id: string, patch: Partial<SfxCue>) => void;
  deleteSfxCue: (id: string) => void;

  setTheme: (theme: ThemeId) => void;
  setStyleId: (styleId: string) => void;
  setAspectRatio: (ratio: AspectRatio) => void;

  setFocusedEffectId: (id: string | null) => void;
  setFocusedMotionId: (id: string | null) => void;
  toggleProjectMotion: (motionId: string) => void;
  applyStyleRecommendedMotions: (styleId?: string) => void;
  clearProjectMotions: () => void;
  toggleWishlist: (effectId: string) => void;
  clearWishlist: () => void;
  approveEffectStatus: (effectId: string, status: EffectStatus) => Promise<void>;
  approveEffectsBatch: (effectIds: string[], status: EffectStatus) => Promise<string[]>;
  approveMotionStatus: (motionId: string, status: EffectStatus) => Promise<void>;
  approveMotionsBatch: (motionIds: string[], status: EffectStatus) => Promise<string[]>;
  approveStyleStatus: (styleId: string, status: EffectStatus) => Promise<void>;
  approveStylesBatch: (styleIds: string[], status: EffectStatus) => Promise<string[]>;
  deleteEffect: (effectId: string) => Promise<boolean>;
  deleteMotion: (motionId: string) => Promise<boolean>;
  deleteStyle: (styleId: string) => Promise<boolean>;
  saveCustomStyle: (payload: {
    id: string;
    name: string;
    meta: StyleMeta;
  }) => Promise<boolean>;
  startExport: (renderQuality: '4k' | '1080p') => Promise<void>;
  setExportJobId: (id: string | null) => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let toastTimer: ReturnType<typeof setTimeout> | null = null;

function cloneProj(p: MotionProject): MotionProject {
  return JSON.parse(JSON.stringify(p)) as MotionProject;
}

function scheduleSave(get: () => StudioStore, set: (partial: Partial<StudioStore>) => void) {
  const state = get();
  if (state.isDemo || !state.projectPath) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const latest = get();
    if (latest.isDemo || !latest.projectPath) return;
    set({ saving: true });
    try {
      const res = await fetch('/api/project', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project: latest.project, targetPath: latest.projectPath }),
      });
      if (res.ok) {
        const data = await res.json();
        set({ revision: data.revision, saving: false });
      } else {
        set({ saving: false });
      }
    } catch {
      set({ saving: false });
    }
  }, 360);
}

export const useStudioStore = create<StudioStore>((set, get) => ({
  mode: 'styles',
  project: DEMO_PROJECT,
  projectPath: null,
  isDemo: true,
  recentProjects: [],
  revision: 'demo',

  selectedType: 'effect',
  selectedId: DEMO_PROJECT.effects[1]?.id ?? null,

  currentFrame: 0,
  playing: false,
  showSafeArea: false,
  projectModalOpen: false,

  undoStack: [],
  redoStack: [],
  wishlist: [],
  focusedEffectId: null,
  focusedMotionId: null,
  effectStatusOverrides: {},
  motionStatusOverrides: {},
  styleStatusOverrides: {},
  deletedEffectIds: [],
  deletedMotionIds: [],
  deletedStyleIds: [],

  toast: null,
  exportJobId: null,
  saving: false,

  setMode: (mode) => set({ mode, playing: false }),
  setProjectModalOpen: (projectModalOpen) => set({ projectModalOpen }),
  setShowSafeArea: (showSafeArea) => set({ showSafeArea }),
  setCurrentFrame: (currentFrame) =>
    set({ currentFrame: Math.max(0, Math.round(currentFrame)) }),
  setPlaying: (playing) => set({ playing }),
  selectItem: (selectedType, selectedId) => set({ selectedType, selectedId }),

  showToast: (message, kind = 'info') => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { message, kind } });
    toastTimer = setTimeout(() => set({ toast: null }), 4200);
  },
  clearToast: () => set({ toast: null }),

  loadInitial: async () => {
    try {
      const res = await fetch('/api/project');
      if (!res.ok) return;
      const data = await res.json();
      set({
        project: data.project ?? DEMO_PROJECT,
        projectPath: data.projectPath ?? null,
        isDemo: Boolean(data.isDemo),
        recentProjects: data.recentProjects ?? [],
        revision: data.revision ?? 'demo',
        selectedType: 'effect',
        selectedId: data.project?.effects?.[0]?.id ?? null,
      });
    } catch {
      // stay on demo
    }
  },

  openProjectPath: async (targetPath, createIfMissing = true) => {
    try {
      const res = await fetch('/api/project/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: targetPath, createIfMissing }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '打开工程失败', 'error');
        return;
      }
      set({
        project: data.project,
        projectPath: data.projectPath,
        isDemo: false,
        recentProjects: data.recentProjects ?? [],
        revision: data.revision,
        undoStack: [],
        redoStack: [],
        currentFrame: 0,
        playing: false,
        projectModalOpen: false,
        selectedType: 'effect',
        selectedId: data.project?.effects?.[0]?.id ?? null,
      });
      get().showToast(`已加载工程：${data.project.name}`, 'success');
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '打开工程失败', 'error');
    }
  },

  switchToDemo: async () => {
    try {
      const res = await fetch('/api/project/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ demo: true }),
      });
      const data = await res.json();
      set({
        project: data.project ?? DEMO_PROJECT,
        projectPath: null,
        isDemo: true,
        recentProjects: data.recentProjects ?? [],
        revision: 'demo',
        undoStack: [],
        redoStack: [],
        currentFrame: 0,
        playing: false,
        projectModalOpen: false,
        selectedType: 'effect',
        selectedId: DEMO_PROJECT.effects[1]?.id ?? null,
      });
      get().showToast('已切换到内置 30s 示例工程', 'info');
    } catch {
      set({ project: DEMO_PROJECT, projectPath: null, isDemo: true });
    }
  },

  applyExternalUpdate: (payload) => {
    const prev = get().project;
    set((s) => ({
      undoStack: [...s.undoStack.slice(-49), cloneProj(prev)],
      redoStack: [],
      project: payload.project,
      projectPath: payload.projectPath,
      isDemo: Boolean(payload.isDemo),
      revision: payload.revision,
    }));
    get().showToast('检测到 AI 更新了磁盘工程，已热重载（Ctrl+Z 可回退）', 'info');
  },

  mutateProject: (mutator, recordUndo = true) => {
    const prev = get().project;
    const next = cloneProj(prev);
    mutator(next);
    set((s) => ({
      project: next,
      undoStack: recordUndo ? [...s.undoStack.slice(-49), cloneProj(prev)] : s.undoStack,
      redoStack: recordUndo ? [] : s.redoStack,
    }));
    scheduleSave(get, set);
  },

  undo: () => {
    const { undoStack, project, redoStack } = get();
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    set({
      project: prev,
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack, cloneProj(project)],
    });
    scheduleSave(get, set);
    get().showToast('已撤销上一步操作', 'info');
  },

  redo: () => {
    const { redoStack, project, undoStack } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    set({
      project: next,
      redoStack: redoStack.slice(0, -1),
      undoStack: [...undoStack, cloneProj(project)],
    });
    scheduleSave(get, set);
  },

  updateEffect: (id, patch, touchedKeys) => {
    get().mutateProject((draft) => {
      const idx = draft.effects.findIndex((e) => e.id === id);
      if (idx === -1) return;
      const cur = draft.effects[idx];
      const mergedParams = patch.params ? { ...cur.params, ...patch.params } : cur.params;
      const existingTouched = new Set(cur.userTouched ?? []);
      if (touchedKeys) {
        for (const k of touchedKeys) existingTouched.add(k);
      }
      draft.effects[idx] = {
        ...cur,
        ...patch,
        params: mergedParams,
        userTouched: Array.from(existingTouched),
      };
    });
  },

  addEffectAtCurrentTime: (effectId) => {
    const def = EFFECTS_MAP.get(effectId);
    if (!def) return;
    const { currentFrame, project } = get();
    const startSec = Number((currentFrame / (project.fps || 30)).toFixed(2));
    const endSec = Number(
      Math.min(project.durationSec, startSec + (def.defaultDurationSec || 4)).toFixed(2)
    );
    const newId = `eff-${Date.now().toString(36).slice(-4)}`;
    const newEff: EffectInstance = {
      id: newId,
      kind: def.id,
      start: startSec,
      end: Math.max(startSec + 0.8, endSec),
      layer: def.layer,
      params: { ...def.defaults },
      offsetX: 0,
      offsetY: 0,
      scale: 1,
      speed: 1,
      sfx: {
        enabled: def.defaultSfx !== 'none',
        sound: def.defaultSfx || 'none',
        volume: 0.25,
      },
    };
    get().mutateProject((draft) => {
      draft.effects.push(newEff);
      draft.effects.sort((a, b) => a.start - b.start);
    });
    set({ mode: 'editor', selectedType: 'effect', selectedId: newId });
    get().showToast(`已将「${def.name}」加入 ${startSec}s`, 'success');
  },

  deleteSelected: () => {
    const { selectedType, selectedId, project } = get();
    if (!selectedType || !selectedId) return;
    if (selectedType === 'effect') {
      const target = project.effects.find((e) => e.id === selectedId);
      if (target?.locked) {
        get().showToast('该卡片已锁定，请先解锁再删除', 'warn');
        return;
      }
      get().mutateProject((draft) => {
        draft.effects = draft.effects.filter((e) => e.id !== selectedId);
      });
      set({ selectedId: null, selectedType: null });
    } else if (selectedType === 'layout') {
      get().deleteLayoutSegment(selectedId);
    } else if (selectedType === 'sfx') {
      get().deleteSfxCue(selectedId);
    }
  },

  duplicateSelectedEffect: () => {
    const { selectedType, selectedId, project } = get();
    if (selectedType !== 'effect' || !selectedId) return;
    const orig = project.effects.find((e) => e.id === selectedId);
    if (!orig) return;
    const dur = orig.end - orig.start;
    const newStart = Number(Math.min(project.durationSec - 0.5, orig.end + 0.2).toFixed(2));
    const newEnd = Number(Math.min(project.durationSec, newStart + dur).toFixed(2));
    const newId = `eff-${Date.now().toString(36).slice(-4)}`;
    get().mutateProject((draft) => {
      draft.effects.push({
        ...JSON.parse(JSON.stringify(orig)),
        id: newId,
        start: newStart,
        end: newEnd,
        locked: false,
      });
      draft.effects.sort((a, b) => a.start - b.start);
    });
    set({ selectedType: 'effect', selectedId: newId });
  },

  updateLayout: (id, patch) => {
    get().mutateProject((draft) => {
      const idx = draft.layouts.findIndex((l) => l.id === id);
      if (idx === -1) return;
      draft.layouts[idx] = { ...draft.layouts[idx], ...patch };
    });
  },

  addLayoutSegment: () => {
    const { currentFrame, project } = get();
    const startSec = Number((currentFrame / (project.fps || 30)).toFixed(2));
    const endSec = Number(Math.min(project.durationSec, startSec + 5).toFixed(2));
    const id = `lay-${Date.now().toString(36).slice(-4)}`;
    get().mutateProject((draft) => {
      draft.layouts.push({
        id,
        start: startSec,
        end: Math.max(startSec + 1, endSec),
        mode: 'pip-br',
        pipShape: 'circle',
        pipSize: 300,
        faceCx: 0.5,
        faceCy: 0.38,
      });
      draft.layouts.sort((a, b) => a.start - b.start);
    });
    set({ selectedType: 'layout', selectedId: id });
  },

  deleteLayoutSegment: (id) => {
    if (get().project.layouts.length <= 1) {
      get().showToast('至少保留 1 段布局运镜', 'warn');
      return;
    }
    get().mutateProject((draft) => {
      draft.layouts = draft.layouts.filter((l) => l.id !== id);
    });
    set({ selectedId: null, selectedType: null });
  },

  importCaptions: (cues) => {
    get().mutateProject((draft) => {
      draft.captions = cues;
      const maxCapEnd = cues.reduce((m, c) => Math.max(m, c.end), 0);
      if (maxCapEnd > draft.durationSec) {
        draft.durationSec = Math.ceil(maxCapEnd + 1);
      }
    });
    get().showToast(`已导入 ${cues.length} 条字幕`, 'success');
  },

  updateCaption: (id, patch) => {
    get().mutateProject((draft) => {
      const idx = draft.captions.findIndex((c) => c.id === id);
      if (idx !== -1) draft.captions[idx] = { ...draft.captions[idx], ...patch };
    });
  },

  addSfxCue: (at, sound = 'pop', options) => {
    const id = `sfx-${Date.now().toString(36).slice(-4)}`;
    const volume = options?.volume ?? 0.5;
    const label = options?.label ?? sound;
    const selectNew = options?.selectNew !== false;
    get().mutateProject((draft) => {
      draft.sfx.push({ id, at: Number(at.toFixed(2)), sound, volume, label });
      draft.sfx.sort((a, b) => a.at - b.at);
    });
    if (selectNew) {
      set({ selectedType: 'sfx', selectedId: id });
    }
  },

  updateSfxCue: (id, patch) => {
    get().mutateProject((draft) => {
      const idx = draft.sfx.findIndex((s) => s.id === id);
      if (idx !== -1) draft.sfx[idx] = { ...draft.sfx[idx], ...patch };
    });
  },

  deleteSfxCue: (id) => {
    const { selectedType, selectedId } = get();
    get().mutateProject((draft) => {
      draft.sfx = draft.sfx.filter((s) => s.id !== id);
    });
    if (selectedType === 'sfx' && selectedId === id) {
      set({ selectedId: null, selectedType: null });
    }
  },

  setTheme: (theme) => {
    get().mutateProject((draft) => {
      draft.theme = theme;
      draft.styleId = theme;
    });
  },

  setStyleId: (styleId) => {
    get().mutateProject((draft) => {
      draft.styleId = styleId;
      draft.theme = styleId;
    });
  },

  setFocusedEffectId: (focusedEffectId) => set({ focusedEffectId }),
  setFocusedMotionId: (focusedMotionId) => set({ focusedMotionId }),

  toggleProjectMotion: (motionId) => {
    get().mutateProject((draft) => {
      const styleDef = resolveStyleDef(draft.styleId || draft.theme);
      const baseList = Array.isArray(draft.motionIds)
        ? [...draft.motionIds]
        : [...(styleDef.recommendedMotions ?? [])];
      draft.motionIds = baseList.includes(motionId)
        ? baseList.filter((id) => id !== motionId)
        : [...baseList, motionId];
    });
  },

  applyStyleRecommendedMotions: (styleId) => {
    get().mutateProject((draft) => {
      const styleDef = resolveStyleDef(styleId || draft.styleId || draft.theme);
      draft.motionIds = [...(styleDef.recommendedMotions ?? [])];
    });
    get().showToast('已一键采用当前风格的推荐运镜包', 'success');
  },

  clearProjectMotions: () => {
    get().mutateProject((draft) => {
      draft.motionIds = [];
    });
  },

  setAspectRatio: (aspectRatio) => {
    get().mutateProject((draft) => {
      draft.aspectRatio = aspectRatio;
    });
  },

  toggleWishlist: (effectId) => {
    set((s) => ({
      wishlist: s.wishlist.includes(effectId)
        ? s.wishlist.filter((id) => id !== effectId)
        : [...s.wishlist, effectId],
    }));
  },

  clearWishlist: () => set({ wishlist: [] }),

  approveEffectStatus: async (effectId, status) => {
    try {
      const res = await fetch(`/api/effects/${encodeURIComponent(effectId)}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '更新状态失败', 'error');
        return;
      }
      set((s) => ({
        effectStatusOverrides: { ...s.effectStatusOverrides, [effectId]: status },
      }));
      get().showToast(
        status === 'ready'
          ? `已审核通过「${effectId}」，已同步到 AI 推荐池`
          : status === 'archived'
          ? `已标记「${effectId}」审核不通过（已移出 AI 推荐池）`
          : `已恢复「${effectId}」为待审草稿`,
        status === 'archived' ? 'warn' : 'success'
      );
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '操作失败', 'error');
    }
  },

  approveEffectsBatch: async (effectIds, status) => {
    const ids = Array.from(new Set(effectIds.filter(Boolean)));
    if (ids.length === 0) return [];
    try {
      const res = await fetch('/api/effects/batch-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '批量更新状态失败', 'error');
        return [];
      }
      const updatedIds: string[] = Array.isArray(data.updatedIds) ? data.updatedIds : ids;
      set((s) => {
        const nextOverrides = { ...s.effectStatusOverrides };
        for (const id of updatedIds) nextOverrides[id] = status;
        return { effectStatusOverrides: nextOverrides };
      });
      get().showToast(
        status === 'ready'
          ? `已批量通过入库 ${updatedIds.length} 个动效，已同步到 AI 推荐池`
          : status === 'archived'
          ? `已批量标记 ${updatedIds.length} 个动效审核不通过（已移出 AI 推荐池）`
          : `已批量恢复 ${updatedIds.length} 个动效为待审草稿`,
        status === 'archived' ? 'warn' : 'success'
      );
      return updatedIds;
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '批量操作失败', 'error');
      return [];
    }
  },

  approveMotionStatus: async (motionId, status) => {
    try {
      const res = await fetch(`/api/motions/${encodeURIComponent(motionId)}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '更新运镜状态失败', 'error');
        return;
      }
      set((s) => ({
        motionStatusOverrides: { ...s.motionStatusOverrides, [motionId]: status },
      }));
      get().showToast(
        status === 'ready'
          ? `已审核通过运镜「${motionId}」，已同步到 AI 推荐池`
          : status === 'archived'
          ? `已标记运镜「${motionId}」审核不通过（已移出 AI 推荐池）`
          : `已恢复运镜「${motionId}」为待审草稿`,
        status === 'archived' ? 'warn' : 'success'
      );
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '操作失败', 'error');
    }
  },

  approveMotionsBatch: async (motionIds, status) => {
    const ids = Array.from(new Set(motionIds.filter(Boolean)));
    if (ids.length === 0) return [];
    try {
      const res = await fetch('/api/motions/batch-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '批量更新运镜状态失败', 'error');
        return [];
      }
      const updatedIds: string[] = Array.isArray(data.updatedIds) ? data.updatedIds : ids;
      set((s) => {
        const nextOverrides = { ...s.motionStatusOverrides };
        for (const id of updatedIds) nextOverrides[id] = status;
        return { motionStatusOverrides: nextOverrides };
      });
      get().showToast(
        status === 'ready'
          ? `已批量通过入库 ${updatedIds.length} 个运镜，已同步到 AI 推荐池`
          : status === 'archived'
          ? `已批量标记 ${updatedIds.length} 个运镜审核不通过`
          : `已批量恢复 ${updatedIds.length} 个运镜为待审草稿`,
        status === 'archived' ? 'warn' : 'success'
      );
      return updatedIds;
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '批量操作失败', 'error');
      return [];
    }
  },

  approveStyleStatus: async (styleId, status) => {
    try {
      const res = await fetch(`/api/styles/${encodeURIComponent(styleId)}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '更新风格状态失败', 'error');
        return;
      }
      set((s) => ({
        styleStatusOverrides: { ...s.styleStatusOverrides, [styleId]: status },
      }));
      get().showToast(
        status === 'ready'
          ? `已审核通过风格「${styleId}」，已同步到 AI 推荐池`
          : status === 'archived'
          ? `已标记风格「${styleId}」审核不通过（已移出 AI 推荐池）`
          : `已恢复风格「${styleId}」为待审草稿`,
        status === 'archived' ? 'warn' : 'success'
      );
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '操作失败', 'error');
    }
  },

  approveStylesBatch: async (styleIds, status) => {
    const ids = Array.from(new Set(styleIds.filter(Boolean)));
    if (ids.length === 0) return [];
    try {
      const res = await fetch('/api/styles/batch-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '批量更新风格状态失败', 'error');
        return [];
      }
      const updatedIds: string[] = Array.isArray(data.updatedIds) ? data.updatedIds : ids;
      set((s) => {
        const nextOverrides = { ...s.styleStatusOverrides };
        for (const id of updatedIds) nextOverrides[id] = status;
        return { styleStatusOverrides: nextOverrides };
      });
      get().showToast(
        status === 'ready'
          ? `已批量通过入库 ${updatedIds.length} 套风格，已同步到 AI 推荐池`
          : status === 'archived'
          ? `已批量标记 ${updatedIds.length} 套风格审核不通过（已移出 AI 推荐池）`
          : `已批量恢复 ${updatedIds.length} 套风格为待审草稿`,
        status === 'archived' ? 'warn' : 'success'
      );
      return updatedIds;
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '批量操作失败', 'error');
      return [];
    }
  },

  deleteEffect: async (effectId) => {
    try {
      const res = await fetch(`/api/effects/${encodeURIComponent(effectId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '删除动效模板失败', 'error');
        return false;
      }
      set((s) => ({
        deletedEffectIds: s.deletedEffectIds.includes(effectId)
          ? s.deletedEffectIds
          : [...s.deletedEffectIds, effectId],
        wishlist: s.wishlist.filter((id) => id !== effectId),
        focusedEffectId: s.focusedEffectId === effectId ? null : s.focusedEffectId,
      }));
      get().showToast(`已删除动效模板「${effectId}」并同步动效库`, 'success');
      return true;
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '删除动效模板失败', 'error');
      return false;
    }
  },

  deleteMotion: async (motionId) => {
    try {
      const res = await fetch(`/api/motions/${encodeURIComponent(motionId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '删除运镜模板失败', 'error');
        return false;
      }
      set((s) => ({
        deletedMotionIds: s.deletedMotionIds.includes(motionId)
          ? s.deletedMotionIds
          : [...s.deletedMotionIds, motionId],
        focusedMotionId: s.focusedMotionId === motionId ? null : s.focusedMotionId,
      }));
      get().mutateProject((draft) => {
        if (Array.isArray(draft.motionIds)) {
          draft.motionIds = draft.motionIds.filter((id) => id !== motionId);
        }
      });
      get().showToast(`已删除运镜模板「${motionId}」并同步运镜库`, 'success');
      return true;
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '删除运镜模板失败', 'error');
      return false;
    }
  },

  deleteStyle: async (styleId) => {
    try {
      const res = await fetch(`/api/styles/${encodeURIComponent(styleId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '删除风格失败', 'error');
        return false;
      }
      const nextDeleted = get().deletedStyleIds.includes(styleId)
        ? get().deletedStyleIds
        : [...get().deletedStyleIds, styleId];
      set({ deletedStyleIds: nextDeleted });
      const curProj = get().project;
      if (curProj.styleId === styleId || curProj.theme === styleId) {
        const fallback = STYLES_LIST.find((st) => !nextDeleted.includes(st.id));
        if (fallback) {
          get().setStyleId(fallback.id);
        }
      }
      get().showToast(`已删除风格「${styleId}」并同步风格库`, 'success');
      return true;
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '删除风格失败', 'error');
      return false;
    }
  },

  saveCustomStyle: async (payload) => {
    try {
      const res = await fetch('/api/styles/save-as', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '保存自定义风格失败', 'error');
        return false;
      }
      get().setStyleId(data.id);
      get().showToast(`已保存新风格「${payload.name}」并同步入库`, 'success');
      return true;
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '保存风格失败', 'error');
      return false;
    }
  },

  startExport: async (renderQuality) => {
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project: get().project, renderQuality }),
      });
      const data = await res.json();
      if (!res.ok) {
        get().showToast(data.error || '启动导出失败', 'error');
        return;
      }
      set({ exportJobId: data.id });
    } catch (e) {
      get().showToast(e instanceof Error ? e.message : '导出请求失败', 'error');
    }
  },

  setExportJobId: (exportJobId) => set({ exportJobId }),
}));
