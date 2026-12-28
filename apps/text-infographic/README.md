# 文字成图

把标题和若干条目即时排成信息图。本地规则解析，不调用外部模型。

## 运行

```bash
cd apps/text-infographic
bun install
bun run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## 用法

1. 填写标题，每行一条。可用 `标题 | 描述` 或 `标题：描述`。
2. 点示例文本，或自己改写。
3. 切换流程步骤、时间线、循环、对比、金字塔。
4. 调整配色、圆角、密度、序号和描述。
5. 导出 SVG 或 PNG。

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

## 范围

单用户、无登录、无数据库、无后端 API。详见 [PLAN.md](./PLAN.md)。
