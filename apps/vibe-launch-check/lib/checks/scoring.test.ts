import { describe, expect, test } from "bun:test";
import { MANUAL_ITEMS } from "./manual-items";
import {
  AUTO_WEIGHTS,
  calculateScore,
  MANUAL_WEIGHTS,
  scoreLevel,
  TOTAL_WEIGHT,
} from "./scoring";
import type { CheckStatus } from "./types";

const ALL_AUTO_IDS = Object.keys(AUTO_WEIGHTS);

function autoItems(status: CheckStatus) {
  return ALL_AUTO_IDS.map((id) => ({ id, status }));
}

describe("权重配置", () => {
  test("总权重为 100,便于直读百分比", () => {
    expect(TOTAL_WEIGHT).toBe(100);
  });

  test("每个人工项都有对应权重", () => {
    for (const item of MANUAL_ITEMS) {
      expect(MANUAL_WEIGHTS[item.id]).toBeGreaterThan(0);
    }
  });
});

describe("calculateScore", () => {
  test("全部通过 + 全部人工勾选 = 100 分", () => {
    const allManual = MANUAL_ITEMS.map((m) => m.id);
    const result = calculateScore(autoItems("pass"), allManual);
    expect(result.score).toBe(100);
    expect(result.passCount).toBe(ALL_AUTO_IDS.length);
    expect(result.failCount).toBe(0);
    expect(result.manualTodoCount).toBe(0);
  });

  test("全部失败 + 未勾选 = 0 分", () => {
    const result = calculateScore(autoItems("fail"), []);
    expect(result.score).toBe(0);
    expect(result.failCount).toBe(ALL_AUTO_IDS.length);
    expect(result.manualDoneCount).toBe(0);
    expect(result.manualTodoCount).toBe(MANUAL_ITEMS.length);
  });

  test("warn 计一半权重", () => {
    const result = calculateScore(autoItems("warn"), []);
    const autoTotal = Object.values(AUTO_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(result.score).toBe(Math.round((autoTotal / 2 / TOTAL_WEIGHT) * 100));
    expect(result.warnCount).toBe(ALL_AUTO_IDS.length);
  });

  test("勾选人工项会提升分数(实时重算)", () => {
    const base = calculateScore(autoItems("pass"), []);
    const withOne = calculateScore(autoItems("pass"), ["clear-cta"]);
    expect(withOne.score).toBe(base.score + MANUAL_WEIGHTS["clear-cta"]);
    expect(withOne.manualDoneCount).toBe(1);
  });

  test("单项失败扣对应权重", () => {
    const items = ALL_AUTO_IDS.map((id) => ({
      id,
      status: (id === "secrets" ? "fail" : "pass") as CheckStatus,
    }));
    const allManual = MANUAL_ITEMS.map((m) => m.id);
    const result = calculateScore(items, allManual);
    expect(result.score).toBe(100 - AUTO_WEIGHTS["secrets"]);
    expect(result.failCount).toBe(1);
  });

  test("接受 Set 形式的勾选集合", () => {
    const result = calculateScore(autoItems("pass"), new Set(["clear-cta"]));
    expect(result.manualDoneCount).toBe(1);
  });

  test("未知自动项 id 权重按 0 处理,不影响总分", () => {
    const result = calculateScore([...autoItems("pass"), { id: "unknown", status: "fail" }], []);
    const onlyKnown = calculateScore(autoItems("pass"), []);
    expect(result.score).toBe(onlyKnown.score);
  });
});

describe("scoreLevel", () => {
  test("85 分以上可以上线", () => {
    expect(scoreLevel(92).tone).toBe("good");
  });
  test("60–84 分还差一点", () => {
    expect(scoreLevel(70).tone).toBe("mid");
  });
  test("60 分以下先别上线", () => {
    expect(scoreLevel(30).tone).toBe("bad");
  });
});
