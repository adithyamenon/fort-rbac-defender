export const VERBS = [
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
] as const;

export const READ_VERBS = ["get", "list", "watch"];
export const WRITE_VERBS = ["create", "update", "patch", "delete", "deletecollection"];

export interface ApiGroupDef {
  group: string; // "" for core
  label: string;
  resources: { name: string; description: string }[];
}

export const API_GROUPS: ApiGroupDef[] = [
  {
    group: "",
    label: "core (v1)",
    resources: [
      { name: "pods", description: "Pods — workloads running in the cluster" },
      { name: "pods/log", description: "Logs from pods" },
      { name: "pods/exec", description: "Exec into pods (DANGEROUS)" },
      { name: "services", description: "Network services" },
      { name: "configmaps", description: "Non-sensitive config data" },
      { name: "secrets", description: "Sensitive credentials (DANGEROUS)" },
      { name: "namespaces", description: "Namespaces (cluster-scoped)" },
      { name: "nodes", description: "Cluster nodes (cluster-scoped)" },
      {
        name: "nodes/proxy",
        description: "Proxy to the kubelet API — node compromise (DANGEROUS)",
      },
      { name: "serviceaccounts", description: "Service accounts" },
      { name: "serviceaccounts/token", description: "Mint SA tokens (DANGEROUS)" },
      { name: "users", description: "Impersonate a user identity (DANGEROUS)" },
      { name: "groups", description: "Impersonate a group (DANGEROUS)" },
      { name: "persistentvolumeclaims", description: "Storage claims" },
      { name: "events", description: "Cluster events" },
      { name: "*", description: "All resources (DANGEROUS)" },
    ],
  },
  {
    group: "apps",
    label: "apps",
    resources: [
      { name: "deployments", description: "Deployments" },
      { name: "replicasets", description: "ReplicaSets" },
      { name: "statefulsets", description: "StatefulSets" },
      { name: "daemonsets", description: "DaemonSets" },
      { name: "*", description: "All apps resources" },
    ],
  },
  {
    group: "batch",
    label: "batch",
    resources: [
      { name: "jobs", description: "Jobs" },
      { name: "cronjobs", description: "CronJobs" },
    ],
  },
  {
    group: "rbac.authorization.k8s.io",
    label: "rbac",
    resources: [
      { name: "roles", description: "Namespaced roles" },
      { name: "rolebindings", description: "Namespaced role bindings" },
      { name: "clusterroles", description: "Cluster-wide roles" },
      { name: "clusterrolebindings", description: "Cluster-wide role bindings" },
    ],
  },
  {
    group: "networking.k8s.io",
    label: "networking",
    resources: [
      { name: "ingresses", description: "Ingress rules" },
      { name: "networkpolicies", description: "Network policies" },
    ],
  },
];

export const ALL_API_GROUP_OPTIONS = [
  { value: "", label: '"" (core)' },
  ...API_GROUPS.filter((g) => g.group !== "").map((g) => ({
    value: g.group,
    label: g.group,
  })),
  { value: "*", label: "* (all groups — DANGEROUS)" },
];
