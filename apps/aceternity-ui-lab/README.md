# Aceternity UI 动效组件试玩台

单用户 MVP：在一块深色舞台上试玩 6 个 [Aceternity UI](https://ui.aceternity.com/) 招牌组件，实时改参数，并复制带当前取值的 JSX 与安装命令。界面文案为简体中文。无登录、无数据库、无后端 API。

产品规划见 [PLAN.md](./PLAN.md)。

## 快速开始

需要 [Bun](https://bun.sh)。

```bash
cd apps/aceternity-ui-lab
bun install
bun run dev
```

打开 http://localhost:3000。

## 可试玩组件

- **聚光灯** Spotlight
- **3D 卡片** 3D Card
- **光束背景** Background Beams
- **文字生成** Text Generate
- **浮动导航** Floating Dock
- **发光边框** Glowing Effect

组件源码通过 shadcn CLI 从 `@aceternity/*` 安装，可在 `components/ui/` 中直接阅读。试玩台为这些组件补了速度、强度、倾斜等实时参数。

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

单元测试覆盖组件目录、参数默认值 / 钳制，以及代码片段生成。

## 技术栈

Bun · Next.js（App Router）· TypeScript · Tailwind CSS · shadcn/ui · Aceternity UI registry · Motion
