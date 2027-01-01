import { describe, expect, test } from "bun:test";
import { DEFAULT_FEEL, FEEL_PRESETS } from "./feel";
import { serializeFeelJson, serializeFeelSnippet } from "./serialize";

describe("feel serialization", () => {
  test("JSON round-trips the default feel", () => {
    const json = serializeFeelJson(DEFAULT_FEEL);
    expect(json.endsWith("\n")).toBe(true);
    expect(JSON.parse(json)).toEqual(DEFAULT_FEEL);
  });

  test("JSON normalizes out-of-range values before export", () => {
    const parsed = JSON.parse(
      serializeFeelJson({
        cards: { radius: 200, glowBlur: -10 },
        title: { weight: 12 },
      }),
    );
    expect(parsed.cards.radius).toBe(56);
    expect(parsed.cards.glowBlur).toBe(0);
    expect(parsed.title.weight).toBe(100);
  });

  test("snippet includes DialKit runtime imports and live defaults", () => {
    const snippet = serializeFeelSnippet(FEEL_PRESETS[1]!.values);
    expect(snippet).toContain(`from "dialkit"`);
    expect(snippet).toContain(`import "dialkit/styles.css"`);
    expect(snippet).toContain(`useDialKit("手感实验室"`);
    expect(snippet).toContain(`<DialRoot />`);
    expect(snippet).toContain(`default: "清脆回弹"`);
    expect(snippet).toContain(`bounce: 0.5`);
    expect(snippet).toContain(`radius: [18, 8, 56, 1]`);
  });

  test("snippet serializes physics springs used by the heavy preset", () => {
    const snippet = serializeFeelSnippet(FEEL_PRESETS[2]!.values);
    expect(snippet).toContain(`stiffness: 120`);
    expect(snippet).toContain(`mass: 1.6`);
    expect(snippet).not.toContain(`visualDuration: 0.46`);
  });
});
