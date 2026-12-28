# AGENTS.md — rules for coding agents

This is Yangliu's sticky monorepo for small public-tech MVP demos. Follow these rules.

## Scope

- One app per pick under `apps/<kebab-slug>/`. Each app is self-contained: `bun install && bun run dev`.
- Never create a new GitHub repo per demo.
- Cloud agents only add or update `apps/<kebab-slug>/`, and `tracking/seen-bookmarks.json` when tracking a pick.

## Planning

Follow [`skills/project-planning/SKILL.md`](./skills/project-planning/SKILL.md) and write `apps/<kebab-slug>/PLAN.md` **before** writing app code.

## Stack defaults

- Use Bun as the runtime, package manager, and script runner.
- Every app must include `bunfig.toml` with the following **before** `bun install` or `bun add`:

```toml
[install]
minimumReleaseAge = 259200
```

- Start from official scaffolds (`bunx create-*`).
- Use minimalist `shadcn/ui` (`bunx shadcn@latest init`) when the demo has UI.

## Validation

Every demo PR **MUST** attach **BOTH**:

- at least one **screenshot** of the running app, and
- at least one **video** of the running app.

This is not optional. Screenshot alone or video alone is not enough.

## Automated checks

GitHub Actions runs `scripts/check-agents-rules.ts` on every pull request. That check enforces kebab-case app folders, `package.json` with `scripts.dev`, `bunfig.toml` with `minimumReleaseAge = 259200`, and a non-empty `PLAN.md`. CI also runs `bun install`, `bun test`, `bun run lint`, and `bun run build` in every app.

## Cloudflare preview deploys

Use **one** Cloudflare Pages project for the whole repo, with a path per `apps/<slug>/`. Do not create a Pages project per demo.

Deploys use the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub secrets when they are configured.
