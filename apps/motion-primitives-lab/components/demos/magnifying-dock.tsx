"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ApertureIcon,
  CompassIcon,
  HeadphonesIcon,
  HouseIcon,
  MailIcon,
  SettingsIcon,
} from "lucide-react";
import { toCssTransition } from "@/lib/spring";
import { useSpringFeel } from "@/components/studio/spring-provider";

const ITEMS = [
  { id: "home", label: "首页", icon: HouseIcon },
  { id: "explore", label: "发现", icon: CompassIcon },
  { id: "listen", label: "听筒", icon: HeadphonesIcon },
  { id: "mail", label: "邮件", icon: MailIcon },
  { id: "studio", label: "影棚", icon: ApertureIcon },
  { id: "settings", label: "设置", icon: SettingsIcon },
] as const;

const BASE = 44;
const MAGNIFIED = 78;
const DISTANCE = 140;

export function MagnifyingDockDemo() {
  const { spring, mode, setActiveDemo } = useSpringFeel();
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);
  const [active, setActive] = useState("首页");
  const springKey = `${spring.stiffness}-${spring.damping}-${spring.mass}-${mode}`;

  return (
    <div
      className="flex h-full flex-col justify-between gap-4"
      onPointerDown={() => setActiveDemo("dock")}
    >
      <p className="text-sm text-muted-foreground">
        把指针滑过 Dock。图标按距离被弹簧放大，当前打开：
        <span className="font-medium text-foreground">{active}</span>
      </p>
      <div
        data-testid="magnifying-dock"
        className="mx-auto flex h-[92px] w-full max-w-full items-end overflow-x-auto rounded-2xl bg-muted/80 px-3 pb-3"
        onMouseMove={(event) => {
          mouseX.set(event.clientX);
        }}
        onMouseLeave={() => {
          mouseX.set(Number.POSITIVE_INFINITY);
        }}
      >
        <div className="flex items-end gap-2">
          {ITEMS.map((item) => (
            <DockItem
              key={`${item.id}-${springKey}`}
              item={item}
              mouseX={mouseX}
              mode={mode}
              spring={spring}
              onOpen={() => setActive(item.label)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function DockItem({
  item,
  mouseX,
  mode,
  spring,
  onOpen,
}: {
  item: (typeof ITEMS)[number];
  mouseX: MotionValue<number>;
  mode: "spring" | "css";
  spring: { stiffness: number; damping: number; mass: number };
  onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const Icon = item.icon;
  const distance = useTransform(mouseX, (value) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return DISTANCE;
    return value - rect.x - rect.width / 2;
  });
  const sizeTarget = useTransform(distance, [-DISTANCE, 0, DISTANCE], [
    BASE,
    MAGNIFIED,
    BASE,
  ]);
  const sprung = useSpring(sizeTarget, spring);
  const size = mode === "css" ? sizeTarget : sprung;

  return (
    <motion.button
      ref={ref}
      type="button"
      data-testid={`dock-${item.id}`}
      aria-label={item.label}
      onClick={onOpen}
      className="flex items-center justify-center rounded-2xl bg-card text-foreground shadow-sm ring-1 ring-foreground/10"
      style={{ width: size, height: size }}
      transition={mode === "css" ? toCssTransition() : undefined}
    >
      <Icon className="size-5" />
    </motion.button>
  );
}
