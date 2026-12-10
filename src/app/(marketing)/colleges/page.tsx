import type { Metadata } from "next";
import Link from "next/link";

import { EnquireNow } from "@/components/enquire-now";
import { COLLEGE_DATA_CHECKED, FEE_REGULATOR_URL, colleges } from "@/lib/colleges";

import { CollegeExplorer } from "./college-explorer";

export const metadata: Metadata = {
  title: "MBA CET Colleges in Maharashtra with Fees | Percentile Lab",
  description:
    "Compare MMS and MBA colleges that take MBA CET scores in Mumbai, Pune, Navi Mumbai, Thane, Nashik and Nagpur. Filter by city, budget and degree.",
  alternates: { canonical: "/colleges" },
};

const linkClass = "font-medium text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold";

export default function CollegesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <EnquireNow />
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gold">Colleges</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-navy sm:text-4xl">MBA CET colleges in Maharashtra</h1>
      <p className="mt-3 max-w-2xl text-brand-ink/70">
        Compare fees for {colleges.length} MMS and MBA colleges that admit through MBA CET. Filter by city, budget,
        degree and type. This is a selection, not a ranking.
      </p>

      <CollegeExplorer />

      <div className="mt-12 rounded-xl bg-brand-cream p-6 text-sm leading-relaxed text-brand-ink/70">
        <h2 className="font-semibold text-brand-navy">About these figures</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>
            Private college fees are the tuition and development fee approved by the{" "}
            <a href={FEE_REGULATOR_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Fees Regulating Authority, Maharashtra
            </a>
            , for one year.
          </li>
          <li>The two-year total is the yearly fee doubled. Exam, university, hostel and other charges are extra.</li>
          <li>Reserved categories may pay less. Fees can be revised, so confirm with the college before paying.</li>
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
