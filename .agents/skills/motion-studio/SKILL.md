---
name: motion-studio
description: 自有视频风格库、运镜库、动效库三库协同、主题推荐选卡、参考视频复刻新动效与可视化编辑台协同工作流。触发词：用我的动效库、打开动效编辑台、推荐运镜、推荐动效、根据参考视频新建动效、修改 motion-project.json、Motion Studio。
---

# Motion Studio：自有动效库与可视化编辑台

本 Skill 统筹 `motion-studio/` 动效库、本地编辑台（`http://localhost:5188`）与各期 `motion-project.json` 工程。

## 四大核心工作流

### 一、新片五阶段三轮确认制作流（规划 → Flow B-roll & MG 制作 → 总装审片）

1. **阶段 0 · 自适应输入与真实时基**：
   - **已有粗剪成片 + 1:1 对齐 SRT**：直接进入第 1 轮风格推荐，确保每段与每条 B-roll 的时长计算基于真实语音秒点。
   - **仅提供未粗剪原片 + 口播文稿**：先按 `AGENTS.md` / `video-edit` 剪掉废话与停顿，导出粗剪视频与 1:1 对齐 `.srt`，再进入后续推荐。
   - 若制作纯动效展示片或产品宣传片，可不提供主口播视频（`media.mainVideo` 留空，自动启用风格专属动态底板）。
   - **4K/HEVC 预览代理**：若主口播为 4K 或 HEVC/H.265 编码，默认用 `ffmpeg` 转出轻量 `720p H.264`（`-g 15`）挂载至 `media.previewMainVideo`，网页预览零卡顿，正式导出自动无缝回切 4K `mainVideo`。

2. **第 1 轮确认 · 推荐并锁定本期风格与运镜包（点名即跳过）**：
   - 读取 `motion-studio/style-catalog.json` 与 `motion-catalog.json`，**仅允许自动推荐 `status === "ready"` 的风格与运镜**。
   - 根据本期选题与文稿调性，向用户推荐 **2–3 套最贴合的风格**（附适用理由、招牌模板、`recommendedMotions` 默认运镜组合、`stylePrompt` 摘要），并**预告 2–4 处高价值 AI B-roll 亮点段落**；提示可打开 `http://localhost:5188`「**① 风格库**」观看 8 秒样片，再进入「**② 运镜库**」勾选本期 3–6 种主打运镜。
   - **快捷跳过条件**：若用户已从网页复制「风格 + 本期运镜包」发来、或直接点名风格（如「用一文同学暗纹风」），直接锁定 `styleId` 与 `motionIds`（未指定 `motionIds` 时默认取该风格的 `recommendedMotions`）进入第 2 轮。
   - **强制遵循 `stylePrompt` 与 `motionPrompt`**：风格与运镜包锁定后，务必完整读取该风格的 `stylePrompt` 与所选运镜的 `motionPrompt` / `flowPrompt`，按 [creative-playbook.md](./references/creative-playbook.md) 与 [flow-broll-playbook.md](./references/flow-broll-playbook.md) 全片统一视觉、运动质感与 B-roll 运镜语言。

3. **第 2 轮确认 · 制作大段表与 B-roll 路线（落盘 `plan/01-segment-plan.md`）**：
   - 依据锁定风格、本期运镜包（`motionIds`）与真实 `.srt`，按 [plan-templates.md](./references/plan-templates.md) 在当前期数目录生成 `plan/01-segment-plan.md`：
     - 顶部记录锁定风格与本期运镜包；
     - 划分叙事大段（时间窗、配音锚点、画面必须新增、拟用运镜、主技术路线与拟用布局形态）；
     - 输出 **AI B-roll 推荐专题表**（推荐等级、画面增量与隐喻、替代 MG 路线、呈现形态 `screen-only` / `pip-*`）。
   - **分流铁律**：情绪氛围、故事场景、抽象比喻优先推荐 Flow B-roll；真实界面证据、官方条款原文、精确数据/代码、结构对比严禁用 AI 生视频，必须归属真实录屏或 Motion Studio 动效。
   - **快捷跳过条件**：若用户明确说明「不用 B-roll」或全片为纯软件操作/数据讲解，跳过 Flow B-roll 分支。

