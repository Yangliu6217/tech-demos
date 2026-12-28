import { describe, expect, test } from "bun:test";
import { DEFAULT_PARAMS } from "./constants";
import {
  generateAnimeSnippet,
  generateGridSnippet,
  generateSvgSnippet,
} from "./codegen";

describe("anime.js code snippet generation", () => {
  test("网格代码包含 stagger grid、当前缓动与点击起点", () => {
    const code = generateGridSnippet(
      { ...DEFAULT_PARAMS, originMode: "click", easing: "outExpo", staggerDelay: 30 },
      19,
    );

    expect(code).toContain("from 'animejs'");
    expect(code).toContain("stagger(30");
    expect(code).toContain("grid: [12, 8]");
    expect(code).toContain("from: 19");
    expect(code).toContain("ease: 'outExpo'");
    expect(code).toContain("点击位置");
  });

  test("中心扩散与边缘向内写入对应 from / reversed", () => {
    const center = generateGridSnippet({ ...DEFAULT_PARAMS, originMode: "center" }, 4);
    expect(center).toContain("from: 'center'");
    expect(center).not.toContain("reversed: true");

    const edges = generateGridSnippet({ ...DEFAULT_PARAMS, originMode: "edges" }, 4);
    expect(edges).toContain("from: 'center'");
    expect(edges).toContain("reversed: true");
  });

  test("左上到右下使用 from: 'first'", () => {
    const code = generateGridSnippet({ ...DEFAULT_PARAMS, originMode: "diagonal" }, 40);
    expect(code).toContain("from: 'first'");
  });

  test("SVG 代码包含 createDrawable、时间轴与当前时长", () => {
    const code = generateSvgSnippet({
      ...DEFAULT_PARAMS,
      duration: 1200,
      easing: "inOutSine",
      staggerDelay: 55,
    });

    expect(code).toContain("svg.createDrawable");
    expect(code).toContain("createTimeline");
    expect(code).toContain("draw: ['0 0', '0 1']");
    expect(code).toContain("duration: 1200");
    expect(code).toContain("stagger(55)");
    expect(code).toContain("ease: 'inOutSine'");
  });

  test("generateAnimeSnippet 按模式切换导出内容", () => {
    expect(generateAnimeSnippet("grid", DEFAULT_PARAMS, 2)).toContain(".wave-tile");
    expect(generateAnimeSnippet("svg", DEFAULT_PARAMS)).toContain(".emblem-stroke");
  });

  test("导出前会夹取越界参数", () => {
    const code = generateGridSnippet({
      ...DEFAULT_PARAMS,
      staggerDelay: 1,
      duration: 99999,
    });
    expect(code).toContain("stagger(8");
    expect(code).not.toContain("99999");
  });
});
