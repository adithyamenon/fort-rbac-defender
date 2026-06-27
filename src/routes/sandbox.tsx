import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { RuleBuilder } from "@/components/RuleBuilder";
import { YamlPanel } from "@/components/YamlPanel";
import { Fort } from "@/components/Fort";
import { BreachList } from "@/components/BreachList";
import { evaluate } from "@/lib/rbac/risk";
import type { PolicyDraft } from "@/lib/rbac/types";

export const Route = createFileRoute("/sandbox")({
  head: () => ({
    meta: [
      { title: "Sandbox — RBAC Fort" },
      { name: "description", content: "Free-form Kubernetes RBAC builder. Pick apiGroups, resources and verbs, see the YAML, and watch the fort react." },
      { property: "og:title", content: "RBAC Fort — Sandbox" },
      { property: "og:description", content: "Design Kubernetes Role and ClusterRole YAML in a playful sandbox." },
    ],
  }),
  component: Sandbox,
});

const INITIAL: PolicyDraft = {
  kind: "Role",
  name: "my-role",
  namespace: "default",
  rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] }],
};

function Sandbox() {
  const [policy, setPolicy] = useState<PolicyDraft>(INITIAL);
  const report = useMemo(() => evaluate(policy), [policy]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <p className="font-display text-[10px] uppercase text-[var(--color-knight)]">Sandbox</p>
        <h1 className="font-display text-lg mt-2">Compose any policy</h1>
        <p className="text-sm text-[var(--color-muted-foreground)] mt-2 max-w-2xl">
          Build a Role or ClusterRole from scratch. The fort reacts in real time —
          add a wildcard verb or touch secrets and watch what happens.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_400px] gap-6">
        <div className="space-y-6 order-2 lg:order-1">
          <RuleBuilder policy={policy} onChange={setPolicy} />
          <YamlPanel policy={policy} />
        </div>
        <div className="space-y-4 order-1 lg:order-2 lg:sticky lg:top-4 lg:self-start">
          <Fort report={report} />
          <BreachList report={report} />
        </div>
      </div>
    </div>
  );
}
