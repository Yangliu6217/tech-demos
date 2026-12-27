# React Bits 动效试玩台

## Goal（一句话目标）

让前端开发者在一个单屏工作室里即时试玩 6 个 React Bits 招牌动效、拖动参数看实时变化，并一键复制带当前参数的 JSX 与安装命令。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API 的单用户 Next.js 试玩台：

- 精致的工作室布局（shadcn/ui，深色编辑风）：左侧（或顶部分类）切换 **文字动画 / 背景动效 / 光标与悬停**，每类 2 个真实 React Bits 组件，共 6 个：
  1. **文字动画**：BlurText（模糊/错落入场，可重播）、ShinyText（金属扫光）
  2. **背景动效**：Aurora（WebGL 极光，跟随指针）、DotGrid（弹性点阵，指针拨动 + 点击冲击波）
  3. **光标与悬停**：SpotlightCard（指针追踪径向聚光）、Magnet（磁力吸附 + 轻微倾斜）
- **实时舞台**：大画布渲染当前选中组件，支持真实指针/悬停；入场类动效提供「重播动效」。
- **实时参数**：每个效果 3–5 个定制控件（滑块、颜色预设、文字输入、速度/强度），改动即时反映到预览；「重置默认」恢复出厂值。
- **代码面板**：根据当前参数动态生成干净 JSX 用法 + `bunx shadcn@latest add @react-bits/<Name>-TS-TW` 安装命令；「复制代码」+ toast 反馈。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无收藏/账号同步
- ❌ 无数据库、无服务端 API、无持久化到后端
- ❌ 不覆盖 React Bits 全部 240 个组件，只做 3 类 × 2 个招牌效果
- ❌ 不做可视化拖拽编排、导出视频/截图、主题市场
- ❌ 不做 Pro 组件、不做多语言 UI（仅简体中文）
- ❌ 不把参数写入 URL / localStorage（刷新即回默认，保持 MVP 简单）

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + 最小 shadcn/ui），看到工作室壳层与中文标题。
2. **能切换并看到真实动效**：三类标签 + 六个效果列表；选中后舞台渲染对应 React Bits 组件，指针/悬停可交互。
3. **参数即时生效**：每个效果 3–5 个控件改预览；「重置默认」与「重播动效」可用。
4. **代码可带走**：代码面板随参数更新 JSX 与安装命令；「复制代码」成功并 toast。
5. **最小测试网**：`bun test` 覆盖代码片段序列化（实时 prop 变化准确写入）以及参数 clamp / reset 辅助函数。

## Stack（技术栈及一行理由）

- **Bun**：运行时 / 包管理 / 脚本与测试一体，符合仓库默认。
- **Next.js（App Router, TypeScript）**：官方脚手架即可得到可运行的前端应用，客户端组件足够承载 WebGL/指针动效。
- **Tailwind CSS**：快速做出克制的工作室排版，无需维护大份 CSS。
- **shadcn/ui（最小集：button、input、slider、tabs、card、badge、separator、sonner、label、toggle）**：高质感控件按需复制进仓库。
- **React Bits 官方 registry（`@react-bits/*-TS-TW`）**：用 shadcn CLI 安装真实组件源码，避免手写仿制品。
- **`motion`**：BlurText 官方依赖，用于模糊入场动画。

## Deferred（暂缓项及原因）

- **其余 React Bits 组件目录**：MVP 用 6 个招牌效果验证试玩闭环即可。
- **参数写入 URL / 分享链接**：需要路由状态设计，单用户试玩先用内存状态。
- **浅色/深色主题切换**：先固定深色工作室表面，保证动效对比度。
- **导出截图或录屏**：依赖额外浏览器能力，与「复制代码」主路径无关。
- **Git hooks**：仓库未要求，MVP 用 `bun test` / `tsc` / `lint` 手动校验。
