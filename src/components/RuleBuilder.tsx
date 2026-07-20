import { API_GROUPS, ALL_API_GROUP_OPTIONS, VERBS } from "@/lib/rbac/catalog";
import type { PolicyDraft, Rule, Verb } from "@/lib/rbac/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  policy: PolicyDraft;
  onChange: (p: PolicyDraft) => void;
}

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

function resourcesForGroups(groups: string[]) {
  if (groups.includes("*")) {
    return [{ name: "*", description: "All resources" }];
  }
  const seen = new Set<string>();
  const out: { name: string; description: string }[] = [];
  for (const g of groups) {
    const def = API_GROUPS.find((x) => x.group === g);
    if (!def) continue;
    for (const r of def.resources) {
      if (!seen.has(r.name)) {
        seen.add(r.name);
        out.push(r);
      }
    }
  }
  return out;
}

export function RuleBuilder({ policy, onChange }: Props) {
  const updateRule = (i: number, patch: Partial<Rule>) => {
    const rules = policy.rules.map((r, idx) => (idx === i ? { ...r, ...patch } : r));
    onChange({ ...policy, rules });
  };
  const addRule = () =>
    onChange({
      ...policy,
      rules: [...policy.rules, { apiGroups: [""], resources: [], verbs: [] }],
    });
  const removeRule = (i: number) =>
    onChange({ ...policy, rules: policy.rules.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-4">
      <div className="pixel-border-sm bg-[var(--color-card)] p-4 space-y-3">
        <p className="font-display text-[10px] uppercase">Policy</p>
        <div className="flex flex-wrap gap-2">
          {(["Role", "ClusterRole"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() =>
                onChange({
                  ...policy,
                  kind: k,
                  namespace: k === "Role" ? policy.namespace || "default" : undefined,
                })
              }
              className={`px-3 py-2 text-xs font-display uppercase pixel-border-sm transition-colors ${
                policy.kind === k
                  ? "bg-[var(--color-knight)] text-[var(--color-primary-foreground)]"
                  : "bg-[var(--color-parchment)] hover:bg-[var(--color-muted)]"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rname" className="text-xs">
              Name
            </Label>
            <Input
              id="rname"
              value={policy.name}
              onChange={(e) => onChange({ ...policy, name: e.target.value })}
              className="font-mono"
            />
          </div>
          {policy.kind === "Role" && (
            <div>
              <Label htmlFor="rns" className="text-xs">
                Namespace
              </Label>
              <Input
                id="rns"
                value={policy.namespace ?? ""}
                onChange={(e) => onChange({ ...policy, namespace: e.target.value })}
                className="font-mono"
              />
            </div>
          )}
        </div>
      </div>

      {policy.rules.map((rule, i) => {
        const resources = resourcesForGroups(rule.apiGroups);
        return (
          <div key={i} className="pixel-border-sm bg-[var(--color-card)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-display text-[10px] uppercase">Rule #{i + 1}</p>
              <button
                type="button"
                onClick={() => removeRule(i)}
                className="text-xs font-display uppercase text-[var(--color-alert)] hover:underline"
              >
                Remove
              </button>
            </div>

            <div>
              <Label className="text-xs">apiGroups</Label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {ALL_API_GROUP_OPTIONS.map((opt) => {
                  const active = rule.apiGroups.includes(opt.value);
                  const danger = opt.value === "*";
                  return (
                    <button
                      key={opt.value || "core"}
                      type="button"
                      onClick={() =>
                        updateRule(i, {
                          apiGroups: toggle(rule.apiGroups, opt.value),
                          resources: [],
                        })
                      }
                      className={`px-2 py-1 text-xs font-mono pixel-border-sm transition-colors ${
                        active
                          ? danger
                            ? "bg-[var(--color-alert)] text-[var(--color-primary-foreground)]"
                            : "bg-[var(--color-knight)] text-[var(--color-primary-foreground)]"
                          : "bg-[var(--color-parchment)] hover:bg-[var(--color-muted)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label className="text-xs">resources</Label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {resources.length === 0 && (
                  <p className="text-xs text-[var(--color-muted-foreground)]">
                    Pick an apiGroup first.
                  </p>
                )}
                {resources.map((res) => {
                  const active = rule.resources.includes(res.name);
                  const danger =
                    res.name === "*" ||
                    res.name === "secrets" ||
                    res.name === "pods/exec" ||
                    res.name === "serviceaccounts/token" ||
                    res.name === "nodes/proxy" ||
                    res.name === "users" ||
                    res.name === "groups";
                  return (
                    <button
                      key={res.name}
                      type="button"
                      title={res.description}
                      onClick={() => updateRule(i, { resources: toggle(rule.resources, res.name) })}
                      className={`px-2 py-1 text-xs font-mono pixel-border-sm transition-colors ${
                        active
                          ? danger
                            ? "bg-[var(--color-alert)] text-[var(--color-primary-foreground)]"
                            : "bg-[var(--color-knight)] text-[var(--color-primary-foreground)]"
                          : "bg-[var(--color-parchment)] hover:bg-[var(--color-muted)]"
                      }`}
                    >
                      {res.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label className="text-xs">verbs</Label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {VERBS.map((v) => {
                  const active = rule.verbs.includes(v as Verb);
                  const danger =
                    v === "*" ||
                    v === "delete" ||
                    v === "deletecollection" ||
                    v === "escalate" ||
                    v === "bind" ||
                    v === "impersonate";
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() =>
                        updateRule(i, { verbs: toggle(rule.verbs as Verb[], v as Verb) })
                      }
                      className={`px-2 py-1 text-xs font-mono pixel-border-sm transition-colors ${
                        active
                          ? danger
                            ? "bg-[var(--color-alert)] text-[var(--color-primary-foreground)]"
                            : "bg-[var(--color-knight)] text-[var(--color-primary-foreground)]"
                          : "bg-[var(--color-parchment)] hover:bg-[var(--color-muted)]"
                      }`}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}

      <Button
        type="button"
        onClick={addRule}
        variant="outline"
        className="font-display text-xs uppercase pixel-border-sm"
      >
        + Add rule
      </Button>
    </div>
  );
}
