import { describe, expect, test } from "bun:test";
import { CONTROLS } from "./catalog";
import { generateSnippet, scriptSrc } from "./snippet";

describe("snippet generation", () => {
  test("builds a script tag plus the matching custom element", () => {
    const snippet = generateSnippet("button");
    expect(snippet).toContain('<script src="/sakuga-vfx/button.js"></script>');
    expect(snippet).toContain("<sakuga-button>确认</sakuga-button>");
    expect(snippet).toContain("MIT");
  });

  test("every catalog control produces a snippet with its file and tag", () => {
    for (const control of CONTROLS) {
      const snippet = generateSnippet(control.id);
      expect(snippet).toContain(scriptSrc(control.file));
      expect(snippet).toContain(`<${control.tag}`);
    }
  });

  test("tabs snippet includes option children", () => {
    const snippet = generateSnippet("tabs");
    expect(snippet).toContain("<sakuga-tabs");
    expect(snippet).toContain("<option>首页</option>");
    expect(snippet).toContain("</sakuga-tabs>");
  });

  test("respects a custom script base", () => {
    const snippet = generateSnippet("toggle", {
      scriptBase: "./vendor/sakuga-vfx/",
    });
    expect(snippet).toContain(
      '<script src="./vendor/sakuga-vfx/toggle.js"></script>',
    );
    expect(snippet).toContain('<sakuga-toggle label="通知"></sakuga-toggle>');
  });

  test("throws for unknown controls", () => {
    expect(() => generateSnippet("dialog")).toThrow("未知控件：dialog");
  });
});
