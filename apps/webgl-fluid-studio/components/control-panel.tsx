"use client";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Slider } from "@/components/ui/slider";
import {
  CONFIG_LABELS,
  CONFIG_LIMITS,
  type FluidConfig,
  type FluidConfigKey,
} from "@/lib/fluid-config";
import { PALETTES, type PaletteId } from "@/lib/palettes";
import { cn } from "cn";
import {
  ChevronDown,
  Download,
  Pause,
  Play,
  Shuffle,
  Trash2,
} from "lucide-react";
import type { RefObject } from "react";

type ControlPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paletteId: PaletteId;
  onPaletteChange: (id: PaletteId) => void;
  config: FluidConfig;
  onConfigChange: (key: FluidConfigKey, value: number) => void;
  paused: boolean;
  onTogglePaused: () => void;
  onRandomSplat: () => void;
  onClear: () => void;
  onExport: () => void;
  backendNodeRef: RefObject<HTMLSpanElement | null>;
};

function readSliderValue(value: number | readonly number[]): number {
  return typeof value === "number" ? value : (value[0] ?? 0);
}

function formatConfigValue(key: FluidConfigKey, value: number): string {
  if (key === "dissipation") return value.toFixed(3);
  if (key === "splatRadius" || key === "bloom") return value.toFixed(2);
  return String(Math.round(value));
}

export function ControlPanel({
  open,
  onOpenChange,
  paletteId,
  onPaletteChange,
  config,
  onConfigChange,
  paused,
  onTogglePaused,
  onRandomSplat,
  onClear,
  onExport,
  backendNodeRef,
}: ControlPanelProps) {
  return (
    <Collapsible
      open={open}
      onOpenChange={onOpenChange}
      className="pointer-events-auto w-[min(100%-1.5rem,22.5rem)]"
    >
      <div className="overflow-hidden rounded-3xl border border-white/15 bg-zinc-950/72 shadow-[0_20px_60px_rgba(0,0,0,0.38)] backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-[11px] tracking-[0.22em] text-white/55 uppercase">
              Fluid Studio
            </p>
            <h1 className="text-base font-medium text-white">流体流光画布</h1>
          </div>
          <CollapsibleTrigger
            className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80 transition hover:bg-white/20"
            aria-label={open ? "收起控制面板" : "展开控制面板"}
          >
            <ChevronDown
              className={cn("size-4 transition-transform", open ? "rotate-0" : "-rotate-90")}
            />
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent>
          <div className="space-y-4 border-t border-white/10 px-4 py-4">
            <section>
              <p className="mb-2 text-xs text-white/60">色盘预设</p>
              <div className="grid grid-cols-2 gap-2">
                {PALETTES.map((palette) => {
                  const active = palette.id === paletteId;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() => onPaletteChange(palette.id)}
                      className={cn(
                        "rounded-2xl border px-3 py-2 text-left transition",
                        active
                          ? "border-white/50 bg-white/20 text-white"
                          : "border-white/10 bg-white/5 text-white/75 hover:bg-white/10",
                      )}
                    >
                      <span className="block text-sm">{palette.name}</span>
                      <span className="mt-1 flex gap-1">
                        {palette.colors.map((color) => (
                          <span
                            key={color.join("-")}
                            className="size-2.5 rounded-full ring-1 ring-white/40"
                            style={{
                              background: `rgb(${Math.round(color[0] * 255)} ${Math.round(color[1] * 255)} ${Math.round(color[2] * 255)})`,
                            }}
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3">
              {(Object.keys(CONFIG_LABELS) as FluidConfigKey[]).map((key) => {
                const limits = CONFIG_LIMITS[key];
                return (
                  <label key={key} className="block">
                    <span className="mb-1.5 flex items-center justify-between text-xs text-white/70">
                      <span>{CONFIG_LABELS[key]}</span>
                      <span className="tabular-nums text-white/50">
                        {formatConfigValue(key, config[key])}
                      </span>
                    </span>
                    <Slider
                      min={limits.min}
                      max={limits.max}
                      step={limits.step}
                      value={[config[key]]}
                      onValueChange={(value) =>
                        onConfigChange(key, readSliderValue(value))
                      }
                    />
                  </label>
                );
              })}
            </section>

            <section className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="secondary"
                className="h-9 rounded-xl bg-white/15 text-white hover:bg-white/25"
                onClick={onRandomSplat}
              >
                <Shuffle data-icon="inline-start" />
                随机泼墨
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="h-9 rounded-xl bg-white/15 text-white hover:bg-white/25"
                onClick={onClear}
              >
                <Trash2 data-icon="inline-start" />
                清空画布
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="h-9 rounded-xl bg-white/15 text-white hover:bg-white/25"
                onClick={onTogglePaused}
              >
                {paused ? (
                  <Play data-icon="inline-start" />
                ) : (
                  <Pause data-icon="inline-start" />
                )}
                {paused ? "继续" : "暂停"}
              </Button>
              <Button
                type="button"
                className="h-9 rounded-xl bg-white text-zinc-900 hover:bg-white/90"
                onClick={onExport}
              >
                <Download data-icon="inline-start" />
                导出 PNG
              </Button>
            </section>

            <p className="text-[11px] text-white/40">
              拖动画布即可泼墨 · 当前渲染{" "}
              <span ref={backendNodeRef}>准备中</span>
            </p>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
