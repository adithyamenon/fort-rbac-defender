import { useEffect, useState } from "react";
import fortImg from "@/assets/pixel/fort-intact.png";
import knightImg from "@/assets/pixel/knight-guard.png";
import goblin from "@/assets/pixel/goblin.png";
import fire from "@/assets/pixel/fire.png";
import smoke from "@/assets/pixel/smoke.png";
import sceneBg from "@/assets/pixel/scene-bg.png";
import type { RiskReport } from "@/lib/rbac/types";

const LEVEL_LABEL = {
  safe: "All quiet on the battlements",
  caution: "Cracks appearing in the walls",
  risky: "The gate has been breached",
  critical: "The fort has fallen",
} as const;

const LEVEL_BADGE = {
  safe: "bg-[var(--color-success)] text-[var(--color-parchment)]",
  caution: "bg-[var(--color-caution)] text-[var(--color-foreground)]",
  risky: "bg-[var(--color-alert)] text-[var(--color-parchment)]",
  critical: "bg-[var(--color-alert)] text-[var(--color-parchment)]",
} as const;

const HP_BY_LEVEL = { safe: 100, caution: 70, risky: 35, critical: 8 } as const;
const HP_COLOR = {
  safe: "var(--color-success)",
  caution: "var(--color-caution)",
  risky: "var(--color-alert)",
  critical: "var(--color-alert)",
} as const;

const FORT_FILTER = {
  safe: "none",
  caution: "brightness(0.96) saturate(0.95)",
  risky: "brightness(0.78) saturate(0.85) contrast(1.05)",
  critical: "brightness(0.55) saturate(0.6) contrast(1.1) hue-rotate(-10deg)",
} as const;

const SKY_TINT = {
  safe: "transparent",
  caution: "rgba(120, 60, 20, 0.12)",
  risky: "rgba(140, 30, 15, 0.28)",
  critical: "rgba(90, 10, 5, 0.5)",
} as const;

