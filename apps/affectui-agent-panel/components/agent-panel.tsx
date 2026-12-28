"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge-clean";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block-clean";
import { DecisionInbox } from "@/components/ui/decision-inbox-clean";
import { SegmentedControl } from "@/components/ui/segmented-control-clean";
import { Spinner } from "@/components/ui/spinner-clean";
import { ThinkingLoader } from "@/components/ui/thinking-loader-clean";
import {
  ToolCallCard,
  ToolCallGroup,
} from "@/components/ui/tool-call-card-clean";
import { TreeView, type TreeNode } from "@/components/ui/tree-view-clean";
import { AFFECTUI_CATALOG } from "@/lib/catalog";
import {
  DEFAULT_SCENARIO_ID,
  getScenario,
  SCENARIOS,
} from "@/lib/scenarios";
import {
  advance,
  agentStatusLabel,
  approve,
  createInitialState,
  deriveSnapshot,
  pause,
  PLAYBACK_SPEEDS,
  reject,
  replay,
  selectScenario,
  setSpeed,
  start,
  statusLabel,
  type AgentRuntime,
  type PlaybackSpeed,
  type RunStatus,
  type SimState,
} from "@/lib/simulation";

const TICK_MS = 80;

function statusTone(status: RunStatus) {
  switch (status) {
    case "running":
      return "info" as const;
    case "awaiting_approval":
      return "warning" as const;
    case "completed":
      return "success" as const;
    case "rejected":
      return "danger" as const;
    case "paused":
      return "purple" as const;
    default:
      return "neutral" as const;
  }
}

