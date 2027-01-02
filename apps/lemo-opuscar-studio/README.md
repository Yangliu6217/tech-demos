# Lemo-Opuscar 代码短片风格导演台

单用户 MVP：在浏览器里用 8 套程序化 Canvas 视觉风格预览、剪辑并导出中文代码短片，同时生成 `STYLE.md` 与导演 Prompt。

## 运行

```bash
cd apps/lemo-opuscar-studio
bun install
bun run dev
```

打开 [http://localhost:3000](http://localhost:3000)。无需 API Key，默认可播放样片并使用本地导演模式。

## 测试

```bash
bun test
bunx tsc --noEmit
bun run lint
```

## 可选 BYOK

右上角「模型接口设置」可填写 OpenAI 兼容的 Base URL、API Key 与 Model。设置只保存在浏览器 `localStorage`。
