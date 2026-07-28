# Architecture

Fort RBAC Defender is a static, client-side app. There's no backend, no
database, no accounts — the interesting part is a small, pure-TypeScript
engine that the UI renders.

## The engine: `src/lib/rbac/`

This directory has no dependency on React, the DOM, or any framework. It's
plain TypeScript, fully unit-tested (`*.test.ts` next to each file), and could
be lifted into a CLI or a different frontend without changes.

```
types.ts       Rule / PolicyDraft / Breach / RiskReport — the shared vocabulary
catalog.ts     curated apiGroups, resources, verbs shown in the UI pickers
risk.ts        the breach-detection + scoring logic (see below)
yaml.ts        PolicyDraft -> YAML string (Role/ClusterRole + a binding stub)
parseYaml.ts   YAML string -> PolicyDraft, with validation warnings
scenarios.ts   guided-lesson content (goal, starter policy, expected policy, hints)
check.ts       compares a user's policy against a scenario's expected policy
```

Data flows one way through this pipeline:

```
   RuleBuilder / paste-YAML
            |
            v
      PolicyDraft  ───────────►  policyToYaml()  ───────────►  YamlPanel
            |
            v
        evaluate()  ───────────►  RiskReport  ───────────►  Fort / BreachList
```

`evaluate()` in `risk.ts` is the app's actual value proposition: for each
`Rule` in a policy, it checks for known-dangerous Kubernetes RBAC patterns —
wildcards, secrets access, `pods/exec`, the `escalate`/`bind`/`impersonate`
verbs, `nodes/proxy`, ClusterRole-wide writes, service-account token minting —
and returns a list of `Breach`es plus an aggregate score and `FortLevel`
(`safe` → `caution` → `risky` → `critical`). The UI never encodes RBAC
knowledge itself; it just renders whatever `evaluate()` says.

Because this module is isolated and tested, extending the risk model is
low-risk: add a case to `ruleBreaches()`, add the matching catalog entries if
needed, and add a test in `risk.test.ts`. See `CONTRIBUTING.md`.

## The UI

- `src/routes/` — file-based TanStack Start routes (`/`, `/learn`,
  `/learn/$id`, `/sandbox`, `/about`). See `src/routes/README.md` for the
  routing conventions.
- `src/components/RuleBuilder.tsx` — composes a `PolicyDraft` interactively.
- `src/components/Fort.tsx` — pure rendering of a `RiskReport` as a pixel-art
  diorama (fort integrity, fire/smoke/goblins, knight mood). It has no RBAC
  knowledge of its own — it only reacts to `report.level` and
  `report.breaches[].effect`.
- `src/components/BreachList.tsx` — renders `report.breaches` as a plain list.
- `src/components/YamlPanel.tsx` / `YamlAnalyzer.tsx` — YAML output and the
  paste-and-analyze flow (`parsePolicyYaml`).

## Guided scenarios vs. sandbox

Both modes share the same engine. `/sandbox` is free-form: build a policy,
see the fort and YAML update live. `/learn/$id` additionally loads a
`Scenario` (goal + starter policy + expected minimal policy + hints) and uses
`checkAnswer()` to classify the user's policy as `missing` (doesn't meet the
goal), `exact` (minimal and correct), or `overbroad` (meets the goal but
grants more than necessary — the same "over-permissioned but technically
works" trap real RBAC reviews catch).

## Deployment

The build targets Cloudflare Workers via `nitro`'s `cloudflare-module`
preset, configured directly in `vite.config.ts`. `bun run build` produces
`.output/`, deployable with `npx nitro deploy --prebuilt` or via the
generated `wrangler.json`.

## Known scope boundaries

Deliberately out of scope (see `docs/design-notes.md` for the original
rationale): RoleBinding/ClusterRoleBinding *subject* modeling (who a role is
bound to — `system:masters`, `system:authenticated`, etc.), aggregated
ClusterRole rule resolution (flagged with a warning in `parseYaml.ts`, not
evaluated), and `resourceNames` narrowing in risk scoring. These are good
starting points for a contribution — see open issues.
