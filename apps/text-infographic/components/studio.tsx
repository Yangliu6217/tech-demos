"use client";

import { useMemo, useRef, useState } from "react";
import { Download, ImageDown } from "lucide-react";
import { InfographicSvg } from "@/components/infographic-svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { downloadPng, downloadSvg } from "@/lib/export";
import { buildLayout } from "@/lib/layout";
import { parseInfographic } from "@/lib/parse";
import { SAMPLE_TEXTS } from "@/lib/samples";
import { THEME_LIST } from "@/lib/themes";
import {
  DEFAULT_STYLE,
  LAYOUT_IDS,
  LAYOUT_LABELS,
  type DensityId,
  type LayoutId,
  type RadiusId,
  type StyleOptions,
  type ThemeId,
} from "@/lib/types";

function firstValue<T extends string>(next: string[], fallback: T): T {
  return (next[0] as T | undefined) ?? fallback;
}

export function Studio() {
  const initial = SAMPLE_TEXTS[0]!;
  const svgRef = useRef<SVGSVGElement>(null);
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [layoutId, setLayoutId] = useState<LayoutId>(initial.suggestedLayout);
  const [style, setStyle] = useState<StyleOptions>(DEFAULT_STYLE);
  const [exporting, setExporting] = useState<"svg" | "png" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parsed = useMemo(
    () => parseInfographic({ title, body }),
    [title, body],
  );
  const layout = useMemo(
    () => buildLayout(parsed, layoutId, style),
    [parsed, layoutId, style],
  );

  function applySample(id: string) {
    const sample = SAMPLE_TEXTS.find((entry) => entry.id === id);
    if (!sample) return;
    setTitle(sample.title);
    setBody(sample.body);
    setLayoutId(sample.suggestedLayout);
    setError(null);
  }

  async function exportSvg() {
    if (!svgRef.current) return;
    setExporting("svg");
    setError(null);
    try {
      downloadSvg(svgRef.current, parsed.title);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "SVG 导出失败");
    } finally {
      setExporting(null);
    }
  }

  async function exportPng() {
    if (!svgRef.current) return;
    setExporting("png");
    setError(null);
    try {
      await downloadPng(svgRef.current, parsed.title);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "PNG 导出失败");
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="min-h-full bg-[#f5f5f7] text-[#1d1d1f]">
      <header className="border-b border-black/5 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] tracking-[0.22em] text-neutral-500 uppercase">
              本地排版 · 无需模型
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">
              文字成图
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">
              写下标题和条目，即时排成流程、时间线、循环、对比或金字塔。全部在浏览器里完成。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={exportSvg}
              disabled={exporting !== null}
            >
              <Download data-icon="inline-start" />
              导出 SVG
            </Button>
            <Button onClick={exportPng} disabled={exporting !== null}>
              <ImageDown data-icon="inline-start" />
              {exporting === "png" ? "正在导出…" : "导出 PNG"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1280px] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-2xl border border-black/5 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">标题</Label>
              <Input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="例如：产品上线四步"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">条目</Label>
              <Textarea
                id="body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder={"每行一条，可用 | 或 ： 补一句短描述\n对齐目标 | 确认用户与场景"}
                className="min-h-[220px] resize-y font-mono text-[13px] leading-6"
              />
              <p className="text-xs leading-5 text-neutral-500">
                支持 `标题 | 描述`、`标题：描述`。最多展示 8 条。
                {parsed.truncated ? " 已截取前 8 条。" : ""}
              </p>
            </div>
            <div className="space-y-2">
              <Label>示例文本</Label>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_TEXTS.map((sample) => (
                  <Button
                    key={sample.id}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => applySample(sample.id)}
                  >
                    {sample.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
            <div className="flex flex-col gap-4">
              <div className="space-y-2">
                <Label>布局</Label>
                <Tabs
                  value={layoutId}
                  onValueChange={(value) => {
                    if (typeof value === "string") setLayoutId(value as LayoutId);
                  }}
                >
                  <TabsList className="flex h-auto w-full flex-wrap justify-start">
                    {LAYOUT_IDS.map((id) => (
                      <TabsTrigger key={id} value={id} className="px-2.5">
                        {LAYOUT_LABELS[id]}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>配色</Label>
                  <ToggleGroup
                    value={[style.themeId]}
                    onValueChange={(value) =>
                      setStyle((current) => ({
                        ...current,
                        themeId: firstValue<ThemeId>(value, current.themeId),
                      }))
                    }
                    variant="outline"
                    size="sm"
                    className="flex w-full flex-wrap"
                  >
                    {THEME_LIST.map((theme) => (
                      <ToggleGroupItem key={theme.id} value={theme.id}>
                        {theme.name}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
                <div className="space-y-2">
                  <Label>圆角</Label>
                  <ToggleGroup
                    value={[style.radius]}
                    onValueChange={(value) =>
                      setStyle((current) => ({
                        ...current,
                        radius: firstValue<RadiusId>(value, current.radius),
                      }))
                    }
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <ToggleGroupItem value="sharp">直角</ToggleGroupItem>
                    <ToggleGroupItem value="soft">圆角</ToggleGroupItem>
                    <ToggleGroupItem value="round">胶囊</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="space-y-2">
                  <Label>密度</Label>
                  <ToggleGroup
                    value={[style.density]}
                    onValueChange={(value) =>
                      setStyle((current) => ({
                        ...current,
                        density: firstValue<DensityId>(value, current.density),
                      }))
                    }
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <ToggleGroupItem value="compact">紧凑</ToggleGroupItem>
                    <ToggleGroupItem value="regular">标准</ToggleGroupItem>
                    <ToggleGroupItem value="airy">宽松</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="flex flex-col justify-end gap-3 pb-1">
                  <label className="flex items-center justify-between gap-3 text-sm">
                    <span>显示序号</span>
                    <Switch
                      checked={style.showNumbers}
                      onCheckedChange={(checked) =>
                        setStyle((current) => ({
                          ...current,
                          showNumbers: Boolean(checked),
                        }))
                      }
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 text-sm">
                    <span>显示描述</span>
                    <Switch
                      checked={style.showDescriptions}
                      onCheckedChange={(checked) =>
                        setStyle((current) => ({
                          ...current,
                          showDescriptions: Boolean(checked),
                        }))
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-full overflow-hidden rounded-2xl border border-black/5 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-4">
            <InfographicSvg ref={svgRef} layout={layout} style={style} />
          </div>
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
        </section>
      </main>
    </div>
  );
}
