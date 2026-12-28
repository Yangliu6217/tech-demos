"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChoreographyControls } from "@/components/choreography-controls";
import { CodeExportPanel } from "@/components/code-export-panel";
import { StaggerGrid } from "@/components/stagger-grid";
import { SvgTimeline } from "@/components/svg-timeline";
import {
  DEFAULT_PARAMS,
  type ChoreographyParams,
  type StudioMode,
} from "@/lib/constants";
import { clampChoreographyParams } from "@/lib/params";

export function Studio() {
  const [mode, setMode] = useState<StudioMode>("grid");
  const [params, setParams] = useState<ChoreographyParams>(DEFAULT_PARAMS);
  const [clickIndex, setClickIndex] = useState(41);

  return (
    <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 flex-col gap-4 overflow-x-clip px-3 py-4 sm:gap-5 sm:px-6 sm:py-6">
      <header className="flex flex-col gap-2">
        <p className="text-xs tracking-[0.22em] text-cyan-300/80 uppercase">
          Anime.js Timeline Studio
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          波浪与时间轴编排沙盒
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          用 Anime.js 的网格 stagger 做出径向波浪，再用 SVG
          描边时间轴编排几何徽章。调好参数后可一键复制对应代码。
        </p>
      </header>

      <Tabs
        value={mode}
        onValueChange={(value) => {
          if (value === "grid" || value === "svg") setMode(value);
        }}
        className="min-w-0 gap-4"
      >
        <TabsList className="h-9 w-full max-w-xl min-w-0">
          <TabsTrigger value="grid" data-testid="tab-grid">
            交错波浪矩阵
          </TabsTrigger>
          <TabsTrigger value="svg" data-testid="tab-svg">
            SVG 线条时间轴
          </TabsTrigger>
        </TabsList>

        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
          <Card className="min-h-0 w-full min-w-0 bg-card/80">
            <CardHeader>
              <CardTitle>
                {mode === "grid" ? "交错波浪矩阵" : "SVG 线条时间轴"}
              </CardTitle>
              <CardDescription>
                {mode === "grid"
                  ? "12×8 几何色块，点击后按当前起点与缓动扩散。"
                  : "多步描边揭示后接缩放与旋转，可拖动进度并播放控制。"}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex min-h-0 min-w-0 flex-1 flex-col">
              <TabsContent value="grid" className="flex min-h-0 min-w-0 flex-col">
                <StaggerGrid
                  params={params}
                  lastClickIndex={clickIndex}
                  onTileClick={setClickIndex}
                />
              </TabsContent>
              <TabsContent value="svg" className="flex min-h-0 min-w-0 flex-col">
                <SvgTimeline params={params} />
              </TabsContent>
            </CardContent>
          </Card>

          <div className="flex min-w-0 flex-col gap-4">
            <Card className="w-full min-w-0 bg-card/80">
              <CardHeader>
                <CardTitle>实时编排控件</CardTitle>
                <CardDescription>
                  延迟、时长、缓动、起点与强度会立刻反映到下一次播放和导出代码。
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChoreographyControls
                  mode={mode}
                  params={params}
                  onChange={(next) => setParams(clampChoreographyParams(next))}
                />
              </CardContent>
            </Card>
            <Card className="flex min-h-[280px] w-full min-w-0 flex-1 bg-card/80">
              <CardContent className="flex min-h-0 min-w-0 flex-1 flex-col pt-1">
                <CodeExportPanel
                  mode={mode}
                  params={params}
                  clickIndex={clickIndex}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </Tabs>
    </div>
  );
}
