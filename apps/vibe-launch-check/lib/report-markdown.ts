import { MANUAL_ITEMS } from "./checks/manual-items";
import { calculateScore, scoreLevel } from "./checks/scoring";
import { CATEGORY_LABELS, type CategoryId, type CheckReport, type CheckStatus } from "./checks/types";

const STATUS_EMOJI: Record<CheckStatus, string> = {
  pass: "✅",
  warn: "⚠️",
  fail: "❌",
};

const CATEGORY_ORDER: CategoryId[] = ["security", "seo", "experience", "conversion"];

export function buildMarkdownReport(report: CheckReport, manualChecked: Set<string>): string {
  const summary = calculateScore(report.items, manualChecked);
  const level = scoreLevel(summary.score);
  const lines: string[] = [];

  lines.push(`# 上线前体检报告`);
  lines.push("");
  lines.push(`- **检测地址**:${report.finalUrl}`);
  lines.push(`- **检测时间**:${new Date(report.checkedAt).toLocaleString("zh-CN")}`);
  lines.push(`- **综合得分**:**${summary.score} / 100**(${level.label})`);
  lines.push(
    `- **结果统计**:✅ 通过 ${summary.passCount} · ⚠️ 警告 ${summary.warnCount} · ❌ 失败 ${summary.failCount} · 📝 人工待办 ${summary.manualTodoCount}`,
  );
  lines.push("");

  for (const category of CATEGORY_ORDER) {
    const autoItems = report.items.filter((i) => i.category === category);
    const manualItems = MANUAL_ITEMS.filter((i) => i.category === category);
    if (autoItems.length === 0 && manualItems.length === 0) continue;

    lines.push(`## ${CATEGORY_LABELS[category]}`);
    lines.push("");
    for (const item of autoItems) {
      lines.push(`- ${STATUS_EMOJI[item.status]} **${item.label}** — ${item.evidence}`);
      if (item.tip) lines.push(`  - 💡 ${item.tip}`);
    }
    for (const item of manualItems) {
      const done = manualChecked.has(item.id);
      lines.push(`- ${done ? "☑️" : "📝"} **${item.label}**(人工确认${done ? ":已完成" : ":待办"})`);
    }
    lines.push("");
  }

  lines.push(`---`);
  lines.push(`由 Vibe Launch Check 生成 · 仅基于初始 HTML 的自动化抽样检测,结果供上线前参考`);
  return lines.join("\n");
}
