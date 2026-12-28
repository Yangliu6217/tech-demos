# Sakuga VFX 动漫点击特效试玩台

## Goal（一句话目标）

让前端开发者在一块简体中文试玩台里亲手点玩 8 个真实 Sakuga VFX 控件，对照普通控件看动漫打击感，调节库内手感参数，并一键复制该控件的用法片段。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API 的单屏 Next.js 应用：

- 画廊展示 8 个代表性 Sakuga VFX 控件（MIT 许可，vendored 官方单文件脚本）：冲击按钮、水花开关、弹簧滑杆、斩击复选、滑动标签、蓄力确认、连击星级、闪步分段。画廊卡片可直接点击试玩，也可点选进入舞台。
- 聚焦舞台：当前选中控件的大尺寸试玩区；「重播」触发该控件的官方反应（如 `impact()` / `flip()` / `simulateCharge()`）；并排「Sakuga 特效 vs 普通控件」对照。
- 手感控件：库公开的 `window.SakugaFX.tune` — 特效强度 `fxScale`、弹簧刚度 `stiffness`、音效字号 `sfxSize`、二拍动画 `onTwos`；「重置」恢复控件状态与默认手感。
- 一键复制当前选中控件的 HTML 用法片段（含 script 标签与元素标记）。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无数据库、无后端 API
- ❌ 不调用任何外部 AI 模型
- ❌ 不覆盖全部 31 个 Sakuga 控件，只做 8 个代表性样本
- ❌ 不重绘或改写 Sakuga 特效本身（只加载官方文件并接线）
- ❌ 不做多语言 UI（仅简体中文）
- ❌ 不做参数写入 URL / 导出视频

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + 最小 shadcn/ui），看到中文试玩台壳层。
2. **画廊可点玩**：8 个真实自定义元素加载成功，卡片上可直接交互并看到打击特效。
3. **舞台对照闭环**：点选控件进入舞台；重播可用；左侧 Sakuga、右侧普通控件并排对照。
4. **手感与重置**：拖动强度 / 刚度 / 字号、切换二拍，下一次反应立即换手感；重置回到默认。
5. **代码可带走**：用法片段随选中控件更新；「复制片段」写入剪贴板并给出反馈。
6. **最小测试网**：`bun test` 覆盖控件目录完整性与用法片段生成。

## Stack（技术栈及一行理由）

- **Bun**：运行时 / 包管理 / 脚本与测试一体，符合仓库默认。
- **Next.js（App Router, TypeScript）**：官方脚手架即可得到可运行的前端，客户端组件足够承载自定义元素。
- **Tailwind CSS**：快速做出干净克制的试玩台排版。
- **shadcn/ui（最小集：button、card、badge、slider、switch、separator、sonner）**：试玩台外壳按需复制进仓库。
- **Sakuga VFX 官方单文件脚本（MIT）**：直接 vendoring `public/sakuga-vfx/*.js`，用真实控件而不是仿制品。

## Deferred（暂缓项及原因）

- **其余 23 个 Sakuga 控件**：MVP 用 8 个覆盖按钮 / 开关 / 滑杆 / 选择类即可验证试玩闭环。
- **主题切换（Classic Paper / Manga Ink）**：先固定纸面风格，避免分散对照注意力。
- **参数持久化**：单次试玩会话足够演示。
- **Git hooks**：仓库未要求，MVP 用 `bun test` / `tsc` / `lint` 手动校验。
