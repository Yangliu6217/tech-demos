# 纸艺小场景

单用户 MVP：一座可旋转、可开合的立体纸艺庭院。可切换春日庭院 / 秋日枫桥 / 雪夜灯会，切换昼夜灯光，点击纸片看小反应，并导出当前画面 PNG。

手法参考 [xikhar/papercraft](https://github.com/xikhar/papercraft)：平面纸片、折痕立起、切边、世界色软阴影、俯视微距镜头。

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
