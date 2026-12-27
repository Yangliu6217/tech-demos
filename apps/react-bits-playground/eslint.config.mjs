import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored React Bits registry sources update refs during render.
    "components/Aurora.tsx",
    "components/BlurText.tsx",
    "components/DotGrid.tsx",
    "components/Magnet.tsx",
    "components/ShinyText.tsx",
    "components/SpotlightCard.tsx",
  ]),
]);

export default eslintConfig;
