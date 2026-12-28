export const PLAYBACK_SPEEDS = [0.5, 1, 2] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

export type RunStatus =
  | "idle"
  | "running"
  | "paused"
  | "awaiting_approval"
  | "completed"
  | "rejected";

export type AgentStatus = "idle" | "running" | "waiting" | "done" | "failed";

export type AgentNode = {
  id: string;
  name: string;
  role: string;
  parentId: string | null;
};

export type PlanStep = {
  id: string;
  label: string;
  agentId: string;
};

export type ToolCallState = {
  id: string;
  agentId: string;
  name: string;
  summary: string;
  status: "running" | "success" | "error";
  args?: unknown;
  result?: unknown;
  error?: string;
  durationMs?: number;
  startedAtMs?: number;
};

export type TraceSpan = {
  id: string;
  agentId: string;
  label: string;
  kind: "llm" | "tool" | "handoff" | "approval";
  startMs: number;
  endMs: number;
  costUsd: number;
};

export type HandoffState = {
  id: string;
  fromAgentId: string;
  toAgentId: string;
  payload: string;
  lost?: string;
};

export type ApprovalRequest = {
  id: string;
  title: string;
  detail: string;
};

export type SimEvent =
  | {
      id: string;
      at: number;
      kind: "plan";
      agents: AgentNode[];
      steps: PlanStep[];
    }
  | {
      id: string;
      at: number;
      kind: "agent";
      agentId: string;
      status: AgentStatus;
      activity: string;
    }
  | { id: string; at: number; kind: "think"; phase: string }
  | { id: string; at: number; kind: "tool_start"; call: Omit<ToolCallState, "status"> }
  | {
      id: string;
      at: number;
      kind: "tool_end";
      callId: string;
      status: "success" | "error";
      result?: unknown;
      error?: string;
      durationMs: number;
      summary: string;
    }
  | { id: string; at: number; kind: "trace"; span: TraceSpan }
  | { id: string; at: number; kind: "handoff"; handoff: HandoffState }
  | { id: string; at: number; kind: "approval"; request: ApprovalRequest }
  | { id: string; at: number; kind: "complete"; summary: string }
  | { id: string; at: number; kind: "step_done"; stepId: string };

export type Scenario = {
  id: string;
  title: string;
  prompt: string;
  events: SimEvent[];
};

export type AgentRuntime = AgentNode & {
  status: AgentStatus;
  activity: string;
};

export type Snapshot = {
  agents: AgentRuntime[];
  steps: Array<PlanStep & { done: boolean }>;
  tools: ToolCallState[];
  traces: TraceSpan[];
  handoffs: HandoffState[];
  thinkingPhase: string | null;
  summary: string | null;
  activeAgentId: string | null;
};

export type SimState = {
  scenarioId: string;
  status: RunStatus;
  speed: PlaybackSpeed;
  cursor: number;
  elapsedMs: number;
  runId: number;
  approval: (ApprovalRequest & { decision?: "approved" | "rejected" }) | null;
};

export function isPlaybackSpeed(value: number): value is PlaybackSpeed {
  return (PLAYBACK_SPEEDS as readonly number[]).includes(value);
}

export function createInitialState(
  scenarioId: string,
  speed: PlaybackSpeed = 1,
): SimState {
  return {
    scenarioId,
    status: "idle",
    speed,
    cursor: 0,
    elapsedMs: 0,
    runId: 0,
    approval: null,
  };
}

