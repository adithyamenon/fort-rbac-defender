import { useEffect, useState } from "react";
import fortIntact from "@/assets/pixel/fort-intact.png";
import fortCracked from "@/assets/pixel/fort-cracked.png";
import fortBreached from "@/assets/pixel/fort-breached.png";
import fortOverrun from "@/assets/pixel/fort-overrun.png";
import knightGuard from "@/assets/pixel/knight-guard.png";
import knightWorried from "@/assets/pixel/knight-worried.png";
import knightPanicked from "@/assets/pixel/knight-panicked.png";
import knightDefeated from "@/assets/pixel/knight-defeated.png";
import goblin from "@/assets/pixel/goblin.png";
import fire from "@/assets/pixel/fire.png";
import type { RiskReport } from "@/lib/rbac/types";

const FORT_BY_LEVEL = {
  safe: fortIntact,
  caution: fortCracked,
  risky: fortBreached,
  critical: fortOverrun,
} as const;

const KNIGHT_BY_LEVEL = {
  safe: knightGuard,
  caution: knightWorried,
  risky: knightPanicked,
  critical: knightDefeated,
} as const;

const LEVEL_LABEL = {
  safe: "All quiet on the battlements",
  caution: "Cracks appearing in the walls",
  risky: "The gate has been breached",
  critical: "The fort has fallen",
} as const;

const LEVEL_COLOR = {
  safe: "text-[var(--color-success)]",
  caution: "text-[var(--color-caution)]",
  risky: "text-[var(--color-alert)]",
  critical: "text-[var(--color-alert)]",
} as const;

export function Fort({ report }: { report: RiskReport }) {
  const [shakeKey, setShakeKey] = useState(0);
  useEffect(() => {
    setShakeKey((k) => k + 1);
  }, [report.level, report.breaches.length]);

  const showFire = report.breaches.some((b) => b.effect === "fire");
  const showGoblin = report.breaches.some((b) => b.effect === "goblin" || b.effect === "gate");

  return (
    <div className="pixel-border bg-[var(--color-parchment)] p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="font-display text-[10px] uppercase">Fort status</span>
        <span className={`font-display text-[10px] uppercase ${LEVEL_COLOR[report.level]}`}>
          {report.level} · {report.score}
        </span>
      </div>

      <div
        key={shakeKey}
        className={`relative aspect-square w-full max-w-[420px] mx-auto ${report.breaches.length > 0 ? "shake" : ""}`}
      >
        <img
          src={FORT_BY_LEVEL[report.level]}
          alt="Fort"
          className="pixel-img absolute inset-0 w-full h-full object-contain"
          width={512}
          height={512}
        />

        {showFire && (
          <img
            src={fire}
            alt=""
            aria-hidden
            className="pixel-img flicker absolute top-[8%] left-[35%] w-[30%] h-[30%] object-contain"
            width={512}
            height={512}
          />
        )}

        {showGoblin && (
          <img
            src={goblin}
            alt=""
            aria-hidden
            className="pixel-img absolute bottom-[2%] left-[10%] w-[22%] h-[22%] object-contain"
            width={512}
            height={512}
          />
        )}
        {report.level === "critical" && (
          <img
            src={goblin}
            alt=""
            aria-hidden
            className="pixel-img absolute bottom-[2%] right-[10%] w-[22%] h-[22%] object-contain -scale-x-100"
            width={512}
            height={512}
          />
        )}

        <img
          src={KNIGHT_BY_LEVEL[report.level]}
          alt="Knight"
          className="pixel-img absolute bottom-[2%] right-[28%] w-[26%] h-[34%] object-contain"
          width={512}
          height={512}
        />
      </div>

      <p className="font-display text-[10px] uppercase text-center mt-3 text-[var(--color-foreground)]">
        {LEVEL_LABEL[report.level]}
      </p>
    </div>
  );
}
