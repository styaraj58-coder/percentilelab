import Link from "next/link";

import { describeSource } from "@/lib/attribution";
import { prisma } from "@/lib/prisma";

type SourceCounts = {
  signups: number;
  tookTest: number;
  enquiries: number;
  enrolmentRequests: number;
  alertSignups: number;
  paid: number;
};
const empty = (): SourceCounts => ({ signups: 0, tookTest: 0, enquiries: 0, enrolmentRequests: 0, alertSignups: 0, paid: 0 });

const columns: { key: keyof SourceCounts; label: string; note: string }[] = [
  { key: "signups", label: "Sign-ups", note: "students who created an account" },
  { key: "tookTest", label: "Took a test", note: "of them, submitted at least one test" },
  { key: "enquiries", label: "Enquiries", note: "Enquire Now forms" },
  { key: "enrolmentRequests", label: "Enrol requests", note: "Enrol button on a course or test-series page" },
  { key: "alertSignups", label: "Alert sign-ups", note: "left a WhatsApp number or email for date alerts" },
  { key: "paid", label: "Paid", note: "of the sign-ups, students with paid access (Premium) now" },
];

// Which channels bring students and enquiries: search, Instagram, WhatsApp
// and so on, from each person's first visit. Only people who arrived after
// tracking began have a source.
export async function SourceFunnel({ days }: { days: number | null }) {
  const since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000) : null;
  const createdIn = since ? { gte: since } : undefined;

  const [students, enquiries] = await Promise.all([
    prisma.user.findMany({
      where: { role: "STUDENT", createdAt: createdIn },
      select: {
        leadSource: true,
        leadMedium: true,
        landingPage: true,
        isPremium: true,
        _count: { select: { attempts: { where: { submittedAt: { not: null } } } } },
      },
    }),
    prisma.enquiry.findMany({
      where: { createdAt: createdIn },
      select: { kind: true, leadSource: true, leadMedium: true, landingPage: true },
    }),
  ]);

  const bySource = new Map<string, SourceCounts>();
  const byPage = new Map<string, { signups: number; enquiries: number }>();
  const labelOf = (source: string | null, medium: string | null) => describeSource(source, medium);
  const sourceRow = (label: string) => {
    if (!bySource.has(label)) bySource.set(label, empty());
    return bySource.get(label)!;
  };
  const pageRow = (page: string) => {
    if (!byPage.has(page)) byPage.set(page, { signups: 0, enquiries: 0 });
    return byPage.get(page)!;
  };

  for (const s of students) {
    const row = sourceRow(labelOf(s.leadSource, s.leadMedium));
    row.signups += 1;
    if (s._count.attempts > 0) row.tookTest += 1;
    if (s.isPremium) row.paid += 1;
    if (s.landingPage) pageRow(s.landingPage).signups += 1;
  }
  for (const e of enquiries) {
    const row = sourceRow(labelOf(e.leadSource, e.leadMedium));
    if (e.kind === "ENROLMENT") row.enrolmentRequests += 1;
    else if (e.kind === "ALERT") row.alertSignups += 1;
    else row.enquiries += 1;
    if (e.landingPage) pageRow(e.landingPage).enquiries += 1;
  }

  const rows = [...bySource.entries()].sort(
    (a, b) => b[1].signups + b[1].enquiries + b[1].enrolmentRequests - (a[1].signups + a[1].enquiries + a[1].enrolmentRequests)
  );
  const pages = [...byPage.entries()]
    .sort((a, b) => b[1].signups + b[1].enquiries - (a[1].signups + a[1].enquiries))
    .slice(0, 10);
  const tracked = students.filter((s) => s.leadSource).length;

  return (
    <section className="mt-8 rounded-xl border border-black/5 bg-white p-6">
      <div>
        <h2 className="text-base font-semibold text-brand-navy">Where leads come from</h2>
        <p className="mt-0.5 text-xs text-brand-ink/60">
          Each person&apos;s first visit: <strong>google (organic)</strong> is a normal search result,{" "}
          <strong>direct</strong> means no referring site (typed address, bookmark, or a link from an app that
          hides it). Links you share can be tagged, e.g. <code>?utm_source=instagram</code>.{" "}
          {days ? `Showing the last ${days} days.` : "All time."} {tracked} of {students.length} sign-ups
          {days ? " in this period" : ""} have a recorded source.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-brand-ink/60">No sign-ups or enquiries in this period.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-black/5 text-xs uppercase tracking-wide text-brand-ink/50">
              <tr>
                <th className="py-2 pr-3 font-semibold">Source</th>
                {columns.map((c) => (
                  <th key={c.key} title={c.note} className="px-3 py-2 text-right font-semibold">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, counts]) => (
                <tr key={label} className="border-b border-black/5 last:border-0">
                  <td className="py-2.5 pr-3 font-medium text-brand-navy">{label}</td>
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-2.5 text-right tabular-nums text-brand-ink/80">
                      {counts[col.key].toLocaleString("en-IN")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-brand-navy">First pages people landed on</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="border-b border-black/5 text-xs uppercase tracking-wide text-brand-ink/50">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Page</th>
                  <th className="px-3 py-2 text-right font-semibold">Sign-ups</th>
                  <th className="px-3 py-2 text-right font-semibold">Enquiries</th>
                </tr>
              </thead>
              <tbody>
                {pages.map(([page, counts]) => (
                  <tr key={page} className="border-b border-black/5 last:border-0">
                    <td className="py-2.5 pr-3 font-medium text-brand-navy">
                      <Link href={page} className="hover:text-brand-gold hover:underline">
                        {page}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-brand-ink/80">{counts.signups}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-brand-ink/80">{counts.enquiries}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="mt-4 text-xs text-brand-ink/50">
        This counts results, not visits, so it shows which channels produce students rather than a conversion rate.
      </p>
    </section>
  );
}
