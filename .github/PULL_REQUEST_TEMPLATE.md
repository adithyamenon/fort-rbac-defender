## What does this change?

<!-- Brief description of the change and why. -->

## Checklist

- [ ] `bun run lint` passes
- [ ] `bunx tsc --noEmit` passes
- [ ] `bun run test` passes
- [ ] `bun run build` passes
- [ ] If this touches `src/lib/rbac/risk.ts`, `check.ts`, `parseYaml.ts`, or
      `yaml.ts`, I added/updated a test in the same file's `*.test.ts`
- [ ] If this adds/changes a risk pattern, I've noted the real-world
      Kubernetes RBAC basis for it (a doc link or brief rationale) in this PR
