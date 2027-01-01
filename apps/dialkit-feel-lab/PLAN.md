# DialKit 交互手感实验室

## Goal（一句话目标）

让设计师和前端开发者在一块简体中文画布上，用真实的 DialKit 面板实时拧弹簧、圆角、柔光、字重和色板，感受三件可交互物件的手感变化，并一键带走当前调参。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API 的单屏 Next.js 应用：

- 主画布三件可交互物件，全部接到 `useDialKit` / `useDialKitController` 与 `<DialRoot />`：
  - **几何柔光卡片叠层**：分层几何卡片，悬停倾斜、点击抬起，圆角与柔光模糊实时跟随面板。
  - **弹簧微交互按钮**：按下收缩、松开回弹，弹簧物理（时长 / 弹性或刚度阻尼）实时跟随面板。
  - **可变字重动态标题**：可变字体字重、字距与轻微运动实时跟随面板。
- DialKit 面板拖动滑块时，上述参数立刻作用到三件物件。
- 3–4 套内置手感预设（例如 Apple 克制、清脆回弹、厚重阻尼、霓虹实验），一键切换。
- 一键复制当前调参为 JSON，以及可粘贴的 DialKit / 样式代码片段。
- 界面为干净的简体中文，Apple 式留白、几何形体与柔光。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无协作
- ❌ 无数据库、无服务端持久化
- ❌ 无后端 API、不调用外部 AI 模型
- ❌ 不接入 DialKit 的 Vite 插件（本应用是 Next.js；运行时用 React API）
- ❌ 不做时间轴编排、不做多页站点
- ❌ 不做多语言 UI（仅简体中文）

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + shadcn/ui），看到中文实验室布局与 DialKit 面板。
2. **三件物件可玩**：卡片可悬停 / 倾斜 / 点击；按钮有按下回弹；标题字重与字距可见。
3. **调参闭环**：拖动 DialKit 滑块，圆角、柔光模糊、弹簧、字重、色板立刻变化；点预设整组参数切换。
4. **带走配置**：复制 JSON 与代码片段到剪贴板，并有成功反馈。
5. **最小测试网**：`bun test` 覆盖预设完整性、参数钳制 / 归一化、JSON 与代码片段序列化。

## Stack（技术栈及一行理由）

- **Bun**：运行时、包管理、脚本与测试同一套工具，符合仓库默认。
- **Next.js（App Router, TypeScript）**：官方脚手架，单应用自包含；DialKit 在客户端组件里用 `"use client"`。
- **Tailwind CSS**：快速做出克制的实验室排版与柔光层。
- **shadcn/ui（最小集：button、badge、separator、sonner）**：预设切换、复制与反馈用现成无头组件。
- **`dialkit`（`useDialKit` / `useDialKitController` + `<DialRoot />`）**：本演示要展示的实时调参运行时；保存到源码的 Vite / Next 辅助器不纳入 MVP。
- **`motion`（`motion/react`）**：把 DialKit 返回的弹簧 `TransitionConfig` 接到卡片倾斜与按钮回弹。
- **`next/font` 可变字体**：标题字重轴可被滑块连续驱动。

## Deferred（暂缓项及原因）

- **`withDialKit` 写回源码**：MVP 用运行时面板 + 复制配置即可演示调参闭环。
- **DialKit Timeline**：三件物件的手感不需要时间轴。
- **localStorage 记住上次预设**：刷新回到默认预设更利于演示。
- **Cloudflare 路径部署配置**：仓库级 Pages 项目由根配置负责，本 demo 不改根文件。