4. **第 3 轮确认 · 正文镜头剧本与执行清单（落盘 `plan/02-shot-script.md`）**：
   - 大段路线确认后，按 [plan-templates.md](./references/plan-templates.md) 生成 `plan/02-shot-script.md`：
     - 顶部列出「未决判断汇总」；按大段写清「看点 + 本段画面增量 + 逐句配音对照（看到什么 / 镜头与运镜怎么走 / 要你判断）」；
     - 列出 **Motion Studio 选卡与新建草稿清单**（从 `catalog.json` 挑 `ready` 卡避免重复，不符则标记新建 `draft` 并注入对应运镜 `motionPrompt` 与 `src/motions/primitives.ts` 原语；标明 RVM 需求）；
     - 若含 B-roll，列出 **Google Flow B-roll 生成清单**（对齐 `stylePrompt` 的首帧图英文 Prompt、复用镜头类运镜 `flowPrompt` 的动态英文 Prompt、目标整秒 `3–10s`、默认 `Omni 1.2 Flash` 720p+upscaled 与预计 credits、`screen-only` / `pip-*` 与 `mediaDim` 护字压暗；严禁把文字/数字类运镜传给 Flow）。
   - 经用户审阅确认本轮方案后正式开工（若用户已贴入现成选卡/提示词心愿单并要求直接出初版，可承接跳过重复确认）。

5. **阶段 4 · 单会话同步统筹制作、自检与总装审片**：
   - **Flow B-roll 两步执行（详参 [flow-broll-playbook.md](./references/flow-broll-playbook.md)）**：
     1. 先用 `flow_generate`（`type: "image"`，**0 credits**，按需设 `reference_previous: true` 锁定统一画风）批量出首帧定妆图并用 `flow_wait` 取回，**连同本批视频预计总 credits 交用户批复**；
     2. 用户批复首帧图后，以 `first_frame` 批量调用 `flow_generate`（`type: "video"`，默认 `Omni 1.2 Flash`、`720p` + 免费 `upscaled` 至 1080p、`duration: 3..10`、`max_credits: 30`、`on_screen_text: false`，单条可按清单切 `Veo 3.1 - Lite`）下载至每期 `broll/`；
     3. 下载后逐条跑 `ffprobe` 查时长/分辨率 + `ffmpeg` 抽首/中/尾 3 帧自检（查乱码文字、畸变、闪屏）；不合格条目向用户报告并提供「**单条重抽**」或「**降级改用 Motion Studio 模板**」二选一。
   - **同步推进 Motion Studio 制作与 RVM 抠像**：在等待 `flow_wait` 期间，同步编写新建 `draft` 动效卡并运行 `npm run sync:effects && npm run typecheck`，并仅截取 `layer: "behind"` 时间段跑 RVM 抠像输出透明 `.webm` 至 `rvm/`。
   - **总装与网页 1× 审片（预览免导出）**：
     - 按 [project-schema.md](./references/project-schema.md) 与 [creative-playbook.md](./references/creative-playbook.md) 第 10 节生成/更新每期 `motion-project.json`（务必写入 `motionIds`、规划人物景别/脉冲 `zoom-pulse`/分屏 `split-*` 及卡片/舞台转场；B-roll 通过 `layouts[]` 的 `mediaKind: "broll"`、`mediaFadeSec`、`mediaDim` 等字段接入）；
     - **交付前必跑校验**：`node motion-studio/scripts/lint-project.mjs <motion-project.json 路径>`，直到 **0 error**（同时关注 `no-speaker-camera-variation` / `static-fullscreen-too-long` / `hard-cut-effect-chain` / `broll-too-short` / `broll-dim-hint` / `long-visual-gap` 等提醒）；
     - **启动网页预览**：Windows 下务必使用 `BypassSandbox: true` 常驻运行（`node motion-studio/scripts/open.mjs <motion-project.json 路径>` 或独立启动 `vite --host`），实测 `/api/project` 可达后告知用户打开 `http://localhost:5188` 1× 审片与微调。
   - **正式 4K GPU 导出验证（仅在用户确认网页预览并明确要求出片时执行）**：
     - 核实 `.render-public/project` 与 `.render-public/sfx` 文件齐备后，先跑 30 帧试渲（`--gl=angle --hardware-acceleration=required --codec=h264 --log=verbose`）实证实际启用 GPU 渲染、`h264_nvenc` 编码且零 404，再渲染全片成片并做 `ffprobe` + 关键帧 `ffmpeg` 静帧视觉验收（严禁静默改用 CPU）。
     - **4K RVM、实时读盘、分片防 OOM 与 diff 告知**：正式 4K 导出须确保 `rvmSegments` 已升级为原生 4K（灰度遮罩抠 4K 原片，详见 [creative-playbook.md](./references/creative-playbook.md) 第 9 节），且**每次命令行导出前必须实时读取磁盘最新 `motion-project.json` 同步 `.render-public` 与 props 并做相等断言**，严禁覆写工作台手调参数或读取旧快照；长片在 Windows 下建议分片 GPU 渲染后无损 concat 防内存溢出，局部重渲前先核对是否波及全局字段并提示用户确认。
   - **可选期末复盘**：成片交付后，可在 `plan/02-shot-script.md` 末尾补写简短复盘，沉淀高出片率 B-roll 提示词配方，并将本期表现优秀的 `draft` 模板转 `ready` 入库。

---

### 二、根据参考视频 / 片段新建动效入库

> 若需从参考视频或图片**同时拆解风格与模板并做查重、纯内容命名门禁**，请优先调用 `.agents/skills/motion-reference-learner/SKILL.md` 统筹入库流程。

