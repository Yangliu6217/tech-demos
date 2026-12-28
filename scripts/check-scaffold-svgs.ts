import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SCAFFOLD_SVGS = [
  "file.svg",
  "globe.svg",
  "next.svg",
  "vercel.svg",
  "window.svg",
] as const;

const SOURCE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".html", ".md"]);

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

function isReferenced(appDir: string, filename: string): boolean {
  const needle = filename;
  for (const file of walk(appDir)) {
    const ext = file.slice(file.lastIndexOf("."));
    if (!SOURCE_EXT.has(ext)) continue;
    if (file.includes(`${join("public", filename)}`)) continue;
    const text = readFileSync(file, "utf8");
    if (text.includes(needle)) return true;
  }
  return false;
}

const root = process.cwd();
const failures: string[] = [];

for (const appDir of appDirs(root)) {
  const publicDir = join(appDir, "public");
  let publicFiles: string[] = [];
  try {
    publicFiles = readdirSync(publicDir);
  } catch {
    continue;
  }
  for (const filename of SCAFFOLD_SVGS) {
    if (!publicFiles.includes(filename)) continue;
    if (isReferenced(appDir, filename)) continue;
    const rel = relative(root, join(publicDir, filename));
    failures.push(
      `${rel}: unused Next.js scaffold SVG. Delete this file, or reference ${filename} from the app if the demo actually uses it.`,
    );
  }
}

if (failures.length > 0) {
  console.error("Unused Next.js scaffold SVGs found:\n");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("No unused Next.js scaffold SVGs.");
