"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  PARAM_LABELS,
  PARAM_LIMITS,
  formatParamValue,
  hueToCss,
  type EffectParamKey,
  type EffectParams,
  type PresetId,
} from "@/lib/effect-config";
import { PRESET_LIST } from "@/lib/presets";
import { cn } from "cn";
import { Copy, Download, Pause, Play, RotateCcw } from "lucide-react";

const PARAM_ORDER: EffectParamKey[] = [
  "emissionRate",
  "particleSize",
  "lifetime",
  "speed",
  "gravity",
  "hue",
];

type ControlPanelProps = {
  presetId: PresetId;
  params: EffectParams;
  playing: boolean;
  particleCount: number;
  onPresetChange: (id: PresetId) => void;
  onParamChange: (key: EffectParamKey, value: number) => void;
  onPlay: () => void;
  onPause: () => void;
  onRestart: () => void;
  onCopyJson: () => void;
  onDownloadJson: () => void;
};

export function ControlPanel({
  presetId,
  params,
  playing,
  particleCount,
  onPresetChange,
  onParamChange,
  onPlay,
  onPause,
  onRestart,
  onCopyJson,
  onDownloadJson,
}: ControlPanelProps) {
  return (
    <aside className="flex h-full min-h-0 w-full flex-col gap-4 overflow-y-auto border-white/10 bg-[#0b0d16]/80 p-4 backdrop-blur-xl md:w-[340px] md:border-l">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-cyan-200/70 uppercase">
            three.quarks
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-white">
            粒子光效编辑器
          </h1>
          <p className="mt-1 text-xs leading-5 text-white/55">
            环绕观察、实时调参，点击地面触发爆发。
          </p>
        </div>
        <Badge variant="outline" className="border-cyan-300/30 text-cyan-100">
          {particleCount} 粒子
        </Badge>
      </div>

      <section className="space-y-2">
        <p className="text-xs text-white/50">预设</p>
        <div className="grid grid-cols-2 gap-2">
          {PRESET_LIST.map((preset) => {
            const active = preset.id === presetId;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={`preset-${preset.id}`}
                onClick={() => onPresetChange(preset.id)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-left transition",
                  active
                    ? "border-cyan-300/50 bg-cyan-300/10 shadow-[0_0_24px_rgba(94,234,212,0.18)]"
                    : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8",
                )}
              >
                <div className="text-sm font-medium text-white">{preset.name}</div>
                <div className="mt-1 line-clamp-2 text-[11px] leading-4 text-white/50">
                  {preset.summary}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex flex-wrap gap-2">
        <Button
          data-testid="play-button"
          size="sm"
          onClick={onPlay}
          variant={playing ? "secondary" : "default"}
        >
          <Play data-icon="inline-start" />
          播放
        </Button>
        <Button
          data-testid="pause-button"
          size="sm"
          variant="outline"
          onClick={onPause}
        >
          <Pause data-icon="inline-start" />
          暂停
        </Button>
        <Button
          data-testid="restart-button"
          size="sm"
          variant="outline"
          onClick={onRestart}
        >
          <RotateCcw data-icon="inline-start" />
          重启
        </Button>
      </section>

      <section className="space-y-3">
        {PARAM_ORDER.map((key) => (
          <label key={key} className="block space-y-1.5">
            <span className="flex items-center justify-between text-xs text-white/60">
              <span className="flex items-center gap-2">
                {PARAM_LABELS[key]}
                {key === "hue" ? (
                  <span
                    className="inline-block size-3 rounded-full shadow-[0_0_10px_currentColor]"
                    style={{
                      background: hueToCss(params.hue),
                      color: hueToCss(params.hue),
                    }}
                  />
                ) : null}
              </span>
              <span className="font-mono text-white/85">
                {formatParamValue(key, params[key])}
              </span>
            </span>
            <Slider
              min={PARAM_LIMITS[key].min}
              max={PARAM_LIMITS[key].max}
              step={PARAM_LIMITS[key].step}
              value={[params[key]]}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value[0] : value;
                onParamChange(key, Number(next));
              }}
            />
          </label>
        ))}
      </section>

      <section className="mt-auto flex flex-col gap-2 pt-2">
        <Button data-testid="copy-json" onClick={onCopyJson}>
          <Copy data-icon="inline-start" />
          复制 JSON 配置
        </Button>
        <Button
          data-testid="download-json"
          variant="outline"
          onClick={onDownloadJson}
        >
          <Download data-icon="inline-start" />
          下载 JSON
        </Button>
      </section>
    </aside>
  );
}
