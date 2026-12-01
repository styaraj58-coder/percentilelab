import { unstable_cache } from "next/cache";
import type { PrismaClient } from "@prisma/client";

import { prisma } from "@/lib/prisma";

// Everything the results page and the submit action need to know about a TEST
// (as opposed to one student's attempt). It used to be loaded in full for
// every single request - every student's answers, the whole question paper -
// which grows with the number of students and collapsed under load. Now:
//   - totals are computed by the database (a few hundred rows, not tens of
//     thousands) and cached for a short time,
//   - percentile and rank are plain COUNT queries,
//   - the question paper / answer key is cached until the test is edited
//     (admin edits call revalidateTag("tests")).

type Db = Pick<PrismaClient, "answer" | "testAttempt">;

// ---- plain database queries (also used directly by loadtest checks) --------

// How many submitted attempts picked each option of each question.
export async function queryQuestionStats(db: Db, testId: string) {
  const rows = await db.answer.groupBy({
    by: ["questionId", "selectedOptionId"],
    where: {
      selectedOptionId: { not: null },
      attempt: { testId, submittedAt: { not: null } },
    },
    _count: { _all: true },
  });
  return rows.map((r) => ({
    questionId: r.questionId,
    optionId: r.selectedOptionId as string,
    count: r._count._all,
  }));
}

// Every student counts ONCE, at their best (highest-scoring) attempt: retakes
// never add extra entries to the comparison group, and a student's standing is
// the one from their best attempt.

// Top of the leaderboard: each student's best attempt, highest score first,
// earliest submission wins ties.
export async function queryLeaderboardTop(db: Db, testId: string, take = 10) {
  const rows = await db.testAttempt.findMany({
    where: { testId, submittedAt: { not: null } },
    orderBy: [{ score: { sort: "desc", nulls: "last" } }, { submittedAt: "asc" }],
    select: { id: true, score: true, studentId: true, student: { select: { name: true } } },
  });
  const seen = new Set<string>();
  const best = rows.filter((r) => {
    if (seen.has(r.studentId)) return false;
    seen.add(r.studentId);
    return true;
  });
  return best.slice(0, take).map((r) => ({
    attemptId: r.id,
    score: r.score ?? 0,
    studentId: r.studentId,
    name: r.student.name,
  }));
}

// Each student's best score on a test (an attempt with no stored score counts as 0).
export async function queryBestScores(db: Db, testId: string) {
  const rows = await db.testAttempt.groupBy({
    by: ["studentId"],
    where: { testId, submittedAt: { not: null } },
    _max: { score: true },
  });
  return rows.map((r) => ({ studentId: r.studentId, score: r._max.score ?? 0 }));
}

// Where a score stands against every OTHER student's best score. The total
// counts the student themself once.
export function standingAmong(bests: { studentId: string; score: number }[], studentId: string, score: number) {
  const others = bests.filter((b) => b.studentId !== studentId);
  const below = others.filter((b) => b.score < score).length;
  const above = others.filter((b) => b.score > score).length;
  const total = others.length + 1;
  return {
    total,
    percentile: Math.round((below / total) * 1000) / 10,
    rank: above + 1,
  };
}

// One attempt's standing, plus the student's best standing on the same test
// (the one that counts - it equals this attempt's when this is their best).
export async function queryStanding(db: Db, testId: string, studentId: string, myScore: number) {
  const bests = await queryBestScores(db, testId);
  const bestScore = Math.max(myScore, bests.find((b) => b.studentId === studentId)?.score ?? 0);
  return {
    ...standingAmong(bests, studentId, myScore),
    bestScore,
    best: standingAmong(bests, studentId, bestScore),
  };
}

// Difficulty % per question: wrong answers / attempts that answered it.
export function difficultyByQuestion(
  stats: { questionId: string; optionId: string; count: number }[],
  correctOptionIdByQuestion: Map<string, string | undefined>,
  questionIds: string[]
) {
  const attempted = new Map<string, number>();
  const correct = new Map<string, number>();
  for (const s of stats) {
    attempted.set(s.questionId, (attempted.get(s.questionId) ?? 0) + s.count);
    if (s.optionId === correctOptionIdByQuestion.get(s.questionId)) {
      correct.set(s.questionId, (correct.get(s.questionId) ?? 0) + s.count);
    }
  }
  return new Map<string, number | null>(
    questionIds.map((id) => {
      const total = attempted.get(id) ?? 0;
      const wrong = total - (correct.get(id) ?? 0);
      return [id, total > 0 ? Math.round((wrong / total) * 100) : null];
    })
  );
}

// ---- cached versions used by the pages ---------------------------------------

export function getQuestionStats(testId: string) {
  return unstable_cache(() => queryQuestionStats(prisma, testId), ["question-stats", testId], {
    revalidate: 60,
    tags: [`test-stats-${testId}`],
  })();
}

export function getLeaderboardTop(testId: string) {
  return unstable_cache(() => queryLeaderboardTop(prisma, testId), ["leaderboard-top", testId], {
    revalidate: 30,
    tags: [`test-stats-${testId}`],
  })();
}

// The whole question paper with answers and explanations, for the results page.
export function getTestForResults(testId: string) {
  return unstable_cache(
    () =>
      prisma.test.findUnique({
        where: { id: testId },
        include: {
          sections: {
            orderBy: { order: "asc" },
            include: {
              questions: {
                orderBy: { order: "asc" },
                include: {
                  options: { orderBy: { order: "asc" } },
                  passage: { select: { id: true, title: true, text: true } },
                },
              },
            },
          },
        },
      }),
    ["test-for-results", testId],
    { revalidate: 120, tags: ["tests"] }
  )();
}

// Just what grading needs: which option is right for each question.
export function getAnswerKey(testId: string) {
  return unstable_cache(
    () =>
      prisma.test.findUnique({
        where: { id: testId },
        select: {
          targetExam: true,
          noNegativeMarking: true,
          sections: {
            select: {
              questions: {
                select: {
                  id: true,
                  marks: true,
                  options: { select: { id: true, isCorrect: true } },
                },
              },
            },
          },
        },
      }),
    ["answer-key", testId],
    { revalidate: 120, tags: ["tests"] }
  )();
}

// A slim copy of the paper for the results page's SUMMARY (scores, sections,
// topics, difficulty): ids, marks, topics and which option is correct - no
// question text, passages or explanations. The full text is only loaded on
// demand when a student opens the answer review.
export function getTestForResultsSummary(testId: string) {
  return unstable_cache(
    () =>
      prisma.test.findUnique({
        where: { id: testId },
        select: {
          id: true,
          title: true,
          targetExam: true,
          noNegativeMarking: true,
          sections: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              name: true,
              questions: {
                orderBy: { order: "asc" },
                select: {
                  id: true,
                  marks: true,
                  topic: true,
                  options: { orderBy: { order: "asc" }, select: { id: true, isCorrect: true } },
                },
              },
            },
          },
        },
      }),
    ["test-for-results-summary", testId],
    { revalidate: 120, tags: ["tests"] }
  )();
}
