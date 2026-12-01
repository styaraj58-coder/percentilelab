import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { examDisplayName, exams, postgraduateExams, undergraduateExams, type ExamInfo } from "@/lib/exam-data";
import { EXAM_TARGET_EXAM } from "@/lib/site";
import { getPublishedTests, summariseTests } from "@/lib/tests-data";

export const metadata: Metadata = {
  title: "MBA and Undergraduate Entrance Exams | Percentile Lab",
  description:
    "Exam pattern, syllabus, dates, mock tests and courses for MBA CET, CAT, MAT and ATMA, and for the UG BMS CET undergraduate entrance exam.",
  alternates: { canonical: "/exams" },
};

export default async function ExamsPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  // Old links such as /exams?exam=cat go to that exam's own page.
  const { exam: requested } = await searchParams;
  if (requested && exams.some((e) => e.slug === requested)) redirect(`/exams/${requested}`);

  const tests = await getPublishedTests();

  const card = (exam: ExamInfo) => {
    const name = examDisplayName(exam);
    const summary = summariseTests(tests, EXAM_TARGET_EXAM[exam.slug], exam.pattern);
    return (
      <Link
        key={exam.slug}
        href={`/exams/${exam.slug}`}
        className="group flex flex-col rounded-2xl border border-black/10 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-brand-gold/60 hover:shadow-lg"
      >
        <h3 className="text-xl font-bold text-brand-navy">{name}</h3>
        <p className="mt-1 text-sm text-brand-ink/60">{exam.fullName}</p>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex gap-2">
            <dt className="text-brand-ink/60">Pattern:</dt>
            <dd className="font-medium text-brand-navy">
              {exam.pattern.totalQuestions}, {exam.pattern.duration}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-brand-ink/60">Mocks:</dt>
            <dd className="font-medium text-brand-navy">
              {summary.total > 0 ? `${summary.fullLength} full-length, ${summary.sectional} sectional` : "Being added"}
            </dd>
          </div>
        </dl>
        <span className="mt-auto pt-5 text-sm font-semibold text-brand-navy group-hover:text-brand-gold">
          Pattern, syllabus, dates and mocks &rarr;
        </span>
      </Link>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Entrance exams</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">Know the exam before you prep for it</h1>
      <p className="mt-3 max-w-2xl text-brand-ink/70">
        Each exam page brings together the pattern, syllabus, dates, top
        colleges, mock tests and the course for that exam.
      </p>

      <h2 className="mt-12 text-sm font-semibold uppercase tracking-wide text-brand-ink/50">
        MBA / PGDM entrance exams
      </h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">{postgraduateExams.map(card)}</div>

      {undergraduateExams.length > 0 && (
        <>
          <h2 className="mt-12 text-sm font-semibold uppercase tracking-wide text-brand-ink/50">
            Undergraduate entrance exams (BMS, BBA, BCA)
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">{undergraduateExams.map(card)}</div>
        </>
      )}
    </div>
  );
}
