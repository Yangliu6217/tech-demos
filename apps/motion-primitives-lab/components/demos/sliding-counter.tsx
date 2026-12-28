"use client";

import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { CSS_TRANSITION, toMotionSpring } from "@/lib/spring";
import { useSpringFeel } from "@/components/studio/spring-provider";
import { useState } from "react";

export function SlidingCounterDemo() {
  const { spring, mode, setActiveDemo } = useSpringFeel();
  const [value, setValue] = useState(1280);

  const digits = Math.abs(value).toString().padStart(4, "0").split("");

  return (
    <div
      className="flex h-full flex-col justify-between gap-4"
      onPointerDown={() => setActiveDemo("sliding-number")}
    >
      <div
        data-testid="counter-value"
        className="flex items-end justify-center gap-1 py-2 font-mono text-5xl font-semibold tracking-tight"
      >
        {value < 0 ? <span>-</span> : null}
        {digits.map((digit, index) => (
          <SlidingDigit
            key={`${digits.length}-${index}`}
            value={Number(digit)}
            mode={mode}
            spring={spring}
          />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          variant="outline"
          data-testid="counter-dec"
          onClick={() => setValue((current) => current - 1)}
        >
          −1
        </Button>
        <Button
          data-testid="counter-inc"
          onClick={() => setValue((current) => current + 1)}
        >
          +1
        </Button>
        <Button
          variant="secondary"
          data-testid="counter-random"
          onClick={() => setValue(Math.floor(Math.random() * 9000) + 1000)}
        >
          随机跳变
        </Button>
      </div>
    </div>
  );
}

function SlidingDigit({
  value,
  mode,
  spring,
}: {
  value: number;
  mode: "spring" | "css";
  spring: { stiffness: number; damping: number; mass: number };
}) {
  const column = (
    <>
      {Array.from({ length: 10 }, (_, digit) => (
        <span
          key={digit}
          className="flex h-[1.15em] items-center justify-center"
        >
          {digit}
        </span>
      ))}
    </>
  );

  return (
    <span className="relative inline-block h-[1.15em] w-[0.72em] overflow-hidden">
      {mode === "css" ? (
        <span
          className="absolute inset-x-0 top-0 flex flex-col"
          style={{
            transform: `translateY(-${value * 10}%)`,
            transition: `transform ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}`,
          }}
        >
          {column}
        </span>
      ) : (
        <motion.span
          className="absolute inset-x-0 top-0 flex flex-col"
          initial={false}
          animate={{ y: `-${value * 10}%` }}
          transition={toMotionSpring(spring)}
        >
          {column}
        </motion.span>
      )}
    </span>
  );
}
