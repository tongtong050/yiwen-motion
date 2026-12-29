# 一文同学 · 科技编辑暗纹动效风格（Ep26 已验证预设）

适用于「一文同学」AI 工具教程、实测对比、软件工作流与效率攻略类 16:9 真人口播视频。
可参考 `motion-studio/src/styles/yiwen-dark/` 及内置已审核动效模板源码。

## 1. 视觉基调与色板（THEME）
- 严禁使用 225°–300° 廉价蓝紫渐变「AI 味」；坚持深炭墨编辑室底色 + 高对比克制强调色：
  - 底板与卡片：`bg: '#101216'`、`surface: '#171B22'`、`surface2: '#202630'`
  - 边框：`border: 'rgba(255, 255, 255, 0.12)'`、`borderStrong: 'rgba(255, 255, 255, 0.24)'`
  - 字体主副色：`ink: '#F5F7FA'`、`sub: '#949EAE'`
  - 功能强调色：薄荷青 `#2DD4BF`（主聚焦）、冰青 `#38BDF8`（模型/科技）、琥珀金 `#F5B82E`（价格/核心亮点）、暖陶橙 `#D97757`（对标卡）、翠绿 `#34D399`（通过/成功）、警示红 `#F87171`（踩坑/痛点）
- 字体族：正文 `"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif`；数字与代码 `"JetBrains Mono", "Cascadia Mono", "Consolas", monospace`。

## 2. 六大核心动效语言（已通过用户审阅）
1. **动态品牌暗纹底板（`BrandWatermarkCanvas`）**
   - 极轻微青/琥珀环境聚光 + 64px 极细网格 + 7 行 `一文同学 ORIGINAL`（透明度 `0.056`），**奇偶行反向错速无缝水平滚动**。
2. **抗锯齿失重浮动模块（`FloatingModule`）**
   - 所有非静态卡片均带轻柔正弦漂浮（`ampY: 5–9px`, `ampX: 2px`, `period: 3.4–4.5s`）。
   - **硬约束**：禁止逐帧叠加 CSS `rotateX / rotateY / rotateZ` 微旋（会导致 1.5–2px 细边框亚像素锯齿闪烁）；仅用纯正交 `translate3d(dx, dy, 0)` + `backfaceVisibility: 'hidden'`。
3. **人物背后巨型错落大字（`BehindPersonTypographyLayer` + RVM 透明前景）**
   - 仅在全屏高光转折/开场/收尾处使用（整片约 5–7 处，不滥用）。
   - 使用 `<path-to-rvm_mobilenetv3_fp32.onnx>` 为对应时间段生成发丝级透明通道 VP9 `.webm`，放于 `Z=8` 压在背后大字（`Z=5`）与底层全屏口播（`Z=2`）之上。
   - **排布硬约束**：中文大字严禁居中堆在人脸后方，必须按实测人物头肩边界采用**左右分列环绕绝对坐标**（如左二字 `x≈110..560`、右二字 `x≈1250..1560`），仅保留耳际轻微穿插纵深。
4. **动态运镜素材窗 + 右侧竖向刻度尺（`SideVerticalRail`）**
   - 真实截图、软件录屏、GitHub 仓库页等放入深色顶栏窗口框内，随口播重点平滑 `scale + translate3d` 局部推近与平移；右侧伴随轻浮竖向步骤刻度尺，实时点亮当前讲解环节。
   - 模型/参数亮点可采用化学元素周期表风格发光小浮卡（`ElementFloatCard`）做左右对称对比。
5. **纯 3D 玻璃图标破框跃出（`DualIconStageC` 风格偏好）**
   - 需要把静态桌面图标/软件入口做重点强调时，默认采用**桌面透视躺倒作托台 + 纯 3D 磨砂玻璃图标破框跃出 + 模拟光标点击发光涟漪**；避免潮玩手办或低幼卡通拟人。
6. **连续真人画中画与圆形防穿透规范**
   - 全屏、右下圆角矩形画中画（`r=28`）、左下圆形画中画（`316×316, r=158`）之间由同一条同步口播视频连续插值衔接，并带 `±3.5px` 轻微悬浮呼吸感与 `@一文同学` 铭牌。
   - **硬约束**：换新机位时须先抽帧实测中后段人脸中心 `(cx, cy)` 再设 `dx/dy`；所有圆角/圆形画中画容器必加 `clipPath: inset(0px round ${radius}px)` + `WebkitMaskImage: '-webkit-radial-gradient(white, black)'` + `transform: 'translateZ(0)'`，彻底杜绝硬件加速 `<canvas>` 穿透露方角。

## 3. 声音与节奏规范
- **双语底部字幕**：中文 38px 粗体（单关键词按 `accent` 高亮）+ 下方 16px 轻量英文副行，置于暗半透明胶囊底板中（`Z=40`），底部预留安全区。
- **科技律动 BGM**：预处理做人声频段 EQ 避让（`350Hz–3600Hz` `-7.5dB`）并标准化至 `-23 LUFS`；Remotion 内按字幕激活状态做动态闪避（讲话 `0.14`，停顿 `0.22`，结尾 2.5s 渐弱）。
- **动作音效（SFX）**：8 类短瞬态音效（`impact / swoosh / snap / soft / sparkle / pop / click / alert`，音量 `0.22–0.30`）仅对齐可见动作与节拍点；瞬态音效触发时人声微降 `10%` 保持听感干净。

## 4. Remotion 4.0 与 4K GPU 渲染清单
- `<Video>` / `<OffthreadVideo>` 必须直接在 JSX 中显式书写 `src={staticFile(...)}`，禁止通过包装组件透传 `...props`（Remotion 4.0 会报 `No src passed`）。
- 使用 `getRemotionEnvironment().isRendering` 分流：Studio 网页预览用 `<Video>`，离线导出用 `<OffthreadVideo>`。
- 原生 4K 口播切完后先用 `h264_nvenc`（`-cq 19 -movflags +faststart`）重封装减小寻帧压力；正式 4K30 导出命令固定为：
  `remotion render src/index.ts <4KCompId> <out.mp4> --public-dir=<dir> --gl=angle --hardware-acceleration=required --codec=h264 --video-bitrate=28M --concurrency=2`（禁止同时传 `--crf`）。

## 5. 国内平台合规与隐私自检（发布前必查）
- 扫描全部口播语音、字幕、录屏帧与动效文字：剔除或合规替换涉违规网络服务内容（如「网络节点」「美国/日本节点」「访问谷歌的网络」「网络地」「VPN」等），改为「订阅地区选型」「账号关联地区」等合规表述。
- 录屏中出现的个人邮箱、手机号、卡号或 API Key 须提前用 FFmpeg `gblur` 高斯模糊打码（小高度区域避免使用 `boxblur` 触发色度半径报错）。
