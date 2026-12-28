import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SOURCE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);
const WRITE_TEXT = /(?:navigator\s*\.\s*)?clipboard\s*\.\s*writeText\s*\(/g;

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

function skipString(source: string, i: number): number {
  const quote = source[i];
  i += 1;
  while (i < source.length) {
    if (source[i] === "\\") {
      i += 2;
      continue;
    }
    if (source[i] === quote) return i + 1;
    i += 1;
  }
  return i;
}

function skipLineComment(source: string, i: number): number {
  const end = source.indexOf("\n", i);
  return end === -1 ? source.length : end + 1;
}

function skipBlockComment(source: string, i: number): number {
  const end = source.indexOf("*/", i + 2);
  return end === -1 ? source.length : end + 2;
}

function previousSignificant(source: string, i: number): string {
  let j = i - 1;
  while (j >= 0 && /\s/.test(source[j])) j -= 1;
  return j >= 0 ? source[j] : "";
}

function startsRegex(source: string, i: number): boolean {
  if (source[i] !== "/" || source[i + 1] === "/" || source[i + 1] === "*") return false;
  const prev = previousSignificant(source, i);
  return prev === "" || "([{,;:=!&|?~^%*+-".includes(prev);
}

function skipRegex(source: string, i: number): number {
  i += 1;
  let inClass = false;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "[" && !inClass) {
      inClass = true;
      i += 1;
      continue;
    }
    if (ch === "]" && inClass) {
      inClass = false;
      i += 1;
      continue;
    }
    if (ch === "/" && !inClass) {
      i += 1;
      while (i < source.length && /[a-z]/i.test(source[i])) i += 1;
      return i;
    }
    i += 1;
  }
  return i;
}

type Frame = { kind: "try" | "block"; depth: number };

function isHandled(source: string, callIndex: number): boolean {
  const frames: Frame[] = [];
  let depth = 0;
  let i = 0;
  while (i < callIndex) {
    const ch = source[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      i = skipString(source, i);
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      i = skipLineComment(source, i);
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      i = skipBlockComment(source, i);
      continue;
    }
    if (startsRegex(source, i)) {
      i = skipRegex(source, i);
      continue;
    }
    if (source.startsWith("try", i) && !/[A-Za-z0-9_$]/.test(source[i - 1] ?? "") && !/[A-Za-z0-9_$]/.test(source[i + 3] ?? "")) {
      let j = i + 3;
      while (j < source.length && /\s/.test(source[j])) j += 1;
      if (source[j] === "{") {
        frames.push({ kind: "try", depth: depth + 1 });
        depth += 1;
        i = j + 1;
        continue;
      }
    }
    if (ch === "{") {
      depth += 1;
      frames.push({ kind: "block", depth });
    } else if (ch === "}") {
      while (frames.length > 0 && frames[frames.length - 1].depth === depth) frames.pop();
      depth -= 1;
    }
    i += 1;
  }

  if (frames.some((frame) => frame.kind === "try")) return true;

  const after = source.slice(callIndex);
  const stmtEnd = after.search(/[;\n]/);
  const statement = stmtEnd === -1 ? after : after.slice(0, stmtEnd + 40);
  return /\.\s*catch\s*\(/.test(statement);
}

const root = process.cwd();
const failures: string[] = [];

for (const appDir of appDirs(root)) {
  for (const file of walk(appDir)) {
    if (!SOURCE_EXT.has(file.slice(file.lastIndexOf(".")))) continue;
    const source = readFileSync(file, "utf8");
    WRITE_TEXT.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = WRITE_TEXT.exec(source))) {
      if (isHandled(source, match.index)) continue;
      const line = source.slice(0, match.index).split("\n").length;
      const rel = relative(root, file);
      failures.push(
        `${rel}:${line}: clipboard.writeText can fail. Wrap the call in try/catch, or add .catch(), and show the failure to the user.`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error("Unhandled clipboard writes found:\n");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("All clipboard.writeText calls handle failure.");
