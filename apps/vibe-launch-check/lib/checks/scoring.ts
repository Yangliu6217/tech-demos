import type { CheckItem, CheckStatus } from "./types";
import { MANUAL_ITEMS } from "./manual-items";

/**
 * 评分:自动化检测 85 分 + 人工清单 15 分,总分 100。
 * pass = 满分权重,warn = 一半,fail = 0;
 * 人工项勾选 = 满分权重,未勾选 = 0(计为 manual-todo,不算 fail)。
 */

export const AUTO_WEIGHTS: Record<string, number> = {
  https: 8,
  secrets: 12,
  "privacy-links": 4,
  "title-desc": 8,
  "social-share": 8,
  favicon: 4,
  "robots-sitemap": 5,
  viewport: 6,
  performance: 8,
  "img-alt": 5,
  "broken-links": 8,
  "custom-404": 5,
  analytics: 4,
};

export const MANUAL_WEIGHTS: Record<string, number> = {
  "privacy-complete": 3,
  "cookie-consent": 2,
  "image-compression": 2,
  "color-contrast": 2,
  "form-validation": 3,
  "clear-cta": 3,
};

export const TOTAL_WEIGHT =
  Object.values(AUTO_WEIGHTS).reduce((a, b) => a + b, 0) +
  Object.values(MANUAL_WEIGHTS).reduce((a, b) => a + b, 0);

export interface ScoreSummary {
  score: number;
  passCount: number;
  warnCount: number;
  failCount: number;
  manualDoneCount: number;
  manualTodoCount: number;
}

function statusFactor(status: CheckStatus): number {
  if (status === "pass") return 1;
  if (status === "warn") return 0.5;
  return 0;
}

export function calculateScore(
  autoItems: Pick<CheckItem, "id" | "status">[],
  manualChecked: Set<string> | string[],
): ScoreSummary {
  const checked = manualChecked instanceof Set ? manualChecked : new Set(manualChecked);

  let earned = 0;
  let passCount = 0;
  let warnCount = 0;
  let failCount = 0;

  for (const item of autoItems) {
    const weight = AUTO_WEIGHTS[item.id] ?? 0;
    earned += weight * statusFactor(item.status);
    if (item.status === "pass") passCount++;
    else if (item.status === "warn") warnCount++;
    else failCount++;
  }

  let manualDoneCount = 0;
  for (const item of MANUAL_ITEMS) {
    if (checked.has(item.id)) {
      earned += MANUAL_WEIGHTS[item.id] ?? 0;
      manualDoneCount++;
    }
  }

  return {
    score: Math.round((earned / TOTAL_WEIGHT) * 100),
    passCount,
    warnCount,
    failCount,
    manualDoneCount,
    manualTodoCount: MANUAL_ITEMS.length - manualDoneCount,
  };
}

export function scoreLevel(score: number): { label: string; tone: "good" | "mid" | "bad" } {
  if (score >= 85) return { label: "可以上线", tone: "good" };
  if (score >= 60) return { label: "还差一点", tone: "mid" };
  return { label: "先别上线", tone: "bad" };
}
