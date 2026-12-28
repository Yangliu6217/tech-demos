import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REQUIRED_AGE = /minimumReleaseAge\s*=\s*259200/;

function appDirs(root: string): string[] {
  const apps = join(root, "apps");
  return readdirSync(apps)
    .map((name) => join(apps, name))
    .filter((path) => statSync(path).isDirectory());
}

const root = process.cwd();
const failures: string[] = [];

for (const appDir of appDirs(root)) {
  const slug = appDir.slice(appDir.lastIndexOf("/") + 1);
  const rel = relative(root, appDir);

  if (!KEBAB.test(slug)) {
    failures.push(
      `${rel}: app folder must be kebab-case, like apps/my-demo. Rename the folder to lowercase words joined by hyphens.`,
    );
  }

  const packageJson = join(appDir, "package.json");
  if (!existsSync(packageJson)) {
    failures.push(
      `${rel}: missing package.json. Each app must be self-contained and start with bun install && bun run dev.`,
    );
  } else {
    const pkg = JSON.parse(readFileSync(packageJson, "utf8")) as {
      scripts?: { dev?: string };
    };
    if (!pkg.scripts?.dev) {
      failures.push(
        `${rel}/package.json: missing scripts.dev. Add a dev script so bun run dev starts the app.`,
      );
    }
  }

  const bunfig = join(appDir, "bunfig.toml");
  if (!existsSync(bunfig)) {
    failures.push(
      `${rel}: missing bunfig.toml. Create bunfig.toml with [install] minimumReleaseAge = 259200 before bun install.`,
    );
  } else {
    const text = readFileSync(bunfig, "utf8");
    if (!text.includes("[install]") || !REQUIRED_AGE.test(text)) {
      failures.push(
        `${rel}/bunfig.toml: must contain [install] minimumReleaseAge = 259200. Copy that setting from AGENTS.md.`,
      );
    }
  }

  const plan = join(appDir, "PLAN.md");
  if (!existsSync(plan) || readFileSync(plan, "utf8").trim() === "") {
    failures.push(
      `${rel}: missing PLAN.md. Write apps/${slug}/PLAN.md before app code, following skills/project-planning/SKILL.md.`,
    );
  }
}

if (failures.length > 0) {
  console.error("AGENTS.md rules failed:\n");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("AGENTS.md app rules passed.");
