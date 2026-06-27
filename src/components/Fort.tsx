import { useEffect, useState } from "react";
import fortImg from "@/assets/pixel/fort-intact.png";
import knightImg from "@/assets/pixel/knight-guard.png";
import goblin from "@/assets/pixel/goblin.png";
import fire from "@/assets/pixel/fire.png";
import type { RiskReport } from "@/lib/rbac/types";

const FORT_BY_LEVEL = {
  safe: fortImg,
  caution: fortImg,
  risky: fortImg,
  critical: fortImg,
} as const;

const KNIGHT_BY_LEVEL = {
  safe: knightImg,
  caution: knightImg,
  risky: knightImg,
  critical: knightImg,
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

  const showFire = report.breaches.some((b) => b.effect === "fire") || report.level === "critical";
  const showGoblin = report.breaches.some((b) => b.effect === "goblin" || b.effect === "gate") || report.level === "critical";

  const FORT_FILTER = {
    safe: "none",
    caution: "sepia(0.2) brightness(0.97)",
    risky: "sepia(0.45) saturate(1.1) brightness(0.85) contrast(1.05)",
    critical: "sepia(0.7) saturate(1.3) brightness(0.65) contrast(1.15) hue-rotate(-15deg)",
  } as const;

  const SMOKE_OPACITY = {
    safe: 0,
    caution: 0.15,
    risky: 0.35,
    critical: 0.55,
  } as const;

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
          className="pixel-img absolute inset-0 w-full h-full object-contain transition-all duration-300"
          style={{ filter: FORT_FILTER[report.level] }}
          width={512}
          height={512}
        />

        {/* smoke / danger haze overlay scales with risk */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none transition-opacity duration-300 mix-blend-multiply"
          style={{
            opacity: SMOKE_OPACITY[report.level],
            background:
              "radial-gradient(ellipse at 50% 40%, rgba(120,20,10,0.55) 0%, rgba(40,10,5,0.35) 45%, transparent 75%)",
          }}
        />

        {showFire && (
          <>
            <img
              src={fire}
              alt=""
              aria-hidden
              className="pixel-img flicker absolute top-[10%] left-[18%] w-[22%] h-[22%] object-contain"
              width={512}
              height={512}
            />
            <img
              src={fire}
              alt=""
              aria-hidden
              className="pixel-img flicker absolute top-[6%] right-[20%] w-[26%] h-[26%] object-contain"
              width={512}
              height={512}
              style={{ animationDelay: "0.2s" }}
            />
          </>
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
          className="pixel-img absolute bottom-[2%] right-[28%] w-[26%] h-[34%] object-contain transition-all duration-300"
          style={{
            transform: report.level === "critical" ? "rotate(75deg) translateY(8%)" : report.level === "risky" ? "rotate(-8deg)" : "none",
            filter: report.level === "critical" ? "grayscale(0.6) brightness(0.7)" : "none",
          }}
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
