# Motion Primitives Lab — 微交互手感台

## Goal（一句话目标）

让前端开发者在一块中文工作室界面里，亲手对比普通 CSS 过渡与 `motion` 弹簧物理手感，调节刚度 / 阻尼 / 质量，并一键复制当前参数对应的 JSX 片段。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API 的单屏 Next.js 应用：

- 并排「普通 CSS 过渡 vs 弹簧物理手感」手感对照台，同一操作同时驱动两侧。
- 四个可交互微交互演示，均基于 Motion Primitives 思路与 `motion/react`：
  - **弹性展开卡片**（Morphing Dialog / Expandable Card）：`layoutId` 弹簧形变。
  - **磁吸 Dock 栏**（Magnifying Dock）：指针距离驱动的弹簧放大。
  - **数字滚动计数器**（Sliding Number）：弹簧数字滚动，带 +/- 与随机跳变。
  - **滑动切换标签栏**（Animated Background Tabs）：弹簧跟踪的活动胶囊背景。
- 实时弹簧物理控件：`stiffness`（刚度）、`damping`（阻尼）、`mass`（质量）滑块；预设「Apple 丝滑」「清脆回弹」「柔和阻尼」「普通 CSS 对比」；重置按钮。
- 一键代码面板：按当前物理参数实时生成 JSX + spring 配置，带「复制代码」与 toast。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无团队协作
- ❌ 无数据库、无服务端持久化
- ❌ 无后端 API、无远程组件市场
- ❌ 不接入完整 Motion Primitives 组件库安装器（演示组件按官方思路内嵌，便于调参）
- ❌ 不做多语言 UI（仅简体中文）
- ❌ 不做导出视频 / 录制动效

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + shadcn/ui），看到中文工作室布局。
2. **手感对照**：点击对照台按钮，左侧 CSS 过渡与右侧弹簧动画同时播放，差异可感知。
3. **四个演示可玩**：展开卡片、Dock 磁吸、数字滚动、标签滑动均可交互，并跟随当前弹簧参数。
4. **调参闭环**：拖动刚度 / 阻尼 / 质量，四个演示与对照台右侧立即换手感；点预设或重置恢复对应值；选「普通 CSS 对比」时演示切到 CSS 过渡。
5. **可复制代码**：代码面板随参数更新；「复制代码」写入剪贴板并 toast「已复制代码」。
6. **最小测试网**：`bun test` 覆盖弹簧预设校验、参数钳制、实时代码片段生成。

## Stack（技术栈及一行理由）

- **Bun**：运行时 / 包管理 / 脚本与测试一把梭。
- **Next.js（App Router, TypeScript）**：官方脚手架，单仓库内自包含前端。
- **Tailwind CSS**：快速做出干净克制的工作室排版。
- **shadcn/ui（最小集：button、card、slider、badge、separator、sonner）**：高质感无头组件按需复制进仓库。
- **`motion`（`motion/react`）**：弹簧、`layoutId`、MotionValue 是本演示的核心物理层。
- **Motion Primitives 组件模式**：Morphing Dialog、Dock、Sliding Number、Animated Background 的交互语义来自 motion-primitives.com，按演示需要内嵌实现。

## Deferred（暂缓项及原因）

- **官方 `npx motion-primitives add` 全量组件**：MVP 只需四个代表性微交互，内嵌实现更利于把弹簧参数接到每个演示。
- **手势拖拽 / 共享元素跨路由**：超出单屏手感台范围。
- **参数持久化到 URL / localStorage**：单次调参会话已够演示，先不做。
- **暗色主题切换**：默认浅色工作室即可，避免分散注意力。
