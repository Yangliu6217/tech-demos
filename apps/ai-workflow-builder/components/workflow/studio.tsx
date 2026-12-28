"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type IsValidConnection,
} from "@xyflow/react";
import { Download, Play, Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { defaultNodeData } from "@/lib/workflow/catalog";
import { planExecution } from "@/lib/workflow/execute";
import {
  documentToFlow,
  parseWorkflow,
  serializeWorkflow,
  WorkflowParseError,
} from "@/lib/workflow/serialize";
import { loadWorkflowLocal, saveWorkflowLocal } from "@/lib/workflow/storage";
import { getTemplate, TEMPLATES } from "@/lib/workflow/templates";
import {
  flowNodeType,
  type RunStep,
  type WorkflowEdge,
  type WorkflowNode,
  type WorkflowNodeData,
  type WorkflowNodeKind,
} from "@/lib/workflow/types";
import { NodeInspector } from "./inspector";
import { workflowNodeTypes } from "./nodes";
import { NodePalette } from "./palette";
import { RunLog } from "./run-log";

const DEFAULT_TEMPLATE = getTemplate("support-routing");

function resetRunStatus(nodes: WorkflowNode[]): WorkflowNode[] {
  return nodes.map((node) => ({
    ...node,
    data: { ...node.data, runStatus: "idle" },
  }));
}

function bootWorkflow() {
  const saved = loadWorkflowLocal();
  if (saved) {
    const flow = documentToFlow(saved);
    return { name: saved.name, nodes: flow.nodes, edges: flow.edges };
  }
  const flow = documentToFlow(DEFAULT_TEMPLATE.document);
  return {
    name: DEFAULT_TEMPLATE.document.name,
    nodes: flow.nodes,
    edges: flow.edges,
  };
}

function StudioInner() {
  const [initial] = useState(bootWorkflow);
  const [name, setName] = useState(initial.name);
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode>(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<WorkflowEdge>(initial.edges);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [templateId, setTemplateId] = useState(DEFAULT_TEMPLATE.id);
  const [steps, setSteps] = useState<RunStep[]>([]);
  const [result, setResult] = useState("");
  const [running, setRunning] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const runToken = useRef(0);
  const { fitView, screenToFlowPosition } = useReactFlow();

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedId) ?? null,
    [nodes, selectedId],
  );

  const applyDocument = useCallback(
    (nextName: string, nextNodes: WorkflowNode[], nextEdges: WorkflowEdge[]) => {
      runToken.current += 1;
      setRunning(false);
      setName(nextName);
      setNodes(resetRunStatus(nextNodes));
      setEdges(nextEdges);
      setSelectedId(null);
      setSteps([]);
      setResult("");
      window.setTimeout(() => {
        fitView({ padding: 40, duration: 280 });
      }, 40);
    },
    [fitView, setEdges, setNodes],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveWorkflowLocal(name, nodes, edges);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [edges, name, nodes]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fitView({ padding: 40, duration: 200 });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [fitView]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((current) =>
        addEdge(
          {
            ...connection,
            id: `e-${connection.source}-${connection.sourceHandle ?? "out"}-${connection.target}-${Date.now()}`,
          },
          current,
        ),
      );
    },
    [setEdges],
  );

  const isValidConnection = useCallback<IsValidConnection>(
    (connection) => {
      if (!connection.source || !connection.target) return false;
      if (connection.source === connection.target) return false;
      const source = nodes.find((node) => node.id === connection.source);
      const target = nodes.find((node) => node.id === connection.target);
      if (!source || !target) return false;
      if (source.data.kind === "output" || target.data.kind === "input") return false;
      return !edges.some(
        (edge) =>
          edge.source === connection.source &&
          edge.target === connection.target &&
          (edge.sourceHandle ?? null) === (connection.sourceHandle ?? null),
      );
    },
    [edges, nodes],
  );

  const addNode = useCallback(
    (kind: WorkflowNodeKind) => {
      const position = screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      });
      const id = `${kind}-${crypto.randomUUID().slice(0, 8)}`;
      const node: WorkflowNode = {
        id,
        type: flowNodeType(kind),
        position: { x: position.x - 90 + nodes.length * 8, y: position.y - 40 },
        data: defaultNodeData(kind),
      };
      setNodes((current) => [...current, node]);
      setSelectedId(id);
    },
    [nodes.length, screenToFlowPosition, setNodes],
  );

  const updateNode = useCallback(
    (id: string, patch: Partial<WorkflowNodeData>) => {
      setNodes((current) =>
        current.map((node) =>
          node.id === id ? { ...node, data: { ...node.data, ...patch } } : node,
        ),
      );
    },
    [setNodes],
  );

  const deleteNode = useCallback(
    (id: string) => {
      setNodes((current) => current.filter((node) => node.id !== id));
      setEdges((current) =>
        current.filter((edge) => edge.source !== id && edge.target !== id),
      );
      setSelectedId((current) => (current === id ? null : current));
    },
    [setEdges, setNodes],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      if (!selectedId || running) return;
      event.preventDefault();
      deleteNode(selectedId);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteNode, running, selectedId]);

  const loadTemplate = useCallback(
    (templateId: string) => {
      const template = getTemplate(templateId);
      const flow = documentToFlow(template.document);
      setTemplateId(template.id);
      applyDocument(template.document.name, flow.nodes, flow.edges);
      toast.success(`已载入模板「${template.name}」`);
    },
    [applyDocument],
  );

  const handleSave = useCallback(() => {
    saveWorkflowLocal(name, nodes, edges);
    toast.success("已保存到本机浏览器");
  }, [edges, name, nodes]);

  const handleExport = useCallback(() => {
    const json = serializeWorkflow(name, nodes, edges);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name || "workflow"}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("已导出 JSON");
  }, [edges, name, nodes]);

  const handleImportFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const doc = parseWorkflow(text);
        const flow = documentToFlow(doc);
        applyDocument(doc.name, flow.nodes, flow.edges);
        toast.success(`已导入「${doc.name}」`);
      } catch (error) {
        const message =
          error instanceof WorkflowParseError
            ? error.message
            : "导入失败，请检查 JSON 文件。";
        toast.error(message);
      }
    },
    [applyDocument],
  );

  const handleRun = useCallback(async () => {
    const plan = planExecution(nodes, edges);
    if (!plan.ok) {
      toast.error(plan.errors[0]?.message ?? "工作流无法运行");
      return;
    }

    const token = ++runToken.current;
    setRunning(true);
    setSteps([]);
    setResult("");
    setNodes((current) => resetRunStatus(current));

    const visible: RunStep[] = [];
    for (const step of plan.steps) {
      if (runToken.current !== token) return;
      if (step.status === "done") {
        setNodes((current) =>
          current.map((node) =>
            node.id === step.nodeId
              ? { ...node, data: { ...node.data, runStatus: "running" } }
              : node,
          ),
        );
        await new Promise((resolve) => setTimeout(resolve, 420));
        if (runToken.current !== token) return;
      }
      setNodes((current) =>
        current.map((node) =>
          node.id === step.nodeId
            ? { ...node, data: { ...node.data, runStatus: step.status } }
            : node,
        ),
      );
      visible.push(step);
      setSteps([...visible]);
    }

    if (runToken.current !== token) return;
    setResult(plan.result);
    setRunning(false);
    toast.success("模拟运行完成");
  }, [edges, nodes, setNodes]);

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-[#f5f5f7] text-neutral-900">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-black/6 bg-white/80 px-4 backdrop-blur-md">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">AI 工作流编辑器</p>
          <p className="truncate text-[11px] text-neutral-400">React Flow · 本地模拟运行</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <Select
            value={templateId}
            disabled={running}
            onValueChange={(value) => {
              if (typeof value === "string") loadTemplate(value);
            }}
          >
            <SelectTrigger data-testid="template-select" className="min-w-[132px]">
              <SelectValue placeholder="选择模板">
                {(value) =>
                  TEMPLATES.find((template) => template.id === value)?.name ??
                  "选择模板"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {TEMPLATES.map((template) => (
                <SelectItem key={template.id} value={template.id}>
                  {template.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            disabled={running}
            data-testid="save-button"
            onClick={handleSave}
          >
            <Save data-icon="inline-start" />
            保存
          </Button>
          <Button
            variant="outline"
            disabled={running}
            data-testid="export-button"
            onClick={handleExport}
          >
            <Download data-icon="inline-start" />
            导出
          </Button>
          <Button
            variant="outline"
            disabled={running}
            data-testid="import-button"
            onClick={() => fileRef.current?.click()}
          >
            <Upload data-icon="inline-start" />
            导入
          </Button>
          <Button data-testid="run-button" disabled={running} onClick={handleRun}>
            <Play data-icon="inline-start" />
            {running ? "运行中" : "运行"}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            data-testid="import-input"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleImportFile(file);
              event.target.value = "";
            }}
          />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <NodePalette onAdd={addNode} disabled={running} />
        <div className="relative h-full min-w-0 flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            isValidConnection={isValidConnection}
            nodeTypes={workflowNodeTypes}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            onNodeDragStart={(_, node) => setSelectedId(node.id)}
            onPaneClick={() => setSelectedId(null)}
            onInit={() => {
              fitView({ padding: 40 });
            }}
            onNodesDelete={(deleted) => {
              const ids = new Set(deleted.map((node) => node.id));
              setSelectedId((current) => (current && ids.has(current) ? null : current));
            }}
            fitView
            fitViewOptions={{ padding: 40 }}
            deleteKeyCode={["Backspace", "Delete"]}
            proOptions={{ hideAttribution: true }}
            nodesDraggable={!running}
            nodesConnectable={!running}
            elementsSelectable={!running}
            className="bg-[#f5f5f7]"
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={18}
              size={1}
              color="#d4d4d8"
            />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
        <NodeInspector
          node={selectedNode}
          disabled={running}
          onChange={updateNode}
          onDelete={deleteNode}
        />
      </div>

      <RunLog steps={steps} result={result} running={running} />
    </div>
  );
}

export function WorkflowStudio() {
  return (
    <ReactFlowProvider>
      <StudioInner />
    </ReactFlowProvider>
  );
}
