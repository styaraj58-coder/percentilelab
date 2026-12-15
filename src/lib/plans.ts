// Single source of truth for what is sold, shown on the Courses page.

// Course price in rupees per exam slug (see exam-data.ts). null = not
// available yet, shown as "N/A".
export const coursePrices: Record<string, number | null> = {
  "mah-cet": 1999,
  cat: 14999,
  mat: 1999,
  atma: 1999,
  "ug-bms-cet": 4999,
};

// Regular price of a course that is currently on offer. Shown crossed out
// next to the offer price in coursePrices. Remove the entry when the offer ends.
export const courseRegularPrices: Record<string, number> = {
  "mah-cet": 4999,
};

// What every exam's preparation course includes.
export const courseIncludes = [
  "Live lectures",
  "Recordings of every session",
  "15+ full-length mocks",
  "20+ sectional tests",
  "Personalized doubt solving",
  "Percentile and section-wise analysis",
];

// Extras that only some exams' courses include. Add an exam here only once the
// material exists for it.
export const courseExtraIncludes: Record<string, string[]> = {
  "mah-cet": ["Notes for every topic"],
};

export function courseIncludesFor(examSlug: string) {
  return [...courseIncludes, ...(courseExtraIncludes[examSlug] ?? [])];
}

// Batch facts shown on each course page. Only the fields that are filled in
// are shown, so leave a field out until it is confirmed rather than guessing.
export type CourseDetails = {
  batchStart: string;
  // True while live batches for this exam are already in progress.
  batchRunning?: boolean;
  // True when free demo lectures are offered before enrolling.
  demoLecture?: boolean;
  timetable?: string;
  language?: string;
  faculty?: string;
  liveHours?: string;
  validity?: string;
  doubtSupport?: string;
};

export const courseDetails: Record<string, CourseDetails> = {
  "mah-cet": { batchStart: "14 December 2026", batchRunning: true, demoLecture: true },
  cat: { batchStart: "Coming soon" },
  mat: { batchStart: "Coming soon" },
  atma: { batchStart: "Coming soon" },
  "ug-bms-cet": { batchStart: "Coming soon" },
};

export const courseDetailLabels: { key: keyof CourseDetails; label: string }[] = [
  { key: "batchStart", label: "Next batch starts" },
  { key: "timetable", label: "Weekly timetable" },
  { key: "language", label: "Teaching language" },
  { key: "faculty", label: "Faculty" },
  { key: "liveHours", label: "Live teaching hours" },
  { key: "validity", label: "Access validity" },
  { key: "doubtSupport", label: "Doubt support" },
];

export const testSeries = {
  name: "Test Series",
  // Offer price. regularPrice is shown crossed out next to it; remove it (and
  // set price back to it) when the offer ends.
  price: 499,
  regularPrice: 1999 as number | undefined,
  // Shown on the test-series pages once confirmed, e.g. "Till 30 June 2027".
  validity: undefined as string | undefined,
  tagline: "Mock tests and analysis, without the live classes.",
  features: [
    "15 full-length mock tests",
    "Sectional tests",
    "Percentile and section-wise analysis",
    "Time-per-question analysis",
    "Full answer review with explanations",
  ],
};

// What a free account includes - no payment needed.
export const freeAccountFeatures = [
  "Access to the free mock tests",
  "Timed, sectional test-taking",
  "Overall score and percentile",
  "Section-wise breakdown",
  "Time-per-question analysis",
  "Full answer review with explanations",
];

// The plan a student picked before registering, carried through sign-up
// as ?exam=<slug>&plan=<kind> so they land back where they started.
export const PLAN_KINDS = ["course", "test-series"] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];

export function isPlanKind(value: unknown): value is PlanKind {
  return typeof value === "string" && (PLAN_KINDS as readonly string[]).includes(value);
}

export function planPath(plan: PlanKind, examSlug: string) {
  return plan === "course" ? `/courses/${examSlug}` : `/test-series/${examSlug}`;
}

export function planName(plan: PlanKind, examName: string) {
  return plan === "course" ? `${examName} Preparation Course` : `${examName} ${testSeries.name}`;
}

// Refund window in days: live courses until this many days after the batch
// starts; the Test Series this many days from payment, if no paid test was
// submitted. See /refund-policy.
export const REFUND_DAYS = 7;

const rupees = new Intl.NumberFormat("en-IN");

export function formatPrice(amount: number | null | undefined) {
  return typeof amount === "number" ? `₹${rupees.format(amount)}` : "N/A";
}
