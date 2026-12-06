import Link from "next/link";

import { examSlugForTargetExam } from "@/lib/enquiries";
import { examDisplayName, exams } from "@/lib/exam-data";
import { prisma } from "@/lib/prisma";

type Counts = {
  registered: number;
  tookTest: number;
  testsCompleted: number;
  enquiries: number;
  enrolmentRequests: number;
  alertSignups: number;
  paid: number;
};

const OTHER = "other";

const columns: { key: keyof Counts; label: string; note: string }[] = [
  { key: "registered", label: "Registered", note: "students who signed up for this exam" },
  { key: "tookTest", label: "Took a test", note: "of them, submitted at least one test" },
  { key: "testsCompleted", label: "Tests completed", note: "submitted attempts on this exam's tests" },
  { key: "enquiries", label: "Enquiries", note: "Enquire Now forms, by page or student's exam" },
  { key: "enrolmentRequests", label: "Enrol requests", note: "Enrol button on a course or test-series page" },
  { key: "alertSignups", label: "Alert sign-ups", note: "left a WhatsApp number or email for date alerts" },
  { key: "paid", label: "Paid", note: "students with paid access (Premium) now" },
];

// Registrations, completed tests, course enquiries and paid enrolments for
// each exam - the numbers that show which exam pages turn into students.
export async function ExamFunnel({ days }: { days: number | null }) {
  const since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000) : null;
  const createdIn = since ? { gte: since } : undefined;
  const students = { role: "STUDENT" } as const;

  const [registered, submitted, paid, tests, enquiryRows] = await Promise.all([
    prisma.user.groupBy({ by: ["targetExam"], where: { ...students, createdAt: createdIn }, _count: { _all: true } }),
    prisma.testAttempt.findMany({
      where: { student: students, submittedAt: since ? { gte: since } : { not: null } },
      select: { studentId: true, testId: true, student: { select: { targetExam: true } } },
    }),
    prisma.user.groupBy({ by: ["targetExam"], where: { ...students, isPremium: true }, _count: { _all: true } }),
    prisma.test.findMany({ select: { id: true, targetExam: true } }),
    // The Enquiry table arrives with a database migration; until it has been
    // applied this simply shows no enquiries instead of breaking the page.
    prisma.enquiry
      .groupBy({ by: ["kind", "examSlug"], where: { createdAt: createdIn }, _count: { _all: true } })
      .catch(() => null),
  ]);

  const rows = new Map<string, Counts>(
    [...exams.map((e) => e.slug), OTHER].map((slug) => [
      slug,
      { registered: 0, tookTest: 0, testsCompleted: 0, enquiries: 0, enrolmentRequests: 0, alertSignups: 0, paid: 0 },
    ])
  );
  const row = (slug: string | null) => rows.get(slug ?? OTHER) ?? rows.get(OTHER)!;

  for (const r of registered) row(examSlugForTargetExam(r.targetExam)).registered += r._count._all;
  for (const r of paid) row(examSlugForTargetExam(r.targetExam)).paid += r._count._all;

  const testExam = new Map(tests.map((t) => [t.id, examSlugForTargetExam(t.targetExam)]));
  const studentsWhoTested = new Map<string, string | null>();
  for (const a of submitted) {
    row(testExam.get(a.testId) ?? null).testsCompleted += 1;
    studentsWhoTested.set(a.studentId, examSlugForTargetExam(a.student.targetExam));
  }
  for (const slug of studentsWhoTested.values()) row(slug).tookTest += 1;

  for (const r of enquiryRows ?? []) {
    if (r.kind === "ENROLMENT") row(r.examSlug).enrolmentRequests += r._count._all;
    else if (r.kind === "ALERT") row(r.examSlug).alertSignups += r._count._all;
    else row(r.examSlug).enquiries += r._count._all;
  }

  const labelFor = (slug: string) => {
    const exam = exams.find((e) => e.slug === slug);
    return exam ? examDisplayName(exam) : "Other / not set";
  };
  const list = [...rows.entries()].filter(
    ([slug, c]) => slug !== OTHER || Object.values(c).some((n) => n > 0)
  );
  const total = (key: keyof Counts) => list.reduce((sum, [, c]) => sum + c[key], 0);
  const ranges = [
    { days: null, label: "All time" },
    { days: 30, label: "Last 30 days" },
    { days: 7, label: "Last 7 days" },
  ];

  return (
    <section className="mt-8 rounded-xl border border-black/5 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-brand-navy">By exam</h2>
          <p className="mt-0.5 text-xs text-brand-ink/60">
            {days ? `Sign-ups, tests, enquiries and requests from the last ${days} days.` : "All time."} Paid is
            always the current number.
          </p>
        </div>
        <div className="flex gap-1 rounded-full bg-brand-cream p-1 text-xs font-semibold">
          {ranges.map((r) => (
            <Link
              key={r.label}
              href={r.days ? `/admin?days=${r.days}` : "/admin"}
              className={`rounded-full px-3 py-1.5 ${
                r.days === days ? "bg-brand-navy text-white" : "text-brand-navy hover:bg-white"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </div>
      </div>

      {enquiryRows === null && (
        <p className="mt-4 rounded-md bg-amber-50 px-4 py-2 text-xs text-amber-800">
          Enquiries are not being counted yet: the database update that stores them has not been applied.
        </p>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-black/5 text-xs uppercase tracking-wide text-brand-ink/50">
            <tr>
              <th className="py-2 pr-3 font-semibold">Exam</th>
              {columns.map((c) => (
                <th key={c.key} title={c.note} className="px-3 py-2 text-right font-semibold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map(([slug, c]) => (
              <tr key={slug} className="border-b border-black/5 last:border-0">
                <td className="py-2.5 pr-3 font-medium text-brand-navy">{labelFor(slug)}</td>
                {columns.map((col) => (
                  <td key={col.key} className="px-3 py-2.5 text-right tabular-nums text-brand-ink/80">
                    {c[col.key].toLocaleString("en-IN")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-black/10 font-semibold text-brand-navy">
            <tr>
              <td className="py-2.5 pr-3">Total</td>
              {columns.map((col) => (
                <td key={col.key} className="px-3 py-2.5 text-right tabular-nums">
                  {total(col.key).toLocaleString("en-IN")}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-3 text-xs text-brand-ink/50">
        Hover a column name for what it counts.{" "}
        <Link href="/admin/enquiries" className="font-semibold text-brand-navy hover:text-brand-gold">
          See every enquiry &rarr;
        </Link>
      </p>
    </section>
  );
}
