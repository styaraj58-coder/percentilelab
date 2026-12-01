// The public sample report: a real full-length mock (its real questions and
// written solutions), with a demonstration attempt generated here so the page
// never shows a real student's answers. The same buildAttemptReport rules as
// the student results page turn it into a report.
import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";

import { buildAttemptReport, type ReportAnswer } from "@/lib/attempt-report";
import { negativeRatioFor } from "@/lib/marking";
import { prisma } from "@/lib/prisma";
import { getTestForResults } from "@/lib/test-stats";

// The mock the sample is built from. It needs a written solution for every
// question and topic tags (for the weak-topics table). Rename here if the
// test is renamed.
export const SAMPLE_REPORT_TEST_TITLE = "MBA CET Mock 6";

// A repeatable number in [0, 1) from a string, so the demonstration attempt
// is identical on every visit (FNV-1a hash).
function unit(key: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 0x100000000;
}

// How the demonstration student does in each kind of section: how many
// questions they attempt, how often an attempt is right, and their usual
// seconds per question. Deliberately uneven, so the report has something to say.
function profileFor(sectionName: string) {
  const name = sectionName.toLowerCase();
  if (/abstract/.test(name)) return { attempt: 0.96, correct: 0.88, seconds: 30 };
  if (/logical|reasoning/.test(name)) return { attempt: 0.93, correct: 0.84, seconds: 40 };
  if (/quant|math/.test(name)) return { attempt: 0.82, correct: 0.8, seconds: 60 };
  if (/verbal|reading|english/.test(name)) return { attempt: 0.92, correct: 0.82, seconds: 45 };
  return { attempt: 0.9, correct: 0.8, seconds: 45 };
}

const findSampleTestId = unstable_cache(
  async () =>
    (
      await prisma.test.findFirst({
        where: { published: true, title: SAMPLE_REPORT_TEST_TITLE },
        select: { id: true },
      })
    )?.id ?? null,
  ["sample-report-test-id"],
  { revalidate: 3600, tags: ["tests"] }
);

export async function getSampleReport() {
  const testId = await findSampleTestId();
  const test = testId ? await getTestForResults(testId) : null;
  if (!test) notFound();

  // One mid-sized topic in the weakest section is made a clear weak spot,
  // the way a real student usually has one or two.
  const weakSection = [...test.sections].sort(
    (a, b) => profileFor(a.name).correct - profileFor(b.name).correct
  )[0];
  const topicCounts = new Map<string, number>();
  for (const q of weakSection?.questions ?? []) {
    if (q.topic) topicCounts.set(q.topic, (topicCounts.get(q.topic) ?? 0) + 1);
  }
  const weakTopic = [...topicCounts.entries()]
    .filter(([, count]) => count >= 5)
    .sort((a, b) => Math.abs(a[1] - 10) - Math.abs(b[1] - 10) || a[0].localeCompare(b[0]))[0]?.[0];

  const answers = new Map<string, ReportAnswer>();
  for (const section of test.sections) {
    const profile = profileFor(section.name);
    for (const q of section.questions) {
      const attempted = unit(`${q.id}:attempt`) < profile.attempt;
      const correctChance = q.topic && q.topic === weakTopic ? 0.25 : profile.correct;
      const isCorrect = attempted && unit(`${q.id}:correct`) < correctChance;
      const correctOption = q.options.find((o) => o.isCorrect);
      const wrongOptions = q.options.filter((o) => !o.isCorrect);
      const selectedOptionId = !attempted
        ? null
        : isCorrect
          ? (correctOption?.id ?? null)
          : (wrongOptions[Math.floor(unit(`${q.id}:wrong`) * wrongOptions.length)]?.id ?? null);
      const pace = 0.5 + unit(`${q.id}:time`);
      const seconds = attempted
        ? Math.round(profile.seconds * pace * (isCorrect ? 0.9 : 1.35))
        : Math.round(profile.seconds * 0.3 * pace);
      answers.set(q.id, { selectedOptionId, timeSpentSeconds: seconds });
    }
  }

  // Keep the total inside the test's time limit.
  const limit = test.durationMinutes * 60;
  const used = [...answers.values()].reduce((sum, a) => sum + a.timeSpentSeconds, 0);
  if (used > limit) {
    const scale = (limit * 0.97) / used;
    for (const a of answers.values()) a.timeSpentSeconds = Math.round(a.timeSpentSeconds * scale);
  }

  const report = buildAttemptReport(
    test.sections,
    answers,
    negativeRatioFor(test.targetExam, test.noNegativeMarking)
  );

  // A few questions to show in the answer review: two wrong answers from the
  // weakest sections, one skipped and one right - plain text with a solution.
  const questions = test.sections.flatMap((s) => s.questions.map((q) => ({ ...q, sectionName: s.name })));
  const showable = (q: (typeof questions)[number]) =>
    !q.imageUrl &&
    !q.passage &&
    q.text.length <= 500 &&
    (q.explanation?.trim().length ?? 0) > 0 &&
    q.options.every((o) => !o.imageUrl);
  const byResult = (result: "correct" | "incorrect" | "skipped") =>
    questions.filter((q) => {
      if (!showable(q)) return false;
      const selected = answers.get(q.id)?.selectedOptionId;
      const right = q.options.find((o) => o.isCorrect)?.id;
      if (result === "skipped") return !selected;
      return result === "correct" ? selected === right : !!selected && selected !== right;
    });
  const weakestSectionNames = [...report.sectionStats].sort((a, b) => a.accuracy - b.accuracy).map((s) => s.name);
  const wrong = byResult("incorrect").sort(
    (a, b) => weakestSectionNames.indexOf(a.sectionName) - weakestSectionNames.indexOf(b.sectionName)
  );
  const picked = [wrong[0], wrong.find((q) => q.sectionName !== wrong[0]?.sectionName), byResult("skipped")[0], byResult("correct")[0]]
    .filter((q): q is (typeof questions)[number] => Boolean(q));
  const indexById = new Map(questions.map((q, i) => [q.id, i]));
  const reviewQuestions = picked.map((q) => ({
    id: q.id,
    number: (indexById.get(q.id) ?? 0) + 1,
    sectionName: q.sectionName,
    text: q.text,
    explanation: q.explanation ?? "",
    options: q.options.map((o) => ({ id: o.id, text: o.text, isCorrect: o.isCorrect })),
    selectedOptionId: answers.get(q.id)?.selectedOptionId ?? null,
    seconds: answers.get(q.id)?.timeSpentSeconds ?? 0,
  }));

  // The slowest questions that still went wrong - where time was lost.
  const sectionById = new Map(test.sections.flatMap((s) => s.questions.map((q) => [q.id, s.name] as const)));
  const slowestWrong = [...report.incorrectRows]
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, 5)
    .map((row) => ({ ...row, sectionName: sectionById.get(row.id) ?? "" }));
  const averageOf = (rows: { seconds: number }[]) =>
    rows.length ? Math.round(rows.reduce((sum, r) => sum + r.seconds, 0) / rows.length) : 0;

  return {
    test: {
      title: test.title,
      targetExam: test.targetExam,
      durationMinutes: test.durationMinutes,
      questionCount: report.allQuestions.length,
    },
    report,
    reviewQuestions,
    slowestWrong,
    pacing: {
      correct: averageOf(report.correctRows),
      incorrect: averageOf(report.incorrectRows),
    },
  };
}
