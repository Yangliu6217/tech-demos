import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SOURCE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

function walk(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry === ".git") continue;
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

function appDirs(root: string): string[] {
  const apps = join(root, "apps");
  return readdirSync(apps)
    .map((name) => join(apps, name))
    .filter((path) => statSync(path).isDirectory());
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function importPattern(stem: string): RegExp {
  const escaped = escapeRegExp(stem);
  return new RegExp(
    String.raw`(?:from|import)\s+['"][^'"]*components/ui/${escaped}(?:\.(?:tsx|ts|jsx|js))?['"]|` +
      String.raw`(?:from|import)\s+['"]\./${escaped}(?:\.(?:tsx|ts|jsx|js))?['"]`,
  );
}

const root = process.cwd();
const failures: string[] = [];

for (const appDir of appDirs(root)) {
  const uiDir = join(appDir, "components", "ui");
  let uiFiles: string[] = [];
  try {
    uiFiles = readdirSync(uiDir).filter((name) => /\.(tsx|ts|jsx|js)$/.test(name));
  } catch {
    continue;
  }

  const sources = walk(appDir).filter((file) => SOURCE_EXT.has(file.slice(file.lastIndexOf("."))));

  for (const uiFile of uiFiles) {
    const stem = uiFile.replace(/\.(tsx|ts|jsx|js)$/, "");
    const pattern = importPattern(stem);
    const uiPath = join(uiDir, uiFile);
    const used = sources.some((file) => file !== uiPath && pattern.test(readFileSync(file, "utf8")));
    if (used) continue;
    const rel = relative(root, uiPath);
    failures.push(
      `${rel}: unused shadcn component. Delete this file, or import it from the demo. skills/project-planning/SKILL.md asks for components only when needed.`,
    );
  }
}

if (failures.length > 0) {
  console.error("Unused shadcn components found:\n");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("No unused shadcn components.");