function agentTone(status: AgentRuntime["status"]) {
  switch (status) {
    case "running":
      return "info" as const;
    case "waiting":
      return "warning" as const;
    case "done":
      return "success" as const;
    case "failed":
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

function buildTree(agents: AgentRuntime[]): TreeNode[] {
  const byParent = new Map<string | null, AgentRuntime[]>();
  for (const agent of agents) {
    const list = byParent.get(agent.parentId) ?? [];
    list.push(agent);
    byParent.set(agent.parentId, list);
  }
  const walk = (parentId: string | null): TreeNode[] =>
    (byParent.get(parentId) ?? []).map((agent) => {
      const children = walk(agent.id);
      return {
        id: agent.id,
        label: `${agent.name} · ${agent.role}`,
        meta: agentStatusLabel(agent.status),
        children: children.length > 0 ? children : undefined,
      };
    });
  return walk(null);
}

function formatMs(ms: number) {
  return `${(ms / 1000).toFixed(1)}s`;
}

export function AgentPanel() {
  const [state, setState] = useState<SimState>(() =>
    createInitialState(DEFAULT_SCENARIO_ID),
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scenario = getScenario(state.scenarioId);
  const snapshot = useMemo(
    () => deriveSnapshot(scenario, state.cursor),
    [scenario, state.cursor],
  );
  const treeItems = useMemo(() => buildTree(snapshot.agents), [snapshot.agents]);
  const expanded = snapshot.agents.map((agent) => agent.id);
  const maxTraceEnd = Math.max(1, ...snapshot.traces.map((span) => span.endMs));
  const thinkingPhases = snapshot.thinkingPhase
    ? [snapshot.thinkingPhase]
    : state.status === "completed" || state.status === "rejected"
      ? ["本次运行结束"]
      : ["待命"];

  useEffect(() => {
    if (state.status !== "running") return;
    const timer = window.setInterval(() => {
      setState((current) => advance(current, getScenario(current.scenarioId), TICK_MS));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [state.status]);

  async function copyCommand(id: string, command: string) {
    await navigator.clipboard.writeText(command);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 1400);
  }

  const canStart = state.status === "idle" || state.status === "paused";
  const canPause = state.status === "running";
  const canReplay = state.status !== "idle";

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-3">
        <p className="text-sm tracking-wide text-muted-foreground">AffectUI 演示</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Agent 工作面板
            </h1>
            <p className="max-w-3xl text-[15px] leading-7 text-muted-foreground">
              本地模拟一次多智能体运行，覆盖计划树、工具调用、执行轨迹、交接和人工审批。
            </p>
          </div>
          <Badge
            tone={statusTone(state.status)}
            live={state.status === "running"}
            size="md"
          >
            {statusLabel(state.status)}
          </Badge>
        </div>
      </header>

      <Card className="bg-white/80 shadow-none">
        <CardContent className="flex flex-col gap-4 pt-1">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <SegmentedControl
              aria-label="示例场景"
              variant="tray"
              value={state.scenarioId}
              onChange={(value) =>
                setState((current) => selectScenario(current, value))
              }
              options={SCENARIOS.map((item) => ({
                value: item.id,
                label: item.title,
              }))}
            />
            <SegmentedControl
              aria-label="播放倍速"
              size="sm"
              variant="tray"
              value={String(state.speed)}
              onChange={(value) =>
                setState((current) =>
                  setSpeed(current, Number(value) as PlaybackSpeed),
                )
              }
              options={PLAYBACK_SPEEDS.map((speed) => ({
                value: String(speed),
                label: `${speed}×`,
              }))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => setState((current) => start(current, scenario))}
              disabled={!canStart}
            >
              {state.status === "paused" ? "继续" : "开始"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setState((current) => pause(current))}
              disabled={!canPause}
            >
              暂停
            </Button>
            <Button
              variant="secondary"
              onClick={() => setState((current) => replay(current, scenario))}
              disabled={!canReplay}
            >
              重播
            </Button>
            <p className="ml-auto text-sm text-muted-foreground">
              {scenario.prompt}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <Card className="bg-white/80 shadow-none">
          <CardHeader>
            <CardTitle>智能体树</CardTitle>
            <CardDescription>谁在工作、计划走到哪一步</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {treeItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">开始运行后显示编排关系。</p>
            ) : (
              <TreeView
                aria-label="智能体树"
                items={treeItems}
                expanded={expanded}
                selected={snapshot.activeAgentId}
                emptyText="暂无子项"
              />
            )}
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wide text-muted-foreground">
                计划
              </p>
              {snapshot.steps.length === 0 ? (
                <p className="text-sm text-muted-foreground">尚无步骤。</p>
              ) : (
                <ol className="space-y-2">
                  {snapshot.steps.map((step, index) => (
                    <li
                      key={step.id}
                      className="flex items-start gap-2 text-sm leading-6"
                    >
                      <span
                        className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                          step.done
                            ? "bg-emerald-600 text-white"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {step.done ? "✓" : index + 1}
                      </span>
                      <span className={step.done ? "text-muted-foreground line-through" : ""}>
                        {step.label}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {snapshot.agents.map((agent) => (
                <Badge
                  key={agent.id}
                  tone={agentTone(agent.status)}
                  live={agent.status === "running"}
                  dot
                >
                  {agent.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="bg-white/80 shadow-none">
            <CardHeader>
              <CardTitle>当前运行</CardTitle>
              <CardDescription>
                {snapshot.activeAgentId
                  ? snapshot.agents.find((agent) => agent.id === snapshot.activeAgentId)
                      ?.activity
                  : "选择场景后点击开始"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {state.status === "idle" ? (
                <p className="text-sm leading-6 text-muted-foreground">
                  这是一段本地 mock 回放，不会调用外部模型。点「开始」后会逐步展开。
                </p>
              ) : (
                <ThinkingLoader
                  key={`${state.runId}-${state.status === "completed" || state.status === "rejected" ? "done" : "live"}`}
                  phases={thinkingPhases}
                  phase={0}
                  done={state.status === "completed" || state.status === "rejected"}
                  doneLabel={
                    state.status === "rejected" ? "已按你的决定停止" : "本次运行结束"
                  }
                />
              )}

              {state.status === "awaiting_approval" && state.approval ? (
                <DecisionInbox
                  key={`${state.scenarioId}-${state.runId}`}
                  decisions={[
                    {
                      id: state.approval.id,
                      title: state.approval.title,
                      detail: state.approval.detail,
                      primary: "批准",
                      secondary: "拒绝",
                    },
                  ]}
                  onDecide={(_decision, answer) => {
                    setState((current) =>
                      answer === "primary"
                        ? approve(current, getScenario(current.scenarioId))
                        : reject(current),
                    );
                  }}
                />
              ) : null}

              {snapshot.tools.length > 0 ? (
                <ToolCallGroup
                  defaultOpen
                  runningLabel="正在调用工具…"
                  label={`已调用 ${snapshot.tools.length} 个工具`}
                  duration={snapshot.tools.reduce((total, tool) => {
                    if (tool.durationMs != null) return total + tool.durationMs;
                    if (tool.startedAtMs != null) {
                      return total + Math.max(0, state.elapsedMs - tool.startedAtMs);
                    }
                    return total;
                  }, 0)}
                >
                  {snapshot.tools.map((tool) => (
                    <ToolCallCard
                      key={tool.id}
                      name={tool.name}
                      summary={tool.summary}
                      status={tool.status}
                      args={tool.args}
                      result={tool.result}
                      error={tool.error}
                      duration={
                        tool.durationMs ??
                        (tool.startedAtMs != null
                          ? Math.max(0, state.elapsedMs - tool.startedAtMs)
                          : undefined)
                      }
                    />
                  ))}
                </ToolCallGroup>
              ) : state.status === "running" ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Spinner label="等待工具调用" />
                  等待第一条工具调用
                </div>
              ) : null}

              {snapshot.handoffs.map((handoff) => {
                const from = snapshot.agents.find(
                  (agent) => agent.id === handoff.fromAgentId,
                );
                const to = snapshot.agents.find(
                  (agent) => agent.id === handoff.toAgentId,
                );
                return (
                  <div
                    key={handoff.id}
                    className="rounded-2xl border border-black/5 bg-[#f5f5f7] px-4 py-3"
                  >
                    <p className="text-xs font-medium tracking-wide text-muted-foreground">
                      智能体交接
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {from?.name ?? handoff.fromAgentId} → {to?.name ?? handoff.toAgentId}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      带上：{handoff.payload}
                    </p>
                    {handoff.lost ? (
                      <p className="text-sm leading-6 text-muted-foreground">
                        未带上：{handoff.lost}
                      </p>
                    ) : null}
                  </div>
                );
              })}

              {state.status === "rejected" ? (
                <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  你拒绝了这一步，后续动作没有执行。可以重播再试一次。
                </p>
              ) : null}

              {snapshot.summary ? (
                <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800">
                  {snapshot.summary}
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="bg-white/80 shadow-none">
            <CardHeader>
              <CardTitle>执行轨迹</CardTitle>
              <CardDescription>每一步花了多久、落在哪个智能体上</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {snapshot.traces.length === 0 ? (
                <p className="text-sm text-muted-foreground">轨迹会随运行逐步出现。</p>
              ) : (
                snapshot.traces.map((span) => {
                  const left = (span.startMs / maxTraceEnd) * 100;
                  const width = Math.max(
                    4,
                    ((span.endMs - span.startMs) / maxTraceEnd) * 100,
                  );
                  return (
                    <div key={span.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span>{span.label}</span>
                        <span className="text-muted-foreground">
                          {formatMs(span.endMs - span.startMs)}
                          {span.costUsd > 0 ? ` · $${span.costUsd.toFixed(3)}` : ""}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#ececf0]">
                        <div
                          className="h-2 rounded-full bg-[#0071e3]"
                          style={{ marginLeft: `${left}%`, width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/80 shadow-none">
          <CardHeader>
            <CardTitle>AffectUI 组件</CardTitle>
            <CardDescription>本面板用到的组件与安装命令</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {AFFECTUI_CATALOG.map((item) => (
              <div
                key={item.id}
                className="space-y-2 rounded-2xl border border-black/5 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs leading-5 text-muted-foreground">
                      {item.usedFor}
                    </p>
                  </div>
                  <Badge tone={item.availability === "free" ? "success" : "purple"}>
                    {item.installed ? "已接入" : "Pro"}
                  </Badge>
                </div>
                <CodeBlock
                  code={item.command}
                  language="bash"
                  filename="install"
                  wrap
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyCommand(item.id, item.command)}
                >
                  {copiedId === item.id ? "已复制" : "复制安装命令"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
