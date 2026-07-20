import { parse as parseYaml } from "yaml";
import type { PolicyDraft, Rule, Verb, Kind } from "./types";

export interface YamlParseResult {
  ok: boolean;
  policy?: PolicyDraft;
  error?: string;
  warnings?: string[];
}

const VALID_VERBS: Verb[] = [
  "get",
  "list",
  "watch",
  "create",
  "update",
  "patch",
  "delete",
  "deletecollection",
  "escalate",
  "bind",
  "impersonate",
  "*",
];

function asStringArray(value: unknown, field: string): string[] {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) {
    return value.map((v) => {
      if (typeof v !== "string") throw new Error(`${field} must be a list of strings`);
      return v;
    });
  }
  throw new Error(`${field} must be a list`);
}

export function parsePolicyYaml(input: string): YamlParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Paste a Role or ClusterRole YAML to begin." };

  let doc: unknown;
  try {
    doc = parseYaml(trimmed);
  } catch (e) {
    return { ok: false, error: `Invalid YAML: ${(e as Error).message}` };
  }

  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    return { ok: false, error: "Expected a single YAML document with a Role or ClusterRole." };
  }

  const d = doc as Record<string, unknown>;
  const kind = d.kind;
  if (kind !== "Role" && kind !== "ClusterRole") {
    return {
      ok: false,
      error: `Unsupported kind "${String(kind ?? "")}". This tool understands Role and ClusterRole.`,
    };
  }

  const metadata = (d.metadata ?? {}) as Record<string, unknown>;
  const name = typeof metadata.name === "string" ? metadata.name : "pasted-role";
  const namespace = typeof metadata.namespace === "string" ? metadata.namespace : undefined;

  const rawRules = d.rules;
  if (!Array.isArray(rawRules)) {
    return { ok: false, error: "rules must be a list." };
  }

  const warnings: string[] = [];

  if (kind === "ClusterRole" && d.aggregationRule) {
    warnings.push(
      "This ClusterRole has an aggregationRule — its real permissions are assembled dynamically from other ClusterRoles matching the label selector, not from the rules: field alone. An empty (or sparse) rules: list here does NOT mean this role is safe.",
    );
  }

  if (kind === "Role" && !namespace) {
    warnings.push('No namespace set on this Role — defaulting to "default".');
  }

  const rules: Rule[] = [];

  try {
    rawRules.forEach((r, i) => {
      if (!r || typeof r !== "object") throw new Error(`rules[${i}] must be an object`);
      const row = r as Record<string, unknown>;
      if ("nonResourceURLs" in row && row.nonResourceURLs) {
        warnings.push(`rules[${i}]: nonResourceURLs is ignored by this tool.`);
        return;
      }
      const apiGroups = asStringArray(row.apiGroups ?? [""], `rules[${i}].apiGroups`);
      const resources = asStringArray(row.resources, `rules[${i}].resources`);
      const verbsRaw = asStringArray(row.verbs, `rules[${i}].verbs`);
      const verbs: Verb[] = [];
      for (const v of verbsRaw) {
        if (!VALID_VERBS.includes(v as Verb)) {
          warnings.push(`rules[${i}]: unknown verb "${v}" — treated as-is.`);
        }
        verbs.push(v as Verb);
      }
      const resourceNames = row.resourceNames
        ? asStringArray(row.resourceNames, `rules[${i}].resourceNames`)
        : undefined;
      rules.push({ apiGroups, resources, verbs, resourceNames });
    });
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }

  const policy: PolicyDraft = {
    kind: kind as Kind,
    name,
    namespace: kind === "Role" ? (namespace ?? "default") : undefined,
    rules,
  };

  return { ok: true, policy, warnings: warnings.length ? warnings : undefined };
}
