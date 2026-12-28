# AffectUI Agent 工作面板

## Goal（一句话目标）

让开发者在单页里看完一次模拟的多智能体运行——计划树、工具调用、执行轨迹、智能体交接、人工审批——并一键复制对应 AffectUI 组件的安装命令。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API、不调用外部模型的 Next.js 应用，简体中文 UI，Apple 风格克制排版：

- **模拟运行逐步播放**：本地 mock 事件流驱动智能体树 / 计划、工具调用、执行轨迹、一次智能体交接，以及必须由用户批准或拒绝才会继续的人工审批。
- **播放控件**：开始、暂停、重播、倍速（0.5× / 1× / 2×），以及 3 个示例场景。
- **组件目录面板**：展示当前用到的 AffectUI 组件、用途和安装命令，一键复制。
- **真实组件优先**：能从公开 registry 安装的 AffectUI 免费组件（Tool Call Card、Decision Inbox、Tree View、Thinking Loader、Badge、Segmented Control、Code Block）装进项目并用于界面；Pro 组件（Agent Tree、Trace Waterfall、Agent Handoff、Approval Card）在目录中标明，界面用本地演示视图表达同一交互。
- **最小测试网**：`bun test` 覆盖模拟状态机（开始 / 暂停 / 重播 / 倍速 / 审批等待 / 场景切换）。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无协作
- ❌ 无数据库、无服务端持久化
- ❌ 无后端 API、不调用任何外部 AI 模型
- ❌ 不购买或绕过 AffectUI Pro 授权；不伪造 Pro 组件源码
- ❌ 不做真实工具执行、不做可编辑工作流
- ❌ 不做多语言 UI（只做简体中文）

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + 最小 shadcn/ui），看到中文标题、场景切换和空闲工作面板。
2. **一次完整模拟**：点「开始」后，计划树展开、工具调用逐条出现、轨迹推进、发生一次交接，并停在审批步骤等待用户。
3. **人在回路**：批准后运行继续并完成；拒绝后运行结束为已拒绝。暂停、重播、倍速、切换场景都立刻反映到面板。
4. **带走安装命令**：组件目录列出本演示用到的 AffectUI 组件与 `bunx shadcn@latest add …` 命令，复制后有确认。
5. **最小测试网**：状态机单元测试通过；`bunx tsc --noEmit` 与 `bun run lint` 通过。

## Stack（技术栈及一行理由）

- **Bun**：运行时 / 包管理 / 脚本与测试，与仓库默认一致。
- **Next.js（App Router, TypeScript）**：官方 `create-next-app` 脚手架，单页客户端演示足够。
- **Tailwind CSS**：原子类快速做出干净的工作台布局。
- **shadcn/ui（最小集：button、card、badge、separator）**：外壳控件与分区，按需复制进仓库。
- **AffectUI 免费组件（shadcn registry）**：本演示要展示的智能体 UI 本身，单文件拷入即可用。
- **纯函数状态机（`lib/simulation.ts`）**：播放、暂停、审批等待可在无 DOM 下单测。

## Deferred（暂缓项及原因）

- **AffectUI Pro 源码接入**：Agent Tree / Trace Waterfall / Agent Handoff / Approval Card 需要付费 token，MVP 用目录说明 + 本地演示视图。
- **真实模型与工具运行时**：与「本地 mock、无外部 API」约束冲突。
- **localStorage 记住上次场景**：刷新回到默认场景即可演示。
- **深色模式切换**：AffectUI 组件已支持 `dark`，MVP 先做浅色工作台。
