import { describe, expect, test } from "bun:test";
import { designMdFilename, generateDesignMd } from "./design-md";
import { DEFAULT_TWEAKS, getTheme, THEME_IDS } from "./themes";

describe("generateDesignMd", () => {
  test("每种风格都能生成包含关键章节的 DESIGN.md", () => {
    for (const id of THEME_IDS) {
      const theme = getTheme(id);
      const md = generateDesignMd(theme, {
        ...DEFAULT_TWEAKS,
        accentId: theme.defaultAccentId,
      });
      expect(md.startsWith(`# DESIGN.md — ${theme.name}`)).toBe(true);
      expect(md).toContain("## 1. 视觉气氛");
      expect(md).toContain("## 2. 色彩");
      expect(md).toContain("## 3. 字体");
      expect(md).toContain("## 6. 相对 AI 模板感的工艺规则");
      expect(md).toContain("## 7. 反模式");
      expect(md).toContain("## 8. CSS 自定义属性");
      expect(md).toContain("--preview-bg");
      expect(md).toContain(theme.tokens["--preview-bg"]);
      expect(md).toContain(theme.rules[0].craft);
    }
  });

  test("微调开关会写进文档", () => {
    const theme = getTheme("warm-paper");
    const md = generateDesignMd(theme, {
      radius: "round",
      spacing: "compact",
      accentId: "forest",
    });
    expect(md).toContain("圆润");
    expect(md).toContain("紧凑");
    expect(md).toContain("林墨");
    expect(md).toContain("#3f4f3a");
    expect(md).toContain("当前强调色：林墨");
    expect(md).not.toContain("强调陶土 #9a3412");
    expect(md).toContain("8px");
    expect(md).toContain("1rem");
  });

  test("下载文件名带风格 id", () => {
    expect(designMdFilename(getTheme("soft-glow"))).toBe("DESIGN-soft-glow.md");
  });
});
