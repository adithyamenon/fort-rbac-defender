import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { RuleBuilder } from "@/components/RuleBuilder";
import { YamlPanel } from "@/components/YamlPanel";
import { Fort } from "@/components/Fort";
import { BreachList } from "@/components/BreachList";
import { evaluate } from "@/lib/rbac/risk";
import { findScenario, type Scenario } from "@/lib/rbac/scenarios";
import { checkAnswer, type CheckResult } from "@/lib/rbac/check";
import { setStatus } from "@/lib/progress";
import type { PolicyDraft } from "@/lib/rbac/types";
import { policyToYaml } from "@/lib/rbac/yaml";

export const Route = createFileRoute("/learn/$id")({
  head: ({ params }) => {
    const s = findScenario(params.id);
    const title = s ? `${s.title} — RBAC Fort` : "Scenario — RBAC Fort";
    const desc = s?.goal ?? "Build the Kubernetes RBAC policy for this scenario.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  loader: ({ params }) => {
    const s = findScenario(params.id);
    if (!s) throw notFound();
    return { scenario: s };
  },
  component: ScenarioPage,
  notFoundComponent: () => (
    <div className="max-w-md mx-auto p-12 text-center">
      <p className="font-display text-sm uppercase">Scenario not found.</p>
      <Link
        to="/learn"
        className="font-display text-xs uppercase text-[var(--color-knight)] mt-4 inline-block"
      >
        ← Back to scenarios
      </Link>
    </div>
  ),
});

function ScenarioPage() {
  // TanStack Router's generated route tree doesn't thread this loader's return
  // type through `.update()` correctly in the current package versions, so
  // `useLoaderData()` resolves to `undefined` here even though the loader
  // always returns `{ scenario }` (or throws `notFound()` first). Assert the
  // known shape rather than losing type safety on the rest of this component.
  const { scenario } = Route.useLoaderData() as { scenario: Scenario };
  const [policy, setPolicy] = useState<PolicyDraft>(scenario.starter);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(0);

  useEffect(() => {
    setPolicy(scenario.starter);
    setResult(null);
    setShowAnswer(false);
    setShowHint(0);
  }, [scenario.id, scenario.starter]);

  const report = useMemo(() => evaluate(policy), [policy]);

  const check = () => {
    const r = checkAnswer(policy, scenario.expected);
    setResult(r);
    if (r.kind === "exact" || r.kind === "overbroad") {
      setStatus(scenario.id, r.kind);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/learn" className="font-display text-[10px] uppercase text-[var(--color-knight)]">
        ← All scenarios
      </Link>

      <div className="mt-3 pixel-border bg-[var(--color-card)] p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="font-display text-[10px] uppercase text-[var(--color-knight)]">
            {scenario.difficulty}
          </span>
        </div>
        <h1 className="font-display text-lg mt-2">{scenario.title}</h1>
        <p className="text-sm text-[var(--color-muted-foreground)] mt-2">{scenario.brief}</p>
        <div className="mt-4 pixel-border-sm bg-[var(--color-parchment)] p-3">
          <p className="font-display text-[10px] uppercase mb-1">Goal</p>
          <p className="text-sm">{scenario.goal}</p>
        </div>
      </div>

      <div className="mt-6 grid lg:grid-cols-[1fr_400px] gap-6">
        <div className="space-y-6 order-2 lg:order-1">
          <RuleBuilder policy={policy} onChange={setPolicy} />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={check}
              className="pixel-border-sm bg-[var(--color-knight)] text-[var(--color-primary-foreground)] px-4 py-2 font-display text-xs uppercase"
            >
              Check answer
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => Math.min(h + 1, scenario.hints.length))}
              className="pixel-border-sm bg-[var(--color-parchment)] px-4 py-2 font-display text-xs uppercase"
            >
              Hint ({showHint}/{scenario.hints.length})
            </button>
            <button
              type="button"
              onClick={() => setShowAnswer((s) => !s)}
              className="pixel-border-sm bg-[var(--color-parchment)] px-4 py-2 font-display text-xs uppercase"
            >
              {showAnswer ? "Hide answer" : "Reveal answer"}
            </button>
          </div>

          {showHint > 0 && (
            <div className="pixel-border-sm bg-[var(--color-card)] p-4 space-y-2">
              {scenario.hints.slice(0, showHint).map((h: string, i: number) => (
                <p key={i} className="text-sm">
                  <span className="font-display text-[10px] uppercase text-[var(--color-knight)] mr-2">
                    Hint {i + 1}
                  </span>
                  {h}
                </p>
              ))}
            </div>
          )}

          {result && (
            <div
              className={`pixel-border-sm p-4 ${
                result.kind === "exact"
                  ? "bg-[var(--color-card)]"
                  : result.kind === "overbroad"
                    ? "bg-[var(--color-card)]"
                    : "bg-[var(--color-card)]"
              }`}
            >
              <p
                className={`font-display text-[10px] uppercase ${
                  result.kind === "exact"
                    ? "text-[var(--color-success)]"
                    : result.kind === "overbroad"
                      ? "text-[var(--color-caution)]"
                      : "text-[var(--color-alert)]"
                }`}
              >
                {result.kind === "exact"
                  ? "★ Perfect"
                  : result.kind === "overbroad"
                    ? "Works — but over-broad"
                    : "Not quite"}
              </p>
              <p className="text-sm mt-1">{result.message}</p>
            </div>
          )}

          {showAnswer && (
            <div className="pixel-border-sm bg-[var(--color-card)] p-4">
              <p className="font-display text-[10px] uppercase mb-2">Reference solution</p>
              <pre className="font-mono text-xs whitespace-pre overflow-x-auto p-3 bg-[var(--color-parchment)] pixel-border-sm">
                {policyToYaml(scenario.expected)}
              </pre>
            </div>
          )}

          <YamlPanel policy={policy} />
        </div>

        <div className="space-y-4 order-1 lg:order-2 lg:sticky lg:top-4 lg:self-start">
          <Fort report={report} />
          <BreachList report={report} />
        </div>
      </div>
    </div>
  );
}
