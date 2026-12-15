import Link from "next/link";
import { Fragment } from "react";

import { auth } from "@/auth";
import { formatMarks, markingSummary } from "@/lib/marking";
import { prisma } from "@/lib/prisma";
import { getPublishedTests, testKind, testsForStudent, type TestKind } from "@/lib/tests-data";

import { startAttempt } from "./actions";
import { StartTestButton } from "./start-test-button";

// Filter chips on the dashboard; a chip with no tests behind it is hidden.
const FILTERS: { value: "all" | TestKind; label: string }[] = [
  { value: "all", label: "All tests" },
  { value: "full", label: "Full-length mocks" },
  { value: "quant", label: "Quant sectionals" },
  { value: "logical", label: "Logical reasoning sectionals" },
  { value: "verbal", label: "Verbal sectionals" },
  { value: "diagnostic", label: "Diagnostic tests" },
  { value: "other-sectional", label: "Other sectionals" },
];

// Short code shown in the round badge at the left of each test row.
const KIND_BADGE: Record<TestKind, { code: string; label: string; tone: string }> = {
  full: { code: "FL", label: "Full-length mock", tone: "bg-brand-navy text-white" },
  quant: { code: "QA", label: "Quant sectional", tone: "bg-sky-100 text-sky-800" },
  logical: { code: "LR", label: "Logical reasoning sectional", tone: "bg-violet-100 text-violet-800" },
  verbal: { code: "VA", label: "Verbal sectional", tone: "bg-emerald-100 text-emerald-800" },
  diagnostic: { code: "DX", label: "Diagnostic test", tone: "bg-amber-100 text-amber-800" },
  "other-sectional": { code: "SC", label: "Sectional test", tone: "bg-slate-100 text-slate-700" },
};


