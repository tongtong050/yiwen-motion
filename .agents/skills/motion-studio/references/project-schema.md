# `motion-project.json` 数据契约 (Version 1)

每期工程独立保存在对应期数目录（如 `projects/<episode>/motion-project.json`），所有媒体路径默认相对于该 `motion-project.json` 所在目录（例如 `koubo-cut.mp4`、`screen/demo.mp4`、`rvm/seg-01.webm`）。

## 顶层结构

```json
{
  "version": 1,
  "name": "第28期 · 示例标题",
  "aspectRatio": "16:9",
  "fps": 30,
  "durationSec": 180,
  "theme": "yiwen-dark",
  "styleId": "yiwen-dark",
  "motionIds": ["push-in-focus", "whip-pan", "match-cut-zoom", "rack-focus", "anticipation-overshoot"],
  "watermarkLabel": "一文同学 ORIGINAL",
  "media": {
    "mainVideo": "koubo-cut.mp4",
    "previewMainVideo": "media/koubo-preview-720p.mp4",
    "rvmSegments": [
      { "id": "rvm-1", "start": 0.4, "end": 4.5, "src": "rvm/seg-01.webm", "sourceOffsetSec": 0 }
    ],
    "muteRanges": [
      { "start": 18.2, "end": 18.7 }
    ],
    "bgm": {
      "src": "bgm.mp3",
      "volume": 0.22,
      "duckVolume": 0.14,
      "fadeOutSec": 2.2
    }
  },
  "layouts": [
    { "id": "lay-1", "start": 0, "end": 4, "mode": "fullscreen", "faceCx": 0.5, "faceCy": 0.38 },
    { "id": "lay-broll-1", "start": 4, "end": 12, "mode": "screen-only", "mediaKind": "broll", "mediaSrc": "broll/broll-01.mp4", "mediaStartSec": 0.2, "mediaPlaybackRate": 1, "mediaFadeSec": 0.35, "mediaVolume": 0, "mediaDim": 0.3 },
    { "id": "lay-2", "start": 12, "end": 35, "mode": "pip-br", "mediaKind": "screen", "mediaSrc": "screen.mp4", "pipShape": "circle", "pipSize": 300, "pipZoom": 1.68, "showPipTag": true, "faceCx": 0.5, "faceCy": 0.38 }
  ],
  "effects": [
    {
      "id": "eff-1",
      "kind": "hud-headline",
      "start": 4.2,
      "end": 8.6,
      "layer": "front",
      "params": { "kicker": "MOVE 01", "title": "真正拉满效率的\n是*可视化协同*", "position": "left" },
      "offsetX": 0,
      "offsetY": 0,
      "scale": 1,
      "sfx": { "enabled": true, "sound": "whoosh-soft", "volume": 0.25 },
      "locked": false,
      "userTouched": [],
      "lintOff": false
    }
  ],
  "captions": [
    { "id": "cap-1", "start": 0.3, "end": 4.1, "text": "带 *关键词* 强调的中文口播字幕", "en": "OPTIONAL ENGLISH SUBTITLE" }
  ],
  "captionsStyle": { "enabled": true, "showEn": true, "fontSize": 38, "bottomMargin": 52 },
  "sfx": []
}
```

## 字段保护与增量修改约束

1. **`locked: true`**：严禁修改、删除或移动该卡片的任何字段。
2. **`userTouched: string[]`**：记录用户在编辑台手调过的字段（如 `params.title`、`offsetX`、`start`）；除非用户明确点名修改该项，否则严禁覆盖。
3. **`lintOff`**：用户在编辑台点击「忽略」写入的标记，严禁移除或强行改写对应内容。
4. **RVM 片段对齐**：`sourceOffsetSec` 表示若 `src` 是分段裁剪出的 `.webm`，保持 `0`；若 `src` 是整片同步抠像文件，则填 `seg.start`。
5. **720p 预览代理与局部静音**：`media.previewMainVideo` 仅在浏览器预览（`!isRendering`）生效，正式渲染自动回切 4K `mainVideo`；`media.muteRanges` 用于在合规自检时将个别词汇精准静音而不切断画面。
6. **圆形画中画头肩特写**：`layouts[].pipZoom`（推荐 `1.55–1.85`）配合实测 `faceCx` / `faceCy` 放大截取人物头肩，避免远景人物在圆框中过小；`showPipTag` 控制是否展示主播角标。
7. **AI B-roll / 底层媒体增强字段（`layouts[]` 可选）**：
   - `mediaKind`：`'screen'`（录屏/实拍，默认）或 `'broll'`（Google Flow 生成的 AI B-roll 视频）。
   - `mediaStartSec`：媒体入点偏移秒数（默认 `0`），用于在不断开时间轴的情况下裁掉片头过渡帧。
   - `mediaPlaybackRate`：媒体播放倍速（默认 `1`，合法范围 `0.2–4`），用于微调 B-roll 节奏适配口播槽位。
   - `mediaFadeSec`：媒体首尾淡入淡出秒数（默认 `0`；B-roll 推荐 `0.25–0.45` 柔切）。
   - `mediaVolume`：底层媒体音量（`0–1`，默认 `0` 静音；需环境氛围声时建议 `0.10–0.20`）。
   - `mediaDim`：底部护字压暗强度（`0–0.75`，默认 `0`；开启字幕的 B-roll 段推荐 `0.25–0.40`）。
8. **人物景别、镜头脉冲与两级无缝转场字段**：
   - **`motionIds`（顶层）**：本期选定的主打运镜包；运行时引擎会自动据此驱动相邻卡片同向接力及大段舞台转场（缺省取当前风格的 `recommendedMotions`，手感参数自动绑定风格的 `motionFeel`）。
   - **`layouts[]` 扩展字段**：
     - `mode` 新增 `'split-left'`（左 40% 人物分屏 + 右侧动效）与 `'split-right'`（右 40% 人物分屏 + 左侧动效）；
     - `cameraScale`（`1.0–1.5`，全屏/分屏基础景别放大倍率，围绕 `(faceCx, faceCy)` 锚点防裁头防黑边）；
     - `cameraOffsetX` / `cameraOffsetY`（`-0.3–0.3`，人物构图偏移给同屏卡片让位）；
     - `cameraMotion`：`'none'` | `'zoom-pulse'`（重点句放大再缩小） | `'push-in'`（缓推） | `'pull-out'`（缓拉） | `'dolly-breath'`（柔和呼吸推拉）；配合 `cameraMotionStrength`（`0.3–2.0`）与 `cameraPulsePeak`（`0.15–0.85`）；
     - `transitionIn`：`'auto'` | `'smooth'` | `'cut'`（瞬间硬切景别） | `'punch'`（弹性快切） | `'whip-left'` | `'whip-right'` | `'match-cut'` | `'rack-focus'`，配合 `transitionDur`（秒）；其中后四者会触发**舞台级整屏运镜转场**（字幕始终锁定，全屏/分屏人物随舞台过场，PiP 小窗保持锚点稳定）。
   - **`effects[]` 扩展字段**：
     - `enterMotion` / `exitMotion`：`'auto'`（默认，由 `motionIds` 智能匹配且与相邻卡自动建立同向交叠接力） | `'none'` | `'push-zoom'` | `'whip-left'` | `'whip-right'` | `'slide-up'` | `'slide-left'` | `'slide-right'` | `'rack-focus'` | `'pop-spring'` | `'mask-wipe'` | `'match-cut'`；
     - `motionDur`（单卡进出场运镜秒数覆盖）；`bridgeNext`（默认 `true`，设 `false` 禁用与下张卡自动交叠接力）。