当用户给出参考视频、录屏或动画片段，要求复刻为一个自有动效时：

1. **拆解参考动效**：使用 `ffmpeg` 按关键时间点抽帧（如 5–10fps 或关键变化帧），分析它的视觉层次、入场/停留/退场节奏、可编辑文案/数字/媒体位与主题兼容方式。
2. **编写标准组件**：严格遵循 `references/effect-contract.md` 在 `motion-studio/src/effects/<category>/<id>/` 下创建 `meta.json`（**`status` 必须设为 `"draft"`**）与 `index.tsx`（导出 `effectDef`，支持 `16:9` 与 `9:16` 双画幅，遵循 3 主题换肤与 `FloatingModule` 正交漂浮规范）。
3. **同步与自检**：
   - 运行 `cd motion-studio && npm run sync:effects && npm run typecheck`
4. **引导用户验收转 `ready`**：
   - 告知用户打开 `http://localhost:5188` → 顶部切至「**动效库**」→ 点「**草稿待审 Draft**」即可实时循环播放并试调所有参数；
   - 用户确认满意后，直接在网页点 **「通过入库」**（自动转 `ready`、更新 `catalog.json` 并截生成静态封面图）。

---

### 三、自然语言增量修改（不覆盖手调）

当用户在对话窗中用自然语言要求调整某张卡、某段节奏或贴入从编辑台复制的上下文时：

1. **先读最新磁盘文件**：务必先读取当前期数目录的 `motion-project.json` 最新内容，禁止凭记忆覆盖旧版本。同时严禁为了修改单个全局字段（如替换 4K 源视频路径）而重跑全量构建脚本覆盖整份 JSON。
2. **三条硬性保护**：
   - `locked: true` 的卡片：**绝对禁止**修改、删除或移动。
   - `userTouched` 列出的字段：除非用户明确点名要改该字段，否则**严禁**改写。
   - `lintOff` 字段：用户手动忽略的体检规则，**严禁**删除或强行修正。
3. **增量写回触发热重载**：只修改用户要求变更的段落/卡片并写回 `motion-project.json`，编辑台会通过 SSE 秒级热重载画布（并自动把改前状态压入撤销栈，用户随时可按 `Ctrl+Z` 回退）。
4. **改后复检**：运行 `node motion-studio/scripts/lint-project.mjs <motion-project.json 路径>` 确认 0 error。

---

### 四、根据参考图 / 参考视频新建风格入库

> 完整参考拆解（含抽帧、风格与模板查重、禁止博主命名检查）请直接配合 `.agents/skills/motion-reference-learner/SKILL.md` 执行。

当用户给出截图、海报或参考视频，要求沉淀一套新的风格包时：

1. **提取视觉与节奏要素**：若为参考视频用 `ffmpeg` 抽帧，拆解其底色/材质纹理、字体与圆角、卡片阴影形态、强调色、字幕条样式、运动节奏与最适配的模板池。
2. **编写风格包**：严格遵循 `references/style-contract.md` 在 `motion-studio/src/styles/<style-id>/` 创建 `meta.json`（**`status` 必须设为 `"draft"`，且必须提供完整可执行的 `stylePrompt` 风格提示词说明**）及可选自定义背景组件 `index.tsx`。
3. **同步与验收**：
   - 运行 `cd motion-studio && npm run sync:styles && npm run typecheck`
   - 告知用户打开 `http://localhost:5188` → 「**① 风格库**」→「**草稿待审 Draft**」观看 8 秒综合动态样片；满意后点 **「通过入库」** 自动转 `ready` 并生成封面图。

---

### 五、根据参考视频新建运镜入库

当需要把参考视频里可复用的镜头调度、物理曲线或文字动能拆解为标准运镜模板时：

1. **拆解运动语法**：使用 `ffmpeg` 按高帧率局部抽帧（2–3fps），测算位移/缩放曲线、错峰时差、过冲比与景深变化。
2. **编写标准运镜**：严格遵循 `references/motion-contract.md` 在 `motion-studio/src/motions/<category>/<motion-id>/` 创建 `meta.json`（**`status` 必须设为 `"draft"`**，含 `motionPrompt`、可选 `flowPrompt`、`applicableTo`、`recipe`）与 `index.tsx`（实时循环演示与参数试调）。
3. **同步与验收**：
   - 运行 `cd motion-studio && npm run sync:motions && npm run typecheck`
   - 引导用户打开 `http://localhost:5188` → 「**② 运镜库**」→「**草稿待审 Draft**」试看演示与双轨提示词；满意后点击 **「通过入库」** 转 `ready`。

---

## 风格库清单（自动同步）

