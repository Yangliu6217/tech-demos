"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { glowShadow, toMotionTransition, type FeelValues } from "@/lib/feel";

type SpringButtonProps = {
  feel: FeelValues;
};

export function SpringButton({ feel }: SpringButtonProps) {
  const [count, setCount] = useState(0);
  const transition = toMotionTransition(feel.button.transition);

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.18em] opacity-60">02</p>
          <h2 className="text-lg font-medium">弹簧微交互按钮</h2>
        </div>
        <p className="text-xs opacity-60">按下收缩 · 松开回弹</p>
      </header>
      <div
        className="flex h-[280px] flex-col items-center justify-center gap-5 rounded-[28px] border border-current/10"
        style={{ background: "color-mix(in srgb, currentColor 6%, transparent)" }}
      >
        <motion.button
          type="button"
          className="px-8 py-4 text-base font-medium text-white shadow-lg"
          style={{
            borderRadius: feel.button.radius,
            background: feel.palette.accent,
            boxShadow: glowShadow(feel.palette.glow, feel.cards.glowBlur * 0.6, 0.35),
          }}
          whileHover={{ scale: feel.button.hoverScale }}
          whileTap={{ scale: feel.button.pressScale }}
          transition={transition}
          onClick={() => setCount((value) => value + 1)}
        >
          按下感受回弹
        </motion.button>
        <motion.p
          key={count}
          className="text-sm opacity-70"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transition}
        >
          已触发 {count} 次
        </motion.p>
      </div>
    </section>
  );
}
