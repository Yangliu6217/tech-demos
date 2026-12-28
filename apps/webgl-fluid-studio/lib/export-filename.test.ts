import { describe, expect, test } from "bun:test";
import { buildExportFilename, formatExportTimestamp } from "./export-filename";

describe("export filename helper", () => {
  test("formats a stable local timestamp", () => {
    const date = new Date(2026, 11, 28, 1, 2, 3);
    expect(formatExportTimestamp(date)).toBe("20261228-010203");
  });

  test("builds a palette-scoped png filename", () => {
    const date = new Date(2026, 11, 28, 9, 8, 7);
    expect(buildExportFilename("aurora", date)).toBe(
      "webgl-fluid-aurora-20261228-090807.png",
    );
    expect(buildExportFilename("ink", date)).toBe(
      "webgl-fluid-ink-20261228-090807.png",
    );
  });
});