<!-- STYLES:AUTO-BEGIN -->
| ID | 名称 | 状态 | 风格定位 | 适用题材 | 招牌推荐模板 |
|---|---|---|---|---|---|
| `brutalist-kinetic` | 粗野动能高对比风 | `ready` | 电橙硬边 · 10px 实色硬影 · 零柔光强冲击 | 强观点口播 / 行业吐槽反转 / 快节奏短视频 / 爆款开场钩子 | `behind-kinetic-title`, `versus-split`, `punch-pill`, `blur-word-reveal`, `stat-counter` |
| `darkroom-archive-deck` | 冲印暗房底片档案风 | `ready` | 安全灯暗红 · 35mm 胶片齿孔 · 接触印样标号 | 幕后拆解 / 深度复盘 / 设计方法论 / 案例解剖 / 创作工作流 | `numbered-dual-track`, `corner-chapter-slate`, `monitor-timecode-bar`, `card-wall-whip-transition`, `quote-evidence` |
| `editorial-paper` | 极简杂志纸感风 | `ready` | 暖米纸纹 · 衬线排印 · 墨绿克制留白 | 深度观点 / 方法论拆解 / 人物故事 / 书评与长文 | `quote-evidence`, `blur-word-reveal`, `hud-headline`, `signal-rows`, `growth-curve` |
| `finance-gold` | 华尔街财经黑金风 | `ready` | 双级标尺网格 · 实时行情条 · 琥珀金涨跌数据 | 商业变现 / 财经与财报 / 增长复盘 / 数据排行榜 | `growth-curve`, `stat-counter`, `bar-compare`, `ring-metric`, `versus-split` |
| `keynote-clean` | 发布会极净光影风 | `ready` | 银白流动柔光 · 通透磨砂玻璃 · 一屏一焦点 | 新品发布 / 软件评测 / 设计系统展示 / 体验对比 | `ring-metric`, `hud-headline`, `stat-counter`, `versus-split`, `window-cam-showcase` |
| `midnight-collage` | 暗夜纸艺拼贴叙事风 | `ready` | 深海拼布夜幕 · 厚白模切贴纸 · 2.5D 撕纸视差 | 历史事件回溯 / 商业传奇故事 / 人物传记 / 深度比喻叙事 / 危机/灾难复盘 | `depth-scatter-cards`, `quote-evidence`, `stat-counter`, `blur-word-reveal`, `hud-headline` |
| `vox-clipping` | Vox 调查桌面拼贴风 | `ready` | 静态暖纸桌面 · 荧光笔扫读 · 红圈红线连证 | 热点真相拆解 / 证据链调查 / 政策/原文解读 / 行业历史溯源 / 财报与数据核查 | `vox-evidence-desk`, `quote-evidence`, `bar-compare`, `stat-counter`, `window-cam-showcase` |
| `yiwen-dark` | 一文同学科技暗纹风 | `ready` | 炭墨编辑室 · 双向滚动暗纹 · 无闪烁正交浮卡 | AI 工具教程 / 实测攻略 / 开发工作流 / 软硬件对比 | `behind-kinetic-title`, `hud-headline`, `element-float-pair`, `window-cam-showcase`, `glass-icon-stage` |
<!-- STYLES:AUTO-END -->

---

## 运镜库清单（自动同步）

