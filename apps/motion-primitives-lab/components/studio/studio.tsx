"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CodePanel } from "@/components/studio/code-panel";
import { FeelComparator } from "@/components/studio/feel-comparator";
import { SpringControls } from "@/components/studio/spring-controls";
import { SpringProvider } from "@/components/studio/spring-provider";
import { AnimatedTabsDemo } from "@/components/demos/animated-tabs";
import { ExpandableCardDemo } from "@/components/demos/expandable-card";
import { MagnifyingDockDemo } from "@/components/demos/magnifying-dock";
import { SlidingCounterDemo } from "@/components/demos/sliding-counter";

const DEMOS = [
  {
    id: "expandable-card",
    title: "弹性展开卡片",
    description: "Morphing Dialog · layoutId 弹簧形变",
    content: <ExpandableCardDemo />,
  },
  {
    id: "dock",
    title: "磁吸 Dock 栏",
    description: "指针距离驱动的弹簧放大",
    content: <MagnifyingDockDemo />,
  },
  {
    id: "sliding-number",
    title: "数字滚动计数器",
    description: "Sliding Number · 弹簧数字滚动",
    content: <SlidingCounterDemo />,
  },
  {
    id: "tabs",
    title: "滑动切换标签栏",
    description: "Animated Background · 弹簧跟踪胶囊",
    content: <AnimatedTabsDemo />,
  },
] as const;

export function Studio() {
  return (
    <SpringProvider>
      <div className="min-h-full overflow-x-hidden bg-[radial-gradient(circle_at_top,_oklch(0.97_0.02_80),_transparent_42%),linear-gradient(180deg,_oklch(0.985_0.006_85),_oklch(0.97_0.004_85))]">
        <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge>Motion Primitives</Badge>
                <Badge variant="outline">motion/react</Badge>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                微交互手感台
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                对照普通 CSS 过渡和弹簧物理，亲手拧刚度、阻尼、质量，再把当前手感复制成代码。
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              单用户演示 · 无登录 · 参数即时生效
            </p>
          </header>

          <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex min-w-0 flex-col gap-5">
              <FeelComparator />
              <div className="grid gap-4 md:grid-cols-2">
                {DEMOS.map((demo) => (
                  <Card key={demo.id} className="min-h-[240px]">
                    <CardHeader>
                      <CardTitle>{demo.title}</CardTitle>
                      <CardDescription>{demo.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">{demo.content}</CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <aside className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-6">
              <SpringControls />
              <CodePanel />
            </aside>
          </div>
        </div>
      </div>
    </SpringProvider>
  );
}
