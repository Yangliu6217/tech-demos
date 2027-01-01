"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CodePanel } from "@/components/lab/code-panel";
import { ParameterControls } from "@/components/lab/controls";
import { ComponentStage } from "@/components/lab/stage";
import {
  COMPONENTS,
  buildCopyPayload,
  buildInstallCommand,
  buildUsageSnippet,
  clampComponentParams,
  getComponent,
  resetComponentParams,
  type ComponentId,
  type ComponentParams,
} from "@/lib/catalog";

function initialParams(): Record<ComponentId, ComponentParams> {
  return Object.fromEntries(
    COMPONENTS.map((component) => [component.id, resetComponentParams(component)]),
  ) as Record<ComponentId, ComponentParams>;
}

export function Playground() {
  const [componentId, setComponentId] = useState<ComponentId>("spotlight");
  const [paramsByComponent, setParamsByComponent] =
    useState<Record<ComponentId, ComponentParams>>(initialParams);
  const [replayKey, setReplayKey] = useState(0);

  const component = getComponent(componentId);
  const params = paramsByComponent[componentId];
  const install = useMemo(() => buildInstallCommand(component), [component]);
  const usage = useMemo(() => buildUsageSnippet(component, params), [component, params]);
  const payload = useMemo(() => buildCopyPayload(component, params), [component, params]);

  function selectComponent(next: ComponentId) {
    setComponentId(next);
    setReplayKey((key) => key + 1);
  }

  function updateParam(key: string, value: string | number | boolean) {
    setParamsByComponent((current) => {
      const merged = { ...current[componentId], [key]: value };
      return {
        ...current,
        [componentId]: clampComponentParams(component, merged),
      };
    });
  }

  function resetCurrent() {
    setParamsByComponent((current) => ({
      ...current,
      [componentId]: resetComponentParams(component),
    }));
    setReplayKey((key) => key + 1);
  }

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[radial-gradient(circle_at_top,_rgba(148,163,184,0.12),_transparent_34%),linear-gradient(180deg,#07070a_0%,#030305_100%)] lg:h-dvh lg:overflow-hidden">
      <header className="border-b border-white/8 px-4 py-4 md:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] tracking-[0.28em] text-zinc-500 uppercase">Aceternity UI Lab</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50">动效组件试玩台</h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-400">
              切换 6 个 Aceternity 招牌组件，拖动参数即时预览，再把当前用法复制进项目。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">单用户 MVP</Badge>
            <Badge variant="outline">简体中文</Badge>
            <Button type="button" variant="outline" size="sm" onClick={() => setReplayKey((key) => key + 1)}>
              重播
            </Button>
          </div>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[240px_minmax(0,1fr)_320px] lg:overflow-hidden">
        <aside className="border-b border-white/8 p-4 lg:min-h-0 lg:overflow-auto lg:border-r lg:border-b-0">
          <p className="mb-3 text-xs tracking-[0.2em] text-zinc-500 uppercase">组件</p>
          <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {COMPONENTS.map((item) => {
              const active = item.id === componentId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectComponent(item.id)}
                  className={`min-w-[8.5rem] rounded-xl border px-3 py-3 text-left transition lg:min-w-0 ${
                    active
                      ? "border-white/20 bg-white/8 text-white"
                      : "border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/4 hover:text-zinc-200"
                  }`}
                >
                  <div className="text-sm font-medium">{item.name}</div>
                  <div className="mt-1 text-[11px] text-zinc-500">{item.englishName}</div>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex flex-col p-4 md:p-6 lg:min-h-0 lg:overflow-auto">
          <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-lg font-medium text-white">{component.name}</h2>
              <p className="text-sm text-zinc-400">{component.summary}</p>
            </div>
            <p className="text-xs text-zinc-500">{component.hint}</p>
          </div>
          <div className="min-h-[360px] flex-1 rounded-[28px] border border-white/8 bg-black/30 p-3 md:min-h-[420px]">
            <ComponentStage componentId={componentId} params={params} replayKey={replayKey} />
          </div>
        </main>

        <aside className="flex flex-col gap-5 border-t border-white/8 p-4 lg:min-h-0 lg:overflow-auto lg:border-t-0 lg:border-l">
          <ParameterControls
            controls={component.controls}
            params={params}
            onChange={updateParam}
            onReset={resetCurrent}
          />
          <Separator />
          <CodePanel install={install} usage={usage} payload={payload} />
        </aside>
      </div>
    </div>
  );
}
