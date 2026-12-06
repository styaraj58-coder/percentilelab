import type { Metadata } from "next";
import Link from "next/link";

import { istDateTime } from "@/lib/admin-format";
import { describeSource } from "@/lib/attribution";
import { examDisplayName, exams } from "@/lib/exam-data";
import { planName, isPlanKind } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Enquiries | Admin | Percentile Lab" };

const PAGE_SIZE = 100;

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; exam?: string }>;
}) {
  const { kind, exam } = await searchParams;
  const kindFilter = kind === "ENQUIRY" || kind === "ENROLMENT" || kind === "ALERT" ? kind : undefined;
  const examFilter = exams.some((e) => e.slug === exam) ? exam : undefined;

  // Until the database update that adds the Enquiry table is applied, show a
  // note instead of an error.
  const enquiries = await prisma.enquiry
    .findMany({
      where: { kind: kindFilter, examSlug: examFilter },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
    })
    .catch(() => null);

  const examName = (slug: string | null) => {
    const found = exams.find((e) => e.slug === slug);
    return found ? examDisplayName(found) : "-";
  };
  const filterHref = (k?: string, e?: string) => {
    const params = new URLSearchParams();
    if (k) params.set("kind", k);
    if (e) params.set("exam", e);
    const q = params.toString();
    return q ? `/admin/enquiries?${q}` : "/admin/enquiries";
  };
  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-xs font-semibold ${
      active ? "bg-brand-navy text-white" : "bg-brand-cream text-brand-navy hover:bg-brand-navy/10"
    }`;

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">Enquiries</h1>
      <p className="mt-1 text-sm text-brand-ink/60">
        Enquire Now forms and Enrol requests, newest first. Each one is also emailed to you when it arrives.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={filterHref(undefined, examFilter)} className={chip(!kindFilter)}>All</Link>
        <Link href={filterHref("ENROLMENT", examFilter)} className={chip(kindFilter === "ENROLMENT")}>Enrol requests</Link>
        <Link href={filterHref("ENQUIRY", examFilter)} className={chip(kindFilter === "ENQUIRY")}>Enquiries</Link>
        <Link href={filterHref("ALERT", examFilter)} className={chip(kindFilter === "ALERT")}>Date alerts</Link>
        <span className="mx-1 w-px bg-black/10" />
        <Link href={filterHref(kindFilter, undefined)} className={chip(!examFilter)}>Every exam</Link>
        {exams.map((e) => (
          <Link key={e.slug} href={filterHref(kindFilter, e.slug)} className={chip(examFilter === e.slug)}>
            {examDisplayName(e)}
          </Link>
        ))}
      </div>

      {enquiries === null ? (
        <p className="mt-6 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Enquiries are not stored yet: the database update that adds them has not been applied.
          They are still being emailed to you.
        </p>
      ) : enquiries.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-brand-navy/20 bg-white p-8 text-center text-sm text-brand-ink/60">
          No enquiries yet.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {enquiries.map((q) => (
            <div key={q.id} className="rounded-xl border border-black/5 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      q.kind === "ENROLMENT"
                        ? "bg-green-100 text-green-700"
                        : q.kind === "ALERT"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-brand-gold/15 text-brand-gold"
                    }`}
                  >
                    {q.kind === "ENROLMENT" ? "Enrol request" : q.kind === "ALERT" ? "Date alerts" : "Enquiry"}
                  </span>
                  <span className="text-xs font-semibold text-brand-navy">
                    {q.kind === "ENROLMENT" && isPlanKind(q.plan)
                      ? planName(q.plan, examName(q.examSlug))
                      : examName(q.examSlug)}
                  </span>
                </div>
                <span className="text-xs text-brand-ink/50">{istDateTime.format(q.createdAt)}</span>
              </div>
              <p className="mt-2 text-sm font-medium text-brand-ink">{q.name}</p>
              <p className="text-sm text-brand-ink/70">
                {q.phone && <a href={`tel:${q.phone}`} className="hover:text-brand-gold">{q.phone}</a>}
                {q.email && (
                  <>
                    {q.phone && " · "}
                    <a href={`mailto:${q.email}`} className="hover:text-brand-gold">{q.email}</a>
                  </>
                )}
              </p>
              {q.kind !== "ENROLMENT" && q.message && (
                <p className="mt-2 whitespace-pre-line text-sm text-brand-ink/80">{q.message}</p>
              )}
              {q.page && <p className="mt-2 text-xs text-brand-ink/50">Sent from {q.page}</p>}
              {q.leadSource && (
                <p className="mt-1 text-xs text-brand-ink/50">
                  Found us via {describeSource(q.leadSource, q.leadMedium)}
                  {q.referrerHost ? ` (${q.referrerHost})` : ""}, first saw {q.landingPage ?? "/"}
                </p>
              )}
            </div>
          ))}
          {enquiries.length === PAGE_SIZE && (
            <p className="text-xs text-brand-ink/50">Showing the latest {PAGE_SIZE}.</p>
          )}
        </div>
      )}
    </div>
  );
}
