import { useMemo, useState } from "react";
import { parsePolicyYaml } from "@/lib/rbac/parseYaml";
import { evaluate } from "@/lib/rbac/risk";
import { Fort } from "@/components/Fort";
import { BreachList } from "@/components/BreachList";
import type { PolicyDraft } from "@/lib/rbac/types";

const PLACEHOLDER = `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
  namespace: default
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
`;

interface Props {
  onLoadIntoBuilder?: (policy: PolicyDraft) => void;
}

export function YamlAnalyzer({ onLoadIntoBuilder }: Props) {
  const [text, setText] = useState("");

  const result = useMemo(() => parsePolicyYaml(text), [text]);
  const report = useMemo(
    () => (result.ok && result.policy ? evaluate(result.policy) : null),
    [result],
  );

  return (
    <div className="grid lg:grid-cols-[1fr_400px] gap-6">
      <div className="pixel-border bg-[var(--color-parchment)] p-4 space-y-3 order-2 lg:order-1">
        <div className="flex items-center justify-between">
          <span className="font-display text-[10px] uppercase">Paste YAML</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setText(PLACEHOLDER)}
              className="font-display text-[9px] uppercase px-2 py-1 bg-[var(--color-stone)] text-[var(--color-parchment)]"
              style={{ borderRadius: 2 }}
            >
              Example
            </button>
            <button
              type="button"
              onClick={() => setText("")}
              className="font-display text-[9px] uppercase px-2 py-1 bg-[var(--color-muted)] text-[var(--color-foreground)]"
              style={{ borderRadius: 2 }}
            >
              Clear
            </button>
            {result.ok && result.policy && onLoadIntoBuilder && (
              <button
                type="button"
                onClick={() => onLoadIntoBuilder(result.policy!)}
                className="font-display text-[9px] uppercase px-2 py-1 bg-[var(--color-knight)] text-[var(--color-parchment)]"
                style={{ borderRadius: 2 }}
              >
                Load in builder
              </button>
            )}
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 20000))}
          placeholder={PLACEHOLDER}
          spellCheck={false}
          rows={18}
          className="w-full font-mono text-xs p-3 bg-[oklch(0.98_0.01_85)] outline-none resize-y"
          style={{ border: "2px solid var(--color-border)", borderRadius: 2 }}
        />

        {text.trim() && !result.ok && (
          <div
            className="font-mono text-xs p-2"
            style={{
              border: "2px solid var(--color-alert)",
              color: "var(--color-alert)",
              background: "oklch(0.98 0.04 30)",
              borderRadius: 2,
            }}
          >
            {result.error}
          </div>
        )}

        {result.ok && result.warnings && result.warnings.length > 0 && (
          <ul className="font-mono text-[11px] space-y-1 text-[var(--color-caution)]">
            {result.warnings.map((w, i) => (
              <li key={i}>⚠ {w}</li>
            ))}
          </ul>
        )}

        {result.ok && result.policy && (
          <div className="font-mono text-[11px] text-[var(--color-muted-foreground)]">
            Parsed <span className="text-[var(--color-foreground)]">{result.policy.kind}</span>{" "}
            <span className="text-[var(--color-foreground)]">{result.policy.name}</span>
            {result.policy.namespace ? ` in ${result.policy.namespace}` : ""} ·{" "}
            {result.policy.rules.length} rule
            {result.policy.rules.length === 1 ? "" : "s"}
          </div>
        )}
      </div>

      <div className="space-y-4 order-1 lg:order-2 lg:sticky lg:top-4 lg:self-start">
        {report ? (
          <>
            <Fort report={report} />
            <BreachList report={report} />
          </>
        ) : (
          <div className="pixel-border bg-[var(--color-parchment)] p-6 text-center">
            <p className="font-display text-[10px] uppercase mb-2">Fort awaits</p>
            <p className="text-xs text-[var(--color-muted-foreground)]">
              Paste a Role or ClusterRole YAML on the left and the fort will report in.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
