import type { ManualItem } from "./types";

/** 需要人工判断的主观检查项,勾选状态按 URL 存在 localStorage */
export const MANUAL_ITEMS: ManualItem[] = [
  {
    id: "privacy-complete",
    category: "security",
    label: "隐私政策与服务条款内容完整",
    description: "不只是有链接:条款覆盖数据收集、用途、第三方共享与联系方式。",
  },
  {
    id: "cookie-consent",
    category: "security",
    label: "Cookie / 追踪同意提示",
    description: "若使用统计或广告脚本,面向欧盟等地区用户时提供同意横幅。",
  },
  {
    id: "image-compression",
    category: "experience",
    label: "图片已压缩并使用现代格式",
    description: "大图经过压缩(WebP/AVIF 优先),没有几 MB 的原图直出。",
  },
  {
    id: "color-contrast",
    category: "experience",
    label: "文字色彩对比度达标",
    description: "正文对比度至少 4.5:1,浅灰字体在手机户外也能看清。",
  },
  {
    id: "form-validation",
    category: "conversion",
    label: "表单有校验与防垃圾措施",
    description: "必填校验、错误提示友好,公开表单有验证码或蜜罐防刷。",
  },
  {
    id: "clear-cta",
    category: "conversion",
    label: "首屏有清晰的主行动按钮 (CTA)",
    description: "访客 3 秒内知道这是什么、能干什么、下一步点哪里。",
  },
];
