# three.quarks 3D 粒子光效编辑器 — 单用户 MVP

## Goal（一句话目标）

让用户在浏览器里打开一个可环绕观察的 3D 视口，实时切换并调节四套 three.quarks 粒子光效，点击视口触发爆发，并把当前效果配置导出为 JSON。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API 的单屏 Next.js 应用：

- 3D 视口：three.js 场景 + OrbitControls，使用真实 `three.quarks`（`BatchedRenderer` + `ParticleSystem`）渲染粒子。
- 四套预设：火花、光轨、萤火、爆发，一键切换并立刻在视口中播放。
- 实时滑杆：发射率、粒子尺寸、寿命、速度、重力、颜色（色相），拖动后新粒子立刻按新参数生成。
- 播放控制：播放、暂停、重启。
- 视口交互：点击地面平面，在落点触发一次粒子爆发。
- 导出：复制或下载当前效果配置 JSON（预设 id + 夹紧后的参数）。
- 简体中文界面，深色极简未来风，柔和辉光。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无云同步
- ❌ 无数据库、无后端 API、不调用任何外部 AI 模型
- ❌ 不做完整节点图 / 时间轴 / 多层子系统编辑器
- ❌ 不做 three.quarks 官方 QuarksLoader 工程文件的完整往返（MVP 导出的是本编辑器自己的精简 JSON）
- ❌ 不做纹理图集、网格粒子、软粒子深度重建
- ❌ 不做移动端专项手势（OrbitControls 默认触摸可用即可）

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + 最小 shadcn/ui），看到深色中文标题与空视口区域。
2. **视口立刻有粒子**：客户端挂载 three.js + three.quarks，默认播放「火花」，可拖动环绕观察。
3. **预设与参数可玩**：四套预设切换；六个滑杆实时改发射率 / 尺寸 / 寿命 / 速度 / 重力 / 颜色。
4. **交互闭环**：播放 / 暂停 / 重启可用；点击视口在落点爆发；「复制 JSON」与「下载 JSON」导出当前配置。
5. **最小测试网**：`bun test` 覆盖预设定义、参数夹紧、配置序列化 / 反序列化。

## Stack（技术栈及一行理由）

- **Bun**：运行时、包管理、脚本与测试一把梭。
- **Next.js（App Router, TypeScript）**：官方脚手架给出单屏前端骨架，客户端组件承载 WebGL。
- **Tailwind CSS**：快速做出克制的深色浮层与辉光排版。
- **shadcn/ui（最小集：button、slider、badge、sonner）**：按需复制高质感控件。
- **three + three.quarks**：真实粒子引擎与批渲染，OrbitControls 来自 three 示例。
- **程序化径向贴图**：不依赖外部粒子 PNG，保证离线与无头环境也能发光。

## Deferred（暂缓项及原因）

- **完整 three.quarks JSON 工程导入**：官方序列化含材质 / 纹理元数据，MVP 先导出编辑器自己的可读配置。
- **多层子系统与子发射器**：火花拖尾、烟尘等需要更重的场景图，四套单系统预设已能展示引擎能力。
- **时间轴与曲线编辑**：SizeOverLife / ColorOverLife 用预设内置曲线，滑杆只暴露最常用标量。
- **视频录制**：需要 MediaRecorder，MVP 用 JSON 导出即可带走效果。
