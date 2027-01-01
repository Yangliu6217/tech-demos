"use client";

import {
  IconBrandGithub,
  IconHome,
  IconMessage,
  IconSettings,
  IconSparkles,
  IconUser,
} from "@tabler/icons-react";
import { BackgroundBeams, type BeamTheme } from "@/components/ui/background-beams";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { FloatingDockDesktop } from "@/components/ui/floating-dock";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { Spotlight } from "@/components/ui/spotlight";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import type { ComponentId, ComponentParams } from "@/lib/catalog";

const DOCK_ITEMS = [
  { title: "首页", icon: <IconHome className="h-full w-full text-neutral-200" />, href: "#home" },
  { title: "作品", icon: <IconSparkles className="h-full w-full text-neutral-200" />, href: "#work" },
  { title: "消息", icon: <IconMessage className="h-full w-full text-neutral-200" />, href: "#inbox" },
  { title: "我的", icon: <IconUser className="h-full w-full text-neutral-200" />, href: "#me" },
  { title: "代码", icon: <IconBrandGithub className="h-full w-full text-neutral-200" />, href: "#code" },
  { title: "设置", icon: <IconSettings className="h-full w-full text-neutral-200" />, href: "#settings" },
];

type StageProps = {
  componentId: ComponentId;
  params: ComponentParams;
  replayKey: number;
};

export function ComponentStage({ componentId, params, replayKey }: StageProps) {
  if (componentId === "spotlight") {
    return (
      <div
        key={replayKey}
        className="relative flex h-full min-h-[420px] w-full items-center justify-center overflow-hidden rounded-[28px] bg-black/[0.96] antialiased"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_42%)]" />
        <Spotlight
          className="-top-40 left-0 md:-top-20 md:left-60"
          fill={String(params.fill)}
          intensity={Number(params.intensity)}
          duration={Number(params.duration)}
        />
        <div className="relative z-10 mx-auto w-full max-w-2xl px-6 text-center">
          <p className="text-xs tracking-[0.32em] text-zinc-500 uppercase">Aceternity UI</p>
          <h2 className="mt-4 bg-gradient-to-b from-neutral-50 to-neutral-400 bg-clip-text text-4xl font-semibold tracking-tight text-transparent md:text-6xl">
            聚光灯已就位
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-neutral-400">
            柔光从左上扫入，把标题从暗场里托出来。调节光色、强度与时长，再点重播看一次入场。
          </p>
        </div>
      </div>
    );
  }

  if (componentId === "3d-card") {
    const lift = Number(params.lift);
    return (
      <div className="flex h-full min-h-[420px] w-full items-center justify-center">
        <CardContainer
          tilt={Number(params.tilt)}
          scale={Number(params.scale)}
          containerClassName="py-0"
        >
          <CardBody className="relative h-auto w-[22rem] rounded-2xl border border-white/10 bg-neutral-950/80 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
            <CardItem translateZ={lift * 0.4} className="text-xs tracking-[0.28em] text-zinc-500 uppercase">
              Hover me
            </CardItem>
            <CardItem translateZ={lift * 0.7} className="mt-3 text-2xl font-semibold text-white">
              让卡片浮起来
            </CardItem>
            <CardItem translateZ={lift * 0.5} className="mt-3 text-sm leading-6 text-neutral-400">
              指针划过时，标题、说明和按钮会沿不同深度抬起。
            </CardItem>
            <CardItem translateZ={lift} className="mt-8 w-full">
              <div className="h-36 rounded-xl bg-[linear-gradient(135deg,#1d4ed8, #7c3aed_45%,#0f172a)]" />
            </CardItem>
            <div className="mt-8 flex items-center justify-between">
              <CardItem translateZ={lift * 0.3} as="span" className="text-xs text-zinc-400">
                试玩台
              </CardItem>
              <CardItem translateZ={lift * 0.8} as="button" className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black">
                开始体验
              </CardItem>
            </div>
          </CardBody>
        </CardContainer>
      </div>
    );
  }

  if (componentId === "background-beams") {
    return (
      <div
        key={replayKey}
        className="relative flex h-full min-h-[420px] w-full items-center justify-center overflow-hidden rounded-[28px] bg-neutral-950"
      >
        <BackgroundBeams
          speed={Number(params.speed)}
          intensity={Number(params.intensity)}
          theme={String(params.theme) as BeamTheme}
        />
        <div className="relative z-10 mx-auto max-w-xl px-6 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white md:text-5xl">光束正在流动</h2>
          <p className="mt-4 text-sm leading-6 text-neutral-400">
            多条路径光束从暗场穿过。提高流速或换一套色主题，背景会立刻换一种呼吸节奏。
          </p>
        </div>
      </div>
    );
  }

  if (componentId === "text-generate") {
    return (
      <div className="flex h-full min-h-[420px] w-full items-center justify-center px-6">
        <div className="w-full max-w-2xl">
          <p className="mb-4 text-xs tracking-[0.28em] text-zinc-500 uppercase">Text Generate Effect</p>
          <TextGenerateEffect
            key={`${replayKey}-${params.words}-${params.duration}-${params.staggerDelay}-${params.filter}`}
            words={String(params.words)}
            duration={Number(params.duration)}
            staggerDelay={Number(params.staggerDelay)}
            filter={Boolean(params.filter)}
            className="text-white"
          />
        </div>
      </div>
    );
  }

  if (componentId === "floating-dock") {
    return (
      <div className="relative flex h-full min-h-[420px] w-full flex-col items-center justify-end overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_top,#1e293b,transparent_42%),#020617] pb-10">
        <div className="absolute inset-x-0 top-16 px-6 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white">把指针滑过 Dock</h2>
          <p className="mt-3 text-sm text-neutral-400">图标会按距离弹性放大，标题会浮在上方。</p>
        </div>
        <FloatingDockDesktop
          items={DOCK_ITEMS}
          magnification={Number(params.magnification)}
          distance={Number(params.distance)}
          className="!flex"
        />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[420px] w-full items-center justify-center p-6">
      <div className="relative w-full max-w-lg rounded-[28px] border border-white/10 bg-neutral-950 p-8">
        <GlowingEffect
          spread={params.glow ? 180 : Number(params.spread)}
          blur={Number(params.blur)}
          proximity={Number(params.proximity)}
          movementDuration={Number(params.movementDuration)}
          variant={params.variant === "white" ? "white" : "default"}
          glow={Boolean(params.glow)}
          disabled={false}
          inactiveZone={0.2}
          borderWidth={3}
        />
        <p className="text-xs tracking-[0.28em] text-zinc-500 uppercase">Glowing Effect</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">靠近边缘，边框会亮起来</h2>
        <p className="mt-3 text-sm leading-6 text-neutral-400">
          把指针移到卡片四周。光弧会跟着走，也可打开「始终发光」让整圈边框亮起来。
        </p>
      </div>
    </div>
  );
}
