import { describe, expect, test } from "bun:test";
import { generateSnippet, generateSpringConfig } from "./code-snippet";
import { DEFAULT_SPRING } from "./spring";

describe("live code snippet generation", () => {
  test("spring config reflects the current physics values", () => {
    const snippet = generateSpringConfig(
      { stiffness: 520, damping: 16, mass: 0.6 },
      "spring",
    );
    expect(snippet).toContain("stiffness: 520");
    expect(snippet).toContain("damping: 16");
    expect(snippet).toContain("mass: 0.6");
    expect(snippet).toContain('type: "spring"');
  });

  test("css mode emits a duration-based transition instead of spring physics", () => {
    const snippet = generateSpringConfig(DEFAULT_SPRING, "css");
    expect(snippet).toContain("duration:");
    expect(snippet).toContain("cubic-bezier");
    expect(snippet).not.toContain("stiffness:");
  });

  test("each demo snippet includes install hint and live values", () => {
    const spring = { stiffness: 140, damping: 26, mass: 1.4 };
    const expandable = generateSnippet("expandable-card", spring, "spring");
    const dock = generateSnippet("dock", spring, "spring");
    const digits = generateSnippet("sliding-number", spring, "spring");
    const tabs = generateSnippet("tabs", spring, "spring");

    for (const snippet of [expandable, dock, digits, tabs]) {
      expect(snippet).toContain("bun add motion");
      expect(snippet).toContain("stiffness: 140");
      expect(snippet).toContain("damping: 26");
      expect(snippet).toContain("mass: 1.4");
    }

    expect(expandable).toContain("layoutId");
    expect(expandable.match(/const spring =/g)?.length).toBe(1);
    expect(dock).toContain("useSpring");
    expect(digits).toContain("SlidingDigit");
    expect(tabs).toContain("layoutId=\"tab-pill\"");
  });

  test("unknown demo ids fall back to the expandable card snippet", () => {
    const snippet = generateSnippet("unknown", DEFAULT_SPRING, "spring");
    expect(snippet).toContain("弹性展开卡片");
    expect(snippet).toContain("layoutId");
  });

  test("clamps out-of-range values before writing the snippet", () => {
    const snippet = generateSnippet(
      "tabs",
      { stiffness: 9999, damping: 0, mass: 12 },
      "spring",
    );
    expect(snippet).toContain("stiffness: 800");
    expect(snippet).toContain("damping: 4");
    expect(snippet).toContain("mass: 3");
  });
});
