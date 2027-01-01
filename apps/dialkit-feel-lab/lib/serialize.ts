import { type FeelTransition, normalizeFeel } from "./feel";

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(4)));
}

function formatTransition(transition: FeelTransition): string {
  if (transition.type === "easing") {
    const ease = transition.ease.map(formatNumber).join(", ");
    return `{ type: "easing", duration: ${formatNumber(transition.duration)}, ease: [${ease}] }`;
  }

  const parts = ['type: "spring"'];
  if (transition.visualDuration !== undefined) {
    parts.push(`visualDuration: ${formatNumber(transition.visualDuration)}`);
  }
  if (transition.bounce !== undefined) {
    parts.push(`bounce: ${formatNumber(transition.bounce)}`);
  }
  if (transition.stiffness !== undefined) {
    parts.push(`stiffness: ${formatNumber(transition.stiffness)}`);
  }
  if (transition.damping !== undefined) {
    parts.push(`damping: ${formatNumber(transition.damping)}`);
  }
  if (transition.mass !== undefined) {
    parts.push(`mass: ${formatNumber(transition.mass)}`);
  }
  return `{ ${parts.join(", ")} }`;
}

export function serializeFeelJson(input: unknown): string {
  return `${JSON.stringify(normalizeFeel(input), null, 2)}\n`;
}

export function serializeFeelSnippet(input: unknown): string {
  const values = normalizeFeel(input);
  return [
    `"use client";`,
    ``,
    `import { DialRoot, useDialKit } from "dialkit";`,
    `import "dialkit/styles.css";`,
    ``,
    `export function FeelLabPreview() {`,
    `  const feel = useDialKit("手感实验室", {`,
    `    palette: {`,
    `      canvas: "${values.palette.canvas}",`,
    `      ink: { type: "color", default: "${values.palette.ink}", allowGradient: false },`,
    `      accent: "${values.palette.accent}",`,
    `      glow: "${values.palette.glow}",`,
    `    },`,
    `    cards: {`,
    `      radius: [${formatNumber(values.cards.radius)}, 8, 56, 1],`,
    `      glowBlur: [${formatNumber(values.cards.glowBlur)}, 0, 80, 1],`,
    `      glowOpacity: [${formatNumber(values.cards.glowOpacity)}, 0, 1, 0.01],`,
    `      tilt: [${formatNumber(values.cards.tilt)}, 0, 24, 1],`,
    `      lift: [${formatNumber(values.cards.lift)}, 0, 32, 1],`,
    `      transition: ${formatTransition(values.cards.transition)},`,
    `    },`,
    `    button: {`,
    `      radius: [${formatNumber(values.button.radius)}, 12, 999, 1],`,
    `      pressScale: [${formatNumber(values.button.pressScale)}, 0.72, 1, 0.01],`,
    `      hoverScale: [${formatNumber(values.button.hoverScale)}, 1, 1.18, 0.01],`,
    `      transition: ${formatTransition(values.button.transition)},`,
    `    },`,
    `    title: {`,
    `      text: { type: "text", default: ${JSON.stringify(values.title.text)} },`,
    `      weight: [${formatNumber(values.title.weight)}, 100, 900, 10],`,
    `      tracking: [${formatNumber(values.title.tracking)}, -0.08, 0.18, 0.005],`,
    `      size: [${formatNumber(values.title.size)}, 28, 64, 1],`,
    `      drift: [${formatNumber(values.title.drift)}, 0, 22, 1],`,
    `      transition: ${formatTransition(values.title.transition)},`,
    `    },`,
    `  });`,
    ``,
    `  return (`,
    `    <>`,
    `      <div`,
    `        style={{`,
    `          borderRadius: feel.cards.radius,`,
    `          boxShadow: \`0 0 \${feel.cards.glowBlur}px ${values.palette.glow}\`,`,
    `          background: feel.palette.canvas,`,
    `          color: feel.palette.ink,`,
    `        }}`,
    `      >`,
    `        <h1`,
    `          style={{`,
    `            fontWeight: feel.title.weight,`,
    `            letterSpacing: \`\${feel.title.tracking}em\`,`,
    `            fontSize: feel.title.size,`,
    `          }}`,
    `        >`,
    `          {feel.title.text}`,
    `        </h1>`,
    `      </div>`,
    `      <DialRoot />`,
    `    </>`,
    `  );`,
    `}`,
    ``,
  ].join("\n");
}
