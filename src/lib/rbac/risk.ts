import type { Breach, PolicyDraft, RiskReport, Rule } from "./types";

function ruleBreaches(rule: Rule, idx: number, kind: PolicyDraft["kind"]): Breach[] {
  const out: Breach[] = [];
  const hasWildcardVerb = rule.verbs.includes("*");
  const hasWildcardResource = rule.resources.includes("*");
  const hasWildcardGroup = rule.apiGroups.includes("*");
  const writes = rule.verbs.filter((v) =>
    ["create", "update", "patch", "delete", "deletecollection", "*"].includes(v),
  );
  const reads = rule.verbs.filter((v) => ["get", "list", "watch", "*"].includes(v));

  if (hasWildcardVerb) {
    out.push({
      id: "wildcard-verb",
      title: 'Wildcard verb "*"',
      why: "Grants every action (read, write, delete, exec). Almost never what you want — list the exact verbs instead.",
      effect: "fire",
      ruleIndex: idx,
      severity: 4,
    });
  }
  if (hasWildcardResource) {
    out.push({
      id: "wildcard-resource",
      title: 'Wildcard resource "*"',
      why: "Covers every resource in the API group, including ones added later. Use explicit names.",
      effect: "crack",
      ruleIndex: idx,
      severity: 3,
    });
  }
  if (hasWildcardGroup) {
    out.push({
      id: "wildcard-apigroup",
      title: 'Wildcard apiGroup "*"',
      why: "Spans every API group in the cluster. Catastrophic when combined with wildcard verbs/resources.",
      effect: "gate",
      ruleIndex: idx,
      severity: 4,
    });
  }

  if (hasWildcardVerb && hasWildcardResource && hasWildcardGroup) {
    out.push({
      id: "cluster-admin-equivalent",
      title: "This rule IS cluster-admin",
      why: 'apiGroups: ["*"], resources: ["*"], verbs: ["*"] together grant every action on every resource in every API group — identical in effect to binding the built-in cluster-admin ClusterRole.',
      effect: "down",
      ruleIndex: idx,
      severity: 4,
    });
  }

  if (rule.resources.includes("secrets") || hasWildcardResource) {
    if (reads.length > 0) {
      out.push({
        id: "secrets-read",
        title: "Reads Secrets",
        why: "Secrets often hold passwords, API keys and tokens. Anyone with this role can exfiltrate them.",
        effect: "goblin",
        ruleIndex: idx,
        severity: 3,
      });
    }
    if (writes.length > 0) {
      out.push({
        id: "secrets-write",
        title: "Writes Secrets",
        why: "Writing Secrets lets an attacker plant credentials other workloads will trust.",
        effect: "fire",
        ruleIndex: idx,
        severity: 4,
      });
    }
  }

  if (rule.resources.includes("pods/exec")) {
    out.push({
      id: "pods-exec",
      title: "pods/exec",
      why: "Exec lets a caller run arbitrary commands inside containers — effectively root in that pod.",
      effect: "goblin",
      ruleIndex: idx,
      severity: 4,
    });
  }

  if (
    rule.apiGroups.includes("rbac.authorization.k8s.io") &&
    (rule.resources.includes("roles") ||
      rule.resources.includes("clusterroles") ||
      rule.resources.includes("rolebindings") ||
      rule.resources.includes("clusterrolebindings"))
  ) {
    if (writes.length > 0 || hasWildcardVerb) {
      out.push({
        id: "escalate-bind",
        title: "Modifies RBAC",
        why: "Writing roles or bindings is a privilege-escalation primitive — the holder can grant themselves anything.",
        effect: "down",
        ruleIndex: idx,
        severity: 4,
      });
    }
  }

  if (
    rule.apiGroups.includes("rbac.authorization.k8s.io") &&
    (rule.resources.includes("roles") || rule.resources.includes("clusterroles"))
  ) {
    if (rule.verbs.includes("escalate")) {
      out.push({
        id: "escalate-verb",
        title: '"escalate" verb on roles',
        why: 'The "escalate" verb lets the holder grant permissions they don\'t themselves have — it bypasses the usual rule that you can only hand out permissions you already hold. This is the textbook RBAC privilege-escalation primitive, independent of any create/update access.',
        effect: "down",
        ruleIndex: idx,
        severity: 4,
      });
    }
    if (rule.verbs.includes("bind")) {
      out.push({
        id: "bind-verb",
        title: '"bind" verb on roles',
        why: 'The "bind" verb lets the holder attach any existing Role/ClusterRole to a subject via a RoleBinding, even ones with permissions the holder doesn\'t have — a direct path to privilege escalation.',
        effect: "down",
        ruleIndex: idx,
        severity: 4,
      });
    }
  }

  if (
    rule.verbs.includes("impersonate") &&
    (rule.apiGroups.includes("") || hasWildcardGroup) &&
    (rule.resources.includes("users") ||
      rule.resources.includes("groups") ||
      rule.resources.includes("serviceaccounts") ||
      hasWildcardResource)
  ) {
    out.push({
      id: "impersonate",
      title: "Can impersonate identities",
      why: '"impersonate" lets the holder act as any user, group, or service account in scope — including cluster-admin identities — completely bypassing their own RBAC grants.',
      effect: "goblin",
      ruleIndex: idx,
      severity: 4,
    });
  }

  if (kind === "ClusterRole" && writes.length > 0) {
    out.push({
      id: "cluster-write",
      title: "Cluster-wide writes",
      why: "ClusterRole write verbs apply to every namespace. Prefer a namespaced Role when possible.",
      effect: "crack",
      ruleIndex: idx,
      severity: 2,
    });
  }

  if (rule.resources.includes("nodes")) {
    out.push({
      id: "nodes-access",
      title: "Touches Nodes",
      why: "Node access can expose kubelet credentials and host-level info. Reserve for cluster operators.",
      effect: "crack",
      ruleIndex: idx,
      severity: 2,
    });
  }

  if (rule.resources.includes("nodes/proxy")) {
    out.push({
      id: "nodes-proxy",
      title: "Proxies to the kubelet API",
      why: "nodes/proxy forwards requests straight to the kubelet API on each node — enough to run arbitrary commands in any pod on that node and read its filesystem. This is far more dangerous than reading the nodes object itself.",
      effect: "fire",
      ruleIndex: idx,
      severity: 4,
    });
  }

  if (rule.resources.includes("serviceaccounts/token") && (writes.length > 0 || hasWildcardVerb)) {
    out.push({
      id: "sa-tokens",
      title: "Mints SA tokens",
      why: "create on serviceaccounts/token forges tokens for any service account in scope.",
      effect: "fire",
      ruleIndex: idx,
      severity: 4,
    });
  }

  return out;
}

export function evaluate(p: PolicyDraft): RiskReport {
  const breaches: Breach[] = [];
  p.rules.forEach((r, i) => breaches.push(...ruleBreaches(r, i, p.kind)));

  if (p.rules.length === 0) {
    breaches.push({
      id: "empty",
      title: "No rules yet",
      why: "Add a rule to grant the minimum permission your workload needs.",
      effect: "shake",
      severity: 1,
    });
  }

  const score = Math.min(
    100,
    breaches.reduce((s, b) => s + b.severity * 12, 0),
  );

  let level: RiskReport["level"] = "safe";
  if (score >= 80) level = "critical";
  else if (score >= 45) level = "risky";
  else if (score >= 15) level = "caution";

  // dedupe (same id can appear from multiple rules — keep first)
  const seen = new Set<string>();
  const unique = breaches.filter((b) => {
    const k = b.id + ":" + (b.ruleIndex ?? "x");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return { score, level, breaches: unique };
}
