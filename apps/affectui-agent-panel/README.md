# AffectUI Agent 工作面板

单用户 MVP：在浏览器里回放一次模拟的多智能体运行，查看计划树、工具调用、执行轨迹、交接和人工审批，并复制 AffectUI 组件的安装命令。

数据全部来自本地 mock，不调用外部模型。

## 运行

```bash
bun install
bun run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

无登录、无数据库、无后端 API。
