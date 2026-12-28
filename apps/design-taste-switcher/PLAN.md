# Taste Skill 设计风格切换台

## Goal（一句话目标）

让设计师和开发者在同一块真实产品页上即时切换五种视觉身份，看清「默认 AI 模板感」和有意图的工艺差在哪里，并一键带走可粘贴的 `DESIGN.md`。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库、无后端 API 的单屏 Next.js 应用，界面为简体中文：

- **同一内容、五种皮肤**：一块迷你 AI 产品落地页（Hero、三卡功能网格、指标条、CTA）。切换风格时整页视觉身份同步变化：
  1. 默认 AI 模板感（AI Slop Baseline）— 紫蓝渐变、重投影、玻璃拟态、口号徽章，作为对照样本
  2. Apple 极简工艺 — 大留白、克制字阶、发丝线、中性表面
  3. 瑞士网格编辑风 — 不对称网格、严格字阶、黑/纸/朱红、0px 直角
  4. 柔和未来光晕 — 黑曜石底、几何形体、径向环境光、等宽点缀
  5. 温暖纸质手作 — 象牙纸底、衬线标题、墨线边框、编辑节奏
- **设计审计 + Token 检查器**：并排说明当前风格相对 AI Slop 的 3–4 条具体规则（间距节奏、字体对比、色彩克制、边框/圆角纪律），并实时列出 CSS 自定义属性。
- **一键导出 `DESIGN.md`**：按当前风格生成可粘贴的结构化指南；可选微调「圆角大小 / 留白密度 / 强调色」；提供「复制 DESIGN.md」和「下载 .md」。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无协作
- ❌ 无数据库、无服务端持久化
- ❌ 无后端 API、无外部模型调用
- ❌ 不接入真实设计工具（Figma / Stitch）
- ❌ 不做完整多页站点或可编辑画布
- ❌ 不做多语言 UI（先只做简体中文）

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + shadcn/ui），看到中文单屏切换台。
2. **同一内容即时换肤**：点击五种风格，预览页的 Hero / 三卡 / 指标 / CTA 全部跟着变，对照样本与四种工艺风格一眼可辨。
3. **审计说得清**：选中风格后，审计区给出相对 AI Slop 的具体规则，Token 检查器列出当前 CSS 变量。
4. **带走 DESIGN.md**：微调圆角 / 留白 / 强调色后，Markdown 同步更新；复制与下载都能拿到完整文档。
5. **最小测试网**：`bun test` 覆盖五种主题 token 完整性，以及 `DESIGN.md` 生成（含微调开关）。

## Stack（技术栈及一行理由）

- **Bun**：运行时、包管理、脚本与测试同一套工具，符合仓库默认。
- **Next.js（App Router, TypeScript）**：官方脚手架给出页面与字体加载，单应用自包含。
- **Tailwind CSS**：用 CSS 变量驱动预览换肤，不必为每种风格维护一套组件树。
- **shadcn/ui（最小集：button、badge、tabs、toggle-group、label、separator）**：切换、微调和导出按钮用现成无头组件。
- **`next/font`（Geist / Noto Sans SC / Noto Serif SC / IBM Plex Mono）**：中文界面与各风格字族可本地加载，无需运行时 CDN。
- **纯前端状态**：单用户 MVP 用 React state 即可，免存储层。

## Deferred（暂缓项及原因）

- **自定义主题编辑器**：MVP 用三档微调足够演示 `DESIGN.md` 如何吸收约束。
- **截图对比 / 像素 diff**：需要画布或无头浏览器，先靠并排审计文案讲清差异。
- **localStorage 记住上次风格**：刷新回到默认对照样本更利于演示「先看 slop」。
- **Cloudflare 路径部署配置**：仓库级 Pages 项目由根配置负责，本 demo 不改根文件。
