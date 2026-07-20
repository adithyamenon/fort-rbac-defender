import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — RBAC Fort" },
      {
        name: "description",
        content:
          "What Kubernetes RBAC is, how to apply the YAML you generate, and which permissions are most dangerous.",
      },
      { property: "og:title", content: "About RBAC Fort" },
      {
        property: "og:description",
        content: "What Kubernetes RBAC is and how to use the YAML this site produces.",
      },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <header>
        <p className="font-display text-[10px] uppercase text-[var(--color-knight)]">About</p>
        <h1 className="font-display text-lg mt-2">Why a fort?</h1>
      </header>

      <section className="space-y-3">
        <p className="text-sm">
          Kubernetes RBAC (Role-Based Access Control) decides who can do what in a cluster. A{" "}
          <span className="font-mono">Role</span> grants permissions inside one namespace; a{" "}
          <span className="font-mono">ClusterRole</span> grants them everywhere. Permissions are
          spelled out as <em>rules</em> — combinations of{" "}
          <span className="font-mono">apiGroups</span>, <span className="font-mono">resources</span>
          , and <span className="font-mono">verbs</span>.
        </p>
        <p className="text-sm">
          The trouble is, the blast radius of a permission isn't obvious from the YAML.
          <span className="font-mono"> verbs: ["*"]</span> looks the same length as{" "}
          <span className="font-mono">verbs: ["get"]</span>, but one of them lets the caller delete
          every resource in the cluster. The fort makes that consequence visible.
        </p>
      </section>

      <section>
        <h2 className="font-display text-sm mt-2 mb-3">Applying the YAML</h2>
        <pre className="font-mono text-xs whitespace-pre overflow-x-auto p-3 bg-[var(--color-parchment)] pixel-border-sm">
          {`# 1. Save the copied YAML to a file
$ pbpaste > role.yaml          # or paste it into your editor

# 2. Apply it to your cluster
$ kubectl apply -f role.yaml

# 3. Don't forget the binding — a Role on its own grants nothing
#    The sandbox prints a commented RoleBinding/ClusterRoleBinding stub.`}
        </pre>
      </section>

      <section>
        <h2 className="font-display text-sm mt-2 mb-3">Permissions the fort hates</h2>
        <ul className="space-y-2 text-sm list-disc pl-5">
          <li>
            <span className="font-mono">verbs: ["*"]</span>,{" "}
            <span className="font-mono">resources: ["*"]</span>, and{" "}
            <span className="font-mono">apiGroups: ["*"]</span> together — this is exactly as
            powerful as the built-in <span className="font-mono">cluster-admin</span> ClusterRole,
            just spelled differently.
          </li>
          <li>
            <span className="font-mono">secrets</span> — credentials and tokens.
          </li>
          <li>
            <span className="font-mono">pods/exec</span> — arbitrary commands inside containers.
          </li>
          <li>
            <span className="font-mono">escalate</span> and <span className="font-mono">bind</span>{" "}
            on <span className="font-mono">roles</span> /{" "}
            <span className="font-mono">clusterroles</span> — the actual RBAC privilege-escalation
            verbs. They let the holder grant permissions they don't have themselves.
          </li>
          <li>
            <span className="font-mono">impersonate</span> on{" "}
            <span className="font-mono">users</span> / <span className="font-mono">groups</span> /{" "}
            <span className="font-mono">serviceaccounts</span> — act as any identity in scope.
          </li>
          <li>
            <span className="font-mono">nodes/proxy</span> — a direct line to the kubelet API on
            each node, more dangerous than reading the node object itself.
          </li>
          <li>
            Writes on <span className="font-mono">roles / rolebindings</span> — a privilege
            escalation primitive even without the <span className="font-mono">escalate</span> verb.
          </li>
          <li>
            Writes on <span className="font-mono">serviceaccounts/token</span> — forge identities.
          </li>
        </ul>
      </section>

      <div>
        <Link
          to="/learn"
          className="pixel-border-sm bg-[var(--color-knight)] text-[var(--color-primary-foreground)] px-4 py-2 font-display text-xs uppercase inline-block"
        >
          Try a scenario →
        </Link>
      </div>
    </div>
  );
}
