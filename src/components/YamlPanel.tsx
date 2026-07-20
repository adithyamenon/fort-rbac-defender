import { useMemo, useState } from "react";
import { policyToYaml, bindingStub } from "@/lib/rbac/yaml";
import type { PolicyDraft } from "@/lib/rbac/types";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function YamlPanel({ policy }: { policy: PolicyDraft }) {
  const [showBinding, setShowBinding] = useState(true);
  const yaml = useMemo(() => policyToYaml(policy), [policy]);
  const binding = useMemo(() => bindingStub(policy), [policy]);
  const full = showBinding ? `${yaml}---\n${binding}` : yaml;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      toast.success("YAML copied to clipboard");
    } catch {
      toast.error("Couldn't copy — your browser blocked clipboard access.");
    }
  };

  return (
    <div className="pixel-border bg-[var(--color-card)] p-4">
      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
        <span className="font-display text-[10px] uppercase">manifest.yaml</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowBinding((s) => !s)}
            className="text-[10px] font-display uppercase pixel-border-sm px-2 py-1 bg-[var(--color-parchment)] hover:bg-[var(--color-muted)]"
          >
            {showBinding ? "Hide binding" : "Show binding"}
          </button>
          <Button
            type="button"
            onClick={copy}
            size="sm"
            className="font-display text-[10px] uppercase"
          >
            Copy
          </Button>
        </div>
      </div>
      <pre className="font-mono text-xs leading-relaxed whitespace-pre overflow-x-auto p-3 bg-[var(--color-parchment)] pixel-border-sm">
        {full}
      </pre>
    </div>
  );
}
