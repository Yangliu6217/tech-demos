import { describe, expect, test } from "bun:test";
import { COMPONENTS, getComponent, listComponentIds } from "./catalog";

describe("component catalog", () => {
  test("exposes the six representative Aceternity components", () => {
    expect(listComponentIds()).toEqual([
      "spotlight",
      "3d-card",
      "background-beams",
      "text-generate",
      "floating-dock",
      "glowing-border",
    ]);
    expect(COMPONENTS).toHaveLength(6);
  });

  test("each catalog entry has Chinese name, registry, defaults, and controls", () => {
    for (const component of COMPONENTS) {
      expect(component.name.length).toBeGreaterThan(0);
      expect(component.registryName.length).toBeGreaterThan(0);
      expect(Object.keys(component.defaults).length).toBeGreaterThan(0);
      expect(component.controls.length).toBeGreaterThanOrEqual(2);
      expect(getComponent(component.id).englishName).toBe(component.englishName);
    }
  });

  test("unknown ids throw", () => {
    expect(() => getComponent("unknown" as never)).toThrow("Unknown component");
  });
});
