import type { PolicyDraft, Rule } from "./types";

export interface Scenario {
  id: string;
  title: string;
  brief: string;
  goal: string;
  difficulty: "Easy" | "Medium" | "Hard";
  starter: PolicyDraft;
  expected: PolicyDraft;
  hints: string[];
}

const blank = (kind: PolicyDraft["kind"], name: string, namespace?: string): PolicyDraft => ({
  kind,
  name,
  namespace,
  rules: [],
});

const r = (
  apiGroups: string[],
  resources: string[],
  verbs: Rule["verbs"],
  resourceNames?: string[],
): Rule => ({ apiGroups, resources, verbs, resourceNames });

export const SCENARIOS: Scenario[] = [
  {
    id: "pod-reader",
    title: "Pod Reader",
    brief: "A monitoring sidecar needs to see what pods exist.",
    goal: 'Allow get / list / watch on pods in the namespace "payments". Nothing else.',
    difficulty: "Easy",
    starter: blank("Role", "pod-reader", "payments"),
    expected: {
      kind: "Role",
      name: "pod-reader",
      namespace: "payments",
      rules: [r([""], ["pods"], ["get", "list", "watch"])],
    },
    hints: [
      'Pods live in the core API group — its name is the empty string "".',
      "Only read verbs are needed: get, list, watch.",
    ],
  },
  {
    id: "configmap-editor",
    title: "ConfigMap Editor",
    brief: "An operator pod needs to manage configmaps in one namespace.",
    goal: 'Allow full management of configmaps in namespace "ops" — read and write, but only configmaps.',
    difficulty: "Easy",
    starter: blank("Role", "configmap-editor", "ops"),
    expected: {
      kind: "Role",
      name: "configmap-editor",
      namespace: "ops",
      rules: [
        r([""], ["configmaps"], ["get", "list", "watch", "create", "update", "patch", "delete"]),
      ],
    },
    hints: ["Do NOT touch secrets — only configmaps.", "Use explicit verbs instead of a wildcard."],
  },
  {
    id: "deploy-restarter",
    title: "Deploy Restarter",
    brief: "A CI bot needs to restart deployments by patching them.",
    goal: 'In namespace "web", allow get and patch on deployments (apps group). Nothing else.',
    difficulty: "Medium",
    starter: blank("Role", "deploy-restarter", "web"),
    expected: {
      kind: "Role",
      name: "deploy-restarter",
      namespace: "web",
      rules: [r(["apps"], ["deployments"], ["get", "patch"])],
    },
    hints: [
      "Deployments live in the 'apps' API group, not core.",
      "Restarting works via a patch — no need for update or delete.",
    ],
  },
  {
    id: "log-viewer",
    title: "Log Viewer",
    brief: "Support engineers should read pod logs cluster-wide, but nothing else.",
    goal: "Cluster-wide read access to pods/log and pods. No writes.",
    difficulty: "Medium",
    starter: blank("ClusterRole", "log-viewer"),
    expected: {
      kind: "ClusterRole",
      name: "log-viewer",
      rules: [r([""], ["pods", "pods/log"], ["get", "list", "watch"])],
    },
    hints: [
      "Use a ClusterRole because the access spans every namespace.",
      "Add both pods and pods/log — logs are a subresource.",
    ],
  },
  {
    id: "node-inspector",
    title: "Node Inspector",
    brief: "A cluster auditor needs to read node info.",
    goal: "Cluster-wide read access to nodes — no writes, no other resources.",
    difficulty: "Hard",
    starter: blank("ClusterRole", "node-inspector"),
    expected: {
      kind: "ClusterRole",
      name: "node-inspector",
      rules: [r([""], ["nodes"], ["get", "list", "watch"])],
    },
    hints: [
      "Nodes are cluster-scoped — Role won't work, use ClusterRole.",
      "Even read access to nodes is sensitive — keep verbs minimal.",
    ],
  },
  {
    id: "secret-reader",
    title: "Secret Reader",
    brief: "A workload needs to read one database credential in namespace 'payments'.",
    goal: "Allow get / list / watch on secrets in the 'payments' namespace. Read only — no writes.",
    difficulty: "Medium",
    starter: blank("Role", "secret-reader", "payments"),
    expected: {
      kind: "Role",
      name: "secret-reader",
      namespace: "payments",
      rules: [r([""], ["secrets"], ["get", "list", "watch"])],
    },
    hints: [
      "Secrets are still in the core API group.",
      "Resist the urge to add create/update/delete — this workload only reads.",
      "In a real manifest you'd also scope this further with resourceNames to one specific secret.",
    ],
  },
  {
    id: "exec-debugger",
    title: "Exec Debugger",
    brief: "A CI debugging job needs to exec into pods in 'staging' to grab diagnostics.",
    goal: "Allow exec into pods in the 'staging' namespace. Nothing else.",
    difficulty: "Medium",
    starter: blank("Role", "exec-debugger", "staging"),
    expected: {
      kind: "Role",
      name: "exec-debugger",
      namespace: "staging",
      rules: [r([""], ["pods/exec"], ["create"])],
    },
    hints: [
      "Exec is triggered by the create verb on the pods/exec subresource — not get.",
      "You don't need access to the pods resource itself for this goal, just pods/exec.",
    ],
  },
  {
    id: "escalation-trap",
    title: "The Escalation Trap",
    brief:
      "A CI bot in namespace 'tools' needs to manage Roles and RoleBindings it creates for other jobs.",
    goal: "Allow full management (get/list/watch/create/update/patch/delete) of roles and rolebindings in 'tools' — WITHOUT granting escalate or bind.",
    difficulty: "Hard",
    starter: blank("Role", "role-manager", "tools"),
    expected: {
      kind: "Role",
      name: "role-manager",
      namespace: "tools",
      rules: [
        r(
          ["rbac.authorization.k8s.io"],
          ["roles", "rolebindings"],
          ["get", "list", "watch", "create", "update", "patch", "delete"],
        ),
      ],
    },
    hints: [
      "Managing roles/rolebindings is already flagged as risky by the fort — that's expected here.",
      'Reaching for verbs: ["*"] would silently add escalate and bind, turning "manages roles" into "can grant any permission to anyone." Spell out the verbs explicitly instead.',
    ],
  },
  {
    id: "debug-impersonator",
    title: "The Debug Impersonator",
    brief:
      "A support tool reproduces customer bug reports by impersonating a scoped, low-privilege group.",
    goal: "Allow impersonating the 'groups' resource only (verb: impersonate). Nothing else.",
    difficulty: "Hard",
    starter: blank("ClusterRole", "debug-impersonator"),
    expected: {
      kind: "ClusterRole",
      name: "debug-impersonator",
      rules: [r([""], ["groups"], ["impersonate"])],
    },
    hints: [
      "Impersonation resources (users, groups, serviceaccounts) live in the core API group.",
      "impersonate is its own verb — get/list/watch don't apply here.",
      "In production, scope this further with resourceNames to one specific group — granting it broadly means this tool can act as ANY group.",
    ],
  },
  {
    id: "cluster-admin-cleanup",
    title: "Clean Up the Copy-Paste",
    brief:
      "Someone copy-pasted a ClusterRole from a random tutorial. It works — because it grants cluster-admin.",
    goal: "This should only allow read access (get/list/watch) to pods, cluster-wide. Remove everything else.",
    difficulty: "Hard",
    starter: {
      kind: "ClusterRole",
      name: "pod-watcher",
      rules: [r(["*"], ["*"], ["*"])],
    },
    expected: {
      kind: "ClusterRole",
      name: "pod-watcher",
      rules: [r([""], ["pods"], ["get", "list", "watch"])],
    },
    hints: [
      'apiGroups: ["*"], resources: ["*"], verbs: ["*"] together are exactly as powerful as cluster-admin — that\'s why the fort is already on fire.',
      "Narrow apiGroups down to the core group (empty string), resources to pods, and verbs to the three read verbs.",
    ],
  },
];

export function findScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
