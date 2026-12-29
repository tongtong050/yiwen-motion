# 运镜模板开发契约（`src/motions/`）

当需要内置经典运镜，或从参考视频拆解沉淀可复用的运镜与运动语言时，必须严格遵守本契约：

## 1. 目录结构

新建运镜放在：`motion-studio/src/motions/<category>/<motion-id>/`
可用分类（`<category>`）：`camera`（镜头运镜） / `physics`（物理与缓动） / `typography`（文字与数字） / `morph`（形态与焦点）。

目录下必须包含：
- `meta.json`（必需）：运镜元数据、**双轨提示词（`motionPrompt` + 可选 `flowPrompt`）**、作用域 `applicableTo` 与参数配方 `recipe`，**参考新建初始 `status` 必须为 `"draft"`**。
- `index.tsx`（必需）：default export `MotionDef` 组件，用于「② 运镜库」Remotion Player 实时循环演示与参数试调。

## 2. `meta.json` 标准格式

```json
{
  "id": "my-motion-id",
  "name": "中文运镜名",
  "enName": "English Name",
  "category": "camera",
  "status": "draft",
  "tagline": "一句话效果定位（6-16字）",
  "summary": "详细说明镜头运动逻辑、物理曲线、视觉感受与适用场景",
  "applicableTo": ["mg", "broll"],
  "motionPrompt": "【中文运镜执行规范】写明：1.层级与缩放/位移比例；2.缓动曲线与时间配比；3.防闪烁/安全区避忌。",
  "flowPrompt": "可选：仅镜头/焦点切换类运镜填写 Google Flow 英文运镜 Prompt 片段；文字/数字/纯 MG 物理类严禁填写。",
  "recipe": "核心曲线/倍率/时长一句话配方",
  "triggers": ["适用语义1", "适用语义2"],
  "tags": ["标签1", "标签2"],
  "defaultDurationSec": 3.0,
  "supportedRatios": ["16:9", "9:16"]
}
```

## 3. 双轨作用域与红线约束

1. **禁止循环引用**：`src/motions/*` 严禁 import `src/effects/*` 或 `src/styles/*`；公共时间/物理原语统一从 `src/motions/primitives.ts` 与 `src/core/*` 引入。
2. **双轨提示词护栏**：
   - `applicableTo` 为 `["mg"]` 的文字/数字/物理曲线类运镜（如 `number-roll`、`kinetic-typography`、`easing-curves`），**严禁写入 `flowPrompt` 或交给 Google Flow AI 生成屏幕文字**（Flow 视频必须坚持 `on_screen_text: false`）。
   - `applicableTo` 包含 `"broll"` 的镜头类运镜（如 `dolly-zoom`、`push-in-focus`、`whip-pan`、`rack-focus`），可附标准英文 `flowPrompt` 直接拼接至每期 B-roll 提示词。
3. **100% 确定性**：演示组件只能使用 `useMotionTiming()` / `useCurrentFrame()` 驱动动画，严禁 `Math.random()` 或 `Date.now()`；必须支持 `16:9` 与 `9:16` 双画幅并自适应 `theme` / `accentColor`。
4. **同步与审核**：
   - 创建后运行：`cd motion-studio && npm run sync:motions && npm run typecheck`
   - 引导用户打开 `http://localhost:5188` → 「**② 运镜库**」→「**草稿待审 Draft**」试看演示并点击 **「通过入库」** 转 `"ready"`。
