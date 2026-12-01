import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { RecommendedAction, SectionPerformance, WeakTopics } from "@/components/attempt-report-parts";
import { buildAttemptReport, percentileBasis } from "@/lib/attempt-report";
import { formatMarks, markingSummary, negativeRatioFor } from "@/lib/marking";
import { prisma } from "@/lib/prisma";
import {
  difficultyByQuestion as computeDifficulty,
  getLeaderboardTop,
  getQuestionStats,
  getTestForResultsSummary,
  queryLeaderboardTop,
  queryStanding,
} from "@/lib/test-stats";

import { QuestionSummaryTable } from "./question-summary-table";
import { ReviewSection } from "./review-section";

export const metadata: Metadata = { title: "Test results | Percentile Lab" };

export default async function AttemptResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const attempt = await prisma.testAttempt.findUnique({
    where: { id: attemptId },
    include: { student: { select: { name: true } } },
  });

  if (!attempt || attempt.studentId !== session.user.id) {
    notFound();
  }

  if (!attempt.submittedAt) {
    redirect(`/exam/${attemptId}`);
  }

  const [test, answers] = await Promise.all([
    getTestForResultsSummary(attempt.testId),
    prisma.answer.findMany({ where: { attemptId } }),
  ]);

  if (!test) notFound();

  const answerByQuestion = new Map(answers.map((a) => [a.questionId, a]));

  const negativeRatio = negativeRatioFor(test.targetExam, test.noNegativeMarking);
  const marking = markingSummary(test.targetExam, 1, test.noNegativeMarking);

  // Difficulty %, percentile, rank and the leaderboard come from database
  // aggregates (cached briefly) instead of loading every student's answers
  // and scores on every view - see src/lib/test-stats.ts.
  const allQuestions = test.sections.flatMap((s) => s.questions);
  const correctOptionIdByQuestion = new Map(
    allQuestions.map((q) => [q.id, q.options.find((o) => o.isCorrect)?.id])
  );
  const myScore = attempt.score ?? 0;
  const [questionStats, cachedTop, standing] = await Promise.all([
    getQuestionStats(test.id),
    getLeaderboardTop(test.id),
    queryStanding(prisma, test.id, session.user.id, myScore),
  ]);
  // This attempt's percentile, against every other student's best attempt.
  const percentile = standing.percentile;
  // On the leaderboard each student appears once, with their best attempt.
  const myRank = standing.best.rank;
  const myBestScore = standing.bestScore;
  const isBestAttempt = myScore >= myBestScore;
  const leaderboardCount = standing.total;
  const myName = attempt.student.name;
  const difficultyByQuestion = computeDifficulty(
    questionStats,
    correctOptionIdByQuestion,
    allQuestions.map((q) => q.id)
  );

  // Leaderboard top 10 (cached for 30 s). If this student belongs in it but
  // the cached copy predates their submission, read it fresh instead.
  let topRows = cachedTop;
  if (myRank <= 10 && !topRows.some((r) => r.studentId === session.user.id && r.score >= myBestScore)) {
    topRows = await queryLeaderboardTop(prisma, test.id);
  }
  const leaderboardTop = topRows.map((r, index) => ({
    rank: index + 1,
    attemptId: r.attemptId,
    name: r.name,
    score: r.score,
    isMe: r.studentId === session.user.id,
  }));
  const meInTop = leaderboardTop.some((r) => r.isMe);

  const report = buildAttemptReport(test.sections, answerByQuestion, negativeRatio, difficultyByQuestion);
  const basis = percentileBasis(leaderboardCount);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-16">
      <Link href="/student" className="inline-flex min-h-11 items-center text-sm text-brand-navy hover:underline">
        ← Back to dashboard
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-brand-navy">{test.title}</h1>
      <p className="mt-1 text-sm text-brand-ink/60">
        Submitted {attempt.submittedAt?.toLocaleString()}
      </p>

      {/* Overview */}
      <div className="mt-2 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
        <div className="rounded-xl border border-black/5 bg-white p-3 sm:p-5">
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">Score</p>
          <p className="mt-1 text-lg sm:text-2xl font-bold text-brand-navy">
            {formatMarks(attempt.score ?? 0)} / {attempt.totalMarks}
          </p>
        </div>
        <div className="rounded-xl border border-black/5 bg-white p-3 sm:p-5">
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">
            Percentile
          </p>
          <p className="mt-1 text-lg sm:text-2xl font-bold text-brand-gold">
            {percentile}th
          </p>
          {basis.provisional && (
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-amber-700">Provisional</p>
          )}
          {!isBestAttempt && (
            <p className="mt-1 text-[11px] text-brand-ink/60">Your best: {standing.best.percentile}th</p>
          )}
        </div>
        <div className="rounded-xl border border-black/5 bg-white p-3 sm:p-5">
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">
            Accuracy
          </p>
          <p className="mt-1 text-lg sm:text-2xl font-bold text-brand-navy">
            {report.accuracy}%
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-brand-ink/60">
        Percentile: {basis.text}
        {basis.provisional &&
          " Fewer than 30 students so far, so it is provisional and can move as more students take this test."}
      </p>

      {marking && (
        <p className="mt-3 text-xs text-brand-ink/60">
          Negative marking applies to this test: {marking}.
        </p>
      )}

      <RecommendedAction recommendations={report.recommendations} />
      <SectionPerformance sections={report.sectionStats} />
      {/* Weak topics - only shown when this test's questions carry topic tags */}
      <WeakTopics topics={report.weakTopics} />

      {/* Leaderboard */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold text-brand-navy">Leaderboard</h2>
        <p className="mt-1 text-sm text-brand-ink/60">
          Each student once, with their best score on this test
          {myRank ? ` - your best puts you #${myRank} of ${leaderboardCount} students.` : "."}
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-black/5 bg-white">
          <table className="w-full min-w-[380px] text-left text-sm">
            <thead className="border-b border-black/5 bg-brand-cream/60 text-xs uppercase tracking-wide text-brand-ink/50">
              <tr>
                <th className="px-5 py-3 font-medium">Rank</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Score</th>
              </tr>
            </thead>
            <tbody>
              {leaderboardTop.map((row) => (
                <tr
                  key={row.attemptId}
                  className={`border-b border-black/5 last:border-0 ${
                    row.isMe ? "bg-brand-gold/10" : ""
                  }`}
                >
                  <td className="px-5 py-3 font-medium text-brand-navy">
                    #{row.rank}
                  </td>
                  <td className="px-5 py-3 text-brand-ink/70">
                    {row.name}
                    {row.isMe && (
                      <span className="ml-2 rounded-full bg-brand-navy px-2 py-0.5 text-[10px] font-semibold text-white">
                        You
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-brand-ink/70">
                    {formatMarks(row.score)}/{attempt.totalMarks}
                  </td>
                </tr>
              ))}
              {!meInTop && myRank && (
                <tr className="border-t-2 border-dashed border-black/10 bg-brand-gold/10">
                  <td className="px-5 py-3 font-medium text-brand-navy">
                    #{myRank}
                  </td>
                  <td className="px-5 py-3 text-brand-ink/70">
                    {myName}
                    <span className="ml-2 rounded-full bg-brand-navy px-2 py-0.5 text-[10px] font-semibold text-white">
                      You
                    </span>
                  </td>
                  <td className="px-5 py-3 text-brand-ink/70">
                    {formatMarks(myBestScore)}/{attempt.totalMarks}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Correct / Incorrect / Not attempted */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold text-brand-navy">
          Question breakdown
        </h2>
        <p className="mt-1 text-sm text-brand-ink/60">
          Average: {Math.round(report.avgTime)}s per question
        </p>
        <div className="mt-4 grid items-start gap-6 sm:grid-cols-3">
          <QuestionSummaryTable
            title="Correct"
            badgeClass="bg-green-100 text-green-700"
            rows={report.correctRows}
            emptyMessage="No correct answers yet."
          />
          <QuestionSummaryTable
            title="Incorrect"
            badgeClass="bg-red-100 text-red-700"
            rows={report.incorrectRows}
            emptyMessage="No incorrect answers - nice."
          />
          <QuestionSummaryTable
            title="Not attempted"
            badgeClass="bg-black/5 text-brand-ink/60"
            rows={report.notAttemptedRows}
            emptyMessage="You attempted every question."
          />
        </div>
      </section>

      {/* Answer review - fetched on demand, drawn in the student's browser */}
      <ReviewSection attemptId={attempt.id} questionCount={allQuestions.length} />
    </div>
  );
}
