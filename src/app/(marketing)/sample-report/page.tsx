import type { Metadata } from "next";
import Link from "next/link";

import { RecommendedAction, SectionPerformance, WeakTopics } from "@/components/attempt-report-parts";
import { JsonLd } from "@/components/json-ld";
import { MathText } from "@/components/math-text";
import { PERCENTILE_PROVISIONAL_BELOW } from "@/lib/attempt-report";
import { formatMarks } from "@/lib/marking";
import { getSampleReport } from "@/lib/sample-report";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sample Mock Test Analysis Report | Percentile Lab",
  description:
    "See the analysis you get after a full-length MBA CET mock: section-wise score, weak topics, time per question, recommended actions and written solutions.",
  alternates: { canonical: "/sample-report" },
};

function minutes(seconds: number) {
  return Math.round(seconds / 60);
}

export default async function SampleReportPage() {
  const { test, report, reviewQuestions, slowestWrong, pacing } = await getSampleReport();
  const attempted = report.allQuestions.length - report.unattemptedCount;

  const overview = [
    { label: "Score", value: `${formatMarks(report.score)} / ${report.totalMarks}` },
    { label: "Accuracy", value: `${report.accuracy}%` },
    { label: "Attempted", value: `${attempted} / ${report.allQuestions.length}` },
    { label: "Time used", value: `${minutes(report.totalSeconds)} of ${test.durationMinutes} min` },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Mock tests", item: `${SITE_URL}/tests` },
            { "@type": "ListItem", position: 3, name: "Sample report", item: `${SITE_URL}/sample-report` },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-brand-ink/50">
        <Link href="/" className="hover:text-brand-navy">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/tests" className="hover:text-brand-navy">Mock tests</Link>
        <span className="mx-2">/</span>
        <span className="text-brand-ink/70">Sample report</span>
      </nav>

      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-brand-gold">Sample report</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">What you get after a full-length mock</h1>
      <p className="mt-3 max-w-2xl text-brand-ink/70">
        This is the report a student sees the moment they submit a mock - the
        same layout, the same calculations and the same written solutions.
      </p>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-brand-ink/80">
        <span className="font-semibold text-brand-navy">About this sample: </span>
        the questions, solutions and analysis rules are real, from{" "}
        <span className="font-semibold">{test.title}</span> ({test.questionCount} questions,{" "}
        {test.durationMinutes} minutes). The answers are a demonstration attempt
        generated to show the report - not a real student&apos;s result.
      </div>

      {/* Overview */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {overview.map((item) => (
          <div key={item.label} className="rounded-xl border border-black/5 bg-white p-4 sm:p-5">
            <p className="text-xs uppercase tracking-wide text-brand-ink/50">{item.label}</p>
            <p className="mt-1 text-lg font-bold text-brand-navy sm:text-2xl">{item.value}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-xl border border-black/5 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-gold">Your percentile</h2>
        <p className="mt-2 text-sm text-brand-ink/80">
          In a real report this box shows your percentile: the share of
          students on the same test who scored below you. Each student counts
          once, at their best attempt, and next to it we show how many students
          that is. If you retake a test, your highest percentile is the one
          that counts. While a test has fewer than{" "}
          {PERCENTILE_PROVISIONAL_BELOW} students, the percentile is marked
          provisional, because a small group can move it a lot.
        </p>
      </section>

      <RecommendedAction recommendations={report.recommendations} />
      <SectionPerformance sections={report.sectionStats} showTime />
      <WeakTopics topics={report.weakTopics} />

      {/* Pacing */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold text-brand-navy">Where the time went</h2>
        <p className="mt-1 text-sm text-brand-ink/60">
          Average {Math.round(report.avgTime)}s per question - {pacing.correct}s on
          questions answered correctly, {pacing.incorrect}s on questions answered wrongly.
        </p>
        {slowestWrong.length > 0 && (
          <div className="mt-4 overflow-x-auto rounded-xl border border-black/5 bg-white">
            <table className="w-full text-left text-sm">
              <caption className="px-5 pt-4 text-left text-xs font-semibold uppercase tracking-wide text-brand-ink/50">
                Longest time spent on a wrong answer
              </caption>
              <thead className="border-b border-black/5 bg-brand-cream/60 text-xs uppercase tracking-wide text-brand-ink/50">
                <tr>
                  <th className="px-5 py-3 font-medium">Question</th>
                  <th className="px-5 py-3 font-medium">Section</th>
                  <th className="px-5 py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {slowestWrong.map((row) => (
                  <tr key={row.id} className="border-b border-black/5 last:border-0">
                    <td className="px-5 py-3 font-medium text-brand-navy">Q{row.index + 1}</td>
                    <td className="px-5 py-3 text-brand-ink/70">{row.sectionName}</td>
                    <td className="px-5 py-3 text-red-700">{row.seconds}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-2xl font-bold text-green-700">{report.correctRows.length}</p>
            <p className="text-brand-ink/60">Correct</p>
          </div>
          <div className="rounded-xl bg-red-50 p-4">
            <p className="text-2xl font-bold text-red-700">{report.incorrectRows.length}</p>
            <p className="text-brand-ink/60">Incorrect</p>
          </div>
          <div className="rounded-xl bg-black/5 p-4">
            <p className="text-2xl font-bold text-brand-ink/70">{report.notAttemptedRows.length}</p>
            <p className="text-brand-ink/60">Not attempted</p>
          </div>
        </div>
      </section>

      {/* Answer review */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold text-brand-navy">Answer review</h2>
        <p className="mt-1 text-sm text-brand-ink/60">
          {reviewQuestions.length} of the {test.questionCount} questions, as they appear in the
          review. A real report covers every question, with a difficulty % from
          everyone who answered it.
        </p>
        <div className="mt-4 space-y-4">
          {reviewQuestions.map((question) => {
            const isSkipped = !question.selectedOptionId;
            const correctOption = question.options.find((o) => o.isCorrect);
            const isCorrect = !isSkipped && question.selectedOptionId === correctOption?.id;
            return (
              <div key={question.id} className="rounded-xl border border-black/5 bg-white p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="text-sm font-medium text-brand-ink">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-ink/50">
                      {question.sectionName}
                    </p>
                    <span>Q{question.number}. </span>
                    <MathText text={question.text} />
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isSkipped
                          ? "bg-black/5 text-brand-ink/50"
                          : isCorrect
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {isSkipped ? "Skipped" : isCorrect ? "Correct" : "Incorrect"}
                    </span>
                    <span className="text-xs text-brand-ink/50">Time: {question.seconds}s</span>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {question.options.map((option, oIndex) => {
                    const isSelected = question.selectedOptionId === option.id;
                    return (
                      <div
                        key={option.id}
                        className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${
                          option.isCorrect
                            ? "border-green-300 bg-green-50"
                            : isSelected
                              ? "border-red-300 bg-red-50"
                              : "border-black/10"
                        }`}
                      >
                        <span className="text-brand-ink/50">{String.fromCharCode(65 + oIndex)}.</span>
                        <span className="flex-1">
                          <MathText text={option.text} />
                        </span>
                        {option.isCorrect && (
                          <span className="ml-auto text-xs font-semibold text-green-700">Correct answer</span>
                        )}
                        {isSelected && !option.isCorrect && (
                          <span className="ml-auto text-xs font-semibold text-red-700">Answer chosen</span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 rounded-md bg-brand-cream p-3 text-sm text-brand-ink/80">
                  <span className="font-semibold text-brand-navy">Explanation: </span>
                  <MathText text={question.explanation} />
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-14 rounded-2xl bg-brand-navy p-6 text-white sm:p-8">
        <h2 className="text-xl font-bold">Get this report for your own attempt</h2>
        <p className="mt-2 max-w-2xl text-sm text-white/75">
          Take a free test and the report is built from your own answers and
          timing, with your percentile against everyone who took the same test.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/register?exam=mah-cet"
            className="rounded-md bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light"
          >
            Create free account
          </Link>
          <Link
            href="/sample-test"
            className="rounded-md border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Try 10 questions, no signup
          </Link>
          <Link
            href="/test-series/mah-cet"
            className="rounded-md border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            MBA CET test series
          </Link>
        </div>
      </section>
    </div>
  );
}
