import {
  applyTweaks,
  resolveAccent,
  type Theme,
  type Tweaks,
} from "./themes";

const RADIUS_LABEL: Record<Tweaks["radius"], string> = {
  sharp: "锐利",
  default: "默认",
  round: "圆润",
};

const SPACING_LABEL: Record<Tweaks["spacing"], string> = {
  compact: "紧凑",
  default: "默认",
  airy: "疏朗",
};

export function generateDesignMd(theme: Theme, tweaks: Tweaks): string {
  const tokens = applyTweaks(theme, tweaks);
  const accent = resolveAccent(theme, tweaks.accentId || theme.defaultAccentId);

  const tokenLines = Object.entries(tokens)
    .map(([key, value]) => `- \`${key}\`: \`${value}\``)
    .join("\n");

  const rules = theme.rules
    .map(
      (rule) =>
        `### ${rule.title}\n\n- 对照（AI 模板感）：${rule.slop}\n- 本风格：${rule.craft}`,
    )
    .join("\n\n");

  return `# DESIGN.md — ${theme.name}

> 给编码代理与设计协作使用的视觉约束。先读气氛，再落颜色、字体、布局与禁区。同一产品内容，只允许按本文换肤。

## 1. 视觉气氛

${theme.atmosphere}

一句话：${theme.tagline}

当前微调：圆角 **${RADIUS_LABEL[tweaks.radius]}**（${tokens["--preview-radius"]}），留白 **${SPACING_LABEL[tweaks.spacing]}**（基准 ${tokens["--preview-space"]}），强调色 **${accent.name}**（${accent.value}）。

## 2. 色彩

${theme.paletteNotes.map((note) => `- ${note}`).join("\n")}
- 当前强调色：${accent.name} \`${accent.value}\`，其上文字 \`${accent.fg}\`
- 画布 \`${tokens["--preview-bg"]}\`，正文 \`${tokens["--preview-fg"]}\`，次级文字 \`${tokens["--preview-muted"]}\`
- 表面 \`${tokens["--preview-surface"]}\`，边框 \`${tokens["--preview-border"]}\`

最多使用一个强调色。强调色只出现在主行动、关键状态和少量标记上。

## 3. 字体

${theme.typeNotes.map((note) => `- ${note}`).join("\n")}
- 展示字体：\`${tokens["--preview-font-display"]}\`
- 正文字体：\`${tokens["--preview-font-body"]}\`
- 等宽字体：\`${tokens["--preview-font-mono"]}\`
- 标题字号约 \`${tokens["--preview-hero-size"]}\`，字距 \`${tokens["--preview-tracking"]}\`

层级靠字号、字重和颜色，不靠渐变字或描边字。

## 4. 布局

${theme.layoutNotes.map((note) => `- ${note}`).join("\n")}
- 间距基准：\`${tokens["--preview-space"]}\`
- 圆角：\`${tokens["--preview-radius"]}\`
- 投影：\`${tokens["--preview-shadow"]}\`

页面必须包含同一组内容：Hero、三则功能、指标条、主行动按钮。换肤不得改写信息架构。

## 5. 组件

${theme.componentNotes.map((note) => `- ${note}`).join("\n")}

## 6. 相对 AI 模板感的工艺规则

${rules}

## 7. 反模式

${theme.antiPatterns.map((item) => `- ${item}`).join("\n")}
- 不要发明新的口号徽章来填补空白。
- 不要在未更新本文的情况下引入第二强调色。

## 8. CSS 自定义属性

\`\`\`css
.preview-root {
${Object.entries(tokens)
  .map(([key, value]) => `  ${key}: ${value};`)
  .join("\n")}
}
\`\`\`

## 9. Token 清单

${tokenLines}
`;
}

export function designMdFilename(theme: Theme): string {
  return `DESIGN-${theme.id}.md`;
}
