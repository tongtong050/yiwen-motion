---
name: motion-reference-learner
description: 参考学习与精准入库工作流：当用户提供参考视频或参考图片时，自动抽帧拆解其中的「风格包（底纹/色板/材质/字幕/节奏）」与「动效模板（信息结构/动画语法/可调参数）」，严格按内容与视觉机制命名（严禁以视频博主、账号或频道名命名），查重去重后以 draft 状态精准入库到 motion-studio。触发词：参考学习、学习这个视频、学习这张图、拆解参考视频、扒风格和模板、参考入库、从视频提取风格和动效。
---

# Motion Reference Learner：参考视频 / 图片拆解入库

本 Skill 专门负责从用户提供的**参考视频**或**参考图片**中，反向提炼可复用的**视觉风格**与**动效模板**，并按契约精准入库到 `motion-studio/`。

---

## 核心铁律（最高优先级）

1. **严格以内容与视觉机制命名，严禁以视频博主/账号命名**：
   - 无论参考视频的文件名、水印或用户口述是否带有博主/UP主/频道/机构/栏目名，**生成的所有风格与模板 `id`、`name`、`tagline`、`summary`、`tags` 必须 100% 剥离来源账号**，只用**视觉特征 + 材质 + 运动机制 + 内容语义**命名（详见 [naming-rules.md](references/naming-rules.md)）。
   - **违规红线示例**：`zhangsan-style` / `某博主同款` / `李四风格` / `小王文字卡` ❌
   - **合规示例**：`amber-blueprint-dark`（琥珀蓝图深色风）、`kinetic-split-headline`（对撞分栏大标题）✅
2. **先查重再新建，不造重复轮子**：
   - 动手写代码前，**必须先读取**：
     - `motion-studio/style-catalog.json`
     - `motion-studio/motion-catalog.json`
     - `motion-studio/catalog.json`
   - 若参考效果在现有库里已有高度相似风格/运镜/模板（仅配色/文案不同），优先复用并在新风格的 `recommendedEffects` / `recommendedMotions` 中直接绑定现有 ID；只有运动语法、版面结构或底板材质确实属于新形态时，才新建组件。
3. **风格与模板精准绑定，不强求全通用**：
   - 不要求新风格强行适配全部 UI/数据模板；在风格 `meta.json` 中精准声明本轮拆解出的 `recommendedEffects`、`compatibleEffects` 与 `showcaseEffects` 即可。
4. **Draft 审核入库制**：
   - 所有新生成的风格与动效模板，初始 `status` **一律设为 `"draft"`**；用户在 `http://localhost:5188` 网页实时验收后自行点「通过入库」转 `"ready"`。
5. **通用默认文案（脱敏去来源）**：
   - 新模板 `defaults` 与 `controls` 默认演示文案必须改为中性通用示例（禁止直接把参考原片里的品牌名、博主口头禅、私人账号或隐私邮箱写进模板默认值）。
6. **黄金前 20 秒必精看 & 两段式加密采样**：
   - 开头 0–20 秒是吸睛核心区，视觉包装密度通常最高。任何参考视频拆解**必须优先精看片头 `0–20s` 高频图（`hook-contact-sheet.jpg` 与对应单帧）**，严禁只看中后段清晰静态信息板。
   - 在总览拼图上只要出现**运动模糊、横向/斜向拖影、密集卡片阵、快速推进或堆叠动画**，**禁止跳过或猜成普通 B-roll**，必须立即用 `--start <s1> --end <s2> --fps 3 --max-frames 36` 对该区间做二次局部加密抽帧，看清连续帧真实运动语法后再定性。
7. **参考学习直达入库验收（免中途确认）**：
   - 只要用户提出参考学习请求（如「参考学习这个视频/图」「拆解这个转场/动效」），完成抽帧拆解、查重与纯内容命名后，**默认直接以 `draft` 状态编码写入 `motion-studio`、完成门禁校验并同步到 `http://localhost:5188` 让用户网页验收，不再中途停下来询问确认**。
   - 仅当用户明确要求「只拆解不入库」「先看清单再写代码」或仅做结构问答时，才在阶段 2 暂停等待用户确认。

