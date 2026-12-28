import { describe, expect, test } from "bun:test";
import {
  THEME_IDS,
  THEME_LIST,
  getTheme,
  isLightingId,
  isThemeId,
  lanternsLit,
  lightingFor,
  nextThemeId,
} from "./themes";

describe("theme configuration", () => {
  test("ships three named courtyard themes", () => {
    expect(THEME_IDS).toEqual(["spring", "autumn", "snow"]);
    expect(THEME_LIST).toHaveLength(3);
    expect(getTheme("spring").name).toBe("春日庭院");
    expect(getTheme("autumn").name).toBe("秋日枫桥");
    expect(getTheme("snow").name).toBe("雪夜灯会");
  });

  test("each palette fills the paper roles", () => {
    for (const theme of THEME_LIST) {
      const roles = Object.values(theme.palette);
      expect(roles.length).toBeGreaterThanOrEqual(12);
      for (const hex of roles) {
        expect(hex).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(hex.toLowerCase()).not.toBe("#ffffff");
        expect(hex.toLowerCase()).not.toBe("#000000");
      }
      expect(theme.palette.groundLight).not.toBe(theme.palette.foliage);
    }
  });

  test("themes change dressing rather than sharing one look", () => {
    expect(getTheme("spring").dressing.treeKind).toBe("blossom");
    expect(getTheme("autumn").dressing.treeKind).toBe("maple");
    expect(getTheme("snow").dressing.treeKind).toBe("pine");
    expect(getTheme("snow").dressing.pondFrozen).toBe(true);
    expect(getTheme("spring").palette.water).not.toBe(
      getTheme("snow").palette.water,
    );
  });

  test("day and night relight the same world", () => {
    const day = lightingFor("spring", "day");
    const night = lightingFor("spring", "night");
    expect(day.keyIntensity).toBeGreaterThan(night.keyIntensity);
    expect(night.lampIntensity).toBeGreaterThan(day.lampIntensity);
    expect(night.leak).toBe("#26368a");
    expect(day.leak).not.toBe(night.leak);
    expect(lightingFor("snow", "day").leak).toBe("#6c84b0");
    expect(lightingFor("autumn", "day").leak).toBe("#8f5034");
  });

  test("lanterns light at night or in the snow festival", () => {
    expect(lanternsLit("spring", "day")).toBe(false);
    expect(lanternsLit("spring", "night")).toBe(true);
    expect(lanternsLit("snow", "day")).toBe(true);
  });

  test("theme ids cycle and reject unknown values", () => {
    expect(nextThemeId("spring")).toBe("autumn");
    expect(nextThemeId("snow")).toBe("spring");
    expect(isThemeId("spring")).toBe(true);
    expect(isThemeId("desert")).toBe(false);
    expect(isLightingId("night")).toBe(true);
    expect(isLightingId("dusk")).toBe(false);
  });
});
