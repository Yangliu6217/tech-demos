"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { XIcon } from "lucide-react";
import { CSS_TRANSITION, toMotionSpring } from "@/lib/spring";
import { useSpringFeel } from "@/components/studio/spring-provider";

const NOTES = [
  {
    id: "morning",
    title: "晨间手帐",
    subtitle: "把一天的节奏收进一张卡片",
    body: "点开后，卡片会沿着 layoutId 长成一块阅读面板。弹簧参数会立刻改变展开的重量和回弹。",
  },
  {
    id: "spring-note",
    title: "弹簧笔记",
    subtitle: "共享元素，而不是突然弹出",
    body: "Motion Primitives 的 Morphing Dialog 用同一套 layout 动画连接触发器和内容。这里把它收成可调参的展开卡片。",
  },
] as const;

export function ExpandableCardDemo() {
  const { spring, mode, setActiveDemo } = useSpringFeel();
  const [openId, setOpenId] = useState<string | null>(null);
  const openNote = NOTES.find((note) => note.id === openId) ?? null;

  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  return (
    <div
      className="flex h-full flex-col gap-3"
      onPointerDown={() => setActiveDemo("expandable-card")}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {NOTES.map((note) =>
          mode === "css" ? (
            <button
              key={note.id}
              data-testid={`expand-card-${note.id}`}
              onClick={() => setOpenId(note.id)}
              className="rounded-2xl bg-muted/80 p-4 text-left"
              style={{
                transition: `transform ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}`,
              }}
            >
              <NoteFace note={note} />
            </button>
          ) : (
            <motion.button
              key={note.id}
              layoutId={`card-${note.id}`}
              data-testid={`expand-card-${note.id}`}
              onClick={() => setOpenId(note.id)}
              className="rounded-2xl bg-muted/80 p-4 text-left"
              transition={toMotionSpring(spring)}
            >
              <NoteFace note={note} />
            </motion.button>
          ),
        )}
      </div>

      <AnimatePresence>
        {openNote ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {mode === "css" ? (
              <button
                aria-label="关闭展开卡片"
                className="absolute inset-0 bg-black/30"
                style={{
                  animation: `fade-in ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}`,
                }}
                onClick={() => setOpenId(null)}
              />
            ) : (
              <motion.button
                aria-label="关闭展开卡片"
                className="absolute inset-0 bg-black/30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpenId(null)}
              />
            )}

            {mode === "css" ? (
              <div
                data-testid="expand-card-panel"
                className="relative z-10 w-full max-w-md rounded-3xl bg-card p-6 shadow-xl ring-1 ring-foreground/10"
                style={{
                  animation: `css-pop ${CSS_TRANSITION.durationMs}ms ${CSS_TRANSITION.easing}`,
                }}
              >
                <PanelBody note={openNote} onClose={() => setOpenId(null)} />
              </div>
            ) : (
              <motion.div
                layoutId={`card-${openNote.id}`}
                data-testid="expand-card-panel"
                className="relative z-10 w-full max-w-md rounded-3xl bg-card p-6 shadow-xl ring-1 ring-foreground/10"
                transition={toMotionSpring(spring)}
              >
                <PanelBody note={openNote} onClose={() => setOpenId(null)} />
              </motion.div>
            )}
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function NoteFace({
  note,
}: {
  note: (typeof NOTES)[number];
}) {
  return (
    <>
      <p className="text-xs text-muted-foreground">{note.subtitle}</p>
      <h3 className="mt-2 text-base font-semibold">{note.title}</h3>
      <p className="mt-3 text-xs text-muted-foreground">点击展开</p>
    </>
  );
}

function PanelBody({
  note,
  onClose,
}: {
  note: (typeof NOTES)[number];
  onClose: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="收起卡片"
        data-testid="expand-card-close"
        onClick={onClose}
        className="absolute top-4 right-4 rounded-full p-1 text-muted-foreground hover:bg-muted"
      >
        <XIcon className="size-4" />
      </button>
      <p className="text-xs text-muted-foreground">{note.subtitle}</p>
      <h3 className="mt-2 text-xl font-semibold">{note.title}</h3>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{note.body}</p>
    </>
  );
}
