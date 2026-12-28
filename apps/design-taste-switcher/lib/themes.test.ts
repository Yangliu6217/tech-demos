import { describe, expect, test } from "bun:test";
import {
  applyTweaks,
  DEFAULT_TWEAKS,
  getTheme,
  REQUIRED_TOKEN_KEYS,
  THEME_IDS,
  THEME_LIST,
  THEMES,
  tokensAreComplete,
} from "./themes";

describe("theme tokens", () => {
  test("五种风格全部注册", () => {
    expect(THEME_IDS).toHaveLength(5);
    expect(THEME_LIST).toHaveLength(5);
    expect(Object.keys(THEMES)).toEqual([...THEME_IDS]);
  });

  test("每种风格都包含完整 token，且值非空", () => {
    for (const id of THEME_IDS) {
      const theme = getTheme(id);
      expect(tokensAreComplete(theme.tokens)).toBe(true);
      for (const key of REQUIRED_TOKEN_KEYS) {
        expect(theme.tokens[key].trim().length).toBeGreaterThan(0);
      }
    }
  });

  test("每种风格至少三条审计规则，且含默认强调色", () => {
    for (const theme of THEME_LIST) {
      expect(theme.rules.length).toBeGreaterThanOrEqual(3);
      expect(theme.rules.length).toBeLessThanOrEqual(4);
      expect(theme.accents.some((accent) => accent.id === theme.defaultAccentId)).toBe(
        true,
      );
      expect(theme.antiPatterns.length).toBeGreaterThan(0);
    }
  });

  test("微调会改写圆角、留白和强调色", () => {
    const theme = getTheme("apple-minimal");
    const tokens = applyTweaks(theme, {
      ...DEFAULT_TWEAKS,
      radius: "sharp",
      spacing: "airy",
      accentId: "graphite",
    });
    expect(tokens["--preview-radius"]).toBe("8px");
    expect(tokens["--preview-space"]).toBe("2.15rem");
    expect(tokens["--preview-accent"]).toBe("#1d1d1f");
    expect(tokensAreComplete(tokens)).toBe(true);
  });

  test("瑞士网格默认保持 0 圆角", () => {
    const tokens = applyTweaks(getTheme("swiss-editorial"), {
      ...DEFAULT_TWEAKS,
      accentId: "vermilion",
    });
    expect(tokens["--preview-radius"]).toBe("0px");
  });
});
