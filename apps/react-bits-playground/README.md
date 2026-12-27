# React Bits 动效试玩台

单用户 MVP：在一个工作室界面里试玩 6 个 [React Bits](https://reactbits.dev) 招牌组件，实时改参数，并复制带当前取值的 JSX 与安装命令。界面文案为简体中文。无登录、无数据库、无后端 API。

产品规划见 [PLAN.md](./PLAN.md)。

## 快速开始

需要 [Bun](https://bun.sh)。

```bash
cd apps/react-bits-playground
bun install
bun run dev
```

打开 http://localhost:3000。

## 可试玩效果

- **文字动画**：BlurText（模糊揭示）、ShinyText（金属扫光）
- **背景动效**：Aurora（流动极光）、DotGrid（弹性点阵）
- **光标与悬停**：SpotlightCard（指针聚光）、Magnet（磁力吸附）

组件源码通过 shadcn CLI 从 `@react-bits/*-TS-TW` 安装，可在 `components/` 中直接阅读。

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

单元测试覆盖代码片段序列化，以及参数 clamp / reset 辅助函数。

## 技术栈

Bun · Next.js（App Router）· TypeScript · Tailwind CSS · shadcn/ui · React Bits registry
