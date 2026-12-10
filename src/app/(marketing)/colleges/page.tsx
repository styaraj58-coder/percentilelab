import type { Metadata } from "next";
import Link from "next/link";

import { EnquireNow } from "@/components/enquire-now";
import { COLLEGE_DATA_CHECKED, FEE_REGULATOR_URL, colleges } from "@/lib/colleges";

import { CollegeExplorer } from "./college-explorer";

export const metadata: Metadata = {
  title: "MBA & PGDM Colleges in Maharashtra: Fees | Percentile Lab",
  description:
    "Compare fees of MMS, MBA and PGDM colleges in Mumbai, Pune, Navi Mumbai, Thane, Nashik and Nagpur. Filter by city, budget, degree and MBA CET.",
  alternates: { canonical: "/colleges" },
};

const linkClass = "font-medium text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold";

export default function CollegesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <EnquireNow />
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Colleges</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">MBA, MMS and PGDM colleges in Maharashtra</h1>
      <p className="mt-3 max-w-2xl text-brand-ink/70">
        Compare fees for {colleges.length} courses. MMS and MBA seats are filled through MBA CET; PGDM institutes run
        their own admissions, and each one lists the exams it accepts. This is a selection, not a ranking.
      </p>

      <CollegeExplorer />

      <div className="mt-12 rounded-xl bg-brand-cream p-6 text-sm leading-relaxed text-brand-ink/70">
        <h2 className="font-semibold text-brand-navy">About these figures</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>
            MMS and MBA fees of private colleges are the tuition and development fee approved by the{" "}
            <a href={FEE_REGULATOR_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Fees Regulating Authority, Maharashtra
            </a>
            , for one year.
          </li>
          <li>
            For MMS and MBA, the two-year total is the yearly fee doubled. Exam, university, hostel and other charges are
            extra, and reserved categories may pay less.
          </li>
          <li>
            PGDM fees are the course total published by the institute, added up where it is given year by year. What it
            covers differs, and so does the exam year accepted.
          </li>
          <li>Fees can be revised, so confirm with the college before paying.</li>
          <li>Last checked on {COLLEGE_DATA_CHECKED}.</li>
          <li>
            Wondering about cutoffs? Read{" "}
            <Link href="/blog/mba-cet-cutoff-jbims-sydenham-pumba-percentile-needed" className={linkClass}>
              the percentile needed for JBIMS, Sydenham and PUMBA
            </Link>
            .
          </li>
        </ul>
      </div>
    </div>
  );
}
