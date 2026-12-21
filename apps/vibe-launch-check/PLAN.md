# Vibe Launch Check — 上线前自检工具

## Goal（一句话目标）

让 vibe coding 开发者在上线前 30 秒内，通过输入网址得到一份覆盖安全、SEO、体验、转化四大类的自动化体检报告和可勾选的人工清单，并能一键复制分享。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库的单屏 Next.js 应用：

- 输入 URL → 服务端 `/api/check` 实时抓取并跑 13 项自动化检测（HTTPS、密钥泄露、title/description、OG 分享卡、favicon、robots/sitemap、图片 alt、自定义 404、viewport、响应时间与页面体积、抽样死链、隐私/条款链接提示、统计脚本提示）。
- 6 项主观项（隐私条款完整性、Cookie 同意、图片压缩、色彩对比度、表单校验与防垃圾、清晰 CTA）以交互式人工清单呈现，勾选状态按 URL 持久化到 `localStorage`，并实时重算总分。
- 0–100 总分 + 通过/警告/失败/待人工计数，按「安全与合规、SEO 与分享、体验与性能、转化与细节」分组展示，每项附证据与修复建议。
- 一键「复制 Markdown 体检报告」。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无团队协作
- ❌ 无数据库、无历史记录服务端存储（仅 `localStorage`）
- ❌ 无付费外部 API（Lighthouse API、截图服务等一律不用）
- ❌ 不做无头浏览器渲染（只分析初始 HTML 与抽样 JS），不做 JS 执行后的 SPA 深度审计
- ❌ 不做全站爬取，死链只抽样最多 8 条
- ❌ 不做定时监控 / Webhook 通知

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js (App Router + Tailwind + shadcn/ui)，看到带 URL 输入框的单屏页面。
2. **一次真实体检**：输入 `https://example.com` 点击「开始体检」，`/api/check` 返回全部自动化检测结果并渲染为分组卡片，带加载进度态。
3. **安全不被滥用**：`/api/check` 拒绝 localhost / 私有网段 / 非 http(s) 协议，单请求短超时，密钥匹配值在输出中脱敏；配套单元测试通过。
4. **人工清单闭环**：勾选主观项 → 总分实时变化 → 刷新页面后按 URL 恢复勾选状态。
5. **可分享的结果**：总分环 + 四类分组 + 每项证据与建议 + 「复制 Markdown 体检报告」可直接粘贴使用。
6. **最小测试网**：`bun test` 覆盖 URL/SSRF 校验、密钥泄露检测（含脱敏）、评分计算。

## Stack（技术栈及一行理由）

- **Bun**：运行时 / 包管理 / 脚本与测试一把梭，安装快且自带 test runner。
- **Next.js 16 (App Router, TypeScript)**：官方脚手架开箱即得前端页面 + `/api/check` 服务端路由，单仓库内自包含。
- **Tailwind CSS 4**：原子类快速做出干净克制的单屏排版，无需维护 CSS 文件。
- **shadcn/ui（最小集：button、input、card、badge、checkbox、progress、skeleton、sonner）**：高质感无头组件按需复制进仓库，零额外运行时依赖。
- **原生 `fetch` + `AbortSignal.timeout`**：服务端检测全部用标准库完成，不引入 HTTP 客户端依赖。
- **`localStorage`**：单用户人工清单持久化的最简方案，免数据库。

## Deferred（暂缓项及原因）

- **无头浏览器（Playwright）渲染审计**：能显著提升 SPA 检测准确度，但重依赖、冷启动慢，MVP 用初始 HTML 分析已覆盖主要场景。
- **Lighthouse 性能 / 可访问性评分**：价值高但依赖 Chrome 运行时，与「无付费/重型外部依赖」冲突。
- **检测历史与趋势对比**：需要存储层，单用户 MVP 用即时报告 + 复制 Markdown 替代。
- **色彩对比度 / 图片压缩自动检测**：需要渲染与资源下载分析，先归入人工清单。
- **多语言 UI**：目标用户为中文 vibe coding 社区，先只做简体中文。