export function Fort({ report }: { report: RiskReport }) {
  const [shakeKey, setShakeKey] = useState(0);
  useEffect(() => {
    setShakeKey((k) => k + 1);
  }, [report.level, report.breaches.length]);

  const showFire = report.breaches.some((b) => b.effect === "fire") || report.level === "critical";
  const showGoblin =
    report.breaches.some((b) => b.effect === "goblin" || b.effect === "gate") || report.level === "critical";
  const showSmoke = report.level === "risky" || report.level === "critical";
  const hp = HP_BY_LEVEL[report.level];

  return (
    <div className="pixel-border bg-[var(--color-parchment)] p-3">
      {/* Header HUD */}
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="font-display text-[10px] uppercase tracking-wider">Fort Status</span>
        <span
          className={`font-display text-[9px] uppercase px-2 py-1 ${LEVEL_BADGE[report.level]}`}
          style={{ borderRadius: 2 }}
        >
          {report.level} · {report.score}
        </span>
      </div>

      {/* HP bar */}
      <div className="mb-3 px-1">
        <div className="flex items-center justify-between mb-1">
          <span className="font-display text-[8px] uppercase opacity-70">Integrity</span>
          <span className="font-mono text-[10px]">{hp}/100</span>
        </div>
        <div
          className="h-3 w-full bg-[oklch(0.25_0.02_60)] relative overflow-hidden"
          style={{ border: "2px solid var(--color-border)", borderRadius: 2 }}
        >
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${hp}%`, backgroundColor: HP_COLOR[report.level] }}
          />
        </div>
      </div>

      {/* Diorama scene */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          aspectRatio: "4 / 3",
          border: "3px solid var(--color-border)",
          borderRadius: 2,
          backgroundColor: "oklch(0.2 0.04 270)",
        }}
      >
        {/* Sky / parallax background */}
        <img
          src={sceneBg}
          alt=""
          aria-hidden
          className="pixel-img absolute inset-0 w-full h-full object-cover"
        />

        {/* Mood tint over sky */}
        <div
          aria-hidden
          className="absolute inset-0 transition-colors duration-500 mix-blend-multiply pointer-events-none"
          style={{ backgroundColor: SKY_TINT[report.level] }}
        />

        {/* Vignette for depth */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 50% 55%, transparent 50%, rgba(0,0,0,0.45) 100%)",
          }}
        />

        {/* Shake container for fort + foreground actors */}
        <div
          key={shakeKey}
          className={`absolute inset-0 ${report.breaches.length > 0 ? "shake" : ""}`}
        >
          {/* Fort */}
          <img
            src={fortImg}
            alt="Fort"
            className="pixel-img absolute object-contain transition-[filter] duration-500"
            style={{
              left: "8%",
              right: "8%",
              top: "8%",
              bottom: "12%",
              width: "84%",
              height: "80%",
              filter: FORT_FILTER[report.level],
            }}
            width={1024}
            height={1024}
          />

          {/* Smoke plumes */}
          {showSmoke && (
            <>
              <img
                src={smoke}
                alt=""
                aria-hidden
                className="pixel-img smoke-rise absolute"
                style={{ left: "22%", top: "-2%", width: "26%", opacity: 0.85 }}
                width={512}
                height={768}
              />
              <img
                src={smoke}
                alt=""
                aria-hidden
                className="pixel-img smoke-rise absolute"
                style={{
                  right: "20%",
                  top: "0%",
                  width: "22%",
                  opacity: 0.7,
                  animationDelay: "1.5s",
                }}
                width={512}
                height={768}
              />
            </>
          )}

          {/* Fires on battlements */}
          {showFire && (
            <>
              <img
                src={fire}
                alt=""
                aria-hidden
                className="pixel-img flicker absolute"
                style={{ left: "22%", top: "18%", width: "12%" }}
                width={512}
                height={512}
              />
              <img
                src={fire}
                alt=""
                aria-hidden
                className="pixel-img flicker absolute"
                style={{ right: "22%", top: "18%", width: "14%", animationDelay: "0.2s" }}
                width={512}
                height={512}
              />
              {report.level === "critical" && (
                <img
                  src={fire}
                  alt=""
                  aria-hidden
                  className="pixel-img flicker absolute"
                  style={{ left: "44%", top: "10%", width: "14%", animationDelay: "0.4s" }}
                  width={512}
                  height={512}
                />
              )}
            </>
          )}

          {/* Knight standing in front of the gate */}
          <img
            src={knightImg}
            alt="Knight defender"
            className={`pixel-img absolute object-contain transition-all duration-500 ${
              report.level === "safe" || report.level === "caution" ? "knight-bob" : ""
            }`}
            style={{
              left: "50%",
              bottom: "4%",
              width: "20%",
              height: "42%",
              transform:
                report.level === "critical"
                  ? "translateX(-50%) rotate(78deg) translateY(10%)"
                  : report.level === "risky"
                  ? "translateX(-50%) rotate(-6deg)"
                  : "translateX(-50%)",
              transformOrigin: "bottom center",
              filter:
                report.level === "critical"
                  ? "grayscale(0.6) brightness(0.6)"
                  : report.level === "risky"
                  ? "brightness(0.9)"
                  : "none",
              zIndex: 5,
            }}
            width={768}
            height={1024}
          />

          {/* Goblins charging from sides */}
          {showGoblin && (
            <>
              <img
                src={goblin}
                alt=""
                aria-hidden
                className="pixel-img absolute"
                style={{ left: "6%", bottom: "5%", width: "14%" }}
                width={512}
                height={512}
              />
              {report.level === "critical" && (
                <img
                  src={goblin}
                  alt=""
                  aria-hidden
                  className="pixel-img absolute"
                  style={{
                    right: "6%",
                    bottom: "5%",
                    width: "14%",
                    transform: "scaleX(-1)",
                  }}
                  width={512}
                  height={512}
                />
              )}
            </>
          )}
        </div>

        {/* Foreground ground shadow */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[12%] pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.5), transparent)",
          }}
        />
      </div>

      <p className="font-display text-[10px] uppercase text-center mt-3 tracking-wider text-[var(--color-foreground)]">
        {LEVEL_LABEL[report.level]}
      </p>
    </div>
  );
}
