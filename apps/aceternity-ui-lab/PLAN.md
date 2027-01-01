# Aceternity UI 动效组件试玩台

## Goal（一句话目标）

让前端开发者在一块简体中文、Apple 风深色舞台上，切换并亲手试玩 6 个 Aceternity UI 招牌动效，拖动参数即时预览，并一键复制当前用法片段。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API 的单用户 Next.js 试玩台：

- 精致深色 / Apple 风布局（shadcn/ui + `motion`）：左侧或顶部切换 6 个代表组件，舞台聚焦当前组件。
  1. **聚光灯（Spotlight）**：入场聚光扫过标题，可调颜色、强度、时长并重播。
  2. **3D 卡片（3D Card）**：指针悬停透视倾斜，子元素沿 Z 轴浮起，可调倾斜与缩放。
  3. **光束背景（Background Beams）**：SVG 路径光束流动，可调速度与色主题。
  4. **文字生成（Text Generate）**：逐词模糊淡入，可改文案、时长、滤镜并重播。
  5. **浮动导航（Floating Dock）**：macOS 风格 Dock，指针距离驱动放大，可调放大倍率。
  6. **发光边框（Glowing Border / Glowing Effect）**：指针靠近时边框发光，可调扩散、模糊、变体。
- **实时舞台**：当前组件可交互（指针、悬停、点击、重播）。
- **参数控件**：每个组件 3–5 个聚焦控件（速度、强度/发光、色主题、倾斜/缩放等）；「重置默认」恢复出厂值。
- **代码片段**：按当前参数生成可复制 JSX 用法 + `bunx shadcn@latest add @aceternity/<name>` 安装命令。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无收藏 / 账号同步
- ❌ 无数据库、无服务端 API、无后端持久化
- ❌ 不覆盖 Aceternity 全部 119+ 组件，只做 6 个招牌效果
- ❌ 不做可视化拖拽编排、导出视频 / 截图、主题市场
- ❌ 不做 Pro 组件、不做多语言 UI（仅简体中文）
- ❌ 不把参数写入 URL / localStorage（刷新即回默认）
- ❌ 不调用任何外部 AI 模型 API

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + 最小 shadcn/ui），看到中文试玩台壳层。
2. **能切换并看到真实动效**：六个组件列表；选中后舞台渲染对应 Aceternity 组件，指针 / 悬停可交互。
3. **参数即时生效**：每个组件 3–5 个控件改预览；「重置默认」与「重播」可用。
4. **代码可带走**：代码面板随参数更新 JSX 与安装命令；「复制代码」成功并 toast。
5. **最小测试网**：`bun test` 覆盖组件目录、参数默认值 / 钳制、片段生成。

## Stack（技术栈及一行理由）

- **Bun**：运行时 / 包管理 / 脚本与测试一体，符合仓库默认。
- **Next.js（App Router, TypeScript）**：官方脚手架即可得到可运行的前端应用，客户端组件足够承载指针与 Motion 动效。
- **Tailwind CSS**：快速做出克制的深色工作室排版，无需维护大份 CSS。
- **shadcn/ui（最小集：button、slider、badge、separator、sonner、label、input、tabs）**：高质感控件按需复制进仓库。
- **Aceternity UI 官方 registry（`@aceternity/*`）**：用 shadcn CLI 安装真实组件源码，避免手写仿制品。
- **`motion`**：Background Beams、Text Generate、Floating Dock 的官方依赖。

## Deferred（暂缓项及原因）

- **其余 Aceternity 组件目录**：MVP 用 6 个招牌效果验证试玩闭环即可。
- **参数写入 URL / 分享链接**：需要路由状态设计，单用户试玩先用内存状态。
- **浅色主题切换**：先固定深色舞台，保证聚光与发光对比度。
- **导出截图或录屏**：依赖额外浏览器能力，与「复制代码」主路径无关。
- **Git hooks**：仓库未要求，MVP 用 `bun test` / `tsc` / `lint` 手动校验。
