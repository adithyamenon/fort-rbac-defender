# Agent instructions

Guidance for AI coding agents (Claude Code, Codex, etc.) working in this repo.

## What this project is

Fort RBAC Defender teaches Kubernetes RBAC through a pixel-art game: users
compose a Role/ClusterRole and a risk engine scores how dangerous it is,
visualized as a fort taking damage. See `docs/architecture.md` for the engine
design and `README.md` for the general overview.

## Where things live

- `src/lib/rbac/` — the core engine: pure TypeScript, no framework or DOM
  dependencies, fully unit-tested. This is the project's actual value
  proposition (technical accuracy of the RBAC risk model), so treat it with
  more care than the UI layer.
  - `types.ts` — shared types (`Rule`, `PolicyDraft`, `Breach`, ...).
  - `catalog.ts` — the curated set of verbs/apiGroups/resources exposed in the UI.
  - `risk.ts` — the breach-detection/scoring logic. Any change here needs a
    matching test in `risk.test.ts`.
  - `yaml.ts` — serializes a `PolicyDraft` to YAML.
  - `parseYaml.ts` — parses pasted YAML back into a `PolicyDraft`.
  - `scenarios.ts` — guided-lesson content.
  - `check.ts` — scenario answer-checking logic.
- `src/routes/` — file-based TanStack Start routes. See `src/routes/README.md`
  for the routing conventions before adding files here.
- `src/components/` — UI; `src/components/ui/` is shadcn/ui, generally left
  as-is unless fixing a real bug.

## Conventions

- Run `bun run lint`, `tsc --noEmit`, and `bun run test` before considering a
  change done — CI enforces all three.
- If you touch `risk.ts`, `check.ts`, `parseYaml.ts`, or `yaml.ts`, add or
  update the corresponding test in the same PR. These modules are the tool's
  credibility; regressions here are the ones that matter most.
- Prefer extending `catalog.ts`/`scenarios.ts` with data over adding new
  one-off UI branches.
- Don't add a backend, accounts, or server-side persistence — this is
  intentionally a static, client-only app (see `docs/design-notes.md`,
  "Tech notes").

See `CONTRIBUTING.md` for the human-facing contribution guide.
