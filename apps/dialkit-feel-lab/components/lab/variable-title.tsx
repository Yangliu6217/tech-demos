"use client";

import { motion } from "motion/react";
import { toMotionTransition, type FeelValues } from "@/lib/feel";

type VariableTitleProps = {
  feel: FeelValues;
};

export function VariableTitle({ feel }: VariableTitleProps) {
  const transition = toMotionTransition(feel.title.transition);

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.18em] opacity-60">03</p>
          <h2 className="text-lg font-medium">可变字重动态标题</h2>
        </div>
        <p className="text-xs opacity-60">字重 · 字距 · 漂移</p>
      </header>
      <div
        className="flex h-[280px] items-center justify-center overflow-hidden rounded-[28px] border border-current/10 px-6"
        style={{ background: "color-mix(in srgb, currentColor 6%, transparent)" }}
      >
        <motion.h3
          className="max-w-full text-center leading-[1.05] whitespace-nowrap"
          style={{
            color: feel.palette.ink,
            fontFamily: "var(--font-sans), var(--font-display)",
            fontWeight: feel.title.weight,
            letterSpacing: `${feel.title.tracking}em`,
            fontSize: feel.title.size,
            fontVariationSettings: `"wght" ${feel.title.weight}`,
          }}
          animate={{ y: [0, -feel.title.drift] }}
          transition={{
            ...transition,
            repeat: Infinity,
            repeatType: "mirror",
          }}
        >
          {feel.title.text}
        </motion.h3>
      </div>
    </section>
  );
}
