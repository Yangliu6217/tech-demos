import { describe, expect, test } from "bun:test";
import {
  buildCopyPayload,
  buildInstallCommand,
  buildUsageSnippet,
  getComponent,
} from "./catalog";
import {
  generateCopyPayload,
  generateInstallCommand,
  generateJsxSnippet,
  generateUsageSnippet,
} from "./snippet";

describe("code snippet generation", () => {
  test("serializes live numeric and string prop changes", () => {
    const jsx = generateJsxSnippet("Spotlight", [
      { name: "fill", value: "#7dd3fc" },
      { name: "intensity", value: 0.4 },
      { name: "duration", value: 1.4 },
    ]);

    expect(jsx).toContain('fill="#7dd3fc"');
    expect(jsx).toContain("intensity={0.4}");
    expect(jsx).toContain("duration={1.4}");
  });

  test("serializes booleans and false flags accurately", () => {
    const jsx = generateJsxSnippet("TextGenerateEffect", [
      { name: "words", value: "试玩台" },
      { name: "filter", value: false },
      { name: "duration", value: 0.8 },
    ]);

    expect(jsx).toContain('words="试玩台"');
    expect(jsx).toContain("filter={false}");
    expect(jsx).toContain("duration={0.8}");
  });

  test("usage snippet includes import path and current props", () => {
    const snippet = generateUsageSnippet({
      imports: [`import { BackgroundBeams } from "@/components/ui/background-beams";`],
      body: generateJsxSnippet("BackgroundBeams", [
        { name: "speed", value: 1.6 },
        { name: "theme", value: "ice" },
      ]),
    });

    expect(snippet.startsWith('import { BackgroundBeams } from "@/components/ui/background-beams";')).toBe(
      true,
    );
    expect(snippet).toContain("speed={1.6}");
    expect(snippet).toContain('theme="ice"');
  });

  test("install command uses the Aceternity registry flavor", () => {
    expect(generateInstallCommand("spotlight")).toBe(
      "bunx shadcn@latest add @aceternity/spotlight",
    );
  });

  test("catalog helpers serialize the live playground params", () => {
    const component = getComponent("floating-dock");
    const usage = buildUsageSnippet(component, {
      ...component.defaults,
      magnification: 92,
      distance: 180,
    });
    const install = buildInstallCommand(component);
    const payload = buildCopyPayload(component, {
      ...component.defaults,
      magnification: 92,
    });

    expect(usage).toContain("magnification={92}");
    expect(usage).toContain("distance={180}");
    expect(install).toBe("bunx shadcn@latest add @aceternity/floating-dock");
    expect(payload.startsWith(install)).toBe(true);
    expect(payload).toContain("magnification={92}");
  });

  test("copy payload concatenates install command and usage", () => {
    const payload = generateCopyPayload({
      registryName: "glowing-effect",
      imports: [`import { GlowingEffect } from "@/components/ui/glowing-effect";`],
      body: generateJsxSnippet("GlowingEffect", [
        { name: "spread", value: 32 },
        { name: "glow", value: true },
        { name: "disabled", value: false },
      ]),
    });

    expect(payload).toContain("bunx shadcn@latest add @aceternity/glowing-effect");
    expect(payload).toContain("spread={32}");
    expect(payload).toContain("glow");
    expect(payload).not.toContain("glow={true}");
    expect(payload).toContain("disabled={false}");
  });
});
