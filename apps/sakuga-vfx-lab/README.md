# Sakuga VFX 动漫点击特效试玩台

单用户 MVP：在一块简体中文界面里试玩 8 个真实 [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) 控件，对照普通控件，调节库内手感参数，并复制用法片段。无登录、无数据库、无后端 API。

产品规划见 [PLAN.md](./PLAN.md)。

## 快速开始

需要 [Bun](https://bun.sh)。

```bash
cd apps/sakuga-vfx-lab
bun install
bun run dev
```

打开 http://localhost:3000。

## 可试玩控件

冲击按钮、水花开关、弹簧滑杆、斩击复选、滑动标签、蓄力确认、连击星级、闪步分段。官方单文件脚本以 MIT 许可放在 `public/sakuga-vfx/`。

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

单元测试覆盖控件目录与用法片段生成。

## 技术栈

Bun · Next.js（App Router）· TypeScript · Tailwind CSS · shadcn/ui · Sakuga VFX
