import { describe, expect, test } from "bun:test";
import { buildCopyPayload, buildInstallCommand, buildUsageSnippet, getEffect } from "./effects";
import { generateCopyPayload, generateInstallCommand, generateJsxSnippet, generateUsageSnippet } from "./snippet";

describe("code snippet generation", () => {
  test("serializes live numeric and string prop changes", () => {
    const jsx = generateJsxSnippet("BlurText", [
      { name: "text", value: "试玩台" },
      { name: "delay", value: 140 },
      { name: "blur", value: 18 },
      { name: "animateBy", value: "letters" },
    ]);

    expect(jsx).toContain('text="试玩台"');
    expect(jsx).toContain("delay={140}");
    expect(jsx).toContain("blur={18}");
    expect(jsx).toContain('animateBy="letters"');
  });

  test("serializes arrays, booleans, and false flags accurately", () => {
    const jsx = generateJsxSnippet("Aurora", [
      { name: "colorStops", value: ["#0ea5e9", "#a78bfa", "#22d3ee"] },
      { name: "mouseInteraction", value: false },
      { name: "speed", value: 1.6 },
    ]);

    expect(jsx).toContain('colorStops={["#0ea5e9","#a78bfa","#22d3ee"]}');
    expect(jsx).toContain("mouseInteraction={false}");
    expect(jsx).toContain("speed={1.6}");
  });

  test("usage snippet includes import path and current props", () => {
    const snippet = generateUsageSnippet({
      componentName: "ShinyText",
      importPath: "@/components/ShinyText",
      props: [
        { name: "text", value: "REACT BITS" },
        { name: "speed", value: 3.2 },
        { name: "shineColor", value: "#f5d76e" },
      ],
    });

    expect(snippet.startsWith('import ShinyText from "@/components/ShinyText";')).toBe(true);
    expect(snippet).toContain("speed={3.2}");
    expect(snippet).toContain('shineColor="#f5d76e"');
  });

  test("install command uses the React Bits registry flavor", () => {
    expect(generateInstallCommand("SpotlightCard-TS-TW")).toBe(
      "bunx shadcn@latest add @react-bits/SpotlightCard-TS-TW",
    );
  });

  test("effect helpers serialize the live playground params", () => {
    const effect = getEffect("magnet");
    const usage = buildUsageSnippet(effect, {
      ...effect.defaults,
      padding: 160,
      magnetStrength: 3.4,
      tilt: 18,
    });
    const install = buildInstallCommand(effect);
    const payload = buildCopyPayload(effect, {
      ...effect.defaults,
      padding: 160,
    });

    expect(usage).toContain("padding={160}");
    expect(usage).toContain("magnetStrength={3.4}");
    expect(usage).toContain("tilt={18}");
    expect(usage).toContain("<button type=\"button\">靠近我</button>");
    expect(install).toBe("bunx shadcn@latest add @react-bits/Magnet-TS-TW");
    expect(payload.startsWith(install)).toBe(true);
    expect(payload).toContain("padding={160}");
  });

  test("copy payload concatenates install command and usage", () => {
    const payload = generateCopyPayload({
      registryName: "DotGrid-TS-TW",
      componentName: "DotGrid",
      importPath: "@/components/DotGrid",
      props: [
        { name: "gap", value: 22 },
        { name: "clickShock", value: true },
      ],
    });

    expect(payload).toContain("bunx shadcn@latest add @react-bits/DotGrid-TS-TW");
    expect(payload).toContain("gap={22}");
    expect(payload).toContain("clickShock");
    expect(payload).not.toContain("clickShock={true}");
  });
});
