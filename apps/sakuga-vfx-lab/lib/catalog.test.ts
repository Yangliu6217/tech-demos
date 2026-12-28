import { describe, expect, test } from "bun:test";
import {
  CONTROLS,
  CONTROL_IDS,
  SCRIPT_FILES,
  getControl,
  isControlId,
  listControls,
} from "./catalog";

describe("control catalog", () => {
  test("ships 8 representative controls", () => {
    expect(CONTROLS).toHaveLength(8);
    expect(CONTROL_IDS).toHaveLength(8);
    expect(listControls()).toEqual(CONTROLS);
  });

  test("ids, tags, and files are unique", () => {
    const ids = CONTROLS.map((control) => control.id);
    const tags = CONTROLS.map((control) => control.tag);
    const files = CONTROLS.map((control) => control.file);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(tags).size).toBe(tags.length);
    expect(new Set(files).size).toBe(files.length);
    expect(SCRIPT_FILES).toEqual(files);
  });

  test("each control has Chinese copy and a sakuga tag", () => {
    for (const control of CONTROLS) {
      expect(control.tag.startsWith("sakuga-")).toBe(true);
      expect(control.file.endsWith(".js")).toBe(true);
      expect(control.name.length).toBeGreaterThan(0);
      expect(control.summary.length).toBeGreaterThan(0);
      expect(control.hint.length).toBeGreaterThan(0);
      expect(isControlId(control.id)).toBe(true);
      expect(getControl(control.id)).toBe(control);
    }
  });

  test("covers buttons, toggles, and sliders", () => {
    expect(CONTROL_IDS).toContain("button");
    expect(CONTROL_IDS).toContain("toggle");
    expect(CONTROL_IDS).toContain("slider");
    expect(CONTROL_IDS).toContain("hold-button");
  });

  test("rejects unknown ids", () => {
    expect(isControlId("dialog")).toBe(false);
    expect(() => getControl("dialog")).toThrow("未知控件：dialog");
  });
});
