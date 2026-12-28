import { describe, expect, test } from "bun:test";
import { getScenario } from "./scenarios";
import {
  advance,
  approve,
  createInitialState,
  deriveSnapshot,
  pause,
  reject,
  replay,
  selectScenario,
  setSpeed,
  start,
} from "./simulation";

const scenario = getScenario("pricing-research");

function runUntil(
  status: ReturnType<typeof createInitialState>["status"],
  speed: 0.5 | 1 | 2 = 1,
) {
  let state = start(createInitialState(scenario.id, speed), scenario);
  for (let i = 0; i < 400 && state.status === "running"; i += 1) {
    state = advance(state, scenario, 50);
  }
  expect(state.status).toBe(status);
  return state;
}

describe("simulation state machine", () => {
  test("starts idle and begins playback on start", () => {
    const idle = createInitialState(scenario.id);
    expect(idle.status).toBe("idle");
    const running = start(idle, scenario);
    expect(running.status).toBe("running");
    expect(running.cursor).toBeGreaterThan(0);
    expect(deriveSnapshot(scenario, running.cursor).agents.length).toBe(3);
  });

  test("pause freezes elapsed time and cursor", () => {
    let state = start(createInitialState(scenario.id), scenario);
    state = advance(state, scenario, 400);
    const paused = pause(state);
    expect(paused.status).toBe("paused");
    const still = advance(paused, scenario, 800);
    expect(still.elapsedMs).toBe(paused.elapsedMs);
    expect(still.cursor).toBe(paused.cursor);
  });

  test("start resumes a paused run", () => {
    let state = start(createInitialState(scenario.id), scenario);
    state = pause(advance(state, scenario, 300));
    const resumed = start(state, scenario);
    expect(resumed.status).toBe("running");
    const moved = advance(resumed, scenario, 300);
    expect(moved.elapsedMs).toBeGreaterThan(resumed.elapsedMs);
  });

  test("playback stops at the approval gate", () => {
    const waiting = runUntil("awaiting_approval");
    expect(waiting.approval?.title).toContain("产品群");
    const snapshot = deriveSnapshot(scenario, waiting.cursor);
    expect(snapshot.handoffs).toHaveLength(1);
    expect(snapshot.tools.some((tool) => tool.name === "search_web")).toBe(true);
    expect(snapshot.tools.some((tool) => tool.name === "post_channel")).toBe(
      false,
    );
    const stuck = advance(waiting, scenario, 2000);
    expect(stuck.status).toBe("awaiting_approval");
    expect(stuck.cursor).toBe(waiting.cursor);
  });

  test("approve continues the run to completion", () => {
    const waiting = runUntil("awaiting_approval");
    let state = approve(waiting, scenario);
    expect(state.status).toBe("running");
    expect(state.approval?.decision).toBe("approved");
    for (let i = 0; i < 400 && state.status === "running"; i += 1) {
      state = advance(state, scenario, 50);
    }
    expect(state.status).toBe("completed");
    const snapshot = deriveSnapshot(scenario, state.cursor);
    expect(snapshot.summary).toContain("定价调研完成");
    expect(snapshot.tools.some((tool) => tool.id === "post_channel")).toBe(true);
  });

  test("reject ends the run without later tool calls", () => {
    const waiting = runUntil("awaiting_approval");
    const rejected = reject(waiting);
    expect(rejected.status).toBe("rejected");
    expect(rejected.approval?.decision).toBe("rejected");
    const after = advance(rejected, scenario, 2000);
    expect(after.status).toBe("rejected");
    expect(
      deriveSnapshot(scenario, after.cursor).tools.some(
        (tool) => tool.id === "post_channel",
      ),
    ).toBe(false);
  });

  test("replay resets progress and starts again", () => {
    const waiting = runUntil("awaiting_approval");
    const again = replay(waiting, scenario);
    expect(again.status).toBe("running");
    expect(again.approval).toBeNull();
    expect(again.elapsedMs).toBe(0);
    expect(again.cursor).toBeLessThan(waiting.cursor);
  });

  test("higher speed covers more scenario time per tick", () => {
    const slow = advance(
      start(createInitialState(scenario.id, 0.5), scenario),
      scenario,
      200,
    );
    const fast = advance(
      start(createInitialState(scenario.id, 2), scenario),
      scenario,
      200,
    );
    expect(fast.elapsedMs).toBe(slow.elapsedMs * 4);
    expect(fast.cursor).toBeGreaterThanOrEqual(slow.cursor);
  });

  test("setSpeed ignores unknown values", () => {
    const state = createInitialState(scenario.id, 1);
    expect(setSpeed(state, 3).speed).toBe(1);
    expect(setSpeed(state, 2).speed).toBe(2);
  });

  test("selectScenario returns to idle with the new id", () => {
    const running = start(createInitialState(scenario.id), scenario);
    const next = selectScenario(running, "checkout-fix");
    expect(next.scenarioId).toBe("checkout-fix");
    expect(next.status).toBe("idle");
    expect(next.cursor).toBe(0);
  });

  test("approve and reject are no-ops outside the gate", () => {
    const idle = createInitialState(scenario.id);
    expect(approve(idle, scenario)).toEqual(idle);
    expect(reject(idle)).toEqual(idle);
  });

  test("each sample scenario includes a handoff and an approval", () => {
    for (const id of ["pricing-research", "checkout-fix", "support-escalate"]) {
      const item = getScenario(id);
      expect(item.events.some((event) => event.kind === "handoff")).toBe(true);
      expect(item.events.some((event) => event.kind === "approval")).toBe(true);
      expect(item.events.some((event) => event.kind === "tool_start")).toBe(
        true,
      );
    }
  });
});