<!-- MOTIONS:AUTO-BEGIN -->
| ID | 名称 | 分类 | 适用轨道 | 状态 | 参数配方 | 适用口播语义 |
|---|---|---|---|---|---|---|
| `card-handoff-relay` | 卡片同向接力 (Card Handoff Relay) | camera | `mg`, `transition` | `ready` | overlap 0.38s · whip / match-cut / rack-focus · auto-pair · 3.0s | 连续多张卡片衔接 / 消除 PPT 翻页停顿感 / 节奏加速推演 / 信息密集段落承接 |
| `dolly-zoom` | 希区考克变焦 (Dolly Zoom / Vertigo) | camera | `mg`, `broll` | `ready` | 远景 scale 1.0→1.72 + 前景反向 1.0→0.86 · Smooth S-Curve · 2.5s–3.5s | 惊愕反转 / 危机预警 / 算力失控 / 封号风险 / 顿悟瞬间 |
| `parallax-orbit` | 多景深视差环绕 (Parallax & 2.5D Orbit) | camera | `mg`, `broll` | `ready` | 远景 0.35× · 中景 1.0× · 前景 1.65× 纯正交错位 · 3.6s | 功能矩阵展示 / 产品特性巡礼 / 空间层级拆解 / 工具生态总览 |
| `push-in-focus` | 推进聚焦 (Push-In / Ken Burns) | camera | `mg`, `broll` | `ready` | zoom 1.0→1.28 · transformOrigin(focusX,focusY) · Smooth · 3.5s | 展示界面证据 / 条文细节聚焦 / 情绪沉浸递进 / 静帧截图活化 |
| `speaker-zoom-pulse` | 重点脉冲缩放 (Speaker Zoom Pulse) | camera | `mg`, `broll` | `ready` | zoom 1.0→1.24→1.0 · ExpoOut+Smooth · peak 42% · 3.2s | 口播核心金句 / 观点反转强调 / 消除长全屏呆板感 / 人物情绪重音 |
| `split-frame-reframe` | 分屏景别切镜 (Split-Frame Reframe) | camera | `mg`, `transition` | `ready` | fullscreen(1.0×) ↔ split-40%(1.18×) ↔ closeup(1.22×) · 3.6s | 左右双翼对比讲解 / 保留大人物同框看录屏 / 打破角落小圆球单调感 / 重点句景别切换 |
| `whip-pan` | 高速甩镜 (Whip Pan) | camera | `mg`, `broll`, `transition` | `ready` | Expo-In(48%) → 速度峰值切场 → Expo-Out 刹停 · 0.6s–1.6s | 章节切换 / 话题大转折 / 节奏提速 / 前后方案对比切换 |
| `match-cut-zoom` | 匹配剪辑穿梭 (Match Cut / Seamless Zoom) | morph | `mg`, `broll`, `transition` | `ready` | 同心锚点 scale(1→3.4) 交叠接力 → scale(0.42→1.0) · 2.4s | 进入实操演示 / 从概念穿入界面 / 一镜到底章节转场 / 工作流连贯推进 |
| `rack-focus` | 焦移虚实切换 (Rack Focus) | morph | `mg`, `broll` | `ready` | 前景 blur(0→10px) + 背景 blur(10→0px) · Smooth S-Curve · 3.0s | 表象切入本质 / 前后证据交替 / 弹出补充说明 / 主副视角切换 |
| `shape-morph` | 形状变形 (Shape Morphing) | morph | `mg` | `ready` | 32点等长轮廓插值 · 圆形⇄圆角框⇄菱形⇄星芒 · Back-Out · 3.4s | 产品能力蜕变 / 同一核心多种形态 / 状态升级切换 / 发布会极简图形 |
| `anticipation-overshoot` | 蓄力与过冲 (Anticipation & Overshoot) | physics | `mg` | `ready` | 反向蓄力(-14%) → 爆发过冲(+10%) → 阻尼回正 · 2.6s | 功能上线发布 / 二选一PK出场 / 强结论抛出 / 重磅按钮高亮 |
| `easing-curves` | 经典缓动曲线图谱 (Easing Curves (Expo / Spring / Anticipate)) | physics | `mg` | `ready` | Expo-Out (0.16,1,0.3,1) · Back-Out (0.34,1.56,0.64,1) · 入0.36s/出0.28s | 建立高级运动质感 / 杂志风克制入场 / 产品发布丝滑过渡 / 组件物理阻尼规范 |
| `squash-stretch` | 挤压与伸缩 (Squash & Stretch) | physics | `mg` | `ready` | scaleX * scaleY = 1 · transformOrigin: bottom · 阻尼衰减 cos · 2.4s | 图标砸落入场 / 潮牌弹窗弹跳 / 关键结论重击 / 实体手感强调 |
| `stagger-cascade` | 错峰级联波浪 (Stagger Cascade) | physics | `mg` | `ready` | stagger 75ms/项 · itemDur 0.38s · Expo-Out · translateY(26→0) | 多要点列举 / 工具清单展示 / 术语对照表 / 多卡片矩阵出场 |
| `kinetic-typography` | 动能排版 (Kinetic Typography) | typography | `mg` | `ready` | 2–4 词卡点切片 · Snap-Out 缩放砸落 · 关键词反白块 · 2.8s | 黄金前7秒钩子 / 强观点暴击 / 金句强调 / 口播反转点 |
| `mask-reveal-wipe` | 遮罩切片揭示 (Mask Reveal / Track Matte) | typography | `mg` | `ready` | overflow:hidden + translate 105%→0 · 中轴线先行 · Expo-Out · 2.6s | 章节标题引入 / 极简观点出场 / 引用原文揭示 / 杂志/科技感字卡 |
| `number-roll` | 数字跳动与滚动计数 (Number Roll / Odometer) | typography | `mg` | `ready` | tabular-nums · Expo-Out 急刹定格 · 落定 1.06× 脉冲 · 2.8s | 数据实证 / 提速倍率 / 收入/播放量里程碑 / 额度消耗对比 |
<!-- MOTIONS:AUTO-END -->

---

## 动效库清单（自动同步）

