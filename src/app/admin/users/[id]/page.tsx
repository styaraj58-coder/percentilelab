import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ProgressTrend } from "@/app/student/attempts/progress-trend";
import { auth } from "@/auth";
import { istDate, istDateTime } from "@/lib/admin-format";
import { formatMarks } from "@/lib/marking";
import { prisma } from "@/lib/prisma";
import { standingAmong } from "@/lib/test-stats";

export const metadata: Metadata = { title: "Student report | Percentile Lab Admin" };

export default async function StudentReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // The admin layout redirects too, but it renders alongside the page, so the
  // page checks for itself before reading a student's details.
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const student = await prisma.user.findFirst({
    where: { id, role: "STUDENT" },
    select: {
      name: true,
      email: true,
      phone: true,
      college: true,
      course: true,
      targetExam: true,
      isPremium: true,
      createdAt: true,
      attempts: {
        orderBy: { startedAt: "desc" },
        select: {
          id: true,
          testId: true,
          startedAt: true,
          submittedAt: true,
          score: true,
          totalMarks: true,
          test: { select: { title: true } },
        },
      },
    },
  });
  if (!student) notFound();

  const submitted = student.attempts.filter((a) => a.submittedAt);

  // Every student's best score on the tests this one has taken, in one query,
  // so each attempt's percentile matches the test's Results page.
  const testIds = [...new Set(submitted.map((a) => a.testId))];
  const rows = testIds.length
    ? await prisma.testAttempt.groupBy({
        by: ["testId", "studentId"],
        where: { testId: { in: testIds }, submittedAt: { not: null } },
        _max: { score: true },
      })
    : [];
  const bestsByTest = new Map<string, { studentId: string; score: number }[]>();
  for (const row of rows) {
    const list = bestsByTest.get(row.testId) ?? [];
    list.push({ studentId: row.studentId, score: row._max.score ?? 0 });
    bestsByTest.set(row.testId, list);
  }

  // Newest first, like the list; the graph wants oldest first.
  const scored = submitted
    .filter((a) => a.score !== null && a.totalMarks && a.totalMarks > 0)
    .map((a) => ({
      label: a.test.title,
      date: a.submittedAt!,
      percent: Math.round((a.score! / a.totalMarks!) * 100),
    }));
  const points = [...scored].sort((a, b) => a.date.getTime() - b.date.getTime());

  const average = points.length
    ? `${Math.round(points.reduce((sum, p) => sum + p.percent, 0) / points.length)}%`
    : "-";
  const best = points.length ? `${Math.max(...points.map((p) => p.percent))}%` : "-";
  const latest = points.length ? `${points[points.length - 1].percent}%` : "-";

  const summary = [
    { label: "Tests submitted", value: String(submitted.length) },
    { label: "Started, not submitted", value: String(student.attempts.length - submitted.length) },
    { label: "Average score", value: average },
    { label: "Best score", value: best },
    { label: "Latest score", value: latest },
  ];

  const details = [
    student.email,
    student.phone,
    student.college,
    student.course,
    student.targetExam,
    student.isPremium ? "Premium" : "Free",
    `Joined ${istDate.format(student.createdAt)}`,
  ].filter(Boolean);

  return (
    <div>
      <Link href="/admin/users" className="text-sm text-brand-navy hover:underline">
        ← Back to students
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-brand-navy">{student.name}</h1>
      <p className="mt-1 break-words text-sm text-brand-ink/60">{details.join(" · ")}</p>

      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {summary.map((item) => (
          <div key={item.label} className="rounded-xl border border-black/5 bg-white p-5">
            <dt className="text-xs uppercase tracking-wide text-brand-ink/50">{item.label}</dt>
            <dd className="mt-1 text-2xl font-bold text-brand-navy">{item.value}</dd>
          </div>
        ))}
      </dl>

      {points.length >= 2 ? (
        <ProgressTrend
          points={points}
          title="Score over time"
          description={`Score % across ${points.length} submitted attempts, oldest to newest.`}
        />
      ) : (
        <p className="mt-8 text-sm text-brand-ink/60">The score graph appears after two submitted tests.</p>
      )}

      {student.attempts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-brand-navy/20 bg-white p-10 text-center text-brand-ink/60">
          This student hasn&apos;t started any test yet.
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-black/5 bg-white">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-black/5 bg-brand-cream/60 text-xs uppercase tracking-wide text-brand-ink/50">
              <tr>
                <th className="px-5 py-3 font-medium">Test</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Score</th>
                <th className="px-5 py-3 font-medium">Percentile</th>
              </tr>
            </thead>
            <tbody>
              {student.attempts.map((attempt) => {
                const score = attempt.score ?? 0;
                return (
                  <tr key={attempt.id} className="border-b border-black/5 last:border-0">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/tests/${attempt.testId}/results`}
                        className="font-medium text-brand-navy hover:underline"
                      >
                        {attempt.test.title}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-brand-ink/70">
                      {istDateTime.format(attempt.submittedAt ?? attempt.startedAt)}
                    </td>
                    {attempt.submittedAt ? (
                      <>
                        <td className="whitespace-nowrap px-5 py-4 text-brand-ink/70">
                          {formatMarks(score)} / {attempt.totalMarks}
                        </td>
                        <td className="px-5 py-4 text-brand-ink/70">
                          {standingAmong(bestsByTest.get(attempt.testId) ?? [], id, score).percentile}
                        </td>
                      </>
                    ) : (
                      <td colSpan={2} className="px-5 py-4 text-brand-ink/50">
                        Started, not submitted
                      </td>
                    )}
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
