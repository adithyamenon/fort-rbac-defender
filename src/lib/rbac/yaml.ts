import type { PolicyDraft, Rule } from "./types";

function yamlString(v: string): string {
  if (v === "" || v === "*" || /[:#\s\-{}\[\],&*?|<>=!%@`]/.test(v)) {
    return `"${v.replace(/"/g, '\\"')}"`;
  }
  return v;
}

function yamlList(items: string[], indent: string): string {
  if (items.length === 0) return "[]";
  return "\n" + items.map((i) => `${indent}- ${yamlString(i)}`).join("\n");
}

function ruleToYaml(rule: Rule, indent: string): string {
  const lines: string[] = [];
  lines.push(`${indent}- apiGroups:${yamlList(rule.apiGroups, indent + "    ")}`);
  lines.push(`${indent}  resources:${yamlList(rule.resources, indent + "    ")}`);
  lines.push(`${indent}  verbs:${yamlList(rule.verbs, indent + "    ")}`);
  if (rule.resourceNames && rule.resourceNames.length > 0) {
    lines.push(`${indent}  resourceNames:${yamlList(rule.resourceNames, indent + "    ")}`);
  }
  return lines.join("\n");
}

export function policyToYaml(p: PolicyDraft): string {
  const meta: string[] = [`  name: ${yamlString(p.name || "my-role")}`];
  if (p.kind === "Role" && p.namespace) {
    meta.push(`  namespace: ${yamlString(p.namespace)}`);
  }
  const head =
    `apiVersion: rbac.authorization.k8s.io/v1\n` +
    `kind: ${p.kind}\n` +
    `metadata:\n${meta.join("\n")}\n`;

  const rules =
    p.rules.length === 0
      ? "rules: []\n"
      : "rules:\n" + p.rules.map((r) => ruleToYaml(r, "")).join("\n") + "\n";

  return head + rules;
}

export function bindingStub(p: PolicyDraft): string {
  const bindKind = p.kind === "Role" ? "RoleBinding" : "ClusterRoleBinding";
  const ns = p.kind === "Role" && p.namespace ? `\n  namespace: ${yamlString(p.namespace)}` : "";
  return (
    `# Attach this ${p.kind} to a subject with a ${bindKind}:\n` +
    `# apiVersion: rbac.authorization.k8s.io/v1\n` +
    `# kind: ${bindKind}\n` +
    `# metadata:\n` +
    `#   name: ${p.name || "my-role"}-binding${ns ? ns.replace(/\n/g, "\n# ") : ""}\n` +
    `# subjects:\n` +
    `#   - kind: ServiceAccount\n` +
    `#     name: my-service-account\n` +
    `#     namespace: ${p.namespace || "default"}\n` +
    `# roleRef:\n` +
    `#   apiGroup: rbac.authorization.k8s.io\n` +
    `#   kind: ${p.kind}\n` +
    `#   name: ${p.name || "my-role"}\n`
  );
}
