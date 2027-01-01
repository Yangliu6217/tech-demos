"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { glowShadow, toMotionTransition, type FeelValues } from "@/lib/feel";

type GlowCardsProps = {
  feel: FeelValues;
};

const LAYERS = [
  { id: "back", rotate: -10, x: -28, y: 18, scale: 0.92, z: 1 },
  { id: "mid", rotate: 8, x: 26, y: 10, scale: 0.96, z: 2 },
  { id: "front", rotate: 0, x: 0, y: 0, scale: 1, z: 3 },
] as const;

export function GlowCards({ feel }: GlowCardsProps) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const transition = toMotionTransition(feel.cards.transition);
  const shadow = glowShadow(
    feel.palette.glow,
    feel.cards.glowBlur,
    feel.cards.glowOpacity,
  );

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.18em] opacity-60">01</p>
          <h2 className="text-lg font-medium">几何柔光卡片叠层</h2>
        </div>
        <p className="text-xs opacity-60">悬停倾斜 · 点击抬起</p>
      </header>
      <div
        className="relative flex h-[280px] items-center justify-center overflow-hidden rounded-[28px] border border-current/10"
        style={{
          background: `radial-gradient(circle at 50% 40%, ${feel.palette.glow}33, transparent 62%), color-mix(in srgb, currentColor 6%, transparent)`,
        }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
          setPointer({ x, y });
        }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          setPressed(false);
          setPointer({ x: 0, y: 0 });
        }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
      >
        {LAYERS.map((layer, index) => {
          const tiltX = hovered ? -pointer.y * feel.cards.tilt : 0;
          const tiltY = hovered ? pointer.x * feel.cards.tilt : 0;
          const lift = pressed
            ? feel.cards.lift * (index + 1) * 0.45
            : hovered
              ? feel.cards.lift * (index === 2 ? 1 : 0.35)
              : 0;

          return (
            <motion.article
              key={layer.id}
              className="absolute h-[168px] w-[168px] border border-white/50"
              style={{
                zIndex: layer.z,
                borderRadius: feel.cards.radius,
                background:
                  index === 2
                    ? `linear-gradient(160deg, ${feel.palette.accent}, ${feel.palette.glow})`
                    : index === 1
                      ? `${feel.palette.accent}cc`
                      : `${feel.palette.ink}14`,
                boxShadow: index === 2 ? shadow : "none",
                color: index === 2 ? "#fff" : feel.palette.ink,
              }}
              animate={{
                x: layer.x + (hovered ? pointer.x * 8 : 0),
                y: layer.y - lift,
                rotate: layer.rotate + (hovered ? pointer.x * 4 : 0),
                rotateX: tiltX,
                rotateY: tiltY,
                scale: pressed && index === 2 ? 0.97 : layer.scale,
              }}
              transition={transition}
            >
              <div className="flex h-full flex-col justify-between p-4">
                <span className="text-[11px] tracking-[0.2em] opacity-70">
                  {index === 2 ? "FRONT" : index === 1 ? "MID" : "BACK"}
                </span>
                <div>
                  <div
                    className="mb-2 h-8 w-8 rounded-full"
                    style={{
                      background:
                        index === 2 ? "rgba(255,255,255,0.85)" : feel.palette.glow,
                    }}
                  />
                  <p className="text-sm font-medium">
                    {index === 2 ? "柔光主卡" : "几何衬层"}
                  </p>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
