"use client";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { PARAM_BOUNDS, SPRING_PRESETS, type SpringPresetId } from "@/lib/spring";
import { useSpringFeel } from "@/components/studio/spring-provider";

const SLIDERS = [
  { key: "stiffness", label: "刚度", unit: "" },
  { key: "damping", label: "阻尼", unit: "" },
  { key: "mass", label: "质量", unit: "" },
] as const;

export function SpringControls() {
  const { spring, presetId, setParam, selectPreset, reset } = useSpringFeel();

  return (
    <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            实时弹簧物理
          </p>
          <h2 className="text-base font-semibold">手感参数</h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          data-testid="reset-spring"
          onClick={reset}
        >
          重置
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        {SPRING_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            variant={presetId === preset.id ? "default" : "outline"}
            size="sm"
            data-testid={`preset-${preset.id}`}
            onClick={() => selectPreset(preset.id as SpringPresetId)}
            className="h-auto flex-col items-start gap-0.5 px-2.5 py-2 text-left whitespace-normal"
          >
            <span>{preset.label}</span>
            <span className="text-[11px] font-normal opacity-70">
              {preset.description}
            </span>
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {SLIDERS.map((slider) => {
          const bounds = PARAM_BOUNDS[slider.key];
          const value = spring[slider.key];
          return (
            <label key={slider.key} className="block">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>{slider.label}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {slider.key === "mass" ? value.toFixed(1) : value}
                  {slider.unit}
                </span>
              </div>
              <Slider
                data-testid={`slider-${slider.key}`}
                min={bounds.min}
                max={bounds.max}
                step={bounds.step}
                value={value}
                onValueChange={(next) => {
                  const numeric = Array.isArray(next) ? next[0] : next;
                  if (typeof numeric === "number") setParam(slider.key, numeric);
                }}
              />
            </label>
          );
        })}
      </div>
      {presetId === "css" ? (
        <p className="mt-3 text-xs text-muted-foreground">
          当前是「普通 CSS 对比」。拖动滑块会切回弹簧物理。
        </p>
      ) : null}
    </section>
  );
}
