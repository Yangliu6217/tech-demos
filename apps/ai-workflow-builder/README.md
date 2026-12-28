# AI 工作流编辑器

单用户 MVP：用 React Flow 画布编排输入、提示词、模型、工具、条件和输出节点，载入示例模板，本地模拟运行，并导入 / 导出 JSON。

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

无登录、无数据库、无后端 API，不调用外部模型。
