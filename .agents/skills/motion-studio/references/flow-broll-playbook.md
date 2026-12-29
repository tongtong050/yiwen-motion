# Google Flow MCP × AI B-roll 协同手册

本手册规范在 `motion-studio` 五阶段流程中，如何正确判定 B-roll 候选、转译风格提示词、执行「0 积分首帧图 → `first_frame` 图生视频」两步生成、抽帧验收及写入 `motion-project.json`。

---

## 1. 视觉分流铁律（何时推荐 B-roll，何时严禁）

AI 生成视频的强项是**氛围、隐喻与镜头情绪**，弱项是**精确可读文字与真实软件界面**。规划时严格按以下边界分流：

| 画面诉求 | 推荐归属 | 原因说明 |
|---|---|---|
| 情绪氛围开场、心理压力、孤独/熬夜加班、城市/自然空镜、工作流隐喻故事 | **AI B-roll（Google Flow）** | 实拍成本高、纯矢量 MG 缺少真实电影质感，单期集中安排 **2–6 条** 高价值镜头最出彩 |
| 概念比喻需要具象物理隐喻（如服务器机房过载、沙漏流失、迷雾寻找出口） | **AI B-roll** 或 **新建隐喻 MG** | 若追求写实质感选 Flow B-roll；若需与大字/数值严格联动则用 Motion Studio 矢量隐喻 |
| 真实软件 UI 操作、按钮开关、插件配置、网页原文引用 | **真实录屏 / 截图动效** | 严禁 AI 伪造界面或捏造菜单 |
| 官方条款原文、终端代码规则、精确百分比/金额对比、增长曲线 | **Motion Studio 动效卡** | AI 视频易出现乱码文字或虚假数字，数据与条款必须由 Remotion 程序化精确渲染 |

> **故事性 / 隐喻连贯性与转场桥梁原则**：B-roll 必须服务于叙事——具备**明确的故事性/隐喻连贯性**，或能充当**串联零散内容板块的转场桥梁**。动画或卡通是极具表现力的优先推荐形式之一，但具体画风（如 3D 卡通、电影写实、暗房胶片、极简拼贴等）须随每期选题灵活定制，不锁死单一风格。

---

## 2. 将 `stylePrompt` 转译为 Flow 英文 Prompt

选定 `styleId` 后，必须读取 `style-catalog.json` 或 `src/styles/<styleId>/meta.json` 中的 `stylePrompt` 与 `tokens`，提炼其**视觉基调、色板与光影语言**并前置写入每条 Flow 英文 Prompt，确保 B-roll 与 Motion Studio 动效拼在一起浑然一体：

- **`yiwen-dark`（一文同学科技暗纹风）**：`moody dark charcoal studio aesthetic (#101216), cool slate rim light, subtle cyan-emerald and crisp amber highlights, clean editorial tech cinematography, shallow depth of field`
- **`editorial-paper`（极简杂志纸感风）**：`warm cream editorial film look, soft natural window light, subtle 35mm grain, tactile paper & wood tones, calm minimalist framing`
- **`finance-gold`（华尔街财经黑金风）**：`high-contrast dark obsidian luxury lighting, warm amber gold reflections, sleek glass and brushed metal textures, precision architectural framing`
- **`vox-clipping`（Vox 报刊剪报风）**：`tactile documentary collage texture, bold newsprint halftone shadows, warm tungsten desk lamp with punchy highlighter yellow accent`
- **`keynote-clean`（发布会极净光影风）**：`ultra-clean silver white studio lighting, soft diffused reflections, frosted glass minimalism, Apple keynote product cinematography`
- **`brutalist-kinetic`（动能潮牌高对比风）**：`high-contrast street editorial lighting, bold stark shadows, kinetic hard-cut energy, vivid saturated accent pop`
- **`darkroom-archive-deck`（暗房档案工作台风）**：`darkroom workbench under warm amber safelight, tactile archival prints, dark matte metal surfaces, moody precision atmosphere`

**硬性 Prompt 避忌**：
1. 严禁要求模型在画面里生成中文段落、UI 面板文字、数字报表或字幕条。
2. `flow_generate` 视频调用默认必须传 **`on_screen_text: false`**（除非剧本明确需要一个纯英文路牌/霓虹招牌）。
3. 将主体放在画面中上部或偏侧留白处，为底部双语字幕（和可选 `pip-*` 人物圆框角落）留出视觉呼吸区。

---

## 3. 两步法生成 SOP（先 0 积分首帧图 → 再图生视频）

### 第 1 步：批量生成 0 credits 首帧定妆图（第 3 轮剧本通过后立即执行）

1. 调用 `flow_generate` 生成全部 B-roll 的首帧静态图（**`type: "image"` 消耗 0 credits**）：
   - `project`: `<期数绝对路径>/broll/keyframes`（或先在 Flow 默认项目生成后落盘至 `broll/keyframes`）
   - `scenes[]`:
     - `type`: `"image"`
     - `aspect_ratio`: 与工程 `aspectRatio` 一致（`"16:9"` 或 `"9:16"`）
     - `download_quality`: `"upscaled"`（免费升 2K）
     - `reference_previous`: 第 1 条不设；第 2 条及以后若需保持同片画风/人物/场景连贯，设 `true`
     - `prompt`: 完整英文静帧描述（含上述风格前缀、构图、景别、光影与主体，无运动词、无文字）
