"use client";

import { useState } from "react";

const inputClass =
  "mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy";

function parsePositive(value: string) {
  const n = Number(value.replace(/,/g, "").trim());
  return value.trim() !== "" && Number.isFinite(n) && n > 0 ? n : NaN;
}

// Percentile from rank, and the rank a target percentile needs. This is the
// standard formula - the share of candidates ranked below you. The official
// percentile on a score card may be normalised across exam slots, so it can
// differ a little.
export function PercentileCalculator({ examName }: { examName?: string }) {
  const [mode, setMode] = useState<"rank" | "target">("rank");
  const [total, setTotal] = useState("");
  const [rank, setRank] = useState("");
  const [target, setTarget] = useState("");

  const n = parsePositive(total);
  const r = parsePositive(rank);
  const t = Number(target);

  let result: React.ReactNode = null;
  if (mode === "rank" && Number.isFinite(n) && Number.isFinite(r)) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || r > n) {
      result = <p className="text-sm text-red-700">Rank must be a whole number no larger than the number of candidates.</p>;
    } else {
      const pct = ((n - r) / n) * 100;
      result = (
        <>
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">Your percentile</p>
          <p className="mt-1 text-3xl font-bold text-brand-navy">{pct.toFixed(2)}</p>
          <p className="mt-2 text-sm text-brand-ink/70">
            {(n - r).toLocaleString("en-IN")} of {n.toLocaleString("en-IN")} candidates ranked below you.
          </p>
        </>
      );
    }
  } else if (mode === "target" && Number.isFinite(n) && target.trim() !== "") {
    if (!Number.isInteger(n) || !(t >= 0 && t < 100)) {
      result = <p className="text-sm text-red-700">Enter a whole number of candidates and a target between 0 and 99.99.</p>;
    } else {
      const maxRank = Math.max(1, Math.floor(n * (1 - t / 100)));
      result = (
        <>
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">You need to rank</p>
          <p className="mt-1 text-3xl font-bold text-brand-navy">{maxRank.toLocaleString("en-IN")} or better</p>
          <p className="mt-2 text-sm text-brand-ink/70">
            to reach the {t} percentile among {n.toLocaleString("en-IN")} candidates.
          </p>
        </>
      );
    }
  }

  const tab = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      active ? "bg-brand-navy text-white" : "bg-brand-cream text-brand-ink/70 hover:bg-brand-navy/10"
    }`;

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Percentile calculator mode">
        <button type="button" role="tab" aria-selected={mode === "rank"} onClick={() => setMode("rank")} className={tab(mode === "rank")}>
          Percentile from rank
        </button>
        <button type="button" role="tab" aria-selected={mode === "target"} onClick={() => setMode("target")} className={tab(mode === "target")}>
          Rank for a target percentile
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pc-total" className="text-xs font-medium text-brand-ink/70">
            Total candidates{examName ? ` who took ${examName}` : ""}
          </label>
          <input id="pc-total" inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value)} className={inputClass} placeholder="e.g. 100000" />
        </div>
        {mode === "rank" ? (
          <div>
            <label htmlFor="pc-rank" className="text-xs font-medium text-brand-ink/70">
              Your rank
            </label>
            <input id="pc-rank" inputMode="numeric" value={rank} onChange={(e) => setRank(e.target.value)} className={inputClass} placeholder="e.g. 2500" />
          </div>
        ) : (
          <div>
            <label htmlFor="pc-target" className="text-xs font-medium text-brand-ink/70">
              Target percentile
            </label>
            <input id="pc-target" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} className={inputClass} placeholder="e.g. 99" />
          </div>
        )}
      </div>

      <div className="mt-5 rounded-xl bg-brand-cream p-5">
        {result ?? <p className="text-sm text-brand-ink/60">Enter the numbers above to see the result.</p>}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-brand-ink/60">
        Percentile = (candidates ranked below you ÷ total candidates) × 100. The percentile on your official score
        card is the one that counts; it can differ slightly if the exam normalises scores across slots.
      </p>
    </div>
  );
}
