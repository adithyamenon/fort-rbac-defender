import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { bindingStub, policyToYaml } from "./yaml";
import type { PolicyDraft } from "./types";

describe("policyToYaml", () => {
  it("produces YAML that round-trips through a real YAML parser", () => {
    const policy: PolicyDraft = {
      kind: "Role",
      name: "pod-reader",
      namespace: "payments",
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] }],
    };
    const doc = parse(policyToYaml(policy)) as Record<string, unknown>;
    expect(doc.kind).toBe("Role");
    expect((doc.metadata as Record<string, unknown>).name).toBe("pod-reader");
    expect((doc.metadata as Record<string, unknown>).namespace).toBe("payments");
    expect(doc.rules).toEqual([
      { apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] },
    ]);
  });

  it("omits namespace for a ClusterRole", () => {
    const policy: PolicyDraft = {
      kind: "ClusterRole",
      name: "node-reader",
      rules: [{ apiGroups: [""], resources: ["nodes"], verbs: ["get"] }],
    };
    const doc = parse(policyToYaml(policy)) as Record<string, unknown>;
    expect(doc.kind).toBe("ClusterRole");
    expect((doc.metadata as Record<string, unknown>).namespace).toBeUndefined();
  });

  it("emits an empty rules list when there are no rules", () => {
    const policy: PolicyDraft = { kind: "Role", name: "empty", namespace: "ns", rules: [] };
    const doc = parse(policyToYaml(policy)) as Record<string, unknown>;
    expect(doc.rules).toEqual([]);
  });

  it("quotes the wildcard apiGroup/resource/verb correctly", () => {
    const policy: PolicyDraft = {
      kind: "ClusterRole",
      name: "danger",
      rules: [{ apiGroups: ["*"], resources: ["*"], verbs: ["*"] }],
    };
    const doc = parse(policyToYaml(policy)) as Record<string, unknown>;
    expect(doc.rules).toEqual([{ apiGroups: ["*"], resources: ["*"], verbs: ["*"] }]);
  });

  it("quotes the empty-string core apiGroup so it doesn't parse as null", () => {
    const policy: PolicyDraft = {
      kind: "Role",
      name: "x",
      namespace: "ns",
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get"] }],
    };
    const doc = parse(policyToYaml(policy)) as Record<string, unknown>;
    expect(doc.rules).toEqual([{ apiGroups: [""], resources: ["pods"], verbs: ["get"] }]);
  });

  it("includes resourceNames when present", () => {
    const policy: PolicyDraft = {
      kind: "Role",
      name: "x",
      namespace: "ns",
      rules: [
        {
          apiGroups: [""],
          resources: ["secrets"],
          verbs: ["get"],
          resourceNames: ["db-credentials"],
        },
      ],
    };
    const doc = parse(policyToYaml(policy)) as Record<string, unknown>;
    expect((doc.rules as Record<string, unknown>[])[0].resourceNames).toEqual(["db-credentials"]);
  });

  it("falls back to a default name when none is set", () => {
    const policy: PolicyDraft = { kind: "Role", name: "", namespace: "ns", rules: [] };
    const doc = parse(policyToYaml(policy)) as Record<string, unknown>;
    expect((doc.metadata as Record<string, unknown>).name).toBe("my-role");
  });
});

describe("bindingStub", () => {
  it("produces a RoleBinding stub for a Role", () => {
    const policy: PolicyDraft = {
      kind: "Role",
      name: "pod-reader",
      namespace: "payments",
      rules: [],
    };
    const stub = bindingStub(policy);
    expect(stub).toContain("kind: RoleBinding");
    expect(stub).toContain("namespace: payments");
    expect(stub).toContain("name: pod-reader");
  });

  it("produces a ClusterRoleBinding stub for a ClusterRole", () => {
    const policy: PolicyDraft = { kind: "ClusterRole", name: "node-reader", rules: [] };
    const stub = bindingStub(policy);
    expect(stub).toContain("kind: ClusterRoleBinding");
    expect(stub).not.toContain("namespace: payments");
  });
});
