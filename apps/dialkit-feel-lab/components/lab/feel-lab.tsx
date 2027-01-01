"use client";

import { DialRoot, useDialKitController } from "dialkit";
import { Copy, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { GlowCards } from "@/components/lab/glow-cards";
import { SpringButton } from "@/components/lab/spring-button";
import { VariableTitle } from "@/components/lab/variable-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DEFAULT_PRESET_ID,
  FEEL_CONFIG,
  FEEL_PANEL_ID,
  FEEL_PANEL_NAME,
  FEEL_PRESETS,
  asFeelValues,
  isDarkCanvas,
  matchPresetId,
  type FeelPresetId,
} from "@/lib/feel";
import { serializeFeelJson, serializeFeelSnippet } from "@/lib/serialize";
import "dialkit/styles.css";

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

export function FeelLab() {
  const dial = useDialKitController(FEEL_PANEL_NAME, FEEL_CONFIG, {
    id: FEEL_PANEL_ID,
  });
  const feel = useMemo(() => asFeelValues(dial.values), [dial.values]);
  const matchedPreset = matchPresetId(feel);
  const [activePreset, setActivePreset] = useState<FeelPresetId | null>(
    DEFAULT_PRESET_ID,
  );
  const shownPreset = matchedPreset ?? activePreset;
  const dark = isDarkCanvas(feel.palette.canvas);
  const muted = dark ? `${feel.palette.ink}b3` : `${feel.palette.ink}99`;
  const surface = dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.55)";
  const line = dark ? "rgba(255,255,255,0.12)" : "rgba(28,28,30,0.08)";

  function applyPreset(id: FeelPresetId) {
    const preset = FEEL_PRESETS.find((item) => item.id === id);
    if (!preset) return;
    dial.setValues(preset.values);
    setActivePreset(id);
    toast.success(`已切换到「${preset.label}」`);
  }

  async function handleCopy(kind: "json" | "snippet") {
    try {
      const text =
        kind === "json" ? serializeFeelJson(feel) : serializeFeelSnippet(feel);
      await copyText(text);
      toast.success(kind === "json" ? "已复制 JSON 配置" : "已复制代码片段");
    } catch {
      toast.error("复制失败，请检查浏览器剪贴板权限");
    }
  }

  return (
    <div
      className="min-h-full flex-1"
      style={{
        background: feel.palette.canvas,
        color: feel.palette.ink,
      }}
    >
      <div className="mx-auto flex min-h-full w-full max-w-[1440px] flex-col gap-6 px-5 py-6 lg:px-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <Badge
              variant="outline"
              className="rounded-full px-3"
              style={{
                color: feel.palette.ink,
                borderColor: line,
                background: surface,
              }}
            >
              DialKit · 实时调参
            </Badge>
            <div>
              <h1 className="text-3xl font-medium tracking-tight">
                DialKit 交互手感实验室
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6" style={{ color: muted }}>
                拖动右侧面板的滑块，弹簧、圆角、柔光、字重和色板会立刻作用到三件物件上。
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => handleCopy("json")}
              style={{
                color: feel.palette.ink,
                borderColor: line,
                background: surface,
              }}
            >
              <Copy data-icon="inline-start" />
              复制 JSON
            </Button>
            <Button
              onClick={() => handleCopy("snippet")}
              style={{
                background: feel.palette.accent,
                color: "#fff",
              }}
            >
              <Sparkles data-icon="inline-start" />
              复制代码片段
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap gap-2">
          {FEEL_PRESETS.map((preset) => {
            const selected = shownPreset === preset.id;
            return (
              <Button
                key={preset.id}
                variant={selected ? "default" : "outline"}
                onClick={() => applyPreset(preset.id)}
                className="h-auto flex-col items-start gap-0.5 px-3 py-2"
                style={
                  selected
                    ? {
                        background: feel.palette.ink,
                        color: feel.palette.canvas,
                      }
                    : {
                        color: feel.palette.ink,
                        borderColor: line,
                        background: surface,
                      }
                }
              >
                <span>{preset.label}</span>
                <span className="text-[11px] font-normal opacity-70">
                  {preset.description}
                </span>
              </Button>
            );
          })}
        </div>

        <Separator style={{ background: line }} />

        <div className="grid flex-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <main className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <GlowCards feel={feel} />
            <SpringButton feel={feel} />
            <div className="md:col-span-2 xl:col-span-1">
              <VariableTitle feel={feel} />
            </div>
          </main>
          <aside className="dialkit-sidebar min-h-[560px] overflow-hidden rounded-[28px] border border-black/8 bg-white/70 shadow-[0_20px_60px_rgba(28,28,30,0.08)]">
            <DialRoot
              mode="inline"
              theme="light"
              defaultOpen
              productionEnabled
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