export function deriveSnapshot(scenario: Scenario, cursor: number): Snapshot {
  const agents = new Map<string, AgentRuntime>();
  const steps: Array<PlanStep & { done: boolean }> = [];
  const tools: ToolCallState[] = [];
  const traces: TraceSpan[] = [];
  const handoffs: HandoffState[] = [];
  let thinkingPhase: string | null = null;
  let summary: string | null = null;
  let activeAgentId: string | null = null;

  for (const event of scenario.events.slice(0, cursor)) {
    switch (event.kind) {
      case "plan":
        for (const agent of event.agents) {
          agents.set(agent.id, {
            ...agent,
            status: "idle",
            activity: "待命",
          });
        }
        steps.push(...event.steps.map((step) => ({ ...step, done: false })));
        break;
      case "agent": {
        const current = agents.get(event.agentId);
        if (current) {
          agents.set(event.agentId, {
            ...current,
            status: event.status,
            activity: event.activity,
          });
        }
        if (event.status === "running" || event.status === "waiting") {
          activeAgentId = event.agentId;
        }
        break;
      }
      case "think":
        thinkingPhase = event.phase;
        break;
      case "tool_start":
        tools.push({ ...event.call, status: "running", startedAtMs: event.at });
        break;
      case "tool_end": {
        const index = tools.findIndex((tool) => tool.id === event.callId);
        if (index >= 0) {
          tools[index] = {
            ...tools[index],
            status: event.status,
            result: event.result,
            error: event.error,
            durationMs: event.durationMs,
            summary: event.summary,
          };
        }
        break;
      }
      case "trace":
        traces.push(event.span);
        break;
      case "handoff":
        handoffs.push(event.handoff);
        break;
      case "approval":
        break;
      case "complete":
        summary = event.summary;
        thinkingPhase = null;
        break;
      case "step_done": {
        const index = steps.findIndex((step) => step.id === event.stepId);
        if (index >= 0) steps[index] = { ...steps[index], done: true };
        break;
      }
    }
  }

  return {
    agents: [...agents.values()],
    steps,
    tools,
    traces,
    handoffs,
    thinkingPhase,
    summary,
    activeAgentId,
  };
}

function applyDueEvents(state: SimState, scenario: Scenario): SimState {
  let next = state;
  while (next.cursor < scenario.events.length) {
    const event = scenario.events[next.cursor];
    if (event.at > next.elapsedMs) break;
    next = { ...next, cursor: next.cursor + 1 };
    if (event.kind === "approval") {
      return {
        ...next,
        status: "awaiting_approval",
        approval: { ...event.request },
      };
    }
    if (event.kind === "complete") {
      return { ...next, status: "completed" };
    }
  }
  if (next.cursor >= scenario.events.length && next.status === "running") {
    return { ...next, status: "completed" };
  }
  return next;
}

export function start(state: SimState, scenario: Scenario): SimState {
  if (state.status === "paused") {
    return applyDueEvents({ ...state, status: "running" }, scenario);
  }
  if (state.status !== "idle") return state;
  return applyDueEvents(
    {
      ...state,
      status: "running",
      cursor: 0,
      elapsedMs: 0,
      approval: null,
      runId: state.runId + 1,
    },
    scenario,
  );
}

export function pause(state: SimState): SimState {
  if (state.status !== "running") return state;
  return { ...state, status: "paused" };
}

export function replay(state: SimState, scenario: Scenario): SimState {
  return start(
    {
      ...createInitialState(state.scenarioId, state.speed),
      runId: state.runId,
    },
    scenario,
  );
}

export function setSpeed(state: SimState, speed: number): SimState {
  if (!isPlaybackSpeed(speed)) return state;
  return { ...state, speed };
}

export function selectScenario(
  state: SimState,
  scenarioId: string,
): SimState {
  return {
    ...createInitialState(scenarioId, state.speed),
    runId: state.runId,
  };
}

export function advance(
  state: SimState,
  scenario: Scenario,
  dtMs: number,
): SimState {
  if (state.status !== "running") return state;
  if (dtMs <= 0) return state;
  return applyDueEvents(
    { ...state, elapsedMs: state.elapsedMs + dtMs * state.speed },
    scenario,
  );
}

export function approve(state: SimState, scenario: Scenario): SimState {
  if (state.status !== "awaiting_approval" || !state.approval) return state;
  return applyDueEvents(
    {
      ...state,
      status: "running",
      approval: { ...state.approval, decision: "approved" },
    },
    scenario,
  );
}

export function reject(state: SimState): SimState {
  if (state.status !== "awaiting_approval" || !state.approval) return state;
  return {
    ...state,
    status: "rejected",
    approval: { ...state.approval, decision: "rejected" },
  };
}

export function statusLabel(status: RunStatus): string {
  switch (status) {
    case "idle":
      return "待命";
    case "running":
      return "运行中";
    case "paused":
      return "已暂停";
    case "awaiting_approval":
      return "等待审批";
    case "completed":
      return "已完成";
    case "rejected":
      return "已拒绝";
  }
}

export function agentStatusLabel(status: AgentStatus): string {
  switch (status) {
    case "idle":
      return "待命";
    case "running":
      return "进行中";
    case "waiting":
      return "等待中";
    case "done":
      return "完成";
    case "failed":
      return "失败";
  }
}
