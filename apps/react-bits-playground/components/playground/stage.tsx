"use client";

import Aurora from "@/components/Aurora";
import BlurText from "@/components/BlurText";
import DotGrid from "@/components/DotGrid";
import Magnet from "@/components/Magnet";
import ShinyText from "@/components/ShinyText";
import SpotlightCard from "@/components/SpotlightCard";
import type { EffectDefinition, EffectParams } from "@/lib/effects";

type StageProps = {
  effect: EffectDefinition;
  params: EffectParams;
  replayKey: number;
};

export function EffectStage({ effect, params, replayKey }: StageProps) {
  if (effect.id === "blur-text") {
    return (
      <div className="flex h-full items-center justify-center px-8">
        <BlurText
          key={replayKey}
          text={String(params.text)}
          delay={Number(params.delay)}
          blur={Number(params.blur)}
          animateBy={params.animateBy === "words" ? "words" : "letters"}
          direction={
            params.direction === "bottom" || params.direction === "left" || params.direction === "right"
              ? params.direction
              : "top"
          }
          trigger="load"
          className="justify-center text-center text-4xl font-semibold tracking-tight text-zinc-50 md:text-5xl"
        />
      </div>
    );
  }

  if (effect.id === "shiny-text") {
    return (
      <div className="flex h-full items-center justify-center px-8">
        <ShinyText
          key={replayKey}
          text={String(params.text)}
          speed={Number(params.speed)}
          shineWidth={Number(params.shineWidth)}
          glow={Number(params.glow)}
          shineColor={String(params.shineColor)}
          color="#a1a1aa"
          className="text-5xl font-semibold tracking-[0.18em] md:text-6xl"
        />
      </div>
    );
  }

  if (effect.id === "aurora") {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#05060a]">
        <Aurora
          key={replayKey}
          colorStops={params.palette as string[]}
          speed={Number(params.speed)}
          amplitude={Number(params.amplitude)}
          blend={Number(params.blend)}
          mouseInteraction={Boolean(params.mouseInteraction)}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-8 text-center text-sm text-white/55">
          移动指针，极光会轻轻跟随
        </div>
      </div>
    );
  }

  if (effect.id === "dot-grid") {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#07070b]">
        <DotGrid
          key={`${replayKey}-${params.gap}-${params.dotSize}`}
          gap={Number(params.gap)}
          dotSize={Number(params.dotSize)}
          proximity={Number(params.proximity)}
          clickShock={Boolean(params.clickShock)}
          activeColor={String(params.activeColor)}
          baseColor="#3f3a4d"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-8 text-center text-sm text-white/55">
          滑动拨动圆点，点击放出冲击波
        </div>
      </div>
    );
  }

  if (effect.id === "spotlight-card") {
    return (
      <div className="flex h-full items-center justify-center px-6">
        <SpotlightCard
          key={replayKey}
          spotlightColor={String(params.spotlightColor)}
          spotlightSize={Number(params.spotlightSize)}
          intensity={Number(params.intensity)}
          softness={Number(params.softness)}
          borderGlow={Number(params.borderGlow)}
          theme="dark"
          className="w-full max-w-md"
        >
          <p className="text-xs tracking-[0.24em] text-zinc-400 uppercase">Spotlight Card</p>
          <h3 className="mt-3 text-2xl font-semibold text-zinc-50">把光标移过来</h3>
          <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
            径向光斑会跟着指针走，卡片边缘也会接住同一束光。
          </p>
        </SpotlightCard>
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center">
      <Magnet
        key={replayKey}
        padding={Number(params.padding)}
        magnetStrength={Number(params.magnetStrength)}
        tilt={Number(params.tilt)}
        scale={Number(params.scale)}
        maxOffset={Number(params.maxOffset)}
      >
        <button
          type="button"
          className="rounded-full border border-white/15 bg-white/8 px-8 py-4 text-lg font-medium text-zinc-50 shadow-[0_20px_60px_-28px_rgba(255,255,255,0.45)] backdrop-blur"
        >
          靠近我
        </button>
      </Magnet>
    </div>
  );
}
