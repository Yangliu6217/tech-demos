"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PlainControl } from "@/components/plain-control";
import { SakugaControl } from "@/components/sakuga-control";
import { CONTROLS, getControl, type ControlId } from "@/lib/catalog";
import {
  applyTune,
  loadSakugaScripts,
  replayControl,
  resetControl,
} from "@/lib/sakuga-runtime";
import { generateSnippet } from "@/lib/snippet";
import {
  DEFAULT_TUNE,
  TUNE_LIMITS,
  normalizeTune,
  resetTune,
  type SakugaTune,
} from "@/lib/tune";
import type { SakugaElement } from "@/types/sakuga";
import { Copy, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

function sliderValue(value: number | readonly number[]): number {
  return Array.isArray(value) ? Number(value[0]) : Number(value);
}

export function Lab() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ControlId>("button");
  const [tune, setTune] = useState<SakugaTune>(DEFAULT_TUNE);
  const [stageKey, setStageKey] = useState(0);
  const stageRef = useRef<SakugaElement | null>(null);
  const galleryRefs = useRef<Partial<Record<ControlId, SakugaElement | null>>>(
    {},
  );

  const control = getControl(selected);
  const snippet = useMemo(() => generateSnippet(selected), [selected]);

  useEffect(() => {
    let cancelled = false;
    loadSakugaScripts()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "控件脚本加载失败");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (ready) applyTune(tune);
  }, [ready, tune]);

  function updateTune(patch: Partial<SakugaTune>) {
    setTune((current) => normalizeTune({ ...current, ...patch }));
  }

  async function handleReplay() {
    await replayControl(selected, stageRef.current);
  }

  function handleReset() {
    const next = resetTune();
    setTune(next);
    applyTune(next);
    resetControl(selected, stageRef.current);
    setStageKey((key) => key + 1);
    toast.success("已重置控件与手感");
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet);
      toast.success("已复制用法片段");
    } catch {
      toast.error("复制失败，请手动选择代码");
    }
  }

  return (
    <div className="lab-shell">
      <header className="lab-header">
        <div>
          <p className="lab-kicker">Sakuga VFX · MIT</p>
          <h1>动漫点击特效试玩台</h1>
          <p className="lab-lede">
            普通控件按动画的方式作出反应。点画廊里的真实 Sakuga
            控件，再到舞台上对照普通控件，调节特效强度与弹簧速度，并复制用法片段。
          </p>
        </div>
        <Badge variant="secondary">单用户试玩 · 无登录</Badge>
      </header>

      {error ? <p className="lab-error">{error}</p> : null}
      {!ready && !error ? (
        <p className="lab-loading">正在加载 Sakuga VFX 控件…</p>
      ) : null}

      <section className="lab-gallery" aria-label="控件画廊">
        {CONTROLS.map((item) => {
          const active = item.id === selected;
          return (
            <Card
              key={item.id}
              className={`gallery-card ${active ? "is-active" : ""}`}
              data-control={item.id}
            >
              <CardHeader className="gap-1">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle>{item.name}</CardTitle>
                  <Badge variant="outline">{item.sfx}</Badge>
                </div>
                <CardDescription>{item.summary}</CardDescription>
              </CardHeader>
              <CardContent className="gallery-stage">
                {ready ? (
                  <SakugaControl
                    id={item.id}
                    instanceKey={`gallery-${item.id}`}
                    ref={(node) => {
                      galleryRefs.current[item.id] = node;
                    }}
                  />
                ) : (
                  <span className="text-muted-foreground text-sm">加载中</span>
                )}
              </CardContent>
              <div className="gallery-actions">
                <Button
                  type="button"
                  variant={active ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelected(item.id)}
                >
                  {active ? "正在舞台试玩" : "放到舞台"}
                </Button>
              </div>
            </Card>
          );
        })}
      </section>

      <section className="lab-stage-wrap" aria-label="聚焦舞台">
        <Card className="stage-card">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>舞台 · {control.name}</CardTitle>
                <CardDescription>{control.hint}</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={handleReplay} disabled={!ready}>
                  <Sparkles />
                  {control.replayLabel}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  disabled={!ready}
                >
                  <RotateCcw />
                  重置
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="compare-grid">
              <div className="compare-pane sakuga-pane">
                <p className="compare-label">Sakuga 特效</p>
                <div className="compare-body">
                  {ready ? (
                    <SakugaControl
                      id={selected}
                      instanceKey={`stage-${selected}-${stageKey}`}
                      ref={stageRef}
                    />
                  ) : null}
                </div>
              </div>
              <div className="compare-pane">
                <p className="compare-label">普通控件</p>
                <div className="compare-body">
                  <PlainControl key={`plain-${selected}-${stageKey}`} id={selected} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lab-side">
          <Card>
            <CardHeader>
              <CardTitle>手感</CardTitle>
              <CardDescription>
                这些参数来自 SakugaFX.tune，会作用到下一次反应。
              </CardDescription>
            </CardHeader>
            <CardContent className="tune-stack">
              <TuneSlider
                label="特效强度"
                value={tune.fxScale}
                min={TUNE_LIMITS.fxScale.min}
                max={TUNE_LIMITS.fxScale.max}
                step={TUNE_LIMITS.fxScale.step}
                onChange={(fxScale) => updateTune({ fxScale })}
              />
              <TuneSlider
                label="弹簧速度"
                value={tune.stiffness}
                min={TUNE_LIMITS.stiffness.min}
                max={TUNE_LIMITS.stiffness.max}
                step={TUNE_LIMITS.stiffness.step}
                onChange={(stiffness) => updateTune({ stiffness })}
              />
              <TuneSlider
                label="音效字号"
                value={tune.sfxSize}
                min={TUNE_LIMITS.sfxSize.min}
                max={TUNE_LIMITS.sfxSize.max}
                step={TUNE_LIMITS.sfxSize.step}
                onChange={(sfxSize) => updateTune({ sfxSize })}
              />
              <label className="tune-switch">
                <span>二拍动画</span>
                <Switch
                  checked={tune.onTwos}
                  onCheckedChange={(onTwos) => updateTune({ onTwos })}
                />
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>用法片段</CardTitle>
                <Button type="button" size="sm" onClick={handleCopy}>
                  <Copy />
                  复制片段
                </Button>
              </div>
              <CardDescription>
                复制当前控件的官方接入方式：一个脚本文件，一个自定义元素。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Separator className="mb-3" />
              <pre className="snippet">{snippet}</pre>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="lab-footer">
        控件来自{" "}
        <a
          href="https://github.com/finktheartist/sakuga-vfx"
          target="_blank"
          rel="noreferrer"
        >
          finktheartist/sakuga-vfx
        </a>
        ，以 MIT 许可随本演示分发。特效画在页面顶层画布上，减少动态效果时会关闭。
      </footer>
    </div>
  );
}

function TuneSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="tune-row">
      <span>
        {label}
        <em>{value.toFixed(2)}</em>
      </span>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(next) => onChange(sliderValue(next))}
      />
    </label>
  );
}
