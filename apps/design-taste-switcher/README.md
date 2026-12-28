# 设计风格切换台

Taste Skill 启发的单用户演示：同一块 AI 产品落地页，即时切换五种视觉身份，对照默认「AI 模板感」，并导出可粘贴的 `DESIGN.md`。

## 运行

```bash
bun install
bun run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## 能做什么

- 切换：默认 AI 模板感、Apple 极简工艺、瑞士网格编辑风、柔和未来光晕、温暖纸质手作
- 查看设计审计与实时 CSS Token
- 微调圆角 / 留白 / 强调色，复制或下载 `DESIGN.md`

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

无登录、无数据库、无后端 API。
