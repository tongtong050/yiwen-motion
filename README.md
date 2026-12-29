# Motion Studio Kit

面向真人口播视频创作的 **三库协同可视化动效编辑台 + AI 工作流方法包**（基于 React 19、Remotion 4、Vite 6 与 Zustand）。

本开源版精选了全部 **已通过审核（`ready`）** 的三库资产，不含任何未定稿草稿、归档模板或个人工程/视频素材，克隆即用。

## 核心特性

- **三库协同（全部为 `ready` 已审核模板）**
  - **风格库（8 套）**：`yiwen-dark`（一文同学科技暗纹风）、`editorial-paper`（极简杂志纸感风）、`vox-clipping`（Vox 调查桌面拼贴风）、`keynote-clean`（发布会极净光影风）、`finance-gold`（华尔街财经黑金风）、`brutalist-kinetic`（粗野动能高对比风）、`darkroom-archive-deck`（冲印暗房底片档案风）、`midnight-collage`（暗夜纸艺拼贴叙事风）
  - **运镜库（17 个）**：涵盖推进聚焦、甩镜、匹配剪辑缩放、焦移、视差环绕、蓄力过冲、错峰级联、遮罩擦除、数字滚动等可复用运动语言
  - **动效库（46 个）**：覆盖人物背后环绕大字、品牌暗纹底板、数据图表/进度/对比、证据引用、界面高潮爆框、双语词汇表、章节进度条、动态转场等高频口播组件，均支持 `16:9` / `9:16` 双画幅与多主题换肤
- **4 轨可视化编辑台**：实时播放预览、安全区参考线、拖拽与参数微调、撤销/重做、项目体检（`lint-project.mjs`）
- **AI 与编辑台双向热同步**：基于 SSE 监听本地 `motion-project.json` 变更；支持 `locked` 与 `userTouched` 字段保护，避免 AI 修改覆盖手动精调
- **参考拆解入库工作流**：配套 `motion-reference-learner` 技能，可对参考视频/图片抽帧拆解风格、运镜与模板并按纯内容命名入库
- **4K 30fps GPU 硬件加速导出**：支持预览免导出（浏览器流畅播放）与定稿一键调用 Remotion CLI GPU 加速导出

## 环境要求

- **Node.js** 20+（含 npm）
- **FFmpeg / ffprobe**（可选；用于参考视频抽帧、媒体时长体检及正式导出）
- 支持硬件加速的 GPU（可选；正式导出 4K H.264 推荐）

## 快速启动

```bash
cd motion-studio
npm install
npm run dev
```

启动后打开浏览器访问 `http://localhost:5188`：

1. **① 风格库**：观看 8 秒综合动态样片，锁定本期风格
2. **② 运镜库**：勾选 3–6 种主打运镜包，复制双轨提示词
3. **③ 动效库**：试播与调节 46 个已审核模板参数
4. **④ 编辑台**：打开内置 30s 示例工程或新建本地 `motion-project.json` 工程进行时间轴编排与导出

常用校验与构建命令：

```bash
cd motion-studio
npm run sync:all        # 同步三库注册表、catalog JSON 与 SKILL.md 自动清单
npm run check:effects   # 校验动效库同步状态
npm run check:styles    # 校验风格库同步状态
npm run check:motions   # 校验运镜库同步状态
npm run typecheck       # TypeScript 类型检查
npm run build           # 生产构建
node scripts/lint-project.mjs --demo  # 体检内置示例工程
```

## 目录结构

```text
motion-studio-kit/
├── AGENTS.md                       # 口播视频项目分工规则、五阶段流程与导出规范
├── LICENSE                         # MIT 开源许可证
├── README.md
├── .agents/skills/                 # 内置 4 个自研配套 Skills
│   ├── motion-studio/              # 三库协同、主题选卡与编辑台工作流
│   ├── motion-reference-learner/   # 参考视频/图片抽帧拆解与纯内容命名入库
│   ├── video-edit/                 # Remotion 口播主时间轴剪辑与画面编排
│   └── video-cover/                # 口播封面与缩略图制作规范
└── motion-studio/                  # 可视化工作台与三库源码
    ├── public/
    │   ├── posters/                # 动效模板静态封面（33 张）
    │   ├── style-posters/          # 风格库静态封面（8 张）
    │   └── sfx/                    # 内置动作音效（29 个 mp3）与授权说明
    ├── scripts/                    # sync-* / lint-project / capture-* / open 脚本
    ├── server/                     # Vite 本地 API 插件（工程热同步/状态管理/导出）
    └── src/
        ├── core/                   # 类型、主题、SRT、运镜运行时、体检规则与示例工程
        ├── styles/                 # 8 套 ready 风格包 + 共享动态底板
        ├── motions/                # 17 个 ready 运镜模板
        ├── effects/                # 46 个 ready 动效模板 + 共享渲染原语
        ├── remotion/               # 主合成、预览合成、风格样片与字幕条组件
        └── studio/                 # 4 轨可视化编辑台前端界面
```

### 关于可选第三方扩展 Skills

`AGENTS.md` 中提及的 `huashu-art-motion`、`video-shotcraft`、`hyperframes` 属于第三方开源技能，本仓库未内置，如需使用请按各自上游项目另行安装。

## 音效资源与授权

- 内置音效位于 `motion-studio/public/sfx/`，基础音效来源与 CC0 授权说明见 [来源与授权.txt](./motion-studio/public/sfx/来源与授权.txt)（包含 Kenney CC0 音效与程序合成音效）。
- 如需替换为自有音效，直接将同名 `.mp3` 放入 `motion-studio/public/sfx/` 即可。

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
