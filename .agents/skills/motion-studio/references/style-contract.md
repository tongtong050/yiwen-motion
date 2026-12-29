# 风格包开发契约（参考图 / 参考视频新建风格必读）

当用户提供参考图、截图、海报或参考视频片段，要求新建一套风格入库时，必须严格遵守本契约：

## 1. 目录结构

新建风格放在：`motion-studio/src/styles/<style-id>/`
- `meta.json`（必需）：风格元数据、**`stylePrompt` 风格提示词说明**、色板与材质 token、推荐模板映射与兼容模板池，**初始 `status` 必须为 `"draft"`**。
- `index.tsx`（可选）：如果内置动态底板（`watermark` / `paper` / `clipping` / `keynote` / `finance` / `brutalist` / `collage` / `darkroom`）无法还原参考图的背景语言，可编写自定义 `BackdropComponent`（default export `React.FC<StyleBackdropProps>`）；若不写 `index.tsx`，`sync-styles.mjs` 会自动绑定 `DynamicStyleBackdrop`。

## 2. `meta.json` 标准格式

```json
{
  "id": "my-new-style",
  "name": "中文风格名",
  "tagline": "一句话视觉定位（4-12字）",
  "status": "draft",
  "summary": "详细说明色板、材质、运动节奏与适用题材",
  "stylePrompt": "风格执行提示词：写明选定该风格后的刚性执行要求（1.底板与色彩用法；2.画中画裁切与边框风格；3.动效节奏与运动质感；4.文字排版/数据口径要求；5.选卡与新建模板边界，严禁与风格不符时硬套）。",
  "signature": ["核心标志性视觉元素1", "核心标志性视觉元素2"],
  "referenceWorks": ["对标样片或经典视觉来源"],
  "avoid": ["严禁跑偏的常见反例1", "反例2"],
  "assetPrompt": "提供给 Google Flow / AI 生图使用的英文风格基调提示词（不含画面文字），确保生成素材与底板质感统一。",
  "suitableTopics": ["适用题材1", "适用题材2"],
  "tags": ["浅色/深色", "风格标签"],
  "sfxTone": "建议音效调性",
  "densityRange": "10–14 张/分钟",
  "recommendedEffects": ["hud-headline", "quote-evidence", "stat-counter"],
  "compatibleEffects": ["*"],
  "showcaseEffects": ["hud-headline", "quote-evidence", "stat-counter"],
  "tokens": {
    "id": "my-new-style",
    "name": "中文风格名",
    "description": "一句话视觉描述",
    "bg": "#101216",
    "surface": "#171B22",
    "surface2": "#202630",
    "glassBg": "rgba(18, 22, 30, 0.90)",
    "border": "rgba(255, 255, 255, 0.13)",
    "borderStrong": "rgba(255, 255, 255, 0.26)",
    "ink": "#F5F7FA",
    "sub": "#949EAE",
    "accent": "#2DD4BF",
    "cyan": "#2DD4BF",
    "sky": "#38BDF8",
    "amber": "#F5B82E",
    "coral": "#D97757",
    "green": "#34D399",
    "red": "#F87171",
    "isDark": true,
    "watermarkColor": "rgba(255, 255, 255, 0.056)",
    "gridColor": "rgba(255, 255, 255, 0.022)",
    "surfaceVariant": "glass",
    "borderRadius": 22,
    "motionFeel": "snappy",
    "floatingEnabled": true,
    "floatingAmpScale": 1,
    "captionStyle": "capsule",
    "pipBorderStyle": "glow-ring",
    "defaultTransition": "sweep",
    "backdropKind": "watermark",
    "grainOpacity": 0
  }
}
```

## 3. 红线约束

1. **禁止循环引用**：`src/styles/*` 目录下任何文件**严禁** import `src/effects/*`。
2. **禁止固定通用假设，严格遵循 `stylePrompt`**：每套风格都必须在 `meta.json` 中给出清晰的 `stylePrompt`（风格提示词说明），并在 `recommendedEffects` 与 `compatibleEffects` 里如实声明最出片的推荐卡与兼容卡池；选定风格后必须按其 `stylePrompt` 落地，若既有模板与风格提示词或内容不相符，不应强求硬套，应按当前风格新建更贴合的 `draft` 模板。
3. **100% 确定性**：自定义 `BackdropComponent` 只能使用 `useCurrentFrame()` 驱动动画，严禁 `Math.random()` 或 `Date.now()`。
4. **同步命令**：创建完毕后运行 `cd motion-studio && npm run sync:styles && npm run typecheck`。
