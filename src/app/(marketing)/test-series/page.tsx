import type { Metadata } from "next";
import Link from "next/link";

import { examDisplayName, exams } from "@/lib/exam-data";
import { formatPrice, testSeries } from "@/lib/plans";
import { EXAM_TARGET_EXAM } from "@/lib/site";
import { getPublishedTests, summariseTests } from "@/lib/tests-data";

export const metadata: Metadata = {
  title: "Test Series for MBA CET, CAT, MAT, ATMA and UG BMS CET | Percentile Lab",
  description:
    "Choose your exam's test series: full-length mocks and sectional tests listed by name, with percentile, section-wise and time-per-question analysis.",
  alternates: { canonical: "/test-series" },
};

export default async function TestSeriesIndexPage() {
  const tests = await getPublishedTests();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Test series</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">Pick your exam&apos;s test series</h1>
      <p className="mt-3 max-w-2xl text-brand-ink/70">
        {testSeries.tagline} {formatPrice(testSeries.price)}. Each page lists
        every test by name, so you know exactly what you get before you
        register.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {exams.map((exam) => {
          const name = examDisplayName(exam);
          const summary = summariseTests(tests, EXAM_TARGET_EXAM[exam.slug]);
          return (
            <Link
              key={exam.slug}
              href={`/test-series/${exam.slug}`}
              className="flex flex-col rounded-2xl border border-black/10 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{exam.shortName}</p>
              <h2 className="mt-1 text-lg font-semibold text-brand-navy">{name} Test Series</h2>
              <p className="mt-3 text-sm text-brand-ink/75">
                {summary.total > 0
                  ? `${summary.fullLength} full-length ${summary.fullLength === 1 ? "mock" : "mocks"} · ${summary.sectional} sectional`
                  : "Tests are being added"}
              </p>
              <span className="mt-auto pt-5 text-sm font-semibold text-brand-navy">View test series →</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
