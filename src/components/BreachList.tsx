import type { RiskReport } from "@/lib/rbac/types";

const ICON: Record<string, string> = {
  shake: "·",
  crack: "▲",
  fire: "▼",
  goblin: "✦",
  gate: "✕",
  down: "☠",
};

export function BreachList({ report }: { report: RiskReport }) {
  if (report.breaches.length === 0) {
    return (
      <div className="pixel-border-sm bg-[var(--color-card)] p-4">
        <p className="font-display text-[10px] uppercase text-[var(--color-success)]">
          No breaches detected
        </p>
        <p className="text-sm mt-2 text-[var(--color-muted-foreground)]">
          Your rules grant exactly what's needed and nothing more. The knight tips their helm.
        </p>
      </div>
    );
  }

  return (
    <div className="pixel-border-sm bg-[var(--color-card)] p-4">
      <p className="font-display text-[10px] uppercase mb-3">
        Breaches ({report.breaches.length})
      </p>
      <ul className="space-y-3">
        {report.breaches.map((b, i) => (
          <li key={`${b.id}-${i}`} className="flex gap-3">
            <span
              aria-hidden
              className="font-mono text-lg leading-none text-[var(--color-alert)] mt-0.5"
            >
              {ICON[b.effect] ?? "!"}
            </span>
            <div>
              <p className="font-display text-[10px] uppercase">{b.title}</p>
              <p className="text-sm text-[var(--color-muted-foreground)] mt-1">{b.why}</p>
              {b.ruleIndex !== undefined && (
                <p className="text-xs text-[var(--color-muted-foreground)] mt-1 font-mono">
                  rule #{b.ruleIndex + 1}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