export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const session = await auth();
  const studentId = session!.user.id;

  const [student, tests] = await Promise.all([
    prisma.user.findUnique({
      where: { id: studentId },
      select: { targetExam: true, isPremium: true, college: true, course: true },
    }),
    getPublishedTests(),
  ]);
  const myExam = student?.targetExam ?? null;
  const hasPremiumAccess = session!.user.role === "ADMIN" || student?.isPremium === true;

  const myExamTests = testsForStudent(tests, myExam);
  const canTake = (t: { isFreePreview: boolean }) => t.isFreePreview || hasPremiumAccess;

  const countByKind = new Map<TestKind, number>();
  for (const t of myExamTests) countByKind.set(testKind(t.title), (countByKind.get(testKind(t.title)) ?? 0) + 1);
  const filters = FILTERS.filter((f) => f.value === "all" || (countByKind.get(f.value) ?? 0) > 0);
  const activeFilter = filters.find((f) => f.value === type)?.value ?? "all";

  const attempts = await prisma.testAttempt.findMany({
    where: { studentId, testId: { in: myExamTests.map((t) => t.id) } },
    orderBy: { startedAt: "desc" },
  });
  const inProgressIds = new Set(attempts.filter((a) => !a.submittedAt).map((a) => a.testId));

  // Tests the student can take right now come first (ones already started at
  // the very top); the premium ones follow. Within each group the existing
  // (newest first) order is kept.
  const rank = (t: (typeof myExamTests)[number]) => (inProgressIds.has(t.id) ? 0 : canTake(t) ? 1 : 2);
  const visibleTests = myExamTests
    .filter((t) => activeFilter === "all" || testKind(t.title) === activeFilter)
    .sort((a, b) => rank(a) - rank(b));
  const firstLockedIndex = visibleTests.findIndex((t) => rank(t) === 2);
  const readyCount = myExamTests.filter(canTake).length;
  const submittedCount = attempts.filter((a) => a.submittedAt).length;
  const firstName = (session!.user.name ?? "").trim().split(/\s+/)[0] || "there";
  const attemptedTests = new Set(attempts.filter((a) => a.submittedAt).map((a) => a.testId)).size;
  const doneShare = readyCount > 0 ? Math.min(100, Math.round((attemptedTests / readyCount) * 100)) : 0;
  const resumeTest = myExamTests.find((t) => inProgressIds.has(t.id)) ?? null;

  return (
    <div>
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand-ink/50">
            {myExam ? `${myExam} practice` : "Practice"}
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold text-brand-navy sm:text-3xl">Welcome back, {firstName}</h1>
        </div>
        <Link
          href="/student/attempts"
          className="inline-flex min-h-10 items-center rounded-full border border-brand-navy/20 bg-white px-4 py-2 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
        >
          Attempted tests &rarr;
        </Link>
      </div>

      {/* Progress strip */}
      <section className="mt-5 rounded-2xl border border-black/5 bg-white p-5 shadow-[0_1px_6px_rgba(11,29,46,0.05)]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-brand-navy">
            {attemptedTests} of {readyCount} open {readyCount === 1 ? "test" : "tests"} attempted
          </p>
          <p className="text-xs text-brand-ink/50">
            {submittedCount} {submittedCount === 1 ? "submission" : "submissions"} so far
            {inProgressIds.size > 0 && ` · ${inProgressIds.size} in progress`}
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-navy/10" role="progressbar" aria-valuenow={doneShare} aria-valuemin={0} aria-valuemax={100} aria-label="Open tests attempted">
          <div className="h-full rounded-full bg-brand-gold" style={{ width: `${doneShare}%` }} />
        </div>
      </section>

      {/* Pick up where they left off */}
      {resumeTest && (
        <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-gold/40 bg-brand-gold/10 p-5">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-gold">Continue where you left off</p>
            <p className="mt-1 truncate text-lg font-bold text-brand-navy">{resumeTest.title}</p>
          </div>
          <form action={startAttempt.bind(null, resumeTest.id)}>
            <StartTestButton label="Resume test" />
          </form>
        </section>
      )}

      {/* College and course are no longer asked at signup; ask once the
          student has finished a test. */}
      {session!.user.role !== "ADMIN" &&
        (!student?.college || !student?.course) &&
        attempts.some((a) => a.submittedAt) && (
          <p className="mt-4 rounded-md bg-brand-cream px-4 py-3 text-sm text-brand-navy">
            Add your college and course to your profile - it takes a few seconds.{" "}
            <Link href="/student/profile" className="font-semibold underline decoration-brand-gold underline-offset-2">
              Complete your profile
            </Link>
          </p>
        )}

      {/* Type tabs */}
      <div id="available-tests" className="mt-8 scroll-mt-6">
        {myExamTests.length > 0 && filters.length > 2 && (
          <nav
            aria-label="Filter tests by type"
            className="flex gap-1 overflow-x-auto rounded-xl bg-brand-navy/[0.06] p-1"
          >
            {filters.map((f) => {
              const active = f.value === activeFilter;
              const count = f.value === "all" ? myExamTests.length : countByKind.get(f.value) ?? 0;
              return (
                <Link
                  key={f.value}
                  href={f.value === "all" ? "/student" : `/student?type=${f.value}`}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    active ? "bg-white text-brand-navy shadow-sm" : "text-brand-ink/60 hover:text-brand-navy"
                  }`}
                >
                  {f.label}
                  <span className={`rounded-full px-2 py-0.5 text-xs ${active ? "bg-brand-gold/20 text-brand-navy" : "bg-black/5"}`}>
                    {count}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}

        {myExamTests.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-brand-navy/20 bg-white p-10 text-center text-brand-ink/60">
            {myExam
              ? `No ${myExam} tests are published yet - check back soon.`
              : "No tests are published yet - check back soon."}
          </div>
        ) : (
          <ul className="mt-5 divide-y divide-black/5 overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_1px_6px_rgba(11,29,46,0.05)]">
            {visibleTests.map((test, index) => {
              const testAttempts = attempts.filter((a) => a.testId === test.id);
              const inProgress = testAttempts.find((a) => !a.submittedAt);
              const completed = testAttempts.filter((a) => a.submittedAt);
              const best = completed.reduce<(typeof completed)[number] | null>(
                (top, a) => (!top || (a.score ?? 0) > (top.score ?? 0) ? a : top),
                null
              );
              const questionCount = test.sections.reduce((sum, s) => sum + s._count.questions, 0);
              const locked = !canTake(test);
              const badge = KIND_BADGE[testKind(test.title)];

              return (
                <Fragment key={test.id}>
                  {index === 0 && firstLockedIndex !== 0 && (
                    <li className="bg-brand-cream/60 px-5 py-2 text-xs font-bold uppercase tracking-wide text-brand-ink/50">
                      Ready to take
                    </li>
                  )}
                  {index === firstLockedIndex && (
                    <li className="bg-brand-gold/10 px-5 py-2 text-xs font-bold uppercase tracking-wide text-brand-gold">
                      Premium - unlock with the Test Series
                    </li>
                  )}
                  <li className={`flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 ${locked ? "bg-black/[0.015]" : ""}`}>
                    <span
                      title={badge.label}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${badge.tone} ${locked ? "opacity-50" : ""}`}
                    >
                      {badge.code}
                    </span>

                    <div className="min-w-0 flex-1 basis-56">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={`font-bold ${locked ? "text-brand-ink/60" : "text-brand-navy"}`}>{test.title}</h3>
                        {inProgress && (
                          <span className="rounded-full bg-brand-navy px-2 py-0.5 text-[11px] font-semibold text-brand-gold">In progress</span>
                        )}
                        {!inProgress && !locked && test.isFreePreview && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Free</span>
                        )}
                        {locked && (
                          <span className="rounded-full border border-brand-gold px-2 py-0.5 text-[11px] font-semibold text-brand-gold">Premium</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-brand-ink/55">
                        {badge.label} · {questionCount} questions · {test.durationMinutes} min
                        {test.sections.length > 1 && ` · ${test.sections.length} sections`}
                        {markingSummary(test.targetExam, 1, test.noNegativeMarking) && " · negative marking"}
                      </p>
                    </div>

                    {best && (
                      <Link
                        href={`/student/attempts/${best.id}/results`}
                        className="rounded-lg bg-brand-cream px-3 py-1.5 text-center text-xs text-brand-ink/60 transition-colors hover:bg-brand-gold/20"
                        title={`${completed.length} ${completed.length === 1 ? "attempt" : "attempts"} - open your best result`}
                      >
                        Best score
                        <span className="block text-sm font-bold text-brand-navy">
                          {formatMarks(best.score ?? 0)}/{best.totalMarks}
                        </span>
                      </Link>
                    )}

                    {!locked ? (
                      <form action={startAttempt.bind(null, test.id)} className="shrink-0">
                        <StartTestButton label={inProgress ? "Resume" : completed.length > 0 ? "Retake" : "Start"} />
                      </form>
                    ) : (
                      <Link
                        href="/courses"
                        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md border border-brand-gold px-4 py-2 text-sm font-semibold text-brand-gold transition-colors hover:bg-brand-gold/10"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="4" y="11" width="16" height="10" rx="2" />
                          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>
                        Unlock
                      </Link>
                    )}
                  </li>
                </Fragment>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
