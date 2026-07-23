<div align="center">

<img src="src/assets/pixel/hero-banner.png" alt="A pixel-art castle on green hills" width="640" />

# Fort RBAC Defender

**Learn Kubernetes RBAC by defending a fort.**
Build a Role/ClusterRole, get real YAML you can `kubectl apply`, and watch a
pixel-art knight take damage the moment your permissions get too broad.

[![CI](https://github.com/adithyamenon/fort-rbac-defender/actions/workflows/ci.yml/badge.svg)](https://github.com/adithyamenon/fort-rbac-defender/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<!-- Live demo: TODO — deploy with `npx nitro deploy --prebuilt` after `bun run build` (targets Cloudflare Workers), then link it here. -->

</div>

## What this is

Kubernetes RBAC mistakes look harmless in YAML — `verbs: ["*"]` is the same
length as `verbs: ["get"]`, but one of them lets the caller delete every
resource in the cluster. This tool makes the blast radius visible:

- **Real YAML.** Every choice in the rule builder produces a valid
  `Role`/`ClusterRole` manifest (plus a commented `RoleBinding` stub), not a
  toy representation.
- **A real risk model.** A pure-TypeScript engine (`src/lib/rbac/`) scores
  each rule against known-dangerous Kubernetes RBAC patterns — wildcards,
  Secrets access, `pods/exec`, the `escalate`/`bind`/`impersonate` verbs,
  `nodes/proxy`, ClusterRole-wide writes, service-account token minting — and
  turns the result into a plain-English explanation, not just a score.
- **Two ways to learn.** Guided scenarios with a goal and an answer-check, or
  a free-form sandbox with the fort and YAML updating live.

## Quick start

Requires [bun](https://bun.sh).

```sh
bun install
bun dev
```

Visit `http://localhost:8080`.

## Development

```sh
bun run lint        # eslint
bunx tsc --noEmit    # typecheck
bun run test         # vitest — src/lib/rbac unit tests
bun run build        # production build (Cloudflare Workers via nitro)
```

All four run in CI on every PR.

## How it works

The UI is a thin rendering layer over a framework-free engine:

```
RuleBuilder / paste-YAML → PolicyDraft → evaluate() → RiskReport → Fort / BreachList
                                       → policyToYaml() → YamlPanel
```

See [`docs/architecture.md`](docs/architecture.md) for the full tour, and
[`docs/design-notes.md`](docs/design-notes.md) for the original design
rationale.

## Tech stack

| | |
|---|---|
| Framework | [TanStack Start](https://tanstack.com/start) (React 19, file-based routing) |
| Styling | Tailwind CSS v4, shadcn/ui |
| Build | Vite, deployed via `nitro` to Cloudflare Workers |
| Tests | Vitest |
| Package manager | [bun](https://bun.sh) |

## Contributing

Contributions that improve the *accuracy* of the RBAC risk model are
especially welcome — see [`CONTRIBUTING.md`](CONTRIBUTING.md) for how the
codebase is organized and what a good PR looks like. Known gaps and roadmap
ideas are tracked as GitHub issues.

## License

[MIT](LICENSE)
