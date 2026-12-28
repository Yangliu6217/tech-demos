"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CSS_TRANSITION, toMotionSpring } from "@/lib/spring";
import { useSpringFeel } from "@/components/studio/spring-provider";

const TABS = [
  { id: "discover", label: "发现" },
  { id: "saved", label: "收藏" },
  { id: "feed", label: "动态" },
  { id: "me", label: "我的" },
] as const;

export function AnimatedTabsDemo() {
  const { spring, mode, setActiveDemo } = useSpringFeel();
  const [activeId, setActiveId] = useState<(typeof TABS)[number]["id"]>(
    "discover",
  );
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 4, width: 64 });

  useLayoutEffect(() => {
    const root = listRef.current;
    if (!root) return;
    const active = root.querySelector<HTMLElement>(`[data-id="${activeId}"]`);
    if (!active) return;
    setPill({ left: active.offsetLeft, width: active.offsetWidth });
  }, [activeId]);

  return (
    <div
      className="flex h-full flex-col justify-between gap-4"
      onPointerDown={() => setActiveDemo("tabs")}
    >
      <div
        ref={listRef}
        data-testid="animated-tabs"
        className="relative mx-auto flex max-w-full flex-wrap justify-center rounded-full bg-muted p-1"
      >
        {mode === "css" ? (
          <span
            className="absolute top-1 bottom-1 rounded-full bg-neutral-900"
            style={{
              left: pill.left,
              width: pill.width,
              transition: `left ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}, width ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}`,
            }}
          />
        ) : null}

        {TABS.map((tab) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              data-id={tab.id}
              data-testid={`tab-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={`relative z-10 rounded-full px-4 py-2 text-sm ${
                selected ? "text-white" : "text-muted-foreground"
              }`}
            >
              {mode === "spring" && selected ? (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-full bg-neutral-900"
                  transition={toMotionSpring(spring)}
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-center text-sm text-muted-foreground">
        当前标签：
        <span className="font-medium text-foreground">
          {TABS.find((tab) => tab.id === activeId)?.label}
        </span>
        。胶囊背景会跟着选项滑动。
      </p>
    </div>
  );
}
