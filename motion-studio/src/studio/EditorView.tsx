import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import {
  FileText,
  Lock,
  Move,
  Palette,
  Pause,
  Play,
  Plus,
  Sliders,
  Upload,
  Video as VideoIcon,
} from 'lucide-react';
import { parseSrt } from '../core/srt';
import { getDesignDimensions } from '../core/themes';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { STYLES_LIST, resolveStyleDef } from '../styles/registry.generated';
import { MainComposition } from '../remotion/MainComposition';
import { ExportToast } from './ExportToast';
import { LintPopover } from './LintPopover';
import { ParamsPanel } from './ParamsPanel';
import { Timeline } from './Timeline';
import { useStudioStore } from './store';

type LeftTab = 'cards' | 'captions' | 'layouts' | 'global';

export const EditorView: React.FC = () => {
  const project = useStudioStore((s) => s.project);
  const selectedType = useStudioStore((s) => s.selectedType);
  const selectedId = useStudioStore((s) => s.selectedId);
  const selectItem = useStudioStore((s) => s.selectItem);
  const setCurrentFrame = useStudioStore((s) => s.setCurrentFrame);
  const playing = useStudioStore((s) => s.playing);
  const setPlaying = useStudioStore((s) => s.setPlaying);
  const showSafeArea = useStudioStore((s) => s.showSafeArea);
  const setMode = useStudioStore((s) => s.setMode);
  const mutateProject = useStudioStore((s) => s.mutateProject);
  const updateEffect = useStudioStore((s) => s.updateEffect);
  const importCaptions = useStudioStore((s) => s.importCaptions);
  const addLayoutSegment = useStudioStore((s) => s.addLayoutSegment);
  const setStyleId = useStudioStore((s) => s.setStyleId);
  const showToast = useStudioStore((s) => s.showToast);

  const [leftTab, setLeftTab] = useState<LeftTab>('cards');
  const [dragMoveMode, setDragMoveMode] = useState(false);
  const playerRef = useRef<PlayerRef>(null);
  const srtInputRef = useRef<HTMLInputElement>(null);
  const syncingFromPlayerRef = useRef(false);
  const lastFrameSyncAtRef = useRef(0);

  const fps = project.fps || 30;
  const totalFrames = Math.max(30, Math.round((project.durationSec || 30) * fps));
  const dims = getDesignDimensions(project.aspectRatio);

  // Sync Player -> Store frame/playing (throttled during playback to avoid per-frame full-tree re-renders)
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => {
      const now = performance.now();
      const isPlayingNow = useStudioStore.getState().playing;
      if (!isPlayingNow || now - lastFrameSyncAtRef.current >= 80) {
        lastFrameSyncAtRef.current = now;
        syncingFromPlayerRef.current = true;
        setCurrentFrame(e.detail.frame);
      }
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => {
      setPlaying(false);
      syncingFromPlayerRef.current = true;
      setCurrentFrame(p.getCurrentFrame());
    };
    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    return () => {
      p.removeEventListener('frameupdate', onFrame);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
    };
  }, [setCurrentFrame, setPlaying, project.aspectRatio]);

  // Sync Store -> Player seek when scrubbed externally
  useEffect(() => {
    return useStudioStore.subscribe((state, prev) => {
      if (state.currentFrame === prev.currentFrame) return;
      const p = playerRef.current;
      if (!p) return;
      if (syncingFromPlayerRef.current) {
        syncingFromPlayerRef.current = false;
        return;
      }
      const pf = p.getCurrentFrame();
      if (Math.abs(pf - state.currentFrame) >= 1) {
        p.seekTo(state.currentFrame);
      }
    });
  }, []);

  // Sync Store -> Player play/pause
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    if (playing && !p.isPlaying()) p.play();
    if (!playing && p.isPlaying()) p.pause();
  }, [playing]);

  const handleSrtFile = async (file: File) => {
    const txt = await file.text();
    const cues = parseSrt(txt);
    if (cues.length === 0) {
      showToast('未解析到有效 SRT 字幕条目', 'error');
      return;
    }
    importCaptions(cues);
  };

  const selectedEffect =
    selectedType === 'effect'
      ? project.effects.find((e) => e.id === selectedId)
      : undefined;

  const startCanvasDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragMoveMode || !selectedEffect || selectedEffect.locked) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = dims.width / Math.max(1, rect.width);
    const scaleY = dims.height / Math.max(1, rect.height);
    const startX = e.clientX;
    const startY = e.clientY;
    const origOx = selectedEffect.offsetX ?? 0;
    const origOy = selectedEffect.offsetY ?? 0;

    const onMove = (ev: MouseEvent) => {
      const nextOx = Math.round(origOx + (ev.clientX - startX) * scaleX);
      const nextOy = Math.round(origOy + (ev.clientY - startY) * scaleY);
      updateEffect(
        selectedEffect.id,
        { offsetX: nextOx, offsetY: nextOy },
        ['offsetX', 'offsetY']
      );
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const sortedEffects = [...project.effects].sort((a, b) => a.start - b.start);
  const playerInputProps = useMemo(() => ({ project, renderQuality: '1080p' as const }), [project]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, position: 'relative' }}>
      {/* 主工作区：左栏 + 中画布 + 右属性 */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* 左栏 */}
        <aside
          style={{
            width: 292,
            background: 'var(--panel)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
          }}
        >
          {/* 4 Tab 切换 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              borderBottom: '1px solid var(--border)',
              background: 'var(--bg)',
            }}
          >
            {(
              [
                ['cards', '卡片'],
                ['captions', '字幕'],
                ['layouts', '布局'],
                ['global', '全局'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setLeftTab(id)}
                style={{
                  border: 'none',
                  padding: '9px 4px',
                  fontSize: 12,
                  fontWeight: leftTab === id ? 800 : 600,
                  background: leftTab === id ? 'var(--panel)' : 'transparent',
                  color: leftTab === id ? 'var(--accent)' : 'var(--sub)',
                  borderBottom: leftTab === id ? '2px solid var(--accent)' : '2px solid transparent',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {leftTab === 'cards' ? (
              <>
                <button
                  className="ms-btn ms-btn-primary"
                  style={{ justifyContent: 'center' }}
                  onClick={() => setMode('library')}
                >
                  <Plus size={14} /> 去动效库挑卡加入
                </button>
                {sortedEffects.map((eff) => {
                  const def = EFFECTS_MAP.get(eff.kind);
                  const isSel = selectedType === 'effect' && selectedId === eff.id;
                  return (
                    <div
                      key={eff.id}
                      onClick={() => {
                        selectItem('effect', eff.id);
                        setPlaying(false);
                        setCurrentFrame(Math.round(eff.start * fps));
                      }}
                      className={`ms-card-item ${isSel ? 'selected' : ''}`}
                      style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}>
                          {eff.locked ? <Lock size={11} color="#f5b82e" /> : null}
                          {def?.name ?? eff.kind}
                        </span>
                        <span className="mono" style={{ fontSize: 10, color: 'var(--accent)' }}>
                          {eff.start.toFixed(1)}–{eff.end.toFixed(1)}s
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--sub)' }}>
                        <span className="mono">{eff.id}</span>
                        <span>{eff.layer ?? def?.layer ?? 'front'}</span>
                      </div>
                    </div>
                  );
                })}
              </>
            ) : null}

            {leftTab === 'captions' ? (
              <>
                <input
                  ref={srtInputRef}
                  type="file"
                  accept=".srt,.txt"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleSrtFile(f);
                  }}
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleSrtFile(f);
                  }}
                  style={{
                    border: '1px dashed var(--border-strong)',
                    borderRadius: 8,
                    padding: 10,
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    alignItems: 'center',
                  }}
                >
                  <button
                    className="ms-btn"
                    onClick={() => srtInputRef.current?.click()}
                  >
                    <Upload size={13} /> 导入 SRT 字幕文件
                  </button>
                  <span style={{ fontSize: 10, color: 'var(--sub)' }}>
                    亮绿点 = 已有动效卡覆盖；暗点 = 空白段
                  </span>
                </div>

                {project.captions.map((cap) => {
                  const isSel = selectedType === 'caption' && selectedId === cap.id;
                  const covered = project.effects.some(
                    (e) =>
                      e.kind !== 'chapter-bar' &&
                      Math.min(e.end, cap.end) - Math.max(e.start, cap.start) > 0.1
                  );
                  return (
                    <div
                      key={cap.id}
                      onClick={() => {
                        selectItem('caption', cap.id);
                        setPlaying(false);
                        setCurrentFrame(Math.round(cap.start * fps));
                      }}
                      className={`ms-card-item ${isSel ? 'selected' : ''}`}
                      style={{ cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'flex-start' }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          marginTop: 5,
                          flexShrink: 0,
                          background: covered ? '#34d399' : 'rgba(255,255,255,0.16)',
                          boxShadow: covered ? '0 0 8px rgba(52,211,153,0.6)' : 'none',
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div className="mono" style={{ fontSize: 10, color: 'var(--sub)' }}>
                          {cap.start.toFixed(2)}s → {cap.end.toFixed(2)}s
                        </div>
                        <div style={{ fontSize: 12, marginTop: 2, lineHeight: 1.4 }}>
                          {cap.text.replace(/\*/g, '')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
            ) : null}

            {leftTab === 'layouts' ? (
              <>
                <button className="ms-btn ms-btn-primary" style={{ justifyContent: 'center' }} onClick={addLayoutSegment}>
                  <Plus size={14} /> 新增布局/画中画段
                </button>
                {project.layouts.map((lay) => {
                  const isSel = selectedType === 'layout' && selectedId === lay.id;
                  return (
                    <div
                      key={lay.id}
                      onClick={() => {
                        selectItem('layout', lay.id);
                        setCurrentFrame(Math.round(lay.start * fps));
                      }}
                      className={`ms-card-item ${isSel ? 'selected' : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 12 }}>
                        <span>{lay.mode}</span>
                        <span className="mono" style={{ fontSize: 10, color: 'var(--sky)' }}>
                          {lay.start.toFixed(1)}–{lay.end.toFixed(1)}s
                        </span>
                      </div>
                      {lay.mediaSrc ? (
                        <div className="mono" style={{ fontSize: 10, color: 'var(--sub)', marginTop: 4 }}>
                          背景：{lay.mediaSrc}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </>
            ) : null}

            {leftTab === 'global' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: 11, color: 'var(--sub)' }}>全局风格包（换装保留全部卡片）</label>
                    <button
                      className="ms-chip active"
                      onClick={() => setMode('styles')}
                    >
                      <Palette size={10} /> 8s 样片
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                    {STYLES_LIST.map((st) => {
                      const active = resolveStyleDef(project.styleId || project.theme).id === st.id;
                      return (
                        <button
                          key={st.id}
                          className={`ms-card-item ${active ? 'selected' : ''}`}
                          style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10 }}
                          onClick={() => setStyleId(st.id)}
                        >
                          <span
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: 5,
                              background: st.tokens.bg,
                              border: `2px solid ${st.tokens.accent}`,
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 800 }}>{st.name}</div>
                            <div style={{ fontSize: 10, color: 'var(--sub)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {st.tagline}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 11, color: 'var(--sub)' }}>工程时长 (秒)</label>
                  <input
                    type="number"
                    min={5}
                    max={1800}
                    step={0.5}
                    className="ms-input"
                    value={project.durationSec}
                    onChange={(e) =>
                      mutateProject((d) => {
                        d.durationSec = Math.max(5, Number(e.target.value));
                      })
                    }
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, color: 'var(--sub)' }}>品牌暗纹文字</label>
                  <input
                    className="ms-input"
                    value={project.watermarkLabel ?? '一文同学'}
                    onChange={(e) =>
                      mutateProject((d) => {
                        d.watermarkLabel = e.target.value;
                      })
                    }
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, color: 'var(--sub)' }}>
                    <VideoIcon size={11} style={{ verticalAlign: 'middle' }} /> 主口播视频路径 (相对期数目录)
                  </label>
                  <input
                    className="ms-input mono"
                    placeholder="如：口播粗剪.mp4（留空则纯动效模式）"
                    value={project.media.mainVideo ?? ''}
                    onChange={(e) =>
                      mutateProject((d) => {
                        d.media.mainVideo = e.target.value || undefined;
                      })
                    }
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, color: 'var(--sub)' }}>
                    <Sliders size={11} style={{ verticalAlign: 'middle' }} /> BGM 音频路径 (相对期数目录)
                  </label>
                  <input
                    className="ms-input mono"
                    placeholder="如：bgm.mp3"
                    value={project.media.bgm?.src ?? ''}
                    onChange={(e) =>
                      mutateProject((d) => {
                        const src = e.target.value.trim();
                        if (!src) {
                          d.media.bgm = undefined;
                        } else {
                          d.media.bgm = {
                            src,
                            volume: d.media.bgm?.volume ?? 0.22,
                            duckVolume: d.media.bgm?.duckVolume ?? 0.14,
                            fadeOutSec: d.media.bgm?.fadeOutSec ?? 2.2,
                          };
                        }
                      })
                    }
                  />
                </div>

                {project.media.bgm ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div>
                      <label style={{ fontSize: 10, color: 'var(--sub)' }}>
                        停顿音量 ({Math.round(project.media.bgm.volume * 100)}%)
                      </label>
                      <input
                        type="range"
                        min={0.05}
                        max={0.6}
                        step={0.02}
                        value={project.media.bgm.volume}
                        onChange={(e) =>
                          mutateProject((d) => {
                            if (d.media.bgm) d.media.bgm.volume = Number(e.target.value);
                          })
                        }
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 10, color: 'var(--sub)' }}>
                        讲话闪避 ({Math.round(project.media.bgm.duckVolume * 100)}%)
                      </label>
                      <input
                        type="range"
                        min={0.02}
                        max={0.4}
                        step={0.02}
                        value={project.media.bgm.duckVolume}
                        onChange={(e) =>
                          mutateProject((d) => {
                            if (d.media.bgm) d.media.bgm.duckVolume = Number(e.target.value);
                          })
                        }
                      />
                    </div>
                  </div>
                ) : null}

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sub)' }}>底部字幕样式</div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <input
                      type="checkbox"
                      checked={project.captionsStyle.enabled}
                      onChange={(e) =>
                        mutateProject((d) => {
                          d.captionsStyle.enabled = e.target.checked;
                        })
                      }
                    />
                    显示底部字幕条
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <input
                      type="checkbox"
                      checked={project.captionsStyle.showEn}
                      onChange={(e) =>
                        mutateProject((d) => {
                          d.captionsStyle.showEn = e.target.checked;
                        })
                      }
                    />
                    显示英文副行
                  </label>
                </div>
              </div>
            ) : null}
          </div>
        </aside>

        {/* 中央实时画布 */}
        <main
          style={{
            flex: 1,
            background: '#080a0e',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            position: 'relative',
            minWidth: 0,
            minHeight: 0,
          }}
        >
          {/* 画布工具浮条 */}
          <div
            style={{
              marginBottom: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <button
              className="ms-btn"
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? '暂停 (Space)' : '播放 (Space)'}
            </button>
            <button
              className={`ms-btn ${dragMoveMode ? 'ms-btn-primary' : ''}`}
              disabled={!selectedEffect || selectedEffect.locked}
              onClick={() => setDragMoveMode(!dragMoveMode)}
              title="开启后可在画布上直接按住拖动当前选中卡片的位置"
            >
              <Move size={14} /> {dragMoveMode ? '画布拖拽中 (点击关闭)' : '画布拖拽定位'}
            </button>
            {selectedEffect ? (
              <span className="mono" style={{ fontSize: 11, color: 'var(--sub)' }}>
                选中：{selectedEffect.id} (offset {selectedEffect.offsetX ?? 0}, {selectedEffect.offsetY ?? 0})
              </span>
            ) : null}
          </div>

          <div
            style={{
              position: 'relative',
              width: project.aspectRatio === '9:16' ? 'auto' : '100%',
              height: project.aspectRatio === '9:16' ? 'calc(100% - 46px)' : 'auto',
              maxWidth: '100%',
              maxHeight: 'calc(100% - 46px)',
              aspectRatio: project.aspectRatio === '9:16' ? '9 / 16' : '16 / 9',
              borderRadius: 10,
              overflow: 'hidden',
              border: '1px solid var(--border-strong)',
              boxShadow: '0 22px 60px rgba(0,0,0,0.65)',
              background: '#000',
            }}
          >
            <Player
              ref={playerRef}
              key={`${project.aspectRatio}-${totalFrames}`}
              component={MainComposition as unknown as React.FC<Record<string, unknown>>}
              inputProps={playerInputProps}
              durationInFrames={totalFrames}
              compositionWidth={dims.width}
              compositionHeight={dims.height}
              fps={fps}
              style={{ width: '100%', height: '100%' }}
              clickToPlay={!dragMoveMode}
            />

            {/* 画布拖拽透明层 */}
            {dragMoveMode && selectedEffect ? (
              <div
                onMouseDown={startCanvasDrag}
                style={{
                  position: 'absolute',
                  inset: 0,
                  cursor: 'move',
                  border: '2px dashed rgba(45, 212, 191, 0.7)',
                  zIndex: 15,
                }}
              />
            ) : null}

            {/* 安全区参考线 */}
            {showSafeArea ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  zIndex: 16,
                }}
              >
                {/* 外安全框 */}
                <div
                  style={{
                    position: 'absolute',
                    left: '4.5%',
                    right: '4.5%',
                    top: '8%',
                    bottom: '13%',
                    border: '1px dashed rgba(56, 189, 248, 0.45)',
                  }}
                />
                {/* 居中人脸防遮挡参照圈 */}
                <div
                  style={{
                    position: 'absolute',
                    left: '37%',
                    right: '37%',
                    top: '14%',
                    bottom: '22%',
                    borderRadius: '50%',
                    border: '1.5px dashed rgba(245, 184, 46, 0.55)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    paddingTop: 6,
                    fontSize: 10,
                    color: 'rgba(245, 184, 46, 0.8)',
                  }}
                >
                  居中人物安全区
                </div>
                {/* 底部字幕区 */}
                <div
                  style={{
                    position: 'absolute',
                    left: '8%',
                    right: '8%',
                    bottom: '3%',
                    height: '10%',
                    border: '1px dashed rgba(45, 212, 191, 0.55)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    color: 'rgba(45, 212, 191, 0.75)',
                  }}
                >
                  底部字幕安全带
                </div>
              </div>
            ) : null}
          </div>
        </main>

        {/* 右侧参数面板 */}
        <ParamsPanel />
      </div>

      {/* 底部 4 轨时间轴 */}
      <Timeline />

      {/* 浮动体检与导出进度 */}
      <LintPopover />
      <ExportToast />
    </div>
  );
};