---

## 六阶段标准化工作流

### 阶段 0 · 素材采集与抽帧

- **若输入为静态图片（截图/海报/设计稿）**：
  - 直接用 `read_file` 查看原图；重点提炼「风格层（底色、纹理、字体、卡片材质、圆角阴影、点缀色）」与「静态版式可动效化的结构模块」。
  - 注意：静态图片无法直接观测时间轴曲线，若要同时建新动效模板，先根据结构设计合理的入场/停留/退场节奏并向用户说明。
- **若输入为参考视频 / 片段**：
  - 运行抽帧脚本（默认输出到 `.tmp/ref-learn/`；时长大于 45 秒时自动生成片头 0–20s 高频图 `hook-contact-sheet.jpg` 与精确时间戳索引 `frames-index.json`）：
    ```bash
    node .agents/skills/motion-reference-learner/scripts/extract-reference.mjs "<视频路径>" --max-frames 36
    ```
  - 若发现片头或任意片段存在高速滚动、运动模糊或密集转场，立即追加局部加密抽帧（如 2–3 fps）：
    ```bash
    node .agents/skills/motion-reference-learner/scripts/extract-reference.mjs "<视频路径>" --start 4.5 --end 12.5 --fps 3 --max-frames 30 --out .tmp/ref-learn/detail-4-12s
    ```
  - 用 `read_file` **先精看 `hook-contact-sheet.jpg` 与片头单帧**，再看全片 `contact-sheet.jpg` 和中后段关键转折帧，对照 `frames-index.json` 精判起止秒数、时值配比与层级关系。

### 阶段 1 · 三维解耦拆解

按 [decomposition-rubric.md](references/decomposition-rubric.md) 将参考素材拆成互不耦合的三层：

1. **风格层（Style Layer）**：
   - 底板颜色、网格/点阵/纸纹/光晕/扫描线背景机制；
   - 5 组核心色板（`bg` / `surface` / `ink` / `accent` / 辅色）与明暗判断（`isDark`）；
   - 卡片材质形态（`glass` / `paper` / `clipping` / `clean` / `terminal` / `brutalist`）、圆角与投影；
   - 字体体系（`fontDisplay` / `fontBody`）、运动手感（`snappy` / `smooth` / `crisp` / `punchy` + 是否漂浮 `floatingEnabled`）；
   - 底部字幕条包装（`captionStyle`）、画中画边框（`pipBorderStyle`）、默认转场（`defaultTransition`）、颗粒微粒（`grainOpacity`）与适用口播选题。
2. **运镜与运动语言层（Motion Layer）**：
   - 拆解片中反复出现的镜头调度与物理曲线（如希区考克变焦、推进聚焦、高速甩镜、挤压伸缩、蓄力过冲、错峰级联、遮罩切片、焦移切换等）；
   - 先对照 `motion-catalog.json` 复用已有经典运镜；确属全新运动机制时，提取 `motionPrompt`（MG 执行规范）、`flowPrompt`（仅镜头类填写英文词）与 `recipe`。
3. **模板层（Template / Effect Layer）**：
   - 逐一列出片中出现的可复用视觉模块（如对比柱图、动态大字、悬浮指标卡、时间线、转场）；
   - 标明每个模块的 `layer`（`behind` / `front` / `fullscreen` / `transition`）、核心运动机制、**必须写死的节奏命门**（缓动曲线/错峰比/过冲帧比）与**开放给用户的可调参数**（文案/数字/颜色/落位/媒体位）。

### 阶段 2 · 查重、纯内容命名与扫描台账

对照 `style-catalog.json`、`motion-catalog.json` 与 `catalog.json` 完成查重后，在内部确定入库映射与《全片视觉片段扫描台账》，**默认直接无缝进入阶段 3 写盘入库，并在阶段 5 最终交付中一并附上完整台账与入库清单**：

