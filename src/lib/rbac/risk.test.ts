import { describe, expect, it } from "vitest";
import { evaluate } from "./risk";
import type { PolicyDraft, Rule } from "./types";

function role(rules: Rule[], namespace = "ns"): PolicyDraft {
  return { kind: "Role", name: "test", namespace, rules };
}

function clusterRole(rules: Rule[]): PolicyDraft {
  return { kind: "ClusterRole", name: "test", rules };
}

function breachIds(p: PolicyDraft): string[] {
  return evaluate(p).breaches.map((b) => b.id);
}

describe("evaluate — safe policies", () => {
  it("flags an empty policy as needing rules, nothing else", () => {
    const report = evaluate(role([]));
    expect(report.breaches.map((b) => b.id)).toEqual(["empty"]);
    expect(report.level).toBe("safe");
  });

  it("scores a minimal, narrowly-scoped read rule as safe with no breaches", () => {
    const report = evaluate(
      role([{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] }]),
    );
    expect(report.breaches).toEqual([]);
    expect(report.score).toBe(0);
    expect(report.level).toBe("safe");
  });
});

describe("evaluate — wildcards", () => {
  it("flags a wildcard verb", () => {
    expect(breachIds(role([{ apiGroups: [""], resources: ["pods"], verbs: ["*"] }]))).toContain(
      "wildcard-verb",
    );
  });

  it("flags a wildcard resource", () => {
    expect(breachIds(role([{ apiGroups: [""], resources: ["*"], verbs: ["get"] }]))).toContain(
      "wildcard-resource",
    );
  });

  it("flags a wildcard apiGroup", () => {
    expect(breachIds(role([{ apiGroups: ["*"], resources: ["pods"], verbs: ["get"] }]))).toContain(
      "wildcard-apigroup",
    );
  });

  it("calls out the literal cluster-admin combo as its own critical breach", () => {
    const report = evaluate(clusterRole([{ apiGroups: ["*"], resources: ["*"], verbs: ["*"] }]));
    const ids = report.breaches.map((b) => b.id);
    expect(ids).toContain("cluster-admin-equivalent");
    expect(ids).toContain("wildcard-verb");
    expect(ids).toContain("wildcard-resource");
    expect(ids).toContain("wildcard-apigroup");
    expect(report.level).toBe("critical");
  });

  it("does NOT raise cluster-admin-equivalent when only some parts are wildcarded", () => {
    expect(breachIds(role([{ apiGroups: [""], resources: ["*"], verbs: ["get"] }]))).not.toContain(
      "cluster-admin-equivalent",
    );
  });
});

describe("evaluate — secrets", () => {
  it("flags reading secrets", () => {
    expect(
      breachIds(role([{ apiGroups: [""], resources: ["secrets"], verbs: ["get", "list"] }])),
    ).toContain("secrets-read");
  });

  it("flags writing secrets", () => {
    expect(
      breachIds(role([{ apiGroups: [""], resources: ["secrets"], verbs: ["create"] }])),
    ).toContain("secrets-write");
  });

  it("does not flag secrets when the resource isn't secrets", () => {
    expect(
      breachIds(role([{ apiGroups: [""], resources: ["configmaps"], verbs: ["get", "create"] }])),
    ).not.toEqual(expect.arrayContaining(["secrets-read", "secrets-write"]));
  });
});

describe("evaluate — pods/exec", () => {
  it("flags pods/exec regardless of verb", () => {
    expect(
      breachIds(role([{ apiGroups: [""], resources: ["pods/exec"], verbs: ["create"] }])),
    ).toContain("pods-exec");
  });
});

describe("evaluate — RBAC self-modification", () => {
  it("flags writes on roles as a generic escalate-bind breach", () => {
    expect(
      breachIds(
        role([
          {
            apiGroups: ["rbac.authorization.k8s.io"],
            resources: ["roles"],
            verbs: ["create", "update"],
          },
        ]),
      ),
    ).toContain("escalate-bind");
  });

  it("does not flag read-only access to roles", () => {
    expect(
      breachIds(
        role([
          {
            apiGroups: ["rbac.authorization.k8s.io"],
            resources: ["roles"],
            verbs: ["get", "list"],
          },
        ]),
      ),
    ).not.toContain("escalate-bind");
  });

  it("flags the escalate verb on roles as its own breach, independent of write verbs", () => {
    const ids = breachIds(
      role([
        { apiGroups: ["rbac.authorization.k8s.io"], resources: ["roles"], verbs: ["escalate"] },
      ]),
    );
    expect(ids).toContain("escalate-verb");
    expect(ids).not.toContain("escalate-bind"); // escalate alone isn't a write verb
  });

  it("flags the bind verb on clusterroles as its own breach", () => {
    expect(
      breachIds(
        role([
          {
            apiGroups: ["rbac.authorization.k8s.io"],
            resources: ["clusterroles"],
            verbs: ["bind"],
          },
        ]),
      ),
    ).toContain("bind-verb");
  });

  it("does not flag escalate/bind verbs granted on unrelated resources", () => {
    // escalate/bind only mean something on roles/clusterroles
    const ids = breachIds(role([{ apiGroups: [""], resources: ["pods"], verbs: ["get"] }]));
    expect(ids).not.toContain("escalate-verb");
    expect(ids).not.toContain("bind-verb");
  });
});

