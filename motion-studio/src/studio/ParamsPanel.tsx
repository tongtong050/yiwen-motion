import React, { useRef } from 'react';
import { Copy, CopyPlus, Lock, Plus, Trash2, Unlock, Upload, Volume2 } from 'lucide-react';
import { BUILTIN_SFX_OPTIONS, resolveMediaUrl } from '../core/themes';
import type {
  ControlDef,
  EffectLayer,
  EffectMotionKind,
  LayoutMediaKind,
  LayoutMode,
  LayoutTransitionKind,
  SpeakerCameraMotion,
} from '../core/types';
import { EFFECTS_MAP } from '../effects/registry.generated';
import { STYLES_LIST } from '../styles/registry.generated';
import { useStudioStore } from './store';

let sharedPreviewAudio: HTMLAudioElement | null = null;

function playSfxPreview(sound: string, volume: number) {
  if (!sound || sound === 'none') return;
  const url =
    sound.includes('/') || sound.includes('.')
      ? resolveMediaUrl(sound, false)
      : `/sfx/${sound.replace(/\.mp3$/i, '')}.mp3`;
  if (!url) return;
  if (sharedPreviewAudio) {
    sharedPreviewAudio.pause();
    sharedPreviewAudio.currentTime = 0;
  }
  sharedPreviewAudio = new Audio(url);
  sharedPreviewAudio.volume = Math.max(0, Math.min(1, volume));
  sharedPreviewAudio.play().catch(() => {});
}

