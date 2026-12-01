import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { standingAmong } from "@/lib/test-stats";

export const metadata: Metadata = { title: "Test results | Percentile Lab" };

export default async function TestResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const test = await prisma.test.findUnique({
    where: { id },
    include: {
      attempts: {
        where: { submittedAt: { not: null } },
        orderBy: [{ score: { sort: "desc", nulls: "last" } }, { submittedAt: "asc" }],
        include: { student: { select: { name: true, email: true } } },
      },
    },
  });

  if (!test) {
    notFound();
  }

  const scores = test.attempts.map((a) => a.score ?? 0);
  const average = scores.length
    ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
    : 0;
  const highest = scores.length ? Math.max(...scores) : 0;

  // Percentile counts each student once, at their best attempt - the same
  // rule students see. The attempts are sorted best first, so the first one
  // seen for a student is their best.
  const bestByStudent = new Map<string, number>();
  for (const a of test.attempts) {
    if (!bestByStudent.has(a.studentId)) bestByStudent.set(a.studentId, a.score ?? 0);
  }
  const bests = [...bestByStudent.entries()].map(([studentId, score]) => ({ studentId, score }));
  const bestAttemptIds = new Set(
    test.attempts.filter((a, i, all) => all.findIndex((b) => b.studentId === a.studentId) === i).map((a) => a.id)
  );

  return (
    <div>
      <Link href="/admin/tests" className="text-sm text-brand-navy hover:underline">
        ← Back to tests
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-brand-navy">{test.title}</h1>
      <p className="mt-1 text-sm text-brand-ink/60">
        {test.attempts.length} completed attempt
        {test.attempts.length === 1 ? "" : "s"} by {bests.length} student{bests.length === 1 ? "" : "s"}.
        Percentile counts each student once, at their best attempt.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">
            Attempts
          </p>
          <p className="mt-1 text-2xl font-bold text-brand-navy">
            {test.attempts.length}
          </p>
        </div>
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">
            Average score
          </p>
          <p className="mt-1 text-2xl font-bold text-brand-navy">{average}</p>
        </div>
        <div className="rounded-xl border border-black/5 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-brand-ink/50">
            Highest score
          </p>
          <p className="mt-1 text-2xl font-bold text-brand-navy">{highest}</p>
        </div>
      </div>

      {test.attempts.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-brand-navy/20 bg-white p-10 text-center text-brand-ink/60">
          No students have completed this test yet.
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-black/5 bg-white">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-black/5 bg-brand-cream/60 text-xs uppercase tracking-wide text-brand-ink/50">
              <tr>
                <th className="px-5 py-3 font-medium">Rank</th>
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Score</th>
                <th className="px-5 py-3 font-medium">Percentile</th>
                <th className="px-5 py-3 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {test.attempts.map((attempt, index) => {
                const scoreValue = attempt.score ?? 0;
                const { percentile } = standingAmong(bests, attempt.studentId, scoreValue);
                return (
                  <tr key={attempt.id} className="border-b border-black/5 last:border-0">
                    <td className="px-5 py-4 text-brand-ink/70">{index + 1}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-brand-navy">
                        {attempt.student.name}
                        {!bestAttemptIds.has(attempt.id) && (
                          <span className="ml-2 rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-semibold text-brand-ink/60">
                            Retake, not their best
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-brand-ink/50">
                        {attempt.student.email}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-brand-ink/70">
                      {attempt.score} / {attempt.totalMarks}
                    </td>
                    <td className="px-5 py-4 text-brand-ink/70">
                      {percentile}th
                    </td>
                    <td className="px-5 py-4 text-brand-ink/70">
                      {attempt.submittedAt?.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
