"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  EASING_PRESETS,
  PARAM_LIMITS,
  WAVE_ORIGIN_LABELS,
  WAVE_ORIGIN_MODES,
  type ChoreographyParams,
  type EasingPreset,
  type StudioMode,
  type WaveOriginMode,
} from "@/lib/constants";

type ControlsProps = {
  mode: StudioMode;
  params: ChoreographyParams;
  onChange: (next: ChoreographyParams) => void;
};

function Field({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between text-xs text-muted-foreground">
        {label}
        <span className="font-mono text-foreground/80">{value}</span>
      </span>
      {children}
    </label>
  );
}

export function ChoreographyControls({ mode, params, onChange }: ControlsProps) {
  const patch = (partial: Partial<ChoreographyParams>) =>
    onChange({ ...params, ...partial });

  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid="choreography-controls">
      <Field label="交错延迟" value={`${params.staggerDelay} ms`}>
        <Slider
          min={PARAM_LIMITS.staggerDelay.min}
          max={PARAM_LIMITS.staggerDelay.max}
          step={PARAM_LIMITS.staggerDelay.step}
          value={[params.staggerDelay]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            patch({ staggerDelay: Number(next) });
          }}
        />
      </Field>
      <Field label="时长" value={`${params.duration} ms`}>
        <Slider
          min={PARAM_LIMITS.duration.min}
          max={PARAM_LIMITS.duration.max}
          step={PARAM_LIMITS.duration.step}
          value={[params.duration]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            patch({ duration: Number(next) });
          }}
        />
      </Field>
      <Field label="缩放强度" value={params.scaleIntensity.toFixed(2)}>
        <Slider
          min={PARAM_LIMITS.scaleIntensity.min}
          max={PARAM_LIMITS.scaleIntensity.max}
          step={PARAM_LIMITS.scaleIntensity.step}
          value={[params.scaleIntensity]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            patch({ scaleIntensity: Number(next) });
          }}
        />
      </Field>
      <Field label="旋转强度" value={`${params.rotationIntensity}°`}>
        <Slider
          min={PARAM_LIMITS.rotationIntensity.min}
          max={PARAM_LIMITS.rotationIntensity.max}
          step={PARAM_LIMITS.rotationIntensity.step}
          value={[params.rotationIntensity]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            patch({ rotationIntensity: Number(next) });
          }}
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">缓动预设</span>
        <Select
          value={params.easing}
          onValueChange={(value) => {
            if (typeof value === "string") {
              patch({ easing: value as EasingPreset });
            }
          }}
        >
          <SelectTrigger className="w-full" data-testid="easing-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EASING_PRESETS.map((ease) => (
              <SelectItem key={ease} value={ease}>
                {ease}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {mode === "grid" ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground">波浪起点</span>
          <Select
            value={params.originMode}
            onValueChange={(value) => {
              if (typeof value === "string") {
                patch({ originMode: value as WaveOriginMode });
              }
            }}
          >
            <SelectTrigger className="w-full" data-testid="origin-select">
              <SelectValue>
                {(value) =>
                  typeof value === "string" && value in WAVE_ORIGIN_LABELS
                    ? WAVE_ORIGIN_LABELS[value as WaveOriginMode]
                    : "点击位置"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {WAVE_ORIGIN_MODES.map((modeKey) => (
                <SelectItem key={modeKey} value={modeKey}>
                  {WAVE_ORIGIN_LABELS[modeKey]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
    </div>
  );
}
