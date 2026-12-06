import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { calculatorPath, SCORE_RULES } from "@/lib/score-rules";

import { ScoreCalculator } from "./score-calculator";

export const metadata: Metadata = {
  title: "MBA Entrance Exam Score Calculator - MAH-CET, CAT, MAT, ATMA, UG BMS CET | Percentile Lab",
  description:
    "Free score calculator for MAH-CET, CAT, MAT, ATMA and UG BMS CET. Enter your correct and wrong answers to get your raw score using each exam's real marking scheme.",
  alternates: { canonical: "/tools/score-calculator" },
};

export default async function ScoreCalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  const { exam } = await searchParams;
  // /tools/score-calculator?exam=cat is now the CAT calculator's own page.
  if (exam && SCORE_RULES.some((r) => r.slug === exam)) redirect(calculatorPath(exam));

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 [&>*]:max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">
        Free tool
      </p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">
        MBA entrance exam score calculator
      </h1>
      <p className="mt-3 text-brand-ink/70">
        Work out your raw score for MAH-CET, CAT, MAT, ATMA or UG BMS CET using
        the exam&apos;s real marking scheme - including negative marking where it
        applies.
      </p>

      <div className="mt-8">
        <ScoreCalculator initialSlug={exam} />
      </div>

      <p className="mt-6 text-sm text-brand-ink/70">
        Pages for each exam:{" "}
        {SCORE_RULES.map((r, i) => (
          <span key={r.slug}>
            {i > 0 && " · "}
            <Link href={calculatorPath(r.slug)} className="font-semibold text-brand-navy hover:text-brand-gold">
              {r.slug === "mah-cet" ? "MBA CET" : r.name}
            </Link>
          </span>
        ))}
        {" · "}
        <Link href="/tools/percentile-calculator" className="font-semibold text-brand-navy hover:text-brand-gold">
          Percentile calculator
        </Link>
      </p>
    </div>
  );
}
