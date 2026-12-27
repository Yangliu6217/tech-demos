export type CheckStatus = "pass" | "warn" | "fail";

export type CategoryId = "security" | "seo" | "experience" | "conversion";

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  security: "安全与合规",
  seo: "SEO 与分享",
  experience: "体验与性能",
  conversion: "转化与细节",
};

export interface CheckItem {
  id: string;
  category: CategoryId;
  label: string;
  status: CheckStatus;
  /** 检测到的具体证据，展示给用户 */
  evidence: string;
  /** 一句话修复建议（pass 时可为空） */
  tip: string;
}

export interface CheckReport {
  /** 用户输入的 URL（规范化后） */
  inputUrl: string;
  /** 跟随重定向后的最终 URL */
  finalUrl: string;
  checkedAt: string;
  durationMs: number;
  items: CheckItem[];
}

export interface ManualItem {
  id: string;
  category: CategoryId;
  label: string;
  description: string;
}
