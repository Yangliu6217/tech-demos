# DialKit 交互手感实验室

单用户 MVP：在一块简体中文画布上，用真实的 `dialkit` 运行时（`useDialKitController` + `<DialRoot />`）实时调节三件可交互物件的手感。

## 运行

```bash
cd apps/dialkit-feel-lab
bun install
bun run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 能做什么

- 几何柔光卡片叠层：悬停倾斜、点击抬起
- 弹簧微交互按钮：按下收缩、松开回弹
- 可变字重动态标题：字重、字距、漂移
- 右侧 DialKit 面板实时改弹簧、圆角、柔光模糊、字重和色板
- 四套手感预设，以及一键复制 JSON / 代码片段

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```
