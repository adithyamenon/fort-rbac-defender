import { createFileRoute, Link, Outlet, useMatches } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SCENARIOS } from "@/lib/rbac/scenarios";
import { getAll, type Status } from "@/lib/progress";

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Scenarios — RBAC Fort" },
      {
        name: "description",
        content:
          "Guided Kubernetes RBAC lessons. Each scenario gives a goal, lets you build the YAML, and checks your answer.",
      },
      { property: "og:title", content: "RBAC Fort — Scenarios" },
      {
        property: "og:description",
        content: "Guided Kubernetes RBAC lessons with a knight defending a fort.",
      },
    ],
  }),
  component: LearnLayout,
});

function LearnLayout() {
  const matches = useMatches();
  const isChild = matches.some((m) => m.routeId === "/learn/$id");
  if (isChild) return <Outlet />;
  return <LearnIndex />;
}

function LearnIndex() {
  const [done, setDone] = useState<Record<string, Status>>({});
  useEffect(() => {
    setDone(getAll());
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <p className="font-display text-[10px] uppercase text-[var(--color-knight)]">Scenarios</p>
        <h1 className="font-display text-lg mt-2">Pick a quest</h1>
        <p className="text-sm text-[var(--color-muted-foreground)] mt-2 max-w-2xl">
          Each scenario describes a real-world Kubernetes need. Build the smallest policy that
          satisfies it without breaching the fort.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SCENARIOS.map((s) => {
          const status = done[s.id];
          return (
            <Link
              key={s.id}
              to="/learn/$id"
              params={{ id: s.id }}
              className="pixel-border-sm bg-[var(--color-card)] p-5 hover:bg-[var(--color-muted)] transition-colors block"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-[10px] uppercase text-[var(--color-knight)]">
                  {s.difficulty}
                </span>
                {status && (
                  <span
                    className={`font-display text-[10px] uppercase ${
                      status === "exact"
                        ? "text-[var(--color-success)]"
                        : "text-[var(--color-caution)]"
                    }`}
                  >
                    {status === "exact" ? "★ perfect" : "✓ passed"}
                  </span>
                )}
              </div>
              <h2 className="font-display text-sm mt-3">{s.title}</h2>
              <p className="text-sm text-[var(--color-muted-foreground)] mt-2">{s.brief}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
