"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { CSS_TRANSITION, toMotionSpring } from "@/lib/spring";
import { useSpringFeel } from "@/components/studio/spring-provider";

export function FeelComparator() {
  const { spring } = useSpringFeel();
  const [played, setPlayed] = useState(false);

  return (
    <section className="min-w-0 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            手感对照台
          </p>
          <h2 className="mt-1 text-lg font-semibold">普通 CSS 过渡 vs 弹簧物理手感</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            同一指令同时驱动两侧。左边按固定时长走完，右边按当前刚度 / 阻尼 / 质量落点。
          </p>
        </div>
        <Button
          data-testid="comparator-play"
          onClick={() => setPlayed((value) => !value)}
        >
          {played ? "收回对照" : "播放对照"}
        </Button>
      </div>

      <div className="grid min-w-0 gap-3 md:grid-cols-2">
        <CompareLane
          title="普通 CSS 过渡"
          hint={`${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}`}
        >
          <div className="relative h-16 overflow-hidden rounded-xl bg-muted/70">
            <div
              data-testid="css-puck"
              className="absolute top-2 left-2 size-12 rounded-2xl bg-neutral-800 shadow-sm"
              style={{
                transform: played
                  ? "translateX(min(42vw, 220px)) scale(1.12)"
                  : "translateX(0) scale(1)",
                transition: `transform ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}`,
              }}
            />
          </div>
        </CompareLane>

        <CompareLane
          title="弹簧物理手感"
          hint={`stiffness ${spring.stiffness} · damping ${spring.damping} · mass ${spring.mass}`}
        >
          <div className="relative h-16 overflow-hidden rounded-xl bg-muted/70">
            <motion.div
              data-testid="spring-puck"
              className="absolute top-2 left-2 size-12 rounded-2xl bg-orange-600 shadow-sm"
              animate={{
                x: played ? "min(42vw, 220px)" : 0,
                scale: played ? 1.12 : 1,
              }}
              transition={toMotionSpring(spring)}
            />
          </div>
        </CompareLane>
      </div>
    </section>
  );
}

function CompareLane({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border/80 bg-background p-3">
      <div className="mb-2 flex min-w-0 items-baseline justify-between gap-2">
        <h3 className="shrink-0 text-sm font-medium">{title}</h3>
        <p className="min-w-0 truncate text-[11px] text-muted-foreground">{hint}</p>
      </div>
      {children}
    </div>
  );
}