async function uploadCustomSfx(file: File): Promise<{ rel: string; name: string }> {
  const res = await fetch(`/api/media/upload-sfx?name=${encodeURIComponent(file.name)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: await file.arrayBuffer(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.rel) {
    throw new Error(data?.error || `上传失败 (HTTP ${res.status})`);
  }
  return { rel: String(data.rel), name: String(data.name || file.name) };
}

function buildSfxOptions(current: string, includeNone: boolean) {
  const base = includeNone
    ? BUILTIN_SFX_OPTIONS
    : BUILTIN_SFX_OPTIONS.filter((o) => o.value !== 'none');
  if (current && current !== 'none' && !base.some((o) => o.value === current)) {
    const shortName = current.split(/[\\/]/).pop() || current;
    return [{ label: `自定义：${shortName}`, value: current }, ...base];
  }
  return base;
}

export const ParamsPanel: React.FC = () => {
  const sfxUploadInputRef = useRef<HTMLInputElement>(null);
  const sfxUploadTargetRef = useRef<{ type: 'effect' | 'cue'; id: string } | null>(null);
  const {
    project,
    projectPath,
    selectedType,
    selectedId,
    currentFrame,
    updateEffect,
    updateLayout,
    updateCaption,
    addSfxCue,
    updateSfxCue,
    deleteSfxCue,
    deleteSelected,
    duplicateSelectedEffect,
    showToast,
  } = useStudioStore();

  const triggerSfxUpload = (type: 'effect' | 'cue', id: string) => {
    sfxUploadTargetRef.current = { type, id };
    sfxUploadInputRef.current?.click();
  };

  const handleSfxFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const target = sfxUploadTargetRef.current;
    if (!file || !target) return;
    try {
      const uploaded = await uploadCustomSfx(file);
      if (target.type === 'effect') {
        const effItem = project.effects.find((it) => it.id === target.id);
        const vol = effItem?.sfx?.volume ?? 0.5;
        updateEffect(
          target.id,
          { sfx: { enabled: true, sound: uploaded.rel, volume: vol } },
          ['sfx']
        );
        playSfxPreview(uploaded.rel, vol);
      } else {
        const cueItem = project.sfx.find((it) => it.id === target.id);
        const vol = cueItem?.volume ?? 0.5;
        updateSfxCue(target.id, { sound: uploaded.rel, label: uploaded.name });
        playSfxPreview(uploaded.rel, vol);
      }
      showToast(`已上传并应用音效：${uploaded.name}`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : '上传音效失败', 'error');
    }
  };

  const hiddenSfxInput = (
    <input
      ref={sfxUploadInputRef}
      type="file"
      accept=".mp3,.wav,.m4a,.ogg,.aac"
      style={{ display: 'none' }}
      onChange={handleSfxFileChange}
    />
  );

  const currentSec = Number((currentFrame / (project.fps || 30)).toFixed(2));

  if (!selectedType || !selectedId) {
    return (
      <aside
        style={{
          width: 320,
          background: 'var(--panel)',
          borderLeft: '1px solid var(--border)',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          color: 'var(--sub)',
          flexShrink: 0,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>未选中轨道元素</div>
        <div style={{ fontSize: 12, marginTop: 6, lineHeight: 1.5 }}>
          点击左侧列表、画布或底部时间轴中的任意卡片 / 布局段 / 字幕 / 音效，即可在此实时调参。
        </div>
      </aside>
    );
  }

  if (selectedType === 'layout') {
    const seg = project.layouts.find((l) => l.id === selectedId);
    if (!seg) return null;
    const isPip = seg.mode.startsWith('pip-');
    const isSplit = seg.mode.startsWith('split-');
    const showFaceAnchor = isPip || isSplit || seg.mode === 'fullscreen';
    const camMotion = seg.cameraMotion ?? 'none';
    return (
      <aside
        style={{
          width: 320,
          background: 'var(--panel)',
          borderLeft: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          padding: 14,
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 900, fontSize: 13 }}>布局运镜段</div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--sky)' }}>{seg.id}</div>
          </div>
          <button className="ms-btn ms-btn-danger" onClick={deleteSelected}>
            <Trash2 size={13} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>开始 (s)</label>
            <input
              type="number"
              step="0.1"
              className="ms-input"
              value={seg.start}
              onChange={(e) => updateLayout(seg.id, { start: Number(e.target.value) })}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>结束 (s)</label>
            <input
              type="number"
              step="0.1"
              className="ms-input"
              value={seg.end}
              onChange={(e) => updateLayout(seg.id, { end: Number(e.target.value) })}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>画面布局模式</label>
          <select
            className="ms-select"
            value={seg.mode}
            onChange={(e) => updateLayout(seg.id, { mode: e.target.value as LayoutMode })}
          >
            <option value="fullscreen">全屏口播 (fullscreen)</option>
            <option value="watermark">暗纹底板 / 无视频底 (watermark)</option>
            <option value="split-left">左人物分屏 40% + 右侧动效 (split-left)</option>
            <option value="split-right">右人物分屏 40% + 左侧动效 (split-right)</option>
            <option value="pip-br">录屏主画 + 右下小窗 (pip-br)</option>
            <option value="pip-bl">录屏主画 + 左下小窗 (pip-bl)</option>
            <option value="pip-tr">录屏主画 + 右上小窗 (pip-tr)</option>
            <option value="pip-tl">录屏主画 + 左上小窗 (pip-tl)</option>
            <option value="screen-only">纯录屏/素材 (screen-only)</option>
          </select>
        </div>

        {/* 人物景别与运镜 */}
        <div
          style={{
            padding: 10,
            borderRadius: 8,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sky)', letterSpacing: 0.6 }}>
            人物景别与运镜
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button
              type="button"
              className="ms-btn"
              style={{ justifyContent: 'center', fontSize: 11, padding: '4px 6px' }}
              onClick={() => updateLayout(seg.id, { cameraScale: 1, cameraOffsetX: 0 })}
            >
              中景 1.0×
            </button>
            <button
              type="button"
              className="ms-btn"
              style={{ justifyContent: 'center', fontSize: 11, padding: '4px 6px' }}
              onClick={() => updateLayout(seg.id, { cameraScale: 1.22, cameraOffsetX: 0 })}
            >
              近景特写 1.22×
            </button>
            <button
              type="button"
              className="ms-btn"
              style={{ justifyContent: 'center', fontSize: 11, padding: '4px 6px' }}
              onClick={() => updateLayout(seg.id, { cameraScale: Math.max(1.15, seg.cameraScale ?? 1.15), cameraOffsetX: -0.18 })}
            >
              左偏让位
            </button>
            <button
              type="button"
              className="ms-btn"
              style={{ justifyContent: 'center', fontSize: 11, padding: '4px 6px' }}
              onClick={() => updateLayout(seg.id, { cameraScale: Math.max(1.15, seg.cameraScale ?? 1.15), cameraOffsetX: 0.18 })}
            >
              右偏让位
            </button>
          </div>

          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>
              景别基础放大 ({(seg.cameraScale ?? 1).toFixed(2)}×)
            </label>
            <input
              type="range"
              min={1}
              max={1.5}
              step={0.02}
              value={seg.cameraScale ?? 1}
              onChange={(e) => updateLayout(seg.id, { cameraScale: Number(e.target.value) })}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>
              人物构图水平偏移 ({(seg.cameraOffsetX ?? 0).toFixed(2)})
            </label>
            <input
              type="range"
              min={-0.3}
              max={0.3}
              step={0.02}
              value={seg.cameraOffsetX ?? 0}
              onChange={(e) => updateLayout(seg.id, { cameraOffsetX: Number(e.target.value) })}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>段内人物动态运镜</label>
            <select
              className="ms-select"
              value={camMotion}
              onChange={(e) =>
                updateLayout(seg.id, { cameraMotion: e.target.value as SpeakerCameraMotion })
              }
            >
              <option value="none">静态保持 (none)</option>
              <option value="zoom-pulse">重点放大再缩小 (zoom-pulse)</option>
              <option value="push-in">缓慢推近特写 (push-in)</option>
              <option value="pull-out">缓慢拉远释放 (pull-out)</option>
              <option value="dolly-breath">柔和呼吸推拉 (dolly-breath)</option>
            </select>
          </div>

          {camMotion !== 'none' ? (
            <>
              <div>
                <label style={{ fontSize: 11, color: 'var(--sub)' }}>
                  运镜幅度 ({(seg.cameraMotionStrength ?? 1).toFixed(2)}×)
                </label>
                <input
                  type="range"
                  min={0.3}
                  max={2.0}
                  step={0.05}
                  value={seg.cameraMotionStrength ?? 1}
                  onChange={(e) =>
                    updateLayout(seg.id, { cameraMotionStrength: Number(e.target.value) })
                  }
                />
              </div>
              {camMotion === 'zoom-pulse' ? (
                <div>
                  <label style={{ fontSize: 11, color: 'var(--sub)' }}>
                    放大峰值时机 ({Math.round((seg.cameraPulsePeak ?? 0.42) * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0.15}
                    max={0.85}
                    step={0.02}
                    value={seg.cameraPulsePeak ?? 0.42}
                    onChange={(e) =>
                      updateLayout(seg.id, { cameraPulsePeak: Number(e.target.value) })
                    }
                  />
                </div>
              ) : null}
            </>
          ) : null}

          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>切入本段转场方式</label>
            <select
              className="ms-select"
              value={seg.transitionIn ?? 'auto'}
              onChange={(e) =>
                updateLayout(seg.id, { transitionIn: e.target.value as LayoutTransitionKind })
              }
            >
              <option value="auto">跟随运镜包自动判断 (auto)</option>
              <option value="smooth">平滑布局推拉 (smooth)</option>
              <option value="cut">瞬间硬切景别 (cut)</option>
              <option value="punch">弹性快切 (punch)</option>
              <option value="whip-left">整屏向左甩镜 (whip-left)</option>
              <option value="whip-right">整屏向右甩镜 (whip-right)</option>
              <option value="match-cut">同心匹配推镜 (match-cut)</option>
              <option value="rack-focus">光学移焦叠化 (rack-focus)</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>背景素材类型</label>
          <select
            className="ms-select"
            value={seg.mediaKind ?? 'screen'}
            onChange={(e) =>
              updateLayout(seg.id, { mediaKind: e.target.value as LayoutMediaKind })
            }
          >
            <option value="screen">录屏 / 实拍素材 (screen)</option>
            <option value="broll">AI B-roll 视频 (broll)</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>背景录屏 / B-roll 路径（可选）</label>
          <input
            className="ms-input"
            placeholder="例如：screen/demo.mp4 或 broll/broll-01.mp4"
            value={seg.mediaSrc ?? ''}
            onChange={(e) => updateLayout(seg.id, { mediaSrc: e.target.value })}
          />
        </div>

        {seg.mediaSrc?.trim() ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <div>
                <label style={{ fontSize: 11, color: 'var(--sub)' }}>入点偏移 (s)</label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  className="ms-input"
                  value={seg.mediaStartSec ?? 0}
                  onChange={(e) =>
                    updateLayout(seg.id, { mediaStartSec: Math.max(0, Number(e.target.value)) })
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'var(--sub)' }}>倍速</label>
                <input
                  type="number"
                  min={0.25}
                  max={2.5}
                  step="0.05"
                  className="ms-input"
                  value={seg.mediaPlaybackRate ?? 1}
                  onChange={(e) =>
                    updateLayout(seg.id, { mediaPlaybackRate: Number(e.target.value) || 1 })
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: 'var(--sub)' }}>淡入淡出 (s)</label>
                <input
                  type="number"
                  min={0}
                  max={2}
                  step="0.05"
                  className="ms-input"
                  value={seg.mediaFadeSec ?? 0}
                  onChange={(e) =>
                    updateLayout(seg.id, { mediaFadeSec: Math.max(0, Number(e.target.value)) })
                  }
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 11, color: 'var(--sub)' }}>
                底部护字压暗 ({Math.round((seg.mediaDim ?? 0) * 100)}%)
              </label>
              <input
                type="range"
                min={0}
                max={0.7}
                step={0.05}
                value={seg.mediaDim ?? 0}
                onChange={(e) => updateLayout(seg.id, { mediaDim: Number(e.target.value) })}
              />
            </div>

            <div>
              <label style={{ fontSize: 11, color: 'var(--sub)' }}>
                原声 / 氛围音量 ({Math.round((seg.mediaVolume ?? 0) * 100)}%)
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={seg.mediaVolume ?? 0}
                onChange={(e) => updateLayout(seg.id, { mediaVolume: Number(e.target.value) })}
              />
            </div>
          </>
        ) : null}

        {isPip ? (
          <>
            <div>
              <label style={{ fontSize: 11, color: 'var(--sub)' }}>画中画形状</label>
              <select
                className="ms-select"
                value={seg.pipShape ?? 'circle'}
                onChange={(e) =>
                  updateLayout(seg.id, { pipShape: e.target.value as 'circle' | 'rounded' })
                }
              >
                <option value="circle">正圆遮罩</option>
                <option value="rounded">圆角矩形 (r=28)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--sub)' }}>
                小窗大小 ({seg.pipSize ?? 300}px)
              </label>
              <input
                type="range"
                min={180}
                max={460}
                step={4}
                value={seg.pipSize ?? 300}
                onChange={(e) => updateLayout(seg.id, { pipSize: Number(e.target.value) })}
              />
            </div>
          </>
        ) : null}

        {showFaceAnchor ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label style={{ fontSize: 11, color: 'var(--sub)' }}>人脸锚点 X</label>
              <input
                type="number"
                step="0.02"
                min={0}
                max={1}
                className="ms-input"
                value={seg.faceCx ?? 0.5}
                onChange={(e) => updateLayout(seg.id, { faceCx: Number(e.target.value) })}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--sub)' }}>人脸锚点 Y</label>
              <input
                type="number"
                step="0.02"
                min={0}
                max={1}
                className="ms-input"
                value={seg.faceCy ?? 0.38}
                onChange={(e) => updateLayout(seg.id, { faceCy: Number(e.target.value) })}
              />
            </div>
          </div>
        ) : null}
      </aside>
    );
  }

  if (selectedType === 'caption') {
    const cap = project.captions.find((c) => c.id === selectedId);
    if (!cap) return null;
    return (
      <aside
        style={{
          width: 320,
          background: 'var(--panel)',
          borderLeft: '1px solid var(--border)',
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ fontWeight: 900, fontSize: 13 }}>字幕条编辑</div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--sub)' }}>
            {cap.id} · {cap.start}s - {cap.end}s
          </div>
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>中文主字幕（用 *词* 标亮）</label>
          <textarea
            className="ms-textarea"
            rows={3}
            value={cap.text}
            onChange={(e) => updateCaption(cap.id, { text: e.target.value })}
          />
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>英文副行（可选）</label>
          <textarea
            className="ms-textarea"
            rows={2}
            value={cap.en ?? ''}
            onChange={(e) => updateCaption(cap.id, { en: e.target.value })}
          />
        </div>
      </aside>
    );
  }

  if (selectedType === 'sfx') {
    const cue = project.sfx.find((s) => s.id === selectedId);
    if (!cue) return null;
    return (
      <aside
        style={{
          width: 320,
          background: 'var(--panel)',
          borderLeft: '1px solid var(--border)',
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 900, fontSize: 13 }}>独立音效点</div>
          <button className="ms-btn ms-btn-danger" onClick={deleteSelected}>
            <Trash2 size={13} />
          </button>
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>触发秒 (s)</label>
          <input
            type="number"
            step="0.05"
            className="ms-input"
            value={cue.at}
            onChange={(e) => updateSfxCue(cue.id, { at: Number(e.target.value) })}
          />
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>音效文件 / 音色</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <select
              className="ms-select"
              style={{ flex: 1, minWidth: 0 }}
              value={cue.sound}
              onChange={(e) => {
                updateSfxCue(cue.id, { sound: e.target.value });
                playSfxPreview(e.target.value, cue.volume ?? 0.5);
              }}
            >
              {buildSfxOptions(cue.sound, false).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="ms-btn"
              title="试听音效"
              onClick={() => playSfxPreview(cue.sound, cue.volume ?? 0.5)}
            >
              <Volume2 size={13} />
            </button>
            <button
              type="button"
              className="ms-btn"
              title="上传本地音频替换"
              onClick={() => triggerSfxUpload('cue', cue.id)}
            >
              <Upload size={13} />
            </button>
          </div>
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>
            音量 ({Math.round((cue.volume ?? 0.5) * 100)}%)
          </label>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.02}
            value={cue.volume ?? 0.5}
            onChange={(e) => updateSfxCue(cue.id, { volume: Number(e.target.value) })}
          />
        </div>
        {hiddenSfxInput}
      </aside>
    );
  }

  // Effect inspector
  const eff = project.effects.find((e) => e.id === selectedId);
  if (!eff) return null;
  const def = EFFECTS_MAP.get(eff.kind);
  const mergedParams = { ...(def?.defaults ?? {}), ...(eff.params ?? {}) };

  const copyContextForAi = async () => {
    const payload = {
      projectPath: projectPath ?? '(内置示例，尚未落盘)',
      currentTimeSec: currentSec,
      cardId: eff.id,
      kind: eff.kind,
      name: def?.name ?? eff.kind,
      start: eff.start,
      end: eff.end,
      layer: eff.layer ?? def?.layer ?? 'front',
      params: eff.params,
      offsetX: eff.offsetX ?? 0,
      offsetY: eff.offsetY ?? 0,
      scale: eff.scale ?? 1,
      enterMotion: eff.enterMotion ?? 'auto',
      exitMotion: eff.exitMotion ?? 'auto',
      bridgeNext: eff.bridgeNext ?? true,
    };
    const text = `请帮我修改这张动效卡（${eff.id} · ${def?.name ?? eff.kind}，当前时间 ${currentSec}s）：\n\`\`\`json\n${JSON.stringify(payload, null, 2)}\n\`\`\`\n我的修改要求：`;
    await navigator.clipboard.writeText(text);
    showToast(`已复制 ${eff.id} 的精准上下文，可直接粘贴给 AI 提出修改`, 'success');
  };

  const renderControl = (ctrl: ControlDef) => {
    const val = mergedParams[ctrl.key];
    const setVal = (next: unknown) =>
      updateEffect(eff.id, { params: { [ctrl.key]: next } }, [`params.${ctrl.key}`]);

    if (ctrl.type === 'text') {
      return (
        <input
          className="ms-input"
          disabled={eff.locked}
          value={String(val ?? '')}
          onChange={(e) => setVal(e.target.value)}
        />
      );
    }
    if (ctrl.type === 'textarea') {
      return (
        <div>
          <textarea
            className="ms-textarea"
            disabled={eff.locked}
            rows={ctrl.rows ?? 3}
            value={String(val ?? '')}
            onChange={(e) => setVal(e.target.value)}
          />
          {ctrl.help ? (
            <div style={{ fontSize: 10, color: 'var(--sub)', marginTop: 3 }}>{ctrl.help}</div>
          ) : null}
        </div>
      );
    }
    if (ctrl.type === 'select') {
      return (
        <select
          className="ms-select"
          disabled={eff.locked}
          value={String(val ?? '')}
          onChange={(e) => setVal(e.target.value)}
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
            disabled={eff.locked}
            min={ctrl.min}
            max={ctrl.max}
            step={ctrl.step}
            value={Number(val ?? ctrl.min)}
            onChange={(e) => setVal(Number(e.target.value))}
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
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            disabled={eff.locked}
            checked={Boolean(val)}
            onChange={(e) => setVal(e.target.checked)}
          />
          <span style={{ fontSize: 12, color: 'var(--sub)' }}>{val ? '开启' : '关闭'}</span>
        </label>
      );
    }
    return (
      <input
        className="ms-input"
        disabled={eff.locked}
        placeholder="相对工程目录路径（如 截图.png）"
        value={String(val ?? '')}
        onChange={(e) => setVal(e.target.value)}
      />
    );
  };

  const sfxSound = eff.sfx?.sound ?? def?.defaultSfx ?? 'none';
  const sfxEnabled = eff.sfx ? eff.sfx.enabled : sfxSound !== 'none';

  return (
    <aside
      style={{
        width: 332,
        background: 'var(--panel)',
        borderLeft: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* 头部操作栏 */}
      <div
        style={{
          padding: '12px 14px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {def?.name ?? eff.kind}
            </div>
            <div className="mono" style={{ fontSize: 10, color: 'var(--accent)' }}>
              {eff.id} · {eff.kind}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            <button
              className={`ms-btn ${eff.locked ? 'ms-btn-amber' : ''}`}
              onClick={() => updateEffect(eff.id, { locked: !eff.locked })}
              title={eff.locked ? '已锁定：AI 不会覆盖此卡' : '点击锁定：保护手调不被 AI 覆盖'}
            >
              {eff.locked ? <Lock size={13} /> : <Unlock size={13} />}
            </button>
            <button className="ms-btn" onClick={duplicateSelectedEffect} title="复制此卡">
              <CopyPlus size={13} />
            </button>
            <button
              className="ms-btn ms-btn-danger"
              disabled={eff.locked}
              onClick={deleteSelected}
              title="删除此卡"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        <button className="ms-btn" style={{ justifyContent: 'center' }} onClick={copyContextForAi}>
          <Copy size={13} /> 复制精准引用给 AI 修改
        </button>
      </div>

      {/* 表单参数区 */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* 时间与图层 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>开始 (s)</label>
            <input
              type="number"
              step="0.1"
              disabled={eff.locked}
              className="ms-input"
              value={eff.start}
              onChange={(e) =>
                updateEffect(eff.id, { start: Number(e.target.value) }, ['start'])
              }
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>结束 (s)</label>
            <input
              type="number"
              step="0.1"
              disabled={eff.locked}
              className="ms-input"
              value={eff.end}
              onChange={(e) =>
                updateEffect(eff.id, { end: Number(e.target.value) }, ['end'])
              }
            />
          </div>
        </div>

        {/* 专属 Schema 参数 */}
        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sub)', letterSpacing: 0.8, marginTop: 4 }}>
          动效内容与样式
        </div>
        {(def?.controls ?? []).map((ctrl) => (
          <div key={ctrl.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 11, color: 'var(--sub)', fontWeight: 600 }}>
              {ctrl.label}
              {eff.userTouched?.includes(`params.${ctrl.key}`) ? (
                <span style={{ color: 'var(--amber)', marginLeft: 6, fontSize: 10 }}>• 手调</span>
              ) : null}
            </label>
            {renderControl(ctrl)}
          </div>
        ))}

        {/* 位置、缩放、图层、皮肤覆盖 */}
        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sub)', letterSpacing: 0.8, marginTop: 8 }}>
          位置微调与覆盖
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>水平偏移 (px)</label>
            <input
              type="number"
              step="4"
              disabled={eff.locked}
              className="ms-input"
              value={eff.offsetX ?? 0}
              onChange={(e) =>
                updateEffect(eff.id, { offsetX: Number(e.target.value) }, ['offsetX'])
              }
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>垂直偏移 (px)</label>
            <input
              type="number"
              step="4"
              disabled={eff.locked}
              className="ms-input"
              value={eff.offsetY ?? 0}
              onChange={(e) =>
                updateEffect(eff.id, { offsetY: Number(e.target.value) }, ['offsetY'])
              }
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>
              缩放 ({(eff.scale ?? 1).toFixed(2)}×)
            </label>
            <input
              type="range"
              disabled={eff.locked}
              min={0.5}
              max={1.6}
              step={0.02}
              value={eff.scale ?? 1}
              onChange={(e) =>
                updateEffect(eff.id, { scale: Number(e.target.value) }, ['scale'])
              }
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>层级</label>
            <select
              className="ms-select"
              disabled={eff.locked}
              value={eff.layer ?? def?.layer ?? 'front'}
              onChange={(e) =>
                updateEffect(eff.id, { layer: e.target.value as EffectLayer }, ['layer'])
              }
            >
              <option value="behind">人像背后 (behind)</option>
              <option value="front">前景悬浮 (front)</option>
              <option value="fullscreen">全屏层 (fullscreen)</option>
              <option value="transition">转场层 (transition)</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ fontSize: 11, color: 'var(--sub)' }}>单卡风格覆盖</label>
          <select
            className="ms-select"
            disabled={eff.locked}
            value={eff.styleOverride ?? eff.themeOverride ?? ''}
            onChange={(e) =>
              updateEffect(
                eff.id,
                {
                  styleOverride: e.target.value || undefined,
                  themeOverride: (e.target.value || undefined) as any,
                },
                ['styleOverride', 'themeOverride']
              )
            }
          >
            <option value="">跟随全局风格</option>
            {STYLES_LIST.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
        </div>

        {/* 进出场运镜与接力 */}
        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sub)', letterSpacing: 0.8, marginTop: 8 }}>
          进出场运镜与接力
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>进场运镜</label>
            <select
              className="ms-select"
              disabled={eff.locked}
              value={eff.enterMotion ?? 'auto'}
              onChange={(e) =>
                updateEffect(
                  eff.id,
                  { enterMotion: e.target.value as EffectMotionKind },
                  ['enterMotion']
                )
              }
            >
              <option value="auto">自动匹配 (auto)</option>
              <option value="none">关闭 (none)</option>
              <option value="push-zoom">推镜聚焦 (push-zoom)</option>
              <option value="whip-left">左向甩镜 (whip-left)</option>
              <option value="whip-right">右向甩镜 (whip-right)</option>
              <option value="slide-up">上浮落定 (slide-up)</option>
              <option value="slide-left">左滑切入 (slide-left)</option>
              <option value="slide-right">右滑切入 (slide-right)</option>
              <option value="rack-focus">移焦清晰 (rack-focus)</option>
              <option value="pop-spring">预期回弹 (pop-spring)</option>
              <option value="mask-wipe">遮罩擦除 (mask-wipe)</option>
              <option value="match-cut">穿梭放大 (match-cut)</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--sub)' }}>退场运镜</label>
            <select
              className="ms-select"
              disabled={eff.locked}
              value={eff.exitMotion ?? 'auto'}
              onChange={(e) =>
                updateEffect(
                  eff.id,
                  { exitMotion: e.target.value as EffectMotionKind },
                  ['exitMotion']
                )
              }
            >
              <option value="auto">自动匹配 (auto)</option>
              <option value="none">关闭 (none)</option>
              <option value="push-zoom">推镜散去 (push-zoom)</option>
              <option value="whip-left">左向甩出 (whip-left)</option>
              <option value="whip-right">右向甩出 (whip-right)</option>
              <option value="slide-up">上收退场 (slide-up)</option>
              <option value="slide-left">左滑退出 (slide-left)</option>
              <option value="slide-right">右滑退出 (slide-right)</option>
              <option value="rack-focus">失焦淡出 (rack-focus)</option>
              <option value="pop-spring">收缩退场 (pop-spring)</option>
              <option value="mask-wipe">遮罩擦去 (mask-wipe)</option>
              <option value="match-cut">穿梭放大 (match-cut)</option>
            </select>
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            disabled={eff.locked}
            checked={eff.bridgeNext !== false}
            onChange={(e) =>
              updateEffect(eff.id, { bridgeNext: e.target.checked }, ['bridgeNext'])
            }
          />
          <span style={{ fontSize: 11, color: 'var(--sub)' }}>
            与下张卡自动同向交叠接力
          </span>
        </label>

        {/* 卡片音效管理 (入场 + 本卡区间卡点) */}
        <div
          style={{
            marginTop: 8,
            padding: 10,
            borderRadius: 8,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--amber)', letterSpacing: 0.6 }}>
            卡片音效管理 (SFX)
          </div>

          {/* ① 入场音效 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: 11, color: 'var(--sub)', fontWeight: 600 }}>
              入场音效（{eff.start.toFixed(2)}s 触发）
            </div>
            {!sfxEnabled || sfxSound === 'none' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, color: 'var(--sub)', flex: 1 }}>当前无入场音效</span>
                <button
                  type="button"
                  className="ms-btn"
                  disabled={eff.locked}
                  style={{ fontSize: 11, padding: '4px 8px' }}
                  onClick={() => {
                    updateEffect(
                      eff.id,
                      { sfx: { enabled: true, sound: 'pop', volume: eff.sfx?.volume ?? 0.5 } },
                      ['sfx']
                    );
                    playSfxPreview('pop', eff.sfx?.volume ?? 0.5);
                  }}
                >
                  <Plus size={12} /> 添加入场音效
                </button>
                <button
                  type="button"
                  className="ms-btn"
                  disabled={eff.locked}
                  style={{ fontSize: 11, padding: '4px 8px' }}
                  onClick={() => triggerSfxUpload('effect', eff.id)}
                >
                  <Upload size={12} /> 本地音频
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <select
                    className="ms-select"
                    style={{ flex: 1, minWidth: 0 }}
                    disabled={eff.locked}
                    value={sfxSound}
                    onChange={(e) => {
                      const nextSound = e.target.value;
                      const vol = eff.sfx?.volume ?? 0.5;
                      updateEffect(
                        eff.id,
                        {
                          sfx: {
                            enabled: nextSound !== 'none',
                            sound: nextSound,
                            volume: vol,
                          },
                        },
                        ['sfx']
                      );
                      if (nextSound !== 'none') playSfxPreview(nextSound, vol);
                    }}
                  >
                    {buildSfxOptions(sfxSound, true).map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="ms-btn"
                    title="试听入场音效"
                    onClick={() => playSfxPreview(sfxSound, eff.sfx?.volume ?? 0.5)}
                  >
                    <Volume2 size={13} />
                  </button>
                  <button
                    type="button"
                    className="ms-btn"
                    disabled={eff.locked}
                    title="上传本地音频替换入场音效"
                    onClick={() => triggerSfxUpload('effect', eff.id)}
                  >
                    <Upload size={13} />
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn-danger"
                    disabled={eff.locked}
                    title="删除/关闭入场音效"
                    onClick={() =>
                      updateEffect(
                        eff.id,
                        { sfx: { enabled: false, sound: 'none', volume: eff.sfx?.volume ?? 0.5 } },
                        ['sfx']
                      )
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10, color: 'var(--sub)', minWidth: 54 }}>
                    音量 {Math.round((eff.sfx?.volume ?? 0.5) * 100)}%
                  </span>
                  <input
                    type="range"
                    disabled={eff.locked}
                    min={0.05}
                    max={1}
                    step={0.02}
                    value={eff.sfx?.volume ?? 0.5}
                    onChange={(e) =>
                      updateEffect(
                        eff.id,
                        {
                          sfx: {
                            enabled: true,
                            sound: sfxSound,
                            volume: Number(e.target.value),
                          },
                        },
                        ['sfx']
                      )
                    }
                    style={{ flex: 1 }}
                  />
                </div>
              </>
            )}
          </div>

          {/* ② 本卡区间卡点音效 (project.sfx) */}
          {(() => {
            const cardCues = project.sfx
              .filter((c) => c.at >= eff.start - 0.05 && c.at <= eff.end + 0.05)
              .sort((a, b) => a.at - b.at);
            const handleAddCue = () => {
              const inRange = currentSec >= eff.start && currentSec <= eff.end;
              const targetAt = inRange ? currentSec : (eff.start + eff.end) / 2;
              addSfxCue(targetAt, 'pop', {
                volume: 0.5,
                label: `${def?.name ?? eff.id} 卡点`,
                selectNew: false,
              });
              playSfxPreview('pop', 0.5);
              showToast(`已在 ${targetAt.toFixed(2)}s 新增卡点音效`, 'success');
            };
            return (
              <div
                style={{
                  paddingTop: 8,
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11, color: 'var(--sub)', fontWeight: 600 }}>
                    本卡区间卡点（{cardCues.length}）
                  </span>
                  <button
                    type="button"
                    className="ms-btn"
                    style={{ fontSize: 10, padding: '3px 7px' }}
                    onClick={handleAddCue}
                  >
                    <Plus size={11} /> 新增卡点
                  </button>
                </div>
                {cardCues.length === 0 ? (
                  <div style={{ fontSize: 10, color: 'var(--sub)' }}>
                    此时间段内暂无额外卡点，点击右上可新增。
                  </div>
                ) : (
                  cardCues.map((cue) => (
                    <div
                      key={cue.id}
                      style={{
                        padding: 6,
                        borderRadius: 6,
                        background: 'rgba(0,0,0,0.22)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <input
                          type="number"
                          step="0.05"
                          className="ms-input mono"
                          style={{ width: 64, padding: '3px 5px', fontSize: 11 }}
                          value={cue.at}
                          onChange={(e) => updateSfxCue(cue.id, { at: Number(e.target.value) })}
                          title="触发秒 (s)"
                        />
                        <select
                          className="ms-select"
                          style={{ flex: 1, minWidth: 0, padding: '3px 4px', fontSize: 11 }}
                          value={cue.sound}
                          onChange={(e) => {
                            updateSfxCue(cue.id, { sound: e.target.value });
                            playSfxPreview(e.target.value, cue.volume ?? 0.5);
                          }}
                        >
                          {buildSfxOptions(cue.sound, false).map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="ms-btn"
                          style={{ padding: '3px 5px' }}
                          title="试听"
                          onClick={() => playSfxPreview(cue.sound, cue.volume ?? 0.5)}
                        >
                          <Volume2 size={12} />
                        </button>
                        <button
                          type="button"
                          className="ms-btn"
                          style={{ padding: '3px 5px' }}
                          title="上传本地音频替换"
                          onClick={() => triggerSfxUpload('cue', cue.id)}
                        >
                          <Upload size={12} />
                        </button>
                        <button
                          type="button"
                          className="ms-btn ms-btn-danger"
                          style={{ padding: '3px 5px' }}
                          title="删除此卡点音效"
                          onClick={() => deleteSfxCue(cue.id)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 10, color: 'var(--sub)', minWidth: 50 }}>
                          {Math.round((cue.volume ?? 0.5) * 100)}%
                        </span>
                        <input
                          type="range"
                          min={0.05}
                          max={1}
                          step={0.02}
                          value={cue.volume ?? 0.5}
                          onChange={(e) => updateSfxCue(cue.id, { volume: Number(e.target.value) })}
                          style={{ flex: 1 }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })()}
        </div>
        {hiddenSfxInput}
      </div>
    </aside>
  );
};
