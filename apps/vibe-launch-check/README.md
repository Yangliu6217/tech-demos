# Vibe Launch Check — 上线前自检工具

为 vibe coding 开发者准备的上线前体检:输入网址,30 秒跑完 19 项检查(13 项自动化 + 6 项人工清单),按「安全与合规、SEO 与分享、体验与性能、转化与细节」四大类给出 0–100 总分、具体证据与修复建议,并支持一键复制 Markdown 体检报告。

灵感来自 vibe coding 社区流传的「上线前 20 条检查清单」。产品规划见 [PLAN.md](./PLAN.md)。

## 快速开始

需要 [Bun](https://bun.sh)(运行时 / 包管理 / 测试一体)。

```bash
cd apps/vibe-launch-check
bun install
bun run dev
```

打开 http://localhost:3000,输入网址(或点击示例)开始体检。

## 自动化检测项(服务端 `/api/check`)

- HTTPS 加密
- API 密钥 / 敏感信息泄露(HTML + 抽样同源 JS,匹配值一律脱敏输出)
- 页面标题与 meta description
- 社交分享预览(og:title / og:description / og:image / twitter:card)
- Favicon
- robots.txt 与 sitemap.xml
- 移动端 viewport
- 首屏响应时间与页面体积
- 图片 alt 覆盖率
- 死链抽查(最多 8 条,HEAD 失败回退 GET)
- 自定义 404 页面(随机路径 + 状态码 + 内容启发式)
- 隐私政策 / 条款链接提示
- 访问统计脚本提示

所有外部请求都经过 SSRF 防护(拒绝 localhost、私有/保留 IP、内网域名、非 http(s) 协议,重定向逐跳校验)并设有短超时。

## 人工清单(勾选后实时重算总分,按 URL 存 localStorage)

隐私条款完整性 · Cookie 同意 · 图片压缩 · 色彩对比度 · 表单校验与防垃圾 · 清晰主 CTA

## 测试

```bash
bun test
```

覆盖 URL/SSRF 校验、密钥泄露检测(含脱敏)、评分计算,共 75 个用例。

## 技术栈

Bun · Next.js 16(App Router)· TypeScript · Tailwind CSS 4 · shadcn/ui(最小组件集)。无数据库、无登录、无付费外部 API。
