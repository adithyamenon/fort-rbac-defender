# Original design notes

> This is the original scoping doc written before the first build pass. It's kept
> for history/context — some details (route list, build order) reflect the initial
> plan rather than the current state of the code. See [architecture.md](architecture.md)
> for how the engine actually works today.

## Concept

A playful, retro-arcade site that teaches Kubernetes RBAC. As the user composes a Role/ClusterRole, a pixel-art knight defends a fort. Safe, narrowly-scoped permissions keep the fort intact; broad/dangerous permissions (e.g. `secrets: *`, `*: *`, cluster-wide writes) trigger visible breaches — wall cracks, fires, enemies inside — with a clear explanation of *why* each permission is risky.

Two modes share the same engine:
- **Guided scenarios**: pre-built lessons with a goal (e.g. "Let a pod read configmaps in one namespace"). User picks verbs/resources; we score correctness + safety and reveal the canonical YAML.
- **Sandbox builder**: free-form rule composer; fort reacts live; copyable YAML always visible.

Scope is **core basics**: Role vs ClusterRole, common verbs (get/list/watch/create/update/patch/delete), core resources (pods, pods/log, secrets, configmaps, services, deployments, nodes, namespaces). No accounts — progress in `localStorage`.

## Visual direction

- Pixel-art / retro arcade. Limited palette: parchment background, stone-gray fort, knight in blue tunic, red alert states.
- Generated pixel sprites for: fort (intact / cracked / breached / overrun), knight (guarding / worried / panicked / defeated), enemy goblins that appear on breach, banner header.
- Press Start 2P for headings/HUD; JetBrains Mono for YAML; Inter for body copy.
- Subtle CRT-ish vibe (scanline overlay optional), chunky pixel borders on cards.

## Routes

```
src/routes/
  __root.tsx       header (logo, nav), footer
  index.tsx        landing: hero with fort+knight, "Start learning" / "Open sandbox"
  learn.tsx        scenario list (cards)
  learn.$id.tsx    single scenario: goal, rule builder, fort, YAML, check answer
  sandbox.tsx      free-form rule builder + fort + YAML
  about.tsx        what RBAC is, how to apply YAML (kubectl apply), safety notes
```

Each route gets unique `head()` meta (title, description, og).

## Core engine (client-only)

`src/lib/rbac/` — pure TS, fully tested-able:
- `types.ts` — `Rule { apiGroups, resources, verbs, resourceNames? }`, `PolicyDraft { kind: 'Role'|'ClusterRole', name, namespace?, rules[] }`.
- `catalog.ts` — curated lists of apiGroups, resources, verbs with human descriptions.
- `yaml.ts` — deterministic YAML serializer (no extra dep needed; small hand-rolled emitter).
- `risk.ts` — scores each rule and the whole policy:
  - flags: wildcard verbs, wildcard resources, `secrets` access, `pods/exec`, `escalate`/`bind` on roles, ClusterRole + write verbs, `nodes` access, `*` apiGroup, `create` on `serviceaccounts/token`.
  - returns `{ score 0–100, level: safe|caution|risky|critical, breaches: Breach[] }` where each Breach has an `id`, plain-English explanation, and a fort effect (`crack-wall`, `fire`, `goblin-inside`, `gate-open`, `knight-down`).
- `scenarios.ts` — 6–8 starter lessons with goal description, expected minimal rules, and "anti-patterns to avoid".

## Fort visualization

`src/components/Fort.tsx` — composes layered pixel sprites based on the current `breaches[]`:
- base fort sprite swaps between intact → cracked → breached → overrun.
- knight sprite swaps mood.
- per-breach overlays (fire sprite, goblin sprite at gate, broken gate) absolutely positioned.
- light CSS transitions; tiny shake animation when a new breach appears.

`src/components/BreachList.tsx` — list of active risks with icon, title, one-line "why this matters", and which permission caused it.

## Rule builder UX

`src/components/RuleBuilder.tsx`:
- Kind toggle: Role (with namespace input) / ClusterRole.
- Per-rule rows: apiGroups multi-select, resources multi-select (grouped: core, apps, rbac.authorization.k8s.io), verbs checkbox grid, optional resourceNames.
- "Add rule" / "Remove rule".
- Live-updates the policy → recomputes risk → updates fort + YAML panel.

`src/components/YamlPanel.tsx`:
- Monospaced, syntax-highlighted-ish (manual coloring), "Copy YAML" button (clipboard + toast).
- Shows the matching RoleBinding/ClusterRoleBinding stub commented below the main resource so users see how to actually attach it.

## Scenario page

- Goal card at top ("Allow a deployment to read configmaps in the `payments` namespace").
- Builder + fort + YAML side-by-side on desktop; stacked on mobile.
- "Check my answer" compares user's rules against the scenario's minimal-rule set:
  - too narrow → "missing X"
  - matches → success state, knight cheers, confetti pixels
  - over-broad → success but flagged: "works, but you also granted Y which breaches the fort"
- localStorage tracks completed scenarios; learn index shows progress.

## Tech notes

- Pure client-side; no Cloud, no backend.
- shadcn components for buttons, cards, selects, toast, tabs, dialog.
- Pixel sprites generated as PNGs via `imagegen` into `src/assets/pixel/` and imported as ES modules.
- Tailwind v4 tokens added to `src/styles.css`: parchment bg, stone, knight-blue, alert-red, plus a chunky pixel-border utility; fonts loaded via `<link>` tag in `__root.tsx` head (Press Start 2P, JetBrains Mono, Inter).
- Pixel rendering: `image-rendering: pixelated` utility for all sprite imgs.

## Out of scope (deliberately)

RoleBinding/ClusterRoleBinding editor, aggregation rules, nonResourceURLs, subresource discovery beyond a curated set, accounts/sync, real cluster validation.

## Build order

1. Tokens, fonts, pixel utility classes, basic layout shell + nav.
2. RBAC engine (`types`, `catalog`, `yaml`, `risk`) + small unit-style sanity checks in code.
3. Generate pixel sprites (fort states, knight states, goblin, fire, banner).
4. `Fort`, `BreachList`, `RuleBuilder`, `YamlPanel` components.
5. Sandbox route wiring everything together.
6. Scenarios data + scenario list + scenario detail with check-answer.
7. Landing + about pages, per-route meta, localStorage progress.
