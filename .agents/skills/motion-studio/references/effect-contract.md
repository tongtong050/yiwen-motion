# 自有动效组件开发契约（参考视频新建动效必读）

当用户提供参考视频/片段要求新建一个动效并入库时，必须严格遵守本契约：

## 1. 目录与文件结构

新建动效放在：`motion-studio/src/effects/<category>/<effect-id>/`
- `meta.json`：元信息（**新卡初始 `status` 必须为 `"draft"`**）
- `index.tsx`：导出 `effectDef`（default export + named export）

可选 `<category>`：`behind` | `title` | `data` | `structure` | `showcase` | `quote` | `transition`

## 2. `meta.json` 规范

```json
{
  "id": "my-new-effect",
  "name": "中文名称",
  "category": "data",
  "layer": "front",
  "status": "draft",
  "summary": "一句话说明视觉表现与核心用途",
  "triggers": ["适用口播语义1", "适用口播语义2"],
  "tags": ["风格标签1", "标签2"],
  "defaultDurationSec": 4.5,
  "minDurationSec": 1.8,
  "maxDurationSec": 12.0,
  "defaultSfx": "pop",
  "supportedRatios": ["16:9", "9:16"]
}
```

## 3. 代码硬性红线

1. **语境参数全开放，节奏命门写死**：
   - 文案、数字、颜色选择、落位、媒体路径、条目间隔（可选）开放为 `controls` schema 控件；
   - 缓动曲线（如 `Easing.bezier(0.16, 1, 0.3, 1)`）、弹跳过冲比、出入场质感比例保持固定常量。
2. **禁止 `Math.random()` / `Date.now()`**：所有伪随机必须用 `mulberry32(seed)` 固定种子。
3. **禁止细边框逐帧 `rotateX/Y/Z`**：漂浮容器一律使用 `FloatingModule`（纯正交 `translate3d` + `backfaceVisibility: 'hidden'`）。
4. **双画幅自适应 (`16:9` + `9:16`)**：使用 `useStageMetrics(aspectRatio)` 与 `getAnchoredBoxStyle(...)` 处理横竖屏落位，确保在 `1920×1080` 与 `1080×1920` 下均不越界、不挡底部字幕安全带。
5. **换肤兼容**：从传入 `theme`（`ThemeTokens`）与 `resolveAccentColor(theme, params.accent, accentColor)` 取色，同时兼容深色与浅色主题。
6. **入库同步**：写完文件后必须跑 `cd motion-studio && npm run sync:effects && npm run typecheck`，禁止手动修改 `registry.generated.ts` 或 `catalog.json`。
7. **禁止提前 URL 编码再传 `staticFile()`**：Remotion `staticFile` 内部会自动执行 `encodeURIComponent`；传参前只需统一把反斜杠转为 `/` 并去除前导斜杠，严禁手动提前 `encodeURIComponent(...)`，否则中文文件名会被双重编码为 `%25E5%258F...` 导致正式导出报 404。
8. **数值小数精度与长徽章防溢出**：滚数类控件应使用 `Number.isInteger()` 判断，保留 1 位小数展示（如 `23.4W+`）；徽章及卡片标签区域对较长文案（如 `>14` 字符）自适应降字号、开启 `tabular-nums` 与安全折行（`minWidth: 0; overflowWrap: 'anywhere'`）防止被裁切。
9. **通用图标用 `lucide-react`，数据曲线用 `d3-scale` / `d3-shape`**：
   - 通用语义图标（勾选、箭头、趋势、引用、罗盘、档案等）**强制优先从 `lucide-react` 引入**，禁止手写简陋 `<svg><path>`；仅品牌 Logo、定制插画剪影或复杂示意图形可手写矢量；
   - 曲线图、面积图、折线/排行榜比例尺**优先使用 `d3-scale`（`scaleLinear` / `scalePoint`）与 `d3-shape`（`line` / `area` / `curveMonotoneX`）计算路径**，再由 Remotion `interpolate` 按帧驱动揭示进度；
   - 通用数据/引文/结构卡片的 `defaults.accent` 统一设为 `'auto'`，使用 `cardShellStyle(theme, accent)` 后**严禁无条件覆盖 `border` / `boxShadow`** 破坏 `brutalist` / `clipping` / `collage` 等风格材质，且调用 `FloatingModule` 时必须传入 `theme={theme}` 遵循风格的漂浮开关；需要一拍二手工质感时使用 `stepTime(t, 12)`。
