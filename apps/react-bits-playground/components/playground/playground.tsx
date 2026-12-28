"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CodePanel } from "@/components/playground/code-panel";
import { ParameterControls } from "@/components/playground/controls";
import { EffectStage } from "@/components/playground/stage";
import {
  CATEGORIES,
  EFFECTS,
  clampEffectParams,
  effectsInCategory,
  getEffect,
  resetEffectParams,
  type CategoryId,
  type EffectId,
  type EffectParams,
} from "@/lib/effects";

function initialParams(): Record<EffectId, EffectParams> {
  return Object.fromEntries(EFFECTS.map((effect) => [effect.id, resetEffectParams(effect)])) as Record<
    EffectId,
    EffectParams
  >;
}

export function Playground() {
  const [category, setCategory] = useState<CategoryId>("text");
  const [effectId, setEffectId] = useState<EffectId>("blur-text");
  const [paramsByEffect, setParamsByEffect] = useState<Record<EffectId, EffectParams>>(initialParams);
  const [replayKey, setReplayKey] = useState(0);

  const effect = getEffect(effectId);
  const params = paramsByEffect[effectId];
  const categoryEffects = useMemo(() => effectsInCategory(category), [category]);

  function selectCategory(next: CategoryId) {
    setCategory(next);
    const first = effectsInCategory(next)[0];
    if (first) {
      setEffectId(first.id);
      setReplayKey((key) => key + 1);
    }
  }

  function selectEffect(next: EffectId) {
    setEffectId(next);
    setReplayKey((key) => key + 1);
  }

  function updateParam(key: string, value: string | number | boolean | string[]) {
    setParamsByEffect((current) => {
      const merged = { ...current[effectId], [key]: value };
      return {
        ...current,
        [effectId]: clampEffectParams(effect, merged),
      };
    });
  }

  function resetCurrent() {
    setParamsByEffect((current) => ({
      ...current,
      [effectId]: resetEffectParams(effect),
    }));
    setReplayKey((key) => key + 1);
  }

  return (
    <div className="flex h-dvh min-h-0 flex-1 flex-col overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(82,39,255,0.16),_transparent_36%),linear-gradient(180deg,#09090b_0%,#050507_100%)]">
      <header className="border-b border-white/8 px-4 py-4 md:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] tracking-[0.28em] text-zinc-500 uppercase">React Bits Playground</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50">动效试玩台</h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-400">
              试玩 6 个 React Bits 招牌组件，拖动参数即时预览，再把当前用法复制进项目。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">单用户 MVP</Badge>
            <Badge variant="secondary">无需登录</Badge>
            <a
              href="https://reactbits.dev"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-400 underline-offset-4 hover:text-zinc-200 hover:underline"
            >
              reactbits.dev
            </a>
          </div>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[240px_minmax(0,1fr)_320px] lg:overflow-hidden">
        <aside className="border-b border-white/8 p-4 lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-[3px] lg:grid-cols-1">
            {CATEGORIES.map((item) => {
              const active = item.id === category;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectCategory(item.id)}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium transition lg:text-left ${
                    active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-zinc-500">{CATEGORIES.find((item) => item.id === category)?.blurb}</p>

          <div className="mt-4 flex flex-col gap-2">
            {categoryEffects.map((item) => {
              const active = item.id === effectId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectEffect(item.id)}
                  className={`rounded-xl border px-3 py-3 text-left transition ${
                    active
                      ? "border-white/20 bg-white/8 text-zinc-50"
                      : "border-white/8 bg-transparent text-zinc-400 hover:border-white/14 hover:text-zinc-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="font-mono text-[10px] text-zinc-500">{item.englishName}</span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">{item.summary}</p>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="flex min-h-[420px] flex-col border-b border-white/8 lg:min-h-0 lg:border-b-0">
          <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-5">
            <div>
              <p className="text-sm font-medium text-zinc-100">
                {effect.name}
                <span className="ml-2 font-mono text-xs text-zinc-500">{effect.englishName}</span>
              </p>
              <p className="text-xs text-zinc-500">{effect.hint}</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setReplayKey((key) => key + 1)}>
              重播动效
            </Button>
          </div>
          <div className="relative mx-4 mb-4 min-h-[360px] flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#08080c] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:mx-5 lg:min-h-0">
            <EffectStage effect={effect} params={params} replayKey={replayKey} />
          </div>
        </section>

        <aside className="flex min-h-0 flex-col gap-5 overflow-y-auto p-4 pb-6 lg:border-l lg:border-white/8">
          <ParameterControls
            controls={effect.controls}
            params={params}
            onChange={updateParam}
            onReset={resetCurrent}
          />
          <Separator />
          <CodePanel effect={effect} params={params} />
        </aside>
      </div>
    </div>
  );
}
