import { createFileRoute, Link } from "@tanstack/react-router";
import heroBanner from "@/assets/pixel/hero-banner.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RBAC Fort — Learn Kubernetes RBAC by defending a castle" },
      {
        name: "description",
        content:
          "Compose Role and ClusterRole YAML, copy it, and watch a pixel-art knight react when your permissions are too broad.",
      },
      { property: "og:title", content: "RBAC Fort" },
      {
        property: "og:description",
        content: "Learn Kubernetes RBAC by defending a pixel-art castle.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div>
      <section className="relative">
        <img
          src={heroBanner}
          alt="A pixel-art castle on green hills"
          className="pixel-img w-full h-[40vh] min-h-[280px] max-h-[480px] object-cover border-b-4 border-[var(--color-border)]"
          width={1536}
          height={640}
        />
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-6xl w-full mx-auto px-4 py-6">
            <div className="pixel-border bg-[var(--color-parchment)]/95 backdrop-blur p-5 max-w-xl">
              <h1 className="font-display text-base sm:text-lg leading-tight">
                Learn Kubernetes <span className="text-[var(--color-knight)]">RBAC</span>
                <br />
                by defending a fort.
              </h1>
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                Build Role / ClusterRole YAML you can copy straight into kubectl. Every risky verb
                you add cracks the walls and brings the goblins closer.
              </p>
              <div className="mt-4 flex gap-2 flex-wrap">
                <Link
                  to="/learn"
                  className="pixel-border-sm bg-[var(--color-knight)] text-[var(--color-primary-foreground)] px-4 py-2 font-display text-xs uppercase"
                >
                  Start learning
                </Link>
                <Link
                  to="/sandbox"
                  className="pixel-border-sm bg-[var(--color-parchment)] px-4 py-2 font-display text-xs uppercase"
                >
                  Open sandbox
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-4">
        {[
          {
            t: "Real YAML",
            d: "Every choice produces a valid Role or ClusterRole manifest you can kubectl apply. A RoleBinding stub is included.",
          },
          {
            t: "Visible blast radius",
            d: "Wildcards, secrets access, exec, and RBAC writes each translate into specific damage on the fort — and a plain-English explanation of why.",
          },
          {
            t: "Practice and play",
            d: "Walk through guided scenarios with a goal and a check, or design your own rules in the sandbox.",
          },
        ].map((f) => (
          <div key={f.t} className="pixel-border-sm bg-[var(--color-card)] p-5">
            <p className="font-display text-[10px] uppercase text-[var(--color-knight)]">{f.t}</p>
            <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">{f.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
