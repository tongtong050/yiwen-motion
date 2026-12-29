import React from 'react';
import {
  Clapperboard,
  Download,
  FolderOpen,
  Layers,
  LayoutGrid,
  Monitor,
  Palette,
  Redo2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { resolveStyleDef } from '../styles/registry.generated';
import { useStudioStore } from './store';

export const TopBar: React.FC = () => {
  const {
    mode,
    setMode,
    project,
    projectPath,
    isDemo,
    currentFrame,
    undoStack,
    redoStack,
    undo,
    redo,
    showSafeArea,
    setShowSafeArea,
    setAspectRatio,
    setProjectModalOpen,
    startExport,
    saving,
  } = useStudioStore();

  const fps = project.fps || 30;
  const currentSec = currentFrame / fps;
  const totalSec = project.durationSec || 30;
  const activeCount = project.effects.filter(
    (e) => currentSec >= e.start && currentSec < e.end
  ).length;

  const density =
    totalSec > 0 ? ((project.effects.length / totalSec) * 60).toFixed(1) : '0.0';

  let peak = 0;
  for (let t = 0; t <= totalSec; t += 0.5) {
    const c = project.effects.filter(
      (e) =>
        e.kind !== 'chapter-bar' &&
        e.kind !== 'side-vertical-rail' &&
        t >= e.start &&
        t < e.end
    ).length;
    if (c > peak) peak = c;
  }

  const activeStyle = resolveStyleDef(project.styleId || project.theme);

  return (
    <header
      style={{
        height: 54,
        background: 'var(--panel)',
        borderBottom: '1px solid var(--border)',
        padding: '0 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexShrink: 0,
      }}
    >
      {/* 左侧：品牌 + 模式切换 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #2dd4bf, #38bdf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0b1116',
              fontWeight: 900,
            }}
          >
            <Sparkles size={16} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 0.4 }}>Motion Studio</div>
            <div style={{ fontSize: 10, color: 'var(--sub)' }}>一文同学动效库 · 编辑台</div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            background: 'var(--bg)',
            padding: 3,
            borderRadius: 9,
            border: '1px solid var(--border)',
          }}
        >
          <button
            className="ms-btn"
            style={{
              border: 'none',
              padding: '5px 11px',
              background: mode === 'styles' ? 'var(--accent)' : 'transparent',
              color: mode === 'styles' ? '#0b1116' : 'var(--sub)',
              fontWeight: mode === 'styles' ? 800 : 600,
            }}
            onClick={() => setMode('styles')}
          >
            <Palette size={14} /> ① 风格库
          </button>
          <button
            className="ms-btn"
            style={{
              border: 'none',
              padding: '5px 11px',
              background: mode === 'motions' ? 'var(--accent)' : 'transparent',
              color: mode === 'motions' ? '#0b1116' : 'var(--sub)',
              fontWeight: mode === 'motions' ? 800 : 600,
            }}
            onClick={() => setMode('motions')}
          >
            <Clapperboard size={14} /> ② 运镜库
          </button>
          <button
            className="ms-btn"
            style={{
              border: 'none',
              padding: '5px 11px',
              background: mode === 'library' ? 'var(--accent)' : 'transparent',
              color: mode === 'library' ? '#0b1116' : 'var(--sub)',
              fontWeight: mode === 'library' ? 800 : 600,
            }}
            onClick={() => setMode('library')}
          >
            <LayoutGrid size={14} /> ③ 动效库
          </button>
          <button
            className="ms-btn"
            style={{
              border: 'none',
              padding: '5px 11px',
              background: mode === 'editor' ? 'var(--accent)' : 'transparent',
              color: mode === 'editor' ? '#0b1116' : 'var(--sub)',
              fontWeight: mode === 'editor' ? 800 : 600,
            }}
            onClick={() => setMode('editor')}
          >
            <Layers size={14} /> ④ 编辑台
          </button>
        </div>

        <button
          className="ms-btn"
          onClick={() => setMode('styles')}
          title="点击切换当前视频风格"
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: activeStyle.tokens.accent,
            }}
          />
          <span style={{ maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {activeStyle.name}
          </span>
        </button>

        <button
          className="ms-btn"
          onClick={() => setProjectModalOpen(true)}
          title={projectPath ?? '当前为内置 30s 示例工程，点击打开本地期数工程'}
        >
          <FolderOpen size={14} />
          <span style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {isDemo ? '示例工程 (只读演示)' : project.name}
          </span>
          {saving ? <span style={{ fontSize: 10, color: 'var(--accent)' }}>保存中...</span> : null}
        </button>
      </div>

      {/* 中间：仪表盘读数 */}
      {mode === 'editor' ? (
        <div
          className="mono"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontSize: 11,
            color: 'var(--sub)',
            background: 'var(--bg)',
            padding: '5px 12px',
            borderRadius: 8,
            border: '1px solid var(--border)',
          }}
        >
          <span>
            TIME <strong style={{ color: 'var(--ink)' }}>{currentSec.toFixed(1)}s</strong> / {totalSec}s
          </span>
          <span>
            CARDS <strong style={{ color: 'var(--ink)' }}>{activeCount}</strong> / {project.effects.length}
          </span>
          <span>
            DENSITY <strong style={{ color: 'var(--accent)' }}>{density}/m</strong>
          </span>
          <span>
            PEAK{' '}
            <strong style={{ color: peak > 4 ? 'var(--amber)' : 'var(--ink)' }}>
              {peak}
            </strong>
          </span>
        </div>
      ) : (
        <div style={{ fontSize: 12, color: 'var(--sub)' }}>
          {mode === 'styles'
            ? '先挑本期视频风格 → 再选运镜包与推荐模板'
            : mode === 'motions'
            ? '已联动当前风格：确认本期 3–6 种运镜包并复制双轨提示词'
            : '已联动当前风格：推荐模板置顶，点击实时试调并加入时间轴'}
        </div>
      )}

      {/* 右侧：画幅 / 安全区 / 撤销重做 / 导出 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          className="ms-btn"
          onClick={() => setAspectRatio(project.aspectRatio === '16:9' ? '9:16' : '16:9')}
          title="切换 16:9 横屏 / 9:16 竖屏"
        >
          {project.aspectRatio === '16:9' ? <Monitor size={14} /> : <Smartphone size={14} />}
          {project.aspectRatio}
        </button>

        {mode === 'editor' ? (
          <>
            <button
              className={`ms-btn ${showSafeArea ? 'ms-btn-amber' : ''}`}
              onClick={() => setShowSafeArea(!showSafeArea)}
              title="显示人物脸部与字幕安全参考线"
            >
              <ShieldCheck size={14} /> 安全区
            </button>
            <button
              className="ms-btn"
              disabled={undoStack.length === 0}
              onClick={undo}
              title="撤销 (Ctrl+Z)"
            >
              <Undo2 size={14} />
            </button>
            <button
              className="ms-btn"
              disabled={redoStack.length === 0}
              onClick={redo}
              title="重做 (Ctrl+Y)"
            >
              <Redo2 size={14} />
            </button>
            <button
              className="ms-btn ms-btn-primary"
              onClick={() => startExport('4k')}
              title="使用 Remotion CLI + GPU 硬件加速导出 4K 30fps 完整 MP4"
            >
              <Download size={14} /> 导出 4K MP4
            </button>
          </>
        ) : null}
      </div>
    </header>
  );
};
