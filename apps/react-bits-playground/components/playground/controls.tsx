"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { ControlDef, EffectParams } from "@/lib/effects";

type ControlsProps = {
  controls: ControlDef[];
  params: EffectParams;
  onChange: (key: string, value: string | number | boolean | string[]) => void;
  onReset: () => void;
};

function sliderValue(value: number | readonly number[]): number {
  return Array.isArray(value) ? Number(value[0]) : Number(value);
}

export function ParameterControls({ controls, params, onChange, onReset }: ControlsProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-foreground">实时参数</h2>
        <Button type="button" variant="outline" size="sm" onClick={onReset}>
          重置默认
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {controls.map((control) => {
          if (control.kind === "text") {
            return (
              <div key={control.key} className="flex flex-col gap-2">
                <Label htmlFor={control.key}>{control.label}</Label>
                <Input
                  id={control.key}
                  value={String(params[control.key] ?? "")}
                  maxLength={control.maxLength}
                  onChange={(event) => onChange(control.key, event.target.value)}
                />
              </div>
            );
          }

          if (control.kind === "number") {
            const value = Number(params[control.key]);
            return (
              <div key={control.key} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={control.key}>{control.label}</Label>
                  <span className="font-mono text-xs text-muted-foreground">{value}</span>
                </div>
                <Slider
                  id={control.key}
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={[value]}
                  onValueChange={(next) => onChange(control.key, sliderValue(next))}
                />
              </div>
            );
          }

          if (control.kind === "boolean") {
            return (
              <div key={control.key} className="flex items-center justify-between gap-3">
                <Label htmlFor={control.key}>{control.label}</Label>
                <Switch
                  id={control.key}
                  checked={Boolean(params[control.key])}
                  onCheckedChange={(checked) => onChange(control.key, checked)}
                />
              </div>
            );
          }

          if (control.kind === "select") {
            return (
              <div key={control.key} className="flex flex-col gap-2">
                <Label>{control.label}</Label>
                <div className="flex flex-wrap gap-1.5">
                  {control.options.map((option) => {
                    const active = params[control.key] === option.value;
                    return (
                      <Button
                        key={option.value}
                        type="button"
                        size="sm"
                        variant={active ? "default" : "outline"}
                        onClick={() => onChange(control.key, option.value)}
                      >
                        {option.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          }

          if (control.kind === "color") {
            return (
              <div key={control.key} className="flex flex-col gap-2">
                <Label>{control.label}</Label>
                <div className="flex flex-wrap gap-1.5">
                  {control.presets.map((preset) => {
                    const active = String(params[control.key]).toLowerCase() === preset.value.toLowerCase();
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => onChange(control.key, preset.value)}
                        className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition ${
                          active
                            ? "border-foreground/40 bg-foreground/10 text-foreground"
                            : "border-border text-muted-foreground hover:border-foreground/20"
                        }`}
                      >
                        <span
                          className="size-3 rounded-full ring-1 ring-white/20"
                          style={{ backgroundColor: preset.value }}
                        />
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          return (
            <div key={control.key} className="flex flex-col gap-2">
              <Label>{control.label}</Label>
              <div className="flex flex-col gap-1.5">
                {control.presets.map((preset) => {
                  const current = Array.isArray(params[control.key])
                    ? (params[control.key] as string[]).join("|")
                    : "";
                  const active = current.toLowerCase() === preset.value.join("|").toLowerCase();
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChange(control.key, preset.value)}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                        active
                          ? "border-foreground/40 bg-foreground/10 text-foreground"
                          : "border-border text-muted-foreground hover:border-foreground/20"
                      }`}
                    >
                      <span>{preset.label}</span>
                      <span className="flex gap-1">
                        {preset.value.map((color, colorIndex) => (
                          <span
                            key={`${preset.label}-${colorIndex}`}
                            className="size-3 rounded-full ring-1 ring-white/20"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
