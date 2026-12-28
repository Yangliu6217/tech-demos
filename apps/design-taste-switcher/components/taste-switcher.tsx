"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { ProductPreview } from "@/components/product-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { designMdFilename, generateDesignMd } from "@/lib/design-md";
import {
  applyTweaks,
  DEFAULT_TWEAKS,
  getTheme,
  THEME_LIST,
  type RadiusTweak,
  type SpacingTweak,
  type ThemeId,
  type Tweaks,
} from "@/lib/themes";

function firstValue(next: string[], fallback: string) {
  return next[0] ?? fallback;
}

export function TasteSwitcher() {
  const [themeId, setThemeId] = useState<ThemeId>("ai-slop");
  const theme = getTheme(themeId);
  const [tweaks, setTweaks] = useState<Tweaks>({
    ...DEFAULT_TWEAKS,
    accentId: theme.defaultAccentId,
  });
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const tokens = useMemo(() => applyTweaks(theme, tweaks), [theme, tweaks]);
  const markdown = useMemo(() => generateDesignMd(theme, tweaks), [theme, tweaks]);

  function selectTheme(nextId: ThemeId) {
    const next = getTheme(nextId);
    setThemeId(nextId);
    setTweaks({
      ...DEFAULT_TWEAKS,
      accentId: next.defaultAccentId,
    });
    setCopied(false);
    setCopyError(null);
  }

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setCopyError(null);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError("复制失败，请手动选择下方文本");
    }
  }

  function downloadMarkdown() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = designMdFilename(theme);
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="studio min-h-full">
      <header className="border-b border-stone-300/80 bg-[#f7f4ee]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.18em] text-stone-500 uppercase">
              Taste Skill · DESIGN.md
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
              设计风格切换台
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              同一块产品页，五种视觉身份。先看默认 AI 模板感，再切换到有约束的工艺，并带走可粘贴的{" "}
              <code className="rounded bg-stone-200/80 px-1 py-0.5 text-[0.85em]">
                DESIGN.md
              </code>
              。
            </p>
          </div>
          <Badge variant="outline" className="w-fit border-stone-300 text-stone-600">
            单用户演示 · 无登录
          </Badge>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)_340px]">
        <aside className="flex flex-col gap-2">
          <p className="px-1 text-xs font-medium tracking-wide text-stone-500">
            视觉身份
          </p>
          {THEME_LIST.map((item) => {
            const active = item.id === themeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTheme(item.id)}
                className={`rounded-xl border px-3 py-3 text-left transition ${
                  active
                    ? "border-stone-900 bg-stone-900 text-stone-50"
                    : "border-stone-300 bg-white/70 text-stone-800 hover:border-stone-400"
                }`}
              >
                <span className="block text-sm font-medium">{item.name}</span>
                <span
                  className={`mt-1 block text-xs leading-5 ${
                    active ? "text-stone-300" : "text-stone-500"
                  }`}
                >
                  {item.tagline}
                </span>
              </button>
            );
          })}
        </aside>

        <main className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-stone-500">实时预览 · 内容不变</p>
              <h2 className="text-lg font-medium text-stone-900">{theme.name}</h2>
            </div>
            <p className="hidden text-xs text-stone-500 sm:block">{theme.shortName}</p>
          </div>
          <ProductPreview themeId={themeId} tokens={tokens} />
        </main>

        <aside className="min-w-0 rounded-2xl border border-stone-300 bg-white/80 p-4 shadow-sm">
          <Tabs defaultValue="audit">
            <TabsList className="w-full">
              <TabsTrigger value="audit">设计审计</TabsTrigger>
              <TabsTrigger value="tokens">Token</TabsTrigger>
              <TabsTrigger value="export">DESIGN.md</TabsTrigger>
            </TabsList>

            <TabsContent value="audit" className="mt-4 space-y-4">
              <p className="text-sm leading-6 text-stone-600">
                对照默认 AI 模板感，看当前风格为什么成立。
              </p>
              {theme.rules.map((rule) => (
                <section key={rule.title} className="space-y-2">
                  <h3 className="text-sm font-medium text-stone-900">{rule.title}</h3>
                  <div className="grid gap-2">
                    <p className="rounded-lg bg-stone-100 px-3 py-2 text-xs leading-5 text-stone-600">
                      <span className="font-medium text-stone-800">模板感：</span>
                      {rule.slop}
                    </p>
                    <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-950">
                      <span className="font-medium">本风格：</span>
                      {rule.craft}
                    </p>
                  </div>
                </section>
              ))}
            </TabsContent>

            <TabsContent value="tokens" className="mt-4">
              <p className="mb-3 text-sm leading-6 text-stone-600">
                预览正在使用的 CSS 自定义属性，微调后会即时更新。
              </p>
              <dl className="max-h-[640px] space-y-2 overflow-auto pr-1">
                {Object.entries(tokens).map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2"
                  >
                    <dt className="font-mono text-[11px] text-stone-500">{key}</dt>
                    <dd className="mt-1 break-all font-mono text-xs text-stone-800">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </TabsContent>

            <TabsContent value="export" className="mt-4 space-y-4">
              <div className="space-y-3">
                <div>
                  <Label className="mb-2 text-xs text-stone-500">圆角大小</Label>
                  <ToggleGroup
                    value={[tweaks.radius]}
                    onValueChange={(value) =>
                      setTweaks((current) => ({
                        ...current,
                        radius: firstValue(value, current.radius) as RadiusTweak,
                      }))
                    }
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <ToggleGroupItem value="sharp">锐利</ToggleGroupItem>
                    <ToggleGroupItem value="default">默认</ToggleGroupItem>
                    <ToggleGroupItem value="round">圆润</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div>
                  <Label className="mb-2 text-xs text-stone-500">留白密度</Label>
                  <ToggleGroup
                    value={[tweaks.spacing]}
                    onValueChange={(value) =>
                      setTweaks((current) => ({
                        ...current,
                        spacing: firstValue(value, current.spacing) as SpacingTweak,
                      }))
                    }
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <ToggleGroupItem value="compact">紧凑</ToggleGroupItem>
                    <ToggleGroupItem value="default">默认</ToggleGroupItem>
                    <ToggleGroupItem value="airy">疏朗</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div>
                  <Label className="mb-2 text-xs text-stone-500">强调色</Label>
                  <ToggleGroup
                    value={[tweaks.accentId]}
                    onValueChange={(value) =>
                      setTweaks((current) => ({
                        ...current,
                        accentId: firstValue(value, current.accentId),
                      }))
                    }
                    variant="outline"
                    size="sm"
                    className="flex w-full flex-wrap"
                  >
                    {theme.accents.map((accent) => (
                      <ToggleGroupItem key={accent.id} value={accent.id}>
                        <span
                          className="mr-1 inline-block size-2.5 rounded-full"
                          style={{ background: accent.value }}
                        />
                        {accent.name}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
              </div>

              <Separator />

              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={copyMarkdown}>
                  {copied ? <Check /> : <Copy />}
                  {copied ? "已复制" : "复制 DESIGN.md"}
                </Button>
                <Button type="button" variant="outline" onClick={downloadMarkdown}>
                  <Download />
                  下载 .md
                </Button>
              </div>
              {copyError ? (
                <p className="text-sm text-red-700" role="alert">
                  {copyError}
                </p>
              ) : null}

              <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-stone-950 p-3 text-[11px] leading-5 text-stone-100">
                {markdown}
              </pre>
            </TabsContent>
          </Tabs>
        </aside>
      </div>
    </div>
  );
}