<!-- EFFECTS:AUTO-BEGIN -->
| ID | 名称 | 分类 | 图层 | 状态 | 适用口播语义 | 可调参数 |
|---|---|---|---|---|---|---|
| `behind-kinetic-title` | 背后环绕大字 | behind | `behind` | `ready` | 开场钩子 / 核心转折 / 总结升华 / 情绪重音 | `leftWord`, `rightWord`, `subLabel`, `accentLeft`, `accentRight`, `fontSize`, `shake` |
| `brand-watermark-bg` | 动态品牌暗纹底板 | behind | `behind` | `ready` | 无口播纯动效底 / RVM人物全屏底板 / 品牌视觉基调 | `brandText`, `tagText`, `speed`, `watermarkOpacity`, `showGrid` |
| `hand-burst-commands` | 摊手命令 3D 爆散（背后穿插） | behind | `behind` | `ready` | 双手摊开强调别用某命令 / 多条高危配置集中散落 / 动作卡点震撼爆发 | `burstAtSec`, `items`, `accent`, `secondaryAccent` |
| `bar-compare` | 前后对比柱状图 | data | `front` | `ready` | 前后变化 / 涨幅翻倍 / 降本增效 / 新旧指标对比 | `kicker`, `title`, `aLabel`, `aValue`, `bLabel`, `bValue`, `unit`, `sticker`, `position`, `accent` |
| `growth-curve` | 增长趋势曲线 | data | `front` | `ready` | 增长趋势 / 复利积累 / 曲线上涨 / 多阶段数值走势 | `kicker`, `title`, `points`, `unit`, `caption`, `position`, `accent` |
| `metric-tag-cloud` | 巨字指标环绕标签云 | data | `front` | `ready` | 上百种风格/模型数量冲击 / 能力集合规模展示 / 分类图鉴总览 / 大基数与子标签同时呈现 | `targetNumber`, `unit`, `subtitle`, `tags`, `seed`, `position`, `accent` |
| `numbered-dual-track` | 编号工作台双路径进度对比 | data | `front` | `ready` | 传统摸索与工具加速对比 / 沉淀周期缩短对比 / 效率提升前后反差 / 方法论路径对比 | `kicker`, `cardNo`, `badgeText`, `slowLabel`, `slowTicks`, `fastLabel`, `position`, `accent` |
| `quota-drain-meter` | 4× 额度漏水极速燃耗仪 | data | `front` | `ready` | 额度按4倍扣除 / 十几分钟见底 / 算力或额度漏水警告 / 速率对比警示 | `kicker`, `title`, `normalLabel`, `normalTime`, `burnLabel`, `burnTime`, `multiplier`, `position`, `accent` |
| `ring-metric` | 占比圆环指标 | data | `front` | `ready` | 百分比占比 / 达成率 / 转化率 / 省时比例 | `kicker`, `value`, `max`, `unit`, `label`, `note`, `position`, `accent` |
| `stat-counter` | 巨号滚动数字实证 | data | `front` | `ready` | 关键数字 / 提速倍率 / 粉丝/收入里程碑 / 金额对比 | `kicker`, `value`, `decimals`, `prefix`, `suffix`, `label`, `source`, `position`, `accent` |
| `policy-callout-card` | 官方条款高亮补充卡 | quote | `front` | `ready` | 字幕未提及的官方原话 / 计费与封号条款补充说明 / 适用范围与路径明细 | `kicker`, `badgeText`, `body`, `tags`, `position`, `accent` |
| `quote-evidence` | 毛玻璃金句引用卡 | quote | `front` | `ready` | 引用官方原文 / 嘉宾原话 / 报告结论引用 / 结尾核心金句 | `quote`, `author`, `position`, `accent` |
| `rule-code-terminal` | 暗色代码规则终端打字卡 | quote | `front` | `ready` | 写进全局规则 / 提示词模板展示 / 配置代码复制保存 / 终端指令说明 | `filename`, `badgeText`, `codeLines`, `footerStatus`, `position`, `accent` |
| `vox-evidence-desk` | Vox 调查桌面剪报高亮台 | quote | `front` | `ready` | 引述新闻原文 / 证据链对比 / 划重点原话 / 调查报告数字实锤 / 历史档案时间线 | `tagLabel`, `headline`, `beforeText`, `highlightPhrase`, `afterText`, `circledMetric`, `metricCaption`, `source`, `photoSrc`, `photoCaption` |
| `brand-perks-showcase` | 全家桶三大品牌矢量破框舞台 | showcase | `front` | `ready` | 全家桶 / YouTube会员 / Google Home / 5TB云盘 / brand perks | `headerTitle`, `perk1AtSec`, `perk2AtSec`, `perk3AtSec`, `totalAtSec`, `totalLabel`, `accent` |
| `cinema-strip-opener` | 第二库电影胶片三轨展开开头 | showcase | `front` | `ready` | 全能创作间 / 第二库开头 / 三合一工作流 / cinema strip | `partTitle`, `monthlyValue`, `track1AtSec`, `track2AtSec`, `track3AtSec`, `unifyAtSec`, `accent` |
| `cylinder-gallery-carousel` | 3D 弧形环幕画廊转盘 | showcase | `front` | `ready` | 大量视觉风格图鉴轮播展示 / 环形画廊空间陈列 / 片头快速切换风格样本 / 多图对比环幕展台 | `rows`, `cardCount`, `speed`, `motionTrails`, `cardTitles`, `cardImages`, `overlayKicker`, `overlayTitle`, `overlaySubtitle`, `accent` |
| `depth-scatter-cards` | 多景深随机散落卡片阵 | showcase | `front` | `ready` | 运动白模与动作骨架展示 / 零散灵感到结构聚集 / 多组件散落景深演示 / 分镜卡片与界面群组快闪 | `cardStyle`, `cardCount`, `seed`, `parallaxIntensity`, `motionTrails`, `cardTitles`, `cardImages`, `overlayKicker`, `overlayTitle`, `overlaySubtitle`, `accent` |
| `glass-icon-stage` | 3D 玻璃双图标破框跃出 | showcase | `front` | `ready` | 软件双入口对比 / 安装/汉化快捷方式强调 / 应用图标特写 | `leftBadge`, `leftGlyph`, `leftTitle`, `leftSub`, `rightBadge`, `rightGlyph`, `rightTitle`, `rightSub`, `position` |
| `hero-hook-stage` | 高张力开场钩子舞台 | showcase | `front` | `ready` | 开场钩子 / 价格反差 / 划叉痛点 / hero hook | `renderPass`, `topLeftWord`, `topRightWord`, `subKicker`, `strikeAtSec`, `strikeLeftText`, `warningRightText`, `accent` |
| `isometric-grid-scroll` | 斜向 3D 俯视网格滚动 | showcase | `front` | `ready` | 斜向 3D 透视界面合集 / 动效能力模块墙展示 / 运镜与动态图形集锦 / 片头高能斜角滑屏开场 | `tiltPreset`, `rows`, `speed`, `alternateDir`, `motionTrails`, `cardTitles`, `cardImages`, `rowVideoSrcs`, `wallVideoSrc`, `compactOverlay`, `overlayKicker`, `overlayTitle`, `overlaySubtitle`, `accent` |
| `marquee-card-wall` | 多行交错卡片滚动墙 | showcase | `front` | `ready` | 片头快速建立作品集信任 / 多套风格/案例集中陈列 / 视觉能力矩阵冲击开场 / 动效与界面示例连续滚动展示 | `layoutMode`, `rows`, `speed`, `alternateDir`, `motionTrails`, `cardTitles`, `cardImages`, `overlayKicker`, `overlayTitle`, `overlaySubtitle`, `accent` |
| `master-checklist-board` | 7项核心权益总清单速查板 | showcase | `front` | `ready` | 权益清单 / 完整清单 / checklist / 总览列表 | `headerTitle`, `headerBadge`, `footerText`, `accent` |
| `orbit-preview-showcase` | 3D 环绕人物剧透轨道 | showcase | `front` | `ready` | 环绕剧透 / 开场预告 / 环绕卡片 / orbit preview / 木子开场 | `renderPass`, `cardImages`, `cardLabels`, `cardPrices`, `spotlightCues`, `orbitSpeed`, `radiusX`, `radiusY`, `cardWidth`, `particleDensity`, `accent` |
| `power-vault-opener` | 第三库黑金算力仪表盘开头 | showcase | `front` | `ready` | 第三库开头 / 算力仪表盘 / Colab A100 / power vault | `partTitle`, `targetDollars`, `chip1AtSec`, `accent` |
| `ui-limit-break` | 界面滑块爆框超限 | showcase | `front` | `ready` | 推理等级拉满 / 性能突破上限 / 插件能力解锁 / 体验直接上台阶 | `topPill`, `mediaSrc`, `mediaKind`, `kicker`, `headline`, `sliderLabel`, `focusX`, `focusY`, `zoomEnd`, `uiColor`, `energyColor`, `showCursor`, `showSweepExit` |
| `ui-metric-surge` | 界面数值超频暴涨 | showcase | `front` | `ready` | 提速倍率对比 / 节省额度或耗时 / 吞吐量暴涨 / 性能指标翻倍 | `topPill`, `mediaSrc`, `mediaKind`, `kicker`, `metricLabel`, `startValue`, `endValue`, `decimals`, `prefix`, `suffix`, `deltaBadge`, `focusX`, `focusY`, `zoomEnd`, `uiColor`, `energyColor`, `showSweepExit` |
| `ui-spotlight-callout` | 界面局部圈注聚焦 | showcase | `front` | `ready` | 圈出界面按钮 / 录屏局部标注 / 操作入口提示 / 账单重点核对 | `tag`, `label`, `boxWidth`, `boxHeight`, `labelSide`, `accent` |
| `ui-toggle-morph` | 界面开关能量蜕变 | showcase | `front` | `ready` | 安装前后对比 / 一键开启美化 / 开启插件开关 / 工作流效率升级 | `topPill`, `mediaSrc`, `afterMediaSrc`, `mediaKind`, `toggleLabel`, `kicker`, `headline`, `focusX`, `focusY`, `zoomEnd`, `uiColor`, `energyColor`, `showCursor`, `showSweepExit` |
| `window-cam-showcase` | 动态运镜素材展示窗 | showcase | `front` | `ready` | 真实截图展示 / 网页界面推近 / 软件操作局部特写 | `windowTitle`, `mediaSrc`, `mediaKind`, `zoomStart`, `zoomEnd`, `panX`, `panY`, `caption`, `position`, `accent` |
| `bilingual-glossary-list` | 发光双语术语对照表 | structure | `front` | `ready` | 专业术语中英对照 / 标准概念名录列举 / 提示词标准词汇科普 / 行业黑话与英文原词 | `countBadge`, `countUnit`, `heading`, `rows`, `staggerSec`, `position`, `accent` |
| `element-float-pair` | 元素周期发光浮卡 | structure | `front` | `ready` | 双模型/工具对比 / 核心特性卡片 / 元素符号隐喻 | `aAtomic`, `aSymbol`, `aTitle`, `aSub`, `aColor`, `bAtomic`, `bSymbol`, `bTitle`, `bSub`, `bColor`, `position` |
| `floating-badge-orbit` | 四周环绕悬浮文件卡阵 | structure | `front` | `ready` | 收集了大量文件与脚本 / 工具箱或能力项汇总 / 人像居中口播四周加筹码 / 从几十份积累引出痛点 | `arrangement`, `countPrefix`, `countTarget`, `countLabel`, `items`, `accent` |
| `side-vertical-rail` | 右侧竖向刻度进度尺 | structure | `front` | `ready` | 多步骤讲解定位 / 配合录屏展示进度 / 教程大纲侧边条 | `steps`, `autoAdvance`, `activeIndex`, `position`, `accent` |
| `signal-rows` | 信号要点行 | structure | `front` | `ready` | 并列要点 / 三点感悟 / 核心原因拆解 / 轻量列举 | `kicker`, `rows`, `staggerSec`, `position`, `accent` |
| `step-checklist` | 流程步骤打勾 | structure | `front` | `ready` | 实操步骤 / 核对清单 / 教程流程 / 行动指南 | `title`, `items`, `stepSec`, `position`, `accent` |
| `versus-split` | 二选一 VS 对撞卡 | structure | `front` | `ready` | 二选一对比 / 新旧方案PK / 优劣对比 / 避坑取舍 | `aKicker`, `aTitle`, `aDesc`, `bKicker`, `bTitle`, `bDesc`, `winner`, `position` |
| `blur-word-reveal` | 虚焦逐词浮现 | title | `front` | `ready` | 走心金句 / 设问开场 / 概念点题 / 短句强调 | `text`, `staggerSec`, `position`, `accent`, `showGlass` |
| `chapter-bar` | 顶部章节导航条 | title | `front` | `ready` | 全程章节导航 / 多步骤教程分段 / 结构化长视频 | `chapters`, `showProgress`, `accent` |
| `corner-chapter-slate` | 四角取景框撞色章节卡 | title | `front` | `ready` | 进入第一/二/三部分 / 章节大转折定调 / 核心模块切换 / 专题分幕打板 | `partMeta`, `indexNum`, `title`, `subtitle`, `cardTone`, `dimBackdrop`, `position` |
| `hud-headline` | HUD 信息大标题 | title | `front` | `ready` | 段落立题 / 方法论引入 / 核心观点抛出 / 科技拆解开篇 | `kicker`, `title`, `subtitle`, `position`, `accent`, `fontSize` |
| `monitor-timecode-bar` | 导演监视器时间码章节条 | title | `front` | `ready` | 全片常驻章节导航 / 多段目录进度提示 / 方法论分步讲解 / 长视频结构锚定 | `prefix`, `chapters`, `startOffsetSec`, `showRec`, `accent` |
| `punch-pill` | 观点药丸定格 | title | `front` | `ready` | 短金句 / 反转结论 / 关键提醒 / CTA收束 | `kicker`, `text`, `position`, `accent` |
| `card-wall-whip-transition` | 卡片墙甩镜章节转场 | transition | `transition` | `ready` | 章节切换 / 进入下一部分 / 话题大转折 / 工作台切分幕打板 / 方法论模块转场 | `mode`, `partMeta`, `indexNum`, `title`, `badgeText`, `cardTone`, `panDirection`, `cardImages`, `originImage`, `accent` |
| `kinetic-launch-transition` | 高能斜刃破幕开干转场 | transition | `transition` | `ready` | 话不多说直接开干 / 开场导入切正片实操 / 高燃节奏加速转折 | `title`, `subTag`, `accent`, `secondaryAccent` |
| `wipe-flash-transition` | 镜头切场转场 | transition | `transition` | `ready` | 章节切换 / 话题大转折 / 录屏切回口播 | `style`, `accent` |
<!-- EFFECTS:AUTO-END -->
