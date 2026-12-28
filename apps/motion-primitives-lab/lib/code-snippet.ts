import {
  CSS_TRANSITION,
  type FeelMode,
  type SpringParams,
  clampSpring,
} from "./spring";

export const DEMO_IDS = [
  "expandable-card",
  "dock",
  "sliding-number",
  "tabs",
] as const;

export type DemoId = (typeof DEMO_IDS)[number];

export const DEMO_LABELS: Record<DemoId, string> = {
  "expandable-card": "弹性展开卡片",
  dock: "磁吸 Dock 栏",
  "sliding-number": "数字滚动计数器",
  tabs: "滑动切换标签栏",
};

export function isDemoId(value: unknown): value is DemoId {
  return DEMO_IDS.includes(value as DemoId);
}

function formatSpringObject(spring: SpringParams): string {
  const next = clampSpring(spring);
  return `{ type: "spring", stiffness: ${next.stiffness}, damping: ${next.damping}, mass: ${next.mass} }`;
}

export function generateSpringConfig(
  spring: SpringParams,
  mode: FeelMode,
): string {
  if (mode === "css") {
    return [
      "// 普通 CSS 对比：固定时长过渡，没有弹簧物理",
      `const transition = { duration: ${CSS_TRANSITION.durationMs / 1000}, ease: "${CSS_TRANSITION.easing}" };`,
    ].join("\n");
  }

  return [
    "// 当前弹簧物理参数",
    `const spring = ${formatSpringObject(spring)};`,
  ].join("\n");
}

function expandableCardSnippet(_spring: SpringParams, mode: FeelMode): string {
  if (mode === "css") {
    return `export function ExpandableCard({ open, onOpen, onClose }) {
  return (
    <button
      onClick={open ? onClose : onOpen}
      className="rounded-2xl bg-white p-4 shadow-sm"
      style={{
        width: open ? 360 : 220,
        height: open ? 240 : 132,
        transition: "width ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}, height ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}",
      }}
    >
      弹性展开卡片
    </button>
  );
}`;
  }

  return `import { motion, AnimatePresence } from "motion/react";

export function ExpandableCard({ open, onOpen, onClose }) {
  return (
    <>
      <motion.button
        layoutId="note-card"
        onClick={onOpen}
        className="rounded-2xl bg-white p-4 shadow-sm"
        transition={spring}
      >
        弹性展开卡片
      </motion.button>
      <AnimatePresence>
        {open ? (
          <motion.div
            layoutId="note-card"
            className="fixed inset-0 m-auto h-60 w-[360px] rounded-3xl bg-white p-6 shadow-xl"
            transition={spring}
          >
            <button onClick={onClose}>收起</button>
            <p>layoutId 让卡片以弹簧物理展开成面板。</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}`;
}

function dockSnippet(_spring: SpringParams, mode: FeelMode): string {
  if (mode === "css") {
    return `export function DockIcon({ distance }) {
  const size = Math.max(40, 80 - Math.abs(distance) * 0.25);
  return (
    <div
      style={{
        width: size,
        height: size,
        transition: "width ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}, height ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}",
      }}
    />
  );
}`;
  }

  return `import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

export function DockIcon({ mouseX, itemX }) {
  const distance = useTransform(mouseX, (x) => x - itemX);
  const size = useSpring(
    useTransform(distance, [-150, 0, 150], [40, 80, 40]),
    spring,
  );

  return <motion.div style={{ width: size, height: size }} />;
}`;
}

function slidingNumberSnippet(_spring: SpringParams, mode: FeelMode): string {
  if (mode === "css") {
    return `export function SlidingDigit({ value }) {
  return (
    <span className="inline-block h-[1.15em] overflow-hidden">
      <span
        className="flex flex-col"
        style={{
          transform: \`translateY(-\${value * 10}%)\`,
          transition: "transform ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}",
        }}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </span>
  );
}`;
  }

  return `import { motion } from "motion/react";

export function SlidingDigit({ value }) {
  return (
    <span className="inline-block h-[1.15em] overflow-hidden">
      <motion.span
        className="flex flex-col"
        animate={{ y: \`-\${value * 10}%\` }}
        transition={spring}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n}>{n}</span>
        ))}
      </motion.span>
    </span>
  );
}`;
}

function tabsSnippet(_spring: SpringParams, mode: FeelMode): string {
  if (mode === "css") {
    return `export function TabPill({ left, width }) {
  return (
    <div
      className="absolute inset-y-1 rounded-full bg-neutral-900"
      style={{
        left,
        width,
        transition: "left ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}, width ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}",
      }}
    />
  );
}`;
  }

  return `import { motion } from "motion/react";

export function AnimatedTabs({ tabs, activeId, onChange }) {
  return (
    <div className="relative flex rounded-full bg-neutral-100 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          data-id={tab.id}
          onClick={() => onChange(tab.id)}
          className="relative px-4 py-2"
        >
          {activeId === tab.id ? (
            <motion.span
              layoutId="tab-pill"
              className="absolute inset-0 rounded-full bg-neutral-900"
              transition={spring}
            />
          ) : null}
          <span className="relative z-10">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}`;
}

const SNIPPETS: Record<
  DemoId,
  (spring: SpringParams, mode: FeelMode) => string
> = {
  "expandable-card": expandableCardSnippet,
  dock: dockSnippet,
  "sliding-number": slidingNumberSnippet,
  tabs: tabsSnippet,
};

export function generateSnippet(
  demoId: unknown,
  spring: SpringParams,
  mode: FeelMode,
): string {
  const id = isDemoId(demoId) ? demoId : "expandable-card";
  const header = [
    `// Motion Primitives 手感台 · ${DEMO_LABELS[id]}`,
    `// 安装：bun add motion`,
    generateSpringConfig(spring, mode),
    "",
  ].join("\n");

  return `${header}${SNIPPETS[id](clampSpring(spring), mode)}\n`;
}
