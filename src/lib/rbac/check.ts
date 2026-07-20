import type { PolicyDraft, Rule } from "./types";

function setEq(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = new Set(a);
  for (const x of b) if (!sa.has(x)) return false;
  return true;
}

function ruleCovers(user: Rule, expected: Rule): boolean {
  const ua = new Set(user.apiGroups);
  const ur = new Set(user.resources);
  const uv = new Set(user.verbs);
  const covers = (need: string[], have: Set<string>) =>
    need.every((n) => have.has(n) || have.has("*"));
  return (
    covers(expected.apiGroups, ua) && covers(expected.resources, ur) && covers(expected.verbs, uv)
  );
}

export type CheckResult =
  | { kind: "missing"; message: string }
  | { kind: "exact"; message: string }
  | { kind: "overbroad"; message: string };

export function checkAnswer(user: PolicyDraft, expected: PolicyDraft): CheckResult {
  if (user.kind !== expected.kind) {
    return {
      kind: "missing",
      message: `Wrong kind — expected ${expected.kind}, got ${user.kind}.`,
    };
  }
  if (expected.kind === "Role" && user.namespace !== expected.namespace) {
    return {
      kind: "missing",
      message: `Wrong namespace — expected "${expected.namespace ?? ""}", got "${user.namespace ?? ""}".`,
    };
  }

  // Every expected rule must be covered by at least one user rule
  for (const exp of expected.rules) {
    const covered = user.rules.some((u) => ruleCovers(u, exp));
    if (!covered) {
      return {
        kind: "missing",
        message: `Missing permission: ${exp.verbs.join(",")} on ${exp.resources.join(",")} in apiGroup ${exp.apiGroups.map((a) => `"${a}"`).join(",")}.`,
      };
    }
  }

  // Exact match check: same rule count, each rule equals an expected rule
  const exact =
    user.rules.length === expected.rules.length &&
    user.rules.every((u) =>
      expected.rules.some(
        (e) =>
          setEq(u.apiGroups, e.apiGroups) &&
          setEq(u.resources, e.resources) &&
          setEq(u.verbs, e.verbs),
      ),
    );

  if (exact) return { kind: "exact", message: "Perfect — minimal permissions, nothing extra." };

  return {
    kind: "overbroad",
    message:
      "Works, but you granted more than the goal asked for. Tighten the rules to keep the fort safe.",
  };
}
