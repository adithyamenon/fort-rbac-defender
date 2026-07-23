import { describe, expect, it } from "vitest";
import { parsePolicyYaml } from "./parseYaml";

describe("parsePolicyYaml", () => {
  it("rejects empty input", () => {
    const result = parsePolicyYaml("   ");
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/paste a role/i);
  });

  it("rejects invalid YAML", () => {
    const result = parsePolicyYaml("kind: [");
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/invalid yaml/i);
  });

  it("rejects an unsupported kind", () => {
    const result = parsePolicyYaml("kind: Deployment\nrules: []\n");
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/unsupported kind/i);
  });

  it("rejects a document missing rules", () => {
    const result = parsePolicyYaml("kind: Role\nmetadata:\n  name: x\n");
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/rules must be a list/i);
  });

  it("parses a minimal valid Role", () => {
    const result = parsePolicyYaml(`
kind: Role
metadata:
  name: pod-reader
  namespace: payments
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
`);
    expect(result.ok).toBe(true);
    expect(result.policy).toEqual({
      kind: "Role",
      name: "pod-reader",
      namespace: "payments",
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] }],
    });
    expect(result.warnings).toBeUndefined();
  });

  it("recognizes escalate, bind, and impersonate as valid verbs without warning", () => {
    const result = parsePolicyYaml(`
kind: ClusterRole
metadata:
  name: x
rules:
  - apiGroups: ["rbac.authorization.k8s.io"]
    resources: ["roles"]
    verbs: ["escalate", "bind"]
  - apiGroups: [""]
    resources: ["users"]
    verbs: ["impersonate"]
`);
    expect(result.ok).toBe(true);
    expect(result.warnings).toBeUndefined();
  });

  it("warns on an unknown verb but still parses it", () => {
    const result = parsePolicyYaml(`
kind: Role
metadata:
  name: x
  namespace: ns
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["explode"]
`);
    expect(result.ok).toBe(true);
    expect(result.warnings?.[0]).toMatch(/unknown verb "explode"/);
  });

  it("warns instead of silently defaulting a Role's missing namespace", () => {
    const result = parsePolicyYaml(`
kind: Role
metadata:
  name: x
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get"]
`);
    expect(result.ok).toBe(true);
    expect(result.policy?.namespace).toBe("default");
    expect(result.warnings?.some((w) => /no namespace set/i.test(w))).toBe(true);
  });

  it("does not warn about namespace when one is provided", () => {
    const result = parsePolicyYaml(`
kind: Role
metadata:
  name: x
  namespace: payments
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get"]
`);
    expect(result.warnings?.some((w) => /no namespace set/i.test(w))).toBeFalsy();
  });

  it("warns when a ClusterRole has an aggregationRule, since rules: alone is misleading", () => {
    const result = parsePolicyYaml(`
kind: ClusterRole
metadata:
  name: x
aggregationRule:
  clusterRoleSelectors:
    - matchLabels:
        rbac.example.com/aggregate-to-x: "true"
rules: []
`);
    expect(result.ok).toBe(true);
    expect(result.warnings?.some((w) => /aggregationrule/i.test(w))).toBe(true);
  });

  it("does not warn about aggregationRule when absent", () => {
    const result = parsePolicyYaml(`
kind: ClusterRole
metadata:
  name: x
rules: []
`);
    expect(result.warnings?.some((w) => /aggregationrule/i.test(w))).toBeFalsy();
  });

  it("ignores nonResourceURLs rules with a warning", () => {
    const result = parsePolicyYaml(`
kind: ClusterRole
metadata:
  name: x
rules:
  - nonResourceURLs: ["/healthz"]
    verbs: ["get"]
`);
    expect(result.ok).toBe(true);
    expect(result.policy?.rules).toEqual([]);
    expect(result.warnings?.some((w) => /nonresourceurls/i.test(w))).toBe(true);
  });
});
