import { describe, expect, test } from "bun:test";
import { splitGenerateUnits } from "./text";

describe("splitGenerateUnits", () => {
  test("splits spaced phrases by word", () => {
    expect(splitGenerateUnits("Oxygen gets you high")).toEqual([
      "Oxygen",
      "gets",
      "you",
      "high",
    ]);
  });

  test("splits unspaced Chinese copy by character so stagger is visible", () => {
    expect(splitGenerateUnits("把注意力留给界面")).toEqual([
      "把",
      "注",
      "意",
      "力",
      "留",
      "给",
      "界",
      "面",
    ]);
  });
});
