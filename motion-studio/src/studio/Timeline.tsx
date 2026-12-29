import React, { useRef, useState } from 'react';
import { Lock, Plus, Volume2 } from 'lucide-react';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { useStudioStore } from './store';

export const Timeline: React.FC = () => {
  const {
    project,
    currentFrame,
    setCurrentFrame,
    setPlaying,
    selectedType,
    selectedId,
    selectItem,
    updateEffect,
    updateLayout,
    addSfxCue,
  } = useStudioStore();

  const [pxPerSec, setPxPerSec] = useState(34);
  const trackScrollRef = useRef<HTMLDivElement>(null);

  const fps = project.fps || 30;
  const totalSec = Math.max(10, project.durationSec || 30);
  const totalWidth = Math.max(800, totalSec * pxPerSec);
  const playheadX = (currentFrame / fps) * pxPerSec;

  const seekAtClientX = (clientX: number) => {
    const el = trackScrollRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft;
    const sec = Math.max(0, Math.min(totalSec, x / pxPerSec));
    setPlaying(false);
    setCurrentFrame(Math.round(sec * fps));
  };

  const startDragClip = (
    e: React.MouseEvent,
    kind: 'effect' | 'layout',
    id: string,
    origStart: number,
    origEnd: number,
    mode: 'move' | 'left' | 'right',
    locked?: boolean
  ) => {
    e.stopPropagation();
    selectItem(kind, id);
    if (locked) return;

    const startX = e.clientX;
    const onMove = (ev: MouseEvent) => {
      const dxSec = (ev.clientX - startX) / pxPerSec;
      let nextStart = origStart;
      let nextEnd = origEnd;
      if (mode === 'move') {
        const dur = origEnd - origStart;
        nextStart = Math.max(0, Math.min(totalSec - dur, origStart + dxSec));
        nextEnd = nextStart + dur;
      } else if (mode === 'left') {
        nextStart = Math.max(0, Math.min(origEnd - 0.5, origStart + dxSec));
      } else {
        nextEnd = Math.min(totalSec, Math.max(origStart + 0.5, origEnd + dxSec));
      }
      nextStart = Number(nextStart.toFixed(2));
      nextEnd = Number(nextEnd.toFixed(2));
      if (kind === 'effect') {
        updateEffect(id, { start: nextStart, end: nextEnd }, ['start', 'end']);
      } else {
        updateLayout(id, { start: nextStart, end: nextEnd });
      }
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const tickStep = pxPerSec >= 40 ? 2 : 5;
  const ticks: number[] = [];
  for (let s = 0; s <= totalSec; s += tickStep) ticks.push(s);

  return (
    <div
      style={{
        height: 218,
        background: 'var(--panel)',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      {/* 时间轴工具头 */}
      <div
        style={{
          height: 32,
          padding: '0 12px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 11,
          color: 'var(--sub)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontWeight: 800, color: 'var(--ink)' }}>4 轨语义时间轴</span>
          <span>点击标尺定位 · 拖动片段调起止时间</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            className="ms-btn"
            style={{ padding: '3px 8px', fontSize: 11 }}
            onClick={() => addSfxCue(currentFrame / fps, 'pop')}
          >
            <Plus size={12} /> 在当前秒加音效
          </button>
          <span>缩放</span>
          <input
            type="range"
            min={12}
            max={80}
            value={pxPerSec}
            onChange={(e) => setPxPerSec(Number(e.target.value))}
            style={{ width: 90 }}
          />
        </div>
      </div>

      {/* 左侧轨名 + 右侧可滚动轨道 */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <div
          style={{
            width: 108,
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            fontSize: 11,
            color: 'var(--sub)',
            background: 'var(--panel)',
            flexShrink: 0,
          }}
        >
          <div style={{ height: 24, borderBottom: '1px solid var(--border)' }} />
          <div style={{ height: 36, display: 'flex', alignItems: 'center', paddingLeft: 10, borderBottom: '1px solid var(--border)' }}>
            1. 布局运镜
          </div>
          <div style={{ height: 52, display: 'flex', alignItems: 'center', paddingLeft: 10, borderBottom: '1px solid var(--border)' }}>
            2. 动效/转场
          </div>
          <div style={{ height: 34, display: 'flex', alignItems: 'center', paddingLeft: 10, borderBottom: '1px solid var(--border)' }}>
            3. 字幕
          </div>
          <div style={{ height: 34, display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
            4. 音效/BGM
          </div>
        </div>

        <div
          ref={trackScrollRef}
          style={{ flex: 1, overflowX: 'auto', overflowY: 'hidden', position: 'relative' }}
        >
          <div style={{ width: totalWidth, height: '100%', position: 'relative' }}>
            {/* 时间标尺 */}
            <div
              onMouseDown={(e) => seekAtClientX(e.clientX)}
              style={{
                height: 24,
                borderBottom: '1px solid var(--border)',
                position: 'relative',
                cursor: 'pointer',
                background: 'var(--bg)',
              }}
            >
              {ticks.map((s) => (
                <div
                  key={s}
                  className="mono"
                  style={{
                    position: 'absolute',
                    left: s * pxPerSec,
                    top: 3,
                    fontSize: 10,
                    color: 'var(--sub)',
                    borderLeft: '1px solid var(--border-strong)',
                    paddingLeft: 4,
                    height: 18,
                  }}
                >
                  {s}s
                </div>
              ))}
            </div>

            {/* 轨 1: 布局运镜 */}
            <div style={{ height: 36, position: 'relative', borderBottom: '1px solid var(--border)' }}>
              {project.layouts.map((lay) => {
                const isSel = selectedType === 'layout' && selectedId === lay.id;
                const camTags: string[] = [];
                if ((lay.cameraScale ?? 1) > 1.03) {
                  camTags.push(`${(lay.cameraScale ?? 1).toFixed(2)}×`);
                }
                if (lay.cameraMotion && lay.cameraMotion !== 'none') {
                  const mMap: Record<string, string> = {
                    'zoom-pulse': '脉冲',
                    'push-in': '推近',
                    'pull-out': '拉远',
                    'dolly-breath': '呼吸',
                  };
                  camTags.push(mMap[lay.cameraMotion] ?? lay.cameraMotion);
                }
                if (lay.transitionIn && lay.transitionIn !== 'auto' && lay.transitionIn !== 'smooth') {
                  const tMap: Record<string, string> = {
                    cut: '硬切',
                    punch: '快切',
                    'whip-left': '左甩',
                    'whip-right': '右甩',
                    'match-cut': '匹配',
                    'rack-focus': '移焦',
                  };
                  camTags.push(tMap[lay.transitionIn] ?? lay.transitionIn);
                }
                const layLabel = camTags.length > 0 ? `${lay.mode} · ${camTags.join('·')}` : lay.mode;
                return (
                  <div
                    key={lay.id}
                    onMouseDown={(e) =>
                      startDragClip(e, 'layout', lay.id, lay.start, lay.end, 'move', lay.locked)
                    }
                    style={{
                      position: 'absolute',
                      left: lay.start * pxPerSec,
                      width: Math.max(24, (lay.end - lay.start) * pxPerSec),
                      top: 5,
                      height: 26,
                      borderRadius: 6,
                      background: isSel ? 'rgba(56, 189, 248, 0.3)' : 'rgba(56, 189, 248, 0.14)',
                      border: `1px solid ${isSel ? 'var(--sky)' : 'rgba(56,189,248,0.4)'}`,
                      padding: '0 8px',
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: 11,
                      fontWeight: 700,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      cursor: 'grab',
                    }}
                    title={layLabel}
                  >
                    {layLabel}
                  </div>
                );
              })}
            </div>

            {/* 轨 2: 动效与转场 */}
            <div style={{ height: 52, position: 'relative', borderBottom: '1px solid var(--border)' }}>
              {project.effects.map((eff, i) => {
                const def = EFFECTS_MAP.get(eff.kind);
                const isSel = selectedType === 'effect' && selectedId === eff.id;
                const layer = eff.layer ?? def?.layer ?? 'front';
                const rowTop = layer === 'behind' ? 4 : layer === 'transition' ? 28 : (i % 2) * 22 + 4;
                const accent =
                  layer === 'behind'
                    ? '#f5b82e'
                    : layer === 'transition'
                    ? '#38bdf8'
                    : '#2dd4bf';
                return (
                  <div
                    key={eff.id}
                    onMouseDown={(e) =>
                      startDragClip(e, 'effect', eff.id, eff.start, eff.end, 'move', eff.locked)
                    }
                    style={{
                      position: 'absolute',
                      left: eff.start * pxPerSec,
                      width: Math.max(20, (eff.end - eff.start) * pxPerSec),
                      top: rowTop,
                      height: 21,
                      borderRadius: 5,
                      background: isSel ? `${accent}44` : `${accent}22`,
                      border: `1px solid ${isSel ? accent : `${accent}88`}`,
                      padding: '0 6px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 10,
                      fontWeight: 700,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      cursor: eff.locked ? 'not-allowed' : 'grab',
                    }}
                  >
                    {eff.locked ? <Lock size={9} /> : null}
                    <span>{def?.name ?? eff.kind}</span>
                    {layer !== 'transition' &&
                    eff.bridgeNext !== false &&
                    eff.exitMotion !== 'none' &&
                    eff.enterMotion !== 'none' ? (
                      <span style={{ opacity: 0.72, fontSize: 9 }}>⇄</span>
                    ) : null}
                    {!eff.locked ? (
                      <>
                        <div
                          onMouseDown={(e) =>
                            startDragClip(e, 'effect', eff.id, eff.start, eff.end, 'left', eff.locked)
                          }
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: 5,
                            cursor: 'ew-resize',
                          }}
                        />
                        <div
                          onMouseDown={(e) =>
                            startDragClip(e, 'effect', eff.id, eff.start, eff.end, 'right', eff.locked)
                          }
                          style={{
                            position: 'absolute',
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: 5,
                            cursor: 'ew-resize',
                          }}
                        />
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* 轨 3: 字幕 */}
            <div style={{ height: 34, position: 'relative', borderBottom: '1px solid var(--border)' }}>
              {project.captions.map((cap) => {
                const isSel = selectedType === 'caption' && selectedId === cap.id;
                return (
                  <div
                    key={cap.id}
                    onClick={() => {
                      selectItem('caption', cap.id);
                      setCurrentFrame(Math.round(cap.start * fps));
                    }}
                    style={{
                      position: 'absolute',
                      left: cap.start * pxPerSec,
                      width: Math.max(18, (cap.end - cap.start) * pxPerSec),
                      top: 5,
                      height: 24,
                      borderRadius: 5,
                      background: isSel ? 'rgba(244,246,250,0.22)' : 'rgba(255,255,255,0.08)',
                      border: `1px solid ${isSel ? '#fff' : 'var(--border)'}`,
                      padding: '0 6px',
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: 10,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                    }}
                  >
                    {cap.text.replace(/\*/g, '')}
                  </div>
                );
              })}
            </div>

            {/* 轨 4: 音效 & BGM */}
            <div style={{ height: 34, position: 'relative' }}>
              {project.media?.bgm?.src ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    width: totalWidth,
                    top: 6,
                    height: 20,
                    borderRadius: 4,
                    background: 'rgba(52, 211, 153, 0.14)',
                    border: '1px solid rgba(52, 211, 153, 0.35)',
                    paddingLeft: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 10,
                    color: '#34d399',
                  }}
                >
                  <Volume2 size={11} /> BGM · {project.media.bgm.src} (人声自动闪避)
                </div>
              ) : null}
              {project.sfx.map((cue) => {
                const isSel = selectedType === 'sfx' && selectedId === cue.id;
                return (
                  <div
                    key={cue.id}
                    onClick={() => selectItem('sfx', cue.id)}
                    style={{
                      position: 'absolute',
                      left: cue.at * pxPerSec,
                      top: 5,
                      height: 22,
                      padding: '0 6px',
                      borderRadius: 4,
                      background: isSel ? 'var(--amber)' : 'rgba(245, 184, 46, 0.25)',
                      color: isSel ? '#0b1116' : 'var(--amber)',
                      border: '1px solid rgba(245, 184, 46, 0.5)',
                      fontSize: 10,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    ♪ {cue.sound}
                  </div>
                );
              })}
            </div>

            {/* 播放红线指针 */}
            <div
              style={{
                position: 'absolute',
                left: playheadX,
                top: 0,
                bottom: 0,
                width: 2,
                background: 'var(--red)',
                pointerEvents: 'none',
                zIndex: 20,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  marginLeft: -4,
                  background: 'var(--red)',
                  transform: 'rotate(45deg)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
