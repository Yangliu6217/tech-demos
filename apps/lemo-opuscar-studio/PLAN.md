# Lemo-Opuscar 代码短片风格导演台 — 单用户 MVP

## Goal（一句话目标）

让用户在浏览器里用 8 套真正的程序化 Canvas 视觉风格，即时预览、剪辑并导出一支 3–5 镜的中文代码短片，同时生成可交给 coding agent 的 `STYLE.md` 与导演 Prompt。

## Single-user MVP（单用户 MVP）

一个无登录、无数据库的 Next.js 单页导演台（简体中文、Apple 风深色工作室 UI）：

- 8 套独立 Canvas 2D 程序化渲染管线（霓虹灯管、水彩晕染、LiDAR 点云测绘、35mm 日系胶片、Risograph 孔版印刷、瑞士动态字体、浮世绘木刻、赛博线框蓝图），每套有自己的纹理、几何、运动、光影与字体，而不是 CSS 滤镜换色。
- 实时多镜舞台 + 时间轴：每镜可编辑标题、画面描述、字幕/旁白、景别/运镜、时长、视觉元素标签；标签驱动画布上实际出现的城市 / 海浪 / 森林 / 电车 / 星轨 / 几何 / 人物剪影。
- 镜头转场：硬切 / 叠化 / 闪白 / 遮罩。时间轴可拖动，支持播放 / 暂停 / 循环 / 重来、`16:9` / `9:16` / `1:1`，以及颗粒感、节奏速度、光效强度、字幕开关。
- 4 支可立即播放的中文样片：日系夏夜电车、深海 LiDAR 探测、霓虹雨夜便利店、极简设计宣言。
- 可选 BYOK AI 导演：一句话创意 →「AI 生成分镜」。右上角「模型接口设置」配置 Base URL / API Key / Model（SiliconFlow、DeepSeek、OpenAI、自定义），只写入 `localStorage`。无 Key 时走本地规则导演，并显示「本地导演模式 · 可在右上角配置 API Key」。
- Next.js Route Handler `src/app/api/generate-storyboard/route.ts`：调用 OpenAI 兼容 `/chat/completions`，校验并规范化分镜 JSON，失败返回中文错误，不记录 API Key。
- 真实导出：当前帧 PNG、整段短片 WebM（`canvas.captureStream()` + `MediaRecorder`）、`STYLE.md` + 逐镜导演 Prompt（复制与 `.md` 下载）。

### 明确不做（Explicit outs）

- ❌ 无登录、无多用户、无数据库
- ❌ 不内置、不硬编码任何 API Key；无 Key 时必须完整可用
- ❌ 不做 99 种风格、不做真实视频模型或音频配乐
- ❌ 不做云端渲染农场或服务端成片
- ❌ 不把用户密钥写入仓库或磁盘

## Outcome-oriented task list（垂直切片任务列表）

1. **能跑通的骨架**：`bun install && bun run dev` 启动 Next.js（App Router + Tailwind + 最小 shadcn/ui），看到深色中文导演台。
2. **画布立刻像一部短片**：默认样片自动播放，8 套风格切换后画面在纹理、几何、光影上明显不同；视觉标签会改变舞台元素。
3. **时间轴可剪**：3–5 镜可编辑，拖动 scrubber、切转场、切画幅、调颗粒 / 节奏 / 光效 / 字幕，播放控制可用。
4. **零 Key 也能当导演**：无 API Key 时输入创意生成 3–5 镜分镜并推荐风格；配置 Key 后走 `/api/generate-storyboard`。
5. **导出闭环**：PNG、WebM（带录制进度）、`STYLE.md` + 导演 Prompt 复制 / 下载。
6. **最小测试网**：`bun test` 覆盖风格目录、本地分镜与 motif 抽取、OpenAI 响应解析、时间轴定位、`STYLE.md` / Prompt 导出格式。

## Stack（技术栈及一行理由）

- **Bun**：运行时、包管理、脚本与测试一把梭。
- **Next.js（App Router, TypeScript, `src/`）**：官方脚手架同时给出前端页面与 Route Handler。
- **Tailwind CSS + 最小 shadcn/ui**：快速做出克制的深色工作室控件。
- **Canvas 2D**：8 套管线都在浏览器里程序化绘制，便于 `captureStream` 导出 WebM。
- **`localStorage`**：单用户 BYOK 设置的最简持久化，免数据库。
- **原生 `fetch`**：服务端调用用户自备的 OpenAI 兼容接口，不引入 SDK。

## Deferred（暂缓项及原因）

- **配乐与旁白 TTS**：需要音频合成与版权素材，MVP 用字幕 / 旁白文本即可成片。
- **99 种 Lemo-Opuscar 风格全量移植**：范围过大，先把指定 8 套做到可辨识的高完成度。
- **服务端成片与云存储**：与单用户、无数据库边界冲突。
- **多语言 UI**：目标用户为中文创作者，先只做简体中文。
