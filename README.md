# tech-demos

Yangliu's sticky monorepo for small public-tech MVP demos.

杨柳的粘性单体仓库，用来存放小型公开技术 MVP 演示。每个 demo 放在 `apps/<kebab-slug>/`，彼此独立，用 `bun install && bun run dev` 启动。不要为每个 demo 新建 GitHub 仓库。

## Layout

```
/
  README.md
  AGENTS.md                      # rules for coding agents
  skills/project-planning/       # planning skill; write PLAN.md before app code
  apps/<kebab-slug>/             # one self-contained demo per pick
  tracking/seen-bookmarks.json   # proposed / built / skipped
```

- `AGENTS.md` — hard rules for agents working in this repo
- `skills/project-planning/` — Project planning skill (`SKILL.md`)
- `apps/` — one folder per demo (`apps/<kebab-slug>/`)
- `tracking/seen-bookmarks.json` — bookmark pick tracking

## Run a demo

```bash
cd apps/<kebab-slug>
bun install
bun run dev
```

## Validation

Every demo PR requires **both** at least one screenshot **and** at least one video of the running app. Screenshot-only or video-only is not enough.

See [AGENTS.md](./AGENTS.md) for agent rules and [skills/project-planning/SKILL.md](./skills/project-planning/SKILL.md) for planning.