2. 调用 `flow_wait` 轮询直至完成（若返回 `still_working` 则继续调用 `flow_wait`）。
3. 把下载到本地的每张首帧图路径展示给用户核查画风与构图；**同时附上一张预计积分预算表**（标明每条视频的模型、秒数与预计 credits，以及本批合计 credits）。

### 第 2 步：用户批复首帧图后，批量 `first_frame` 图生视频

收到用户对首帧图和预计积分的明确确认后，调用 `flow_generate`：
- `project`: `<期数绝对路径>/broll`
- 默认模型策略：
  - **默认主力（`Omni 1.2 Flash`）**：
    - `type`: `"video"`
    - `model`: `"Omni 1.2 Flash"`
    - `first_frame`: 对应已确认首帧图的绝对路径
    - `duration`: 精确匹配口播槽位所需整秒（`3`–`10` 秒，3 credits/s；超 10 秒按 6 credits/s 计，优先控制单条 ≤10s 或拆分两镜）
    - `resolution`: `"720p"`
    - `download_quality`: `"upscaled"`（免费提升至 1080p）
    - `max_credits`: `30`（安全阈值防超额扣费）
    - `on_screen_text`: `false`
  - **可选省积分模式（`Veo 3.1 - Lite`）**：当规划清单中某条明确指定低成本时，设 `model: "Veo 3.1 - Lite"`、不传 `duration`、`max_credits: 10`、`download_quality: "upscaled"`、`on_screen_text: false`。
- 若单条生成被 Flow 报错或需要保留中间帧续接，可按需使用 `flow_retry` 或 `flow_download`。

> **并行增效提示**：发出视频生成任务并用 `flow_wait` 跟踪期间，同一会话同步推进 Motion Studio 的 `draft` 新动效组件编码、`npm run sync:effects && npm run typecheck` 以及 RVM 透明人像抠像，避免空等。

> **Windows 下同盘输出避 `EXDEV` 与下载容错**：在非系统盘（如 `F:`）项目工作时，Flow MCP `flow_generate` / `flow_download` 的 `project` 建议先传短文件夹名落在默认输出根（与 `.flow-mcp` 同在 `C:` 盘），避免跨盘重命名报 `EXDEV: cross-device link not permitted` 后再拷入项目 `broll/`；若单条 `upscaled` 下载偶发 `"tile menu did not open"`，可结合 `flow_assets` 与 `flow_download(quality="original")` 或新建干净项目单条拉取。

---

## 4. 下载收片、抽帧自检与回退机制

B-roll 下载至 `<期数目录>/broll/`（建议命名 `broll-01.mp4`、`broll-02.mp4`）后，**合入工程前必须逐条自检**：

1. **媒体参数核对（`ffprobe`）**：
   ```powershell
   ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of default=noprint_wrappers=1 "<期数目录>/broll/broll-01.mp4"
   ```
   确认实际时长能覆盖口播槽位（或确定好需要调整的 `mediaPlaybackRate`）。
2. **首 / 中 / 尾三帧抽帧视觉审查（`ffmpeg`）**：
   提取第 0.2s、中间时刻、末尾前 0.2s 三张静帧到临时目录并用 `read_file` 查看：
   - 是否意外烧入乱码文字 / 水印？
   - 是否出现人脸/手部/物体严重畸变、剧烈闪屏？
   - 画面动作方向与氛围是否契合当前口播句子和 `stylePrompt`？
3. **不合格处理（不悄悄塞进工程）**：
   向用户清晰列出不合格条目、问题截图帧与原因，给出二选一决策：
   - **选项 A · 单条重抽**：微调英文 Prompt（或更换 `first_frame`），标明追加的预计 credits，确认后仅重抽该条；
   - **选项 B · 降级回退**：不再消耗积分，直接改用 Motion Studio 既有或新建 `draft` 动效卡承接该段口播。

---

## 5. 接入 `motion-project.json` 规范

验收通过的 B-roll 通过 `layouts[]` 挂载到主时间轴，典型配置如下：

```json
{
  "id": "lay-broll-01",
  "start": 4.0,
  "end": 9.0,
  "mode": "screen-only",
  "mediaKind": "broll",
  "mediaSrc": "broll/broll-01.mp4",
  "mediaStartSec": 0.2,
  "mediaPlaybackRate": 1,
  "mediaFadeSec": 0.35,
  "mediaVolume": 0,
  "mediaDim": 0.3
}
```

- **全屏沉浸 vs 画中画**：
  - 开场钩子、情绪高潮、转折空镜 → `mode: "screen-only"`；
  - 边讲边看、持续保留主播信任感 → `mode: "pip-br"` / `"pip-bl"`（保留实测 `faceCx`、`faceCy`、`pipZoom`、`showPipTag`）。
- **护字压暗（`mediaDim`）**：凡画面开启字幕（`captionsStyle.enabled !== false`），建议为 B-roll 配置 `mediaDim: 0.25–0.40`，在底部形成柔和压暗渐变，保证双语字幕高对比可读。
- **淡入淡出（`mediaFadeSec`）**：建议设 `0.25–0.45`，避免 AI 视频切入/切出时出现生硬黑跳；也可配合前后 `wipe-flash-transition` 等转场卡。
- **声音边界（`mediaVolume`）**：默认 `0`（静音，避免与口播和 BGM 打架）；仅当流程生成了高质量环境氛围声且无杂音时设 `0.10–0.20`。
