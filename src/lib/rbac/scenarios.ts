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
      "Pods live in the core API group — its name is the empty string \"\".",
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
      rules: [r([""], ["configmaps"], ["get", "list", "watch", "create", "update", "patch", "delete"])],
    },
    hints: [
      'Do NOT touch secrets — only configmaps.',
      "Use explicit verbs instead of a wildcard.",
    ],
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
];

export function findScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
