import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function appDirs(root: string): string[] {
  const apps = join(root, "apps");
  return readdirSync(apps)
    .map((name) => join(apps, name))
    .filter((path) => statSync(path).isDirectory())
    .sort();
}

async function run(cwd: string, args: string[]): Promise<void> {
  const proc = Bun.spawn(args, {
    cwd,
    stdout: "inherit",
    stderr: "inherit",
  });
  const code = await proc.exited;
  if (code !== 0) {
    throw new Error(`${args.join(" ")} failed in ${cwd} with exit ${code}`);
  }
}

const root = process.cwd();

for (const appDir of appDirs(root)) {
  console.log(`\n=== ${appDir} ===`);
  await run(appDir, ["bun", "install", "--frozen-lockfile"]);
  await run(appDir, ["bun", "test"]);
  await run(appDir, ["bun", "run", "lint"]);
  await run(appDir, ["bun", "run", "build"]);
}

console.log("\nAll apps installed, tested, linted, and built.");