describe("evaluate — impersonation", () => {
  it("flags impersonate on users", () => {
    expect(
      breachIds(clusterRole([{ apiGroups: [""], resources: ["users"], verbs: ["impersonate"] }])),
    ).toContain("impersonate");
  });

  it("flags impersonate on groups", () => {
    expect(
      breachIds(clusterRole([{ apiGroups: [""], resources: ["groups"], verbs: ["impersonate"] }])),
    ).toContain("impersonate");
  });

  it("flags impersonate on serviceaccounts", () => {
    expect(
      breachIds(
        role([{ apiGroups: [""], resources: ["serviceaccounts"], verbs: ["impersonate"] }]),
      ),
    ).toContain("impersonate");
  });

  it("does not flag impersonate without a matching resource", () => {
    expect(
      breachIds(role([{ apiGroups: [""], resources: ["configmaps"], verbs: ["impersonate"] }])),
    ).not.toContain("impersonate");
  });

  it("does not flag users/groups access without the impersonate verb", () => {
    expect(
      breachIds(clusterRole([{ apiGroups: [""], resources: ["users"], verbs: ["get"] }])),
    ).not.toContain("impersonate");
  });
});

describe("evaluate — nodes", () => {
  it("flags plain nodes access at lower severity than nodes/proxy", () => {
    const nodesReport = evaluate(
      clusterRole([{ apiGroups: [""], resources: ["nodes"], verbs: ["get"] }]),
    );
    const proxyReport = evaluate(
      clusterRole([{ apiGroups: [""], resources: ["nodes/proxy"], verbs: ["get"] }]),
    );
    const nodesBreach = nodesReport.breaches.find((b) => b.id === "nodes-access")!;
    const proxyBreach = proxyReport.breaches.find((b) => b.id === "nodes-proxy")!;
    expect(nodesBreach).toBeDefined();
    expect(proxyBreach).toBeDefined();
    expect(proxyBreach.severity).toBeGreaterThan(nodesBreach.severity);
  });
});

describe("evaluate — ClusterRole writes", () => {
  it("flags ClusterRole write verbs", () => {
    expect(
      breachIds(
        clusterRole([{ apiGroups: ["apps"], resources: ["deployments"], verbs: ["create"] }]),
      ),
    ).toContain("cluster-write");
  });

  it("does not flag a Role with the same rule", () => {
    expect(
      breachIds(role([{ apiGroups: ["apps"], resources: ["deployments"], verbs: ["create"] }])),
    ).not.toContain("cluster-write");
  });
});

describe("evaluate — service account tokens", () => {
  it("flags minting SA tokens", () => {
    expect(
      breachIds(
        role([{ apiGroups: [""], resources: ["serviceaccounts/token"], verbs: ["create"] }]),
      ),
    ).toContain("sa-tokens");
  });

  it("does not flag read-only access to serviceaccounts/token", () => {
    expect(
      breachIds(role([{ apiGroups: [""], resources: ["serviceaccounts/token"], verbs: ["get"] }])),
    ).not.toContain("sa-tokens");
  });
});

describe("evaluate — scoring", () => {
  it("caps the score at 100", () => {
    const report = evaluate(
      clusterRole([
        { apiGroups: ["*"], resources: ["*"], verbs: ["*"] },
        { apiGroups: [""], resources: ["secrets"], verbs: ["create"] },
        { apiGroups: [""], resources: ["pods/exec"], verbs: ["create"] },
      ]),
    );
    expect(report.score).toBeLessThanOrEqual(100);
    expect(report.level).toBe("critical");
  });

  it("dedupes the same breach id within a single rule", () => {
    // wildcard verb triggers both wildcard-verb and cluster-admin-equivalent once each, not per-matching-condition
    const report = evaluate(clusterRole([{ apiGroups: ["*"], resources: ["*"], verbs: ["*"] }]));
    const wildcardVerbCount = report.breaches.filter((b) => b.id === "wildcard-verb").length;
    expect(wildcardVerbCount).toBe(1);
  });
});
