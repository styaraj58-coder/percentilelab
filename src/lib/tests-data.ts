import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/prisma";

// The header on every marketing page checks auth() (reads cookies), which
// already forces those pages to render dynamically per-request — so this
// cache doesn't buy static generation. What it does buy: skipping the
// Postgres round-trip to Supabase on every single request. Invalidated
// on-demand via revalidateTag("tests") whenever a test is created, edited,
// published, unpublished, or deleted (see src/app/admin/tests/actions.ts).
export const getPublishedTests = unstable_cache(
  async () => {
    return prisma.test.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      include: {
        sections: { select: { _count: { select: { questions: true } } } },
      },
    });
  },
  ["published-tests"],
  { revalidate: 60, tags: ["tests"] }
);

// Sectional tests are open to every student, whichever exam they registered
// for. A test counts as sectional when "sectional" is in its title.
export function isSectionalTest(title: string) {
  return /sectional/i.test(title);
}

// Short diagnostic papers are neither full-length mocks nor sectionals.
export function isDiagnosticTest(title: string) {
  return /diagnostic/i.test(title);
}

// The kinds of test the student dashboard can filter by. Sectional tests are
// told apart by the subject named in the title.
export type TestKind = "full" | "quant" | "logical" | "verbal" | "diagnostic" | "other-sectional";

export function testKind(title: string): TestKind {
  if (isSectionalTest(title)) {
    if (/quant/i.test(title)) return "quant";
    if (/logical|reasoning/i.test(title)) return "logical";
    if (/verbal|english|reading/i.test(title)) return "verbal";
    return "other-sectional";
  }
  return isDiagnosticTest(title) ? "diagnostic" : "full";
}

export function countTestsByType(tests: { title: string }[]) {
  const sectional = tests.filter((t) => isSectionalTest(t.title)).length;
  const diagnostic = tests.filter((t) => !isSectionalTest(t.title) && isDiagnosticTest(t.title)).length;
  return { fullLength: tests.length - sectional - diagnostic, sectional, diagnostic };
}

// The same sectional paper is stored once per exam, titled "<exam> Verbal
// Ability Sectional Test 01" (the MBA CET copy has no prefix). Stripping the
// prefix gives the key that groups those copies.
const EXAM_TITLE_PREFIX = /^(UG BMS CET|MH-CET \(MBA\)|MBA CET|MAT|ATMA|CAT)\s+/i;
const DEFAULT_EXAM = "MH-CET (MBA)";

// What the student dashboard lists: every test for the student's own exam,
// plus the sectional tests of all other exams. A sectional paper that exists
// as several per-exam copies is listed once - the student's own exam's copy,
// else the MBA CET one, else the first found.
export function testsForStudent<T extends { title: string; targetExam: string }>(
  tests: T[],
  myExam: string | null
): T[] {
  const chosen = new Map<string, T>();
  const rank = (t: T) => (t.targetExam === myExam ? 0 : t.targetExam === DEFAULT_EXAM ? 1 : 2);
  for (const t of tests) {
    if (!isSectionalTest(t.title)) continue;
    const key = t.title.replace(EXAM_TITLE_PREFIX, "").trim().toLowerCase();
    const current = chosen.get(key);
    if (!current || rank(t) < rank(current)) chosen.set(key, t);
  }
  return tests.filter((t) => {
    if (isSectionalTest(t.title)) return chosen.get(t.title.replace(EXAM_TITLE_PREFIX, "").trim().toLowerCase()) === t;
    return !myExam || t.targetExam === myExam;
  });
}

// What the public site says about an exam's tests: counts only, never the
// individual tests - those are listed and started inside the student portal.
// The leading number of a pattern string such as "150 MCQs (five options
// each)" or "120 minutes (40 minutes per section)".
function leadingNumber(text: string) {
  const match = text.match(/\d+/);
  return match ? Number(match[0]) : null;
}

export function summariseTests(
  tests: {
    title: string;
    targetExam: string;
    isFreePreview: boolean;
    durationMinutes: number;
    sections: { _count: { questions: number } }[];
  }[],
  targetExam: string,
  // The exam's current pattern, to tell which full-length mocks match it.
  pattern?: { totalQuestions: string; duration: string }
) {
  const forExam = tests.filter((t) => t.targetExam === targetExam);
  const counts = countTestsByType(forExam);
  const fullLengthTests = forExam.filter((t) => !isSectionalTest(t.title) && !isDiagnosticTest(t.title));
  const questions = pattern ? leadingNumber(pattern.totalQuestions) : null;
  const minutes = pattern ? leadingNumber(pattern.duration) : null;
  const onCurrentPattern = fullLengthTests.filter(
    (t) =>
      t.sections.reduce((sum, s) => sum + s._count.questions, 0) === questions &&
      t.durationMinutes === minutes
  ).length;
  return {
    total: forExam.length,
    ...counts,
    onCurrentPattern,
    free: forExam.filter((t) => t.isFreePreview).length,
  };
}