- **全片视觉片段扫描台账**：按时间轴顺序逐段列出识别到的画面机制（尤其覆盖 **0–20s 黄金片头逐镜**、或用户指定的局部时间段与核心镜头），写明起止秒数、动效机制，以及判定结果（`新建模板` / `复用现有模板` / `新建运镜` / `仅属内容素材 B-roll 舍弃` 理由）。
- **入库风格映射**：复用现有 `styleId` / 或新建 `<纯内容-style-id>`（中文名 + 一句话视觉定位 + 绑定运镜/模板池）
- **入库运镜映射**：复用现有 `motionId`（如 `whip-pan` / `stagger-cascade`）/ 或新建 `<纯内容-motion-id>`（含双轨提示词）
- **入库模板映射**：哪些直接复用现有模板（列 ID）、哪些新建 `<纯内容-effect-id>`（中文名 + 分类 + 图层 + 可调参数摘要）
- **例外暂停规则**：仅当用户明确表示「只拆解不入库」「先看方案别写代码」时，才在本阶段输出清单并暂停等待用户确认。

### 阶段 3 · 精准入库（三库写盘）

1. **写入新运镜（如有）**：
   - 严格遵循 `.agents/skills/motion-studio/references/motion-contract.md` 在 `motion-studio/src/motions/<category>/<motion-id>/` 创建 `meta.json`（`status: "draft"`）与 `index.tsx`。
2. **写入新模板（如有）**：
   - 严格遵循 `.agents/skills/motion-studio/references/effect-contract.md` 在 `motion-studio/src/effects/<category>/<effect-id>/` 创建 `meta.json`（`status: "draft"`）与 `index.tsx`。
   - 强制适配 `16:9` + `9:16` 双画幅（`useStageMetrics` + `getAnchoredBoxStyle`）、适配多套 `theme`/`cardShellStyle`、严禁 `Math.random`/`Date.now`、漂浮容器统一用纯正交 `FloatingModule`。
3. **写入新风格（如有）**：
   - 严格遵循 `.agents/skills/motion-studio/references/style-contract.md` 在 `motion-studio/src/styles/<style-id>/` 创建 `meta.json`（`status: "draft"`）。
   - 若内置 6 种动态底板（`watermark` / `paper` / `clipping` / `keynote` / `finance` / `brutalist`）不足以还原参考背景，补充编写确定性自定义背景组件 `index.tsx`（default export `React.FC<StyleBackdropProps>`，严禁在 `src/styles/` 内 import `src/effects/`）。
   - 将本轮新建与复用的模板/运镜 ID 精准写入该风格的 `recommendedEffects`、`recommendedMotions`、`compatibleEffects` 与 `showcaseEffects`（3 个代表镜头）。

### 阶段 4 · 自动化门禁校验

依次运行以下两步命令，**全部通过**才算入库成功：

1. **纯内容命名与契约检查**（把原文件名/用户口述中出现的疑似博主名传给 `--forbid` 拦截检查）：
   ```bash
   node .agents/skills/motion-reference-learner/scripts/check-content-naming.mjs --style <新styleId> --effect <新effectId1,新effectId2> --forbid "<原文件名或疑似博主词>"
   ```
2. **工程同步、类型与打包验证**：
   ```bash
   cd motion-studio && npm run sync:all && npm run typecheck && npm run build
   ```

### 阶段 5 · 网页实时验收引导

- 确认本地服务已在 `http://localhost:5188` 运行（如未运行则执行 `node motion-studio/scripts/open.mjs`）。
- 向用户汇总本轮入库结果（明确列出风格 ID、运镜 ID、模板 ID 及各自承担的复用映射），并引导：
  1. 打开 `http://localhost:5188` → 「**① 风格库**」→ 筛选「**草稿待审 Draft**」观看 8 秒实时样片，满意点「**通过入库**」转 `ready`；
  2. 切到「**② 运镜库**」→ 筛选「**草稿待审 Draft**」试看演示与双轨提示词，满意点「**通过入库**」转 `ready`；
  3. 切到「**③ 动效库**」→ 筛选「**草稿待审 Draft**」逐个试播调参，满意点「**通过入库**」转 `ready`。
