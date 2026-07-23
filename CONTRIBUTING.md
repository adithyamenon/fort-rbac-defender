# Contributing

Thanks for considering a contribution to Fort RBAC Defender. This is a
teaching tool, and contributions that improve its technical accuracy about
Kubernetes RBAC are especially welcome.

## Getting set up

This project uses [bun](https://bun.sh).

```sh
bun install
bun dev       # http://localhost:8080
```

Before opening a PR, make sure these all pass:

```sh
bun run lint
bunx tsc --noEmit
bun run test
bun run build
```

CI runs all four on every PR.

## Where things live

See [`docs/architecture.md`](docs/architecture.md) for a tour of the codebase.
The short version: `src/lib/rbac/` is a pure-TypeScript, framework-free engine
(types → catalog → risk scoring → YAML serialization/parsing → scenario
checking) that the UI in `src/components/` and `src/routes/` renders. If
you're fixing or extending the RBAC logic, you almost certainly want
`src/lib/rbac/risk.ts` and its test file.

## Ways to contribute

- **Fix or extend the risk model.** If you know of a real Kubernetes RBAC
  privilege-escalation pattern (subresources, verbs, resource/apiGroup
  combinations) that isn't flagged — or is flagged inaccurately — open an
  issue or PR. This is the most valuable kind of contribution to this project.
- **Add a scenario.** New guided lessons live in `src/lib/rbac/scenarios.ts`.
  A good scenario has a clear goal, a minimal expected policy, and 1-3
  progressive hints.
- **Improve the UI/UX** of the rule builder, fort visualization, or YAML
  panel.
- **Docs and content** — the `/about` page, README, or scenario copy.

## Ground rules

- Any change to `src/lib/rbac/risk.ts`, `check.ts`, `parseYaml.ts`, or
  `yaml.ts` needs a matching test in the same PR (`*.test.ts` next to the
  file). These modules are the app's actual value proposition — regressions
  here matter more than anywhere else in the codebase.
- Keep the app static/client-only. No backend, no accounts, no server-side
  persistence — see `docs/design-notes.md` for why.
- Run `bun run format` (Prettier) before committing if your editor doesn't do
  it automatically.
- Keep PRs focused. Unrelated formatting-only diffs make review harder.

## Reporting bugs / requesting features

Use the issue templates. For anything security-related, see
[`SECURITY.md`](SECURITY.md) instead of opening a public issue.
