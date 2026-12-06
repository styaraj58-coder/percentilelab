import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { calculatorPath, SCORE_RULES } from "@/lib/score-rules";
import { exams } from "@/lib/exam-data";

import { PercentileCalculator } from "../score-calculator/percentile-calculator";

const title = "MBA Percentile Calculator: Percentile from Rank";
const description =
  "Free MBA percentile calculator: enter your rank and the number of candidates to get your percentile, or find the rank you need for a target percentile. For MBA CET, CAT, MAT and ATMA.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/percentile-calculator" },
  openGraph: { type: "website", title, description },
};

const faqs = [
  {
    question: "How do I calculate my percentile from my rank?",
    answer:
      "Percentile = (number of candidates ranked below you / total candidates) x 100. If your rank is 2,500 among 100,000 candidates, 97,500 candidates are below you, so your percentile is 97.5.",
  },
  {
    question: "Can I find my percentile from my marks?",
    answer:
      "Not exactly. A percentile depends on how every other candidate scored, so the same marks can give different percentiles in different years. After the result you get the official percentile on your score card. Before that, a timed mock on Percentile Lab shows where you stand among real test-takers.",
  },
  {
    question: "Why is my official percentile different from this calculator?",
    answer:
      "Some exams normalise scores across exam slots before working out percentiles, and ties in rank also matter. The percentile on your official score card is the one colleges use.",
  },
];

export default function PercentileCalculatorPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 [&>*]:max-w-3xl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Free tool</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">MBA percentile calculator</h1>
      <p className="mt-3 text-brand-ink/70">
        Turn your rank into a percentile, or find the rank you need for a target percentile. Works for any exam where
        you know the number of candidates.
      </p>

      <div className="mt-8">
        <PercentileCalculator />
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-brand-navy">Start from your marks instead</h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-ink/80">
          First work out your raw score with the marking scheme of your exam, then compare it with mock results and past
          cutoffs.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {SCORE_RULES.map((rule) => (
            <Link
              key={rule.slug}
              href={calculatorPath(rule.slug)}
              className="rounded-md border border-brand-navy/20 px-4 py-2 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-cream"
            >
              {exams.find((e) => e.slug === rule.slug)?.slug === "mah-cet" ? "MBA CET" : (exams.find((e) => e.slug === rule.slug)?.shortName ?? rule.name)} score calculator
            </Link>
          ))}
        </div>
        <p className="mt-4 text-sm text-brand-ink/70">
          Read{" "}
          <Link href="/blog/mba-cet-percentile-vs-marks-how-percentile-is-calculated" className="font-semibold text-brand-navy underline hover:text-brand-gold">
            MBA CET percentile vs marks
          </Link>{" "}
          or see what past years needed in{" "}
          <Link href="/blog/mba-cet-cutoff-jbims-sydenham-pumba-percentile-needed" className="font-semibold text-brand-navy underline hover:text-brand-gold">
            MBA CET cutoffs for JBIMS, Sydenham and PUMBA
          </Link>
          .
        </p>
      </section>

      <section className="mt-12 rounded-2xl bg-brand-navy p-6 text-white sm:p-8">
        <h2 className="text-xl font-bold">Get a real percentile before the exam</h2>
        <p className="mt-2 text-sm text-white/75">
          Take a timed mock on Percentile Lab and see your percentile against other students, with a section-wise report.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/sample-test" className="rounded-md bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light">
            Try 10 free questions
          </Link>
          <Link href="/sample-report" className="rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
            See a sample report
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-brand-navy">Percentile calculator FAQs</h2>
        <div className="mt-5 divide-y divide-black/10 rounded-2xl border border-black/10 bg-white">
          {faqs.map((faq) => (
            <details key={faq.question} className="group px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-brand-navy">
                {faq.question}
                <span className="text-xl leading-none text-brand-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-brand-ink/75">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
