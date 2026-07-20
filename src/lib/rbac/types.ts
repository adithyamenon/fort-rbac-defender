export type Verb =
  | "get"
  | "list"
  | "watch"
  | "create"
  | "update"
  | "patch"
  | "delete"
  | "deletecollection"
  | "escalate"
  | "bind"
  | "impersonate"
  | "*";

export interface Rule {
  apiGroups: string[];
  resources: string[];
  verbs: Verb[];
  resourceNames?: string[];
}

export type Kind = "Role" | "ClusterRole";

export interface PolicyDraft {
  kind: Kind;
  name: string;
  namespace?: string; // only for Role
  rules: Rule[];
}

export type BreachId =
  | "wildcard-verb"
  | "wildcard-resource"
  | "wildcard-apigroup"
  | "cluster-admin-equivalent"
  | "secrets-read"
  | "secrets-write"
  | "pods-exec"
  | "escalate-bind"
  | "escalate-verb"
  | "bind-verb"
  | "impersonate"
  | "cluster-write"
  | "nodes-access"
  | "nodes-proxy"
  | "sa-tokens"
  | "empty";

export type FortLevel = "safe" | "caution" | "risky" | "critical";

export interface Breach {
  id: BreachId;
  title: string;
  why: string;
  effect: "shake" | "crack" | "fire" | "goblin" | "gate" | "down";
  ruleIndex?: number;
  severity: 1 | 2 | 3 | 4; // contributes to score
}

export interface RiskReport {
  score: number; // 0 safe -> 100 catastrophic
  level: FortLevel;
  breaches: Breach[];
}
