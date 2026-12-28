# Motion Primitives Lab — 微交互手感台

对照普通 CSS 过渡与 `motion` 弹簧物理，调节刚度 / 阻尼 / 质量，并一键复制当前 JSX。展示 [Motion Primitives](https://motion-primitives.com) 风格的四个微交互：弹性展开卡片、磁吸 Dock、数字滚动计数器、滑动切换标签栏。

产品规划见 [PLAN.md](./PLAN.md)。

## 快速开始

需要 [Bun](https://bun.sh)。

```bash
cd apps/motion-primitives-lab
bun install
bun run dev
```

打开 http://localhost:3000。

## 怎么玩

1. 点「播放对照」，同时看 CSS 过渡和弹簧落点。
2. 试用四个演示：展开卡片、滑过 Dock、加减或随机跳变数字、切换标签。
3. 右侧拧刚度 / 阻尼 / 质量，或点「Apple 丝滑」「清脆回弹」「柔和阻尼」「普通 CSS 对比」。
4. 代码面板会跟着当前参数更新，点「复制代码」即可粘贴。

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

覆盖弹簧预设校验、参数钳制、实时代码片段生成。

## 技术栈

Bun · Next.js（App Router）· TypeScript · Tailwind CSS · shadcn/ui · `motion`。无登录、无数据库、无后端 API。
