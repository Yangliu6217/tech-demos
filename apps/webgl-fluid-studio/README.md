# 流体流光画布

单用户 WebGL 流体 MVP。全屏 Navier-Stokes 画布、四套中文色盘、毛玻璃控制面板，以及 PNG 壁纸导出。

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

若浏览器不支持 WebGL2 浮点纹理，会自动降级到 Canvas 2D 流体，画布仍可交互。
