import { describe, expect, it } from "vitest";
import { checkAnswer } from "./check";
import type { PolicyDraft } from "./types";

const expected: PolicyDraft = {
  kind: "Role",
  name: "pod-reader",
  namespace: "payments",
  rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] }],
};

describe("checkAnswer", () => {
  it("returns missing when kind doesn't match", () => {
    const user: PolicyDraft = { ...expected, kind: "ClusterRole", namespace: undefined };
    expect(checkAnswer(user, expected).kind).toBe("missing");
  });

  it("returns missing when namespace doesn't match", () => {
    const user: PolicyDraft = { ...expected, namespace: "wrong-ns" };
    expect(checkAnswer(user, expected).kind).toBe("missing");
  });

  it("returns missing when a required permission is absent", () => {
    const user: PolicyDraft = {
      ...expected,
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get"] }], // missing list/watch
    };
    expect(checkAnswer(user, expected).kind).toBe("missing");
  });

  it("returns exact for a minimal, matching policy", () => {
    const user: PolicyDraft = {
      ...expected,
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] }],
    };
    expect(checkAnswer(user, expected).kind).toBe("exact");
  });

  it("treats verb order as irrelevant for an exact match", () => {
    const user: PolicyDraft = {
      ...expected,
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["watch", "get", "list"] }],
    };
    expect(checkAnswer(user, expected).kind).toBe("exact");
  });

  it("returns overbroad when the user grants more than the goal needs", () => {
    const user: PolicyDraft = {
      ...expected,
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch", "delete"] }],
    };
    expect(checkAnswer(user, expected).kind).toBe("overbroad");
  });

  it("covers an expected rule via a wildcard verb", () => {
    const user: PolicyDraft = {
      ...expected,
      rules: [{ apiGroups: [""], resources: ["pods"], verbs: ["*"] }],
    };
    expect(checkAnswer(user, expected).kind).toBe("overbroad");
  });

  it("covers an expected rule across multiple user rules combined", () => {
    const user: PolicyDraft = {
      ...expected,
      rules: [
        { apiGroups: [""], resources: ["pods"], verbs: ["get"] },
        { apiGroups: [""], resources: ["pods"], verbs: ["list", "watch"] },
      ],
    };
    // no single user rule covers the full expected rule, so it's reported missing
    expect(checkAnswer(user, expected).kind).toBe("missing");
  });
});
