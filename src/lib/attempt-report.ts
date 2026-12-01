// The analysis shown after a test: section scores, weak topics, pacing and
// recommended actions. Shared by the student results page and the public
// sample report, so the sample is built by exactly the same rules.
import { roundMarks } from "@/lib/marking";

export type ReportQuestion = {
  id: string;
  marks: number;
  topic: string | null;
  options: { id: string; isCorrect: boolean }[];
};

export type ReportSection = { id: string; name: string; questions: ReportQuestion[] };

export type ReportAnswer = { selectedOptionId: string | null; timeSpentSeconds: number };

export type ReportRow = { index: number; id: string; difficulty: number | null; seconds: number };

// Below this many students a test's percentile is shown as provisional:
// with a small group, one more student can move it a lot.
export const PERCENTILE_PROVISIONAL_BELOW = 30;

// A topic needs at least this many questions in the test before it can be
// called weak; one or two questions say more about luck than about the topic.
const MIN_TOPIC_QUESTIONS = 3;

export function buildAttemptReport(
  sections: ReportSection[],
  answerByQuestion: Map<string, ReportAnswer>,
  negativeRatio: number,
  difficulty: Map<string, number | null> = new Map()
) {
  const sectionStats = sections.map((section) => {
    let correctMarks = 0;
    let penaltyMarks = 0;
    let sectionTotalMarks = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let answeredCount = 0;
    let seconds = 0;

    for (const question of section.questions) {
      sectionTotalMarks += question.marks;
      const answer = answerByQuestion.get(question.id);
      seconds += answer?.timeSpentSeconds ?? 0;
      const correctOption = question.options.find((o) => o.isCorrect);
      if (answer?.selectedOptionId) answeredCount += 1;
      if (correctOption && answer?.selectedOptionId === correctOption.id) {
        correctMarks += question.marks;
        correctCount += 1;
      } else if (answer?.selectedOptionId) {
        penaltyMarks += question.marks * negativeRatio;
        wrongCount += 1;
      }
    }

    const questionCount = section.questions.length;
    return {
      id: section.id,
      name: section.name,
      correctMarks: roundMarks(correctMarks - penaltyMarks),
      penaltyMarks: roundMarks(penaltyMarks),
      sectionTotalMarks,
      correctCount,
      wrongCount,
      answeredCount,
      questionCount,
      seconds,
      accuracy: questionCount > 0 ? Math.round((correctCount / questionCount) * 100) : 0,
    };
  });

  const allQuestions = sections.flatMap((s) => s.questions);
  const totalSeconds = sectionStats.reduce((sum, s) => sum + s.seconds, 0);
  const avgTime = allQuestions.length > 0 ? totalSeconds / allQuestions.length : 0;
  const correctCount = sectionStats.reduce((sum, s) => sum + s.correctCount, 0);
  const score = roundMarks(sectionStats.reduce((sum, s) => sum + s.correctMarks, 0));
  const totalMarks = sectionStats.reduce((sum, s) => sum + s.sectionTotalMarks, 0);
  const accuracy = allQuestions.length > 0 ? Math.round((correctCount / allQuestions.length) * 100) : 0;

  // Weak topics - only meaningful for tests whose questions carry topic tags.
  // Tests without topic data skip the section rather than show it empty.
  const topicAgg = new Map<string, { correct: number; total: number }>();
  for (const question of allQuestions) {
    if (!question.topic) continue;
    const entry = topicAgg.get(question.topic) ?? { correct: 0, total: 0 };
    entry.total += 1;
    const answer = answerByQuestion.get(question.id);
    const correctOption = question.options.find((o) => o.isCorrect);
    if (answer?.selectedOptionId && answer.selectedOptionId === correctOption?.id) {
      entry.correct += 1;
    }
    topicAgg.set(question.topic, entry);
  }
  const topicStats = [...topicAgg.entries()]
    .map(([topic, { correct, total }]) => ({
      topic,
      correct,
      total,
      accuracy: Math.round((correct / total) * 100),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);
  const weakTopics = topicStats.filter((t) => t.accuracy < 60 && t.total >= MIN_TOPIC_QUESTIONS);

  // Recommended action - a few rule-based, plain-language suggestions from
  // section accuracy, topic accuracy (if available) and pacing.
  const weakestSection = [...sectionStats].sort((a, b) => a.accuracy - b.accuracy)[0];
  const recommendations: string[] = [];
  if (weakestSection && sectionStats.length > 1) {
    recommendations.push(
      `${weakestSection.name} is your weakest section at ${weakestSection.accuracy}% accuracy (${weakestSection.correctCount}/${weakestSection.questionCount} correct) - spend your next study block there before moving on.`
    );
  }
  if (weakTopics.length > 0) {
    const worst = weakTopics[0];
    recommendations.push(
      `Within that, "${worst.topic}" stands out at just ${worst.accuracy}% accuracy (${worst.correct}/${worst.total}) - worth targeted practice on this topic specifically.`
    );
  }
  const unattemptedCount = allQuestions.filter((q) => !answerByQuestion.get(q.id)?.selectedOptionId).length;
  if (allQuestions.length > 0 && unattemptedCount / allQuestions.length > 0.15) {
    recommendations.push(
      `You left ${unattemptedCount} question(s) unattempted - if that wasn't intentional, work on pacing so you reach every question next time.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Solid, even performance across sections - no single weak spot to flag. Keep practicing at this pace and watch your percentile trend over your next few mocks."
    );
  }

  const correctRows: ReportRow[] = [];
  const incorrectRows: ReportRow[] = [];
  const notAttemptedRows: ReportRow[] = [];
  allQuestions.forEach((question, index) => {
    const answer = answerByQuestion.get(question.id);
    const correctOption = question.options.find((o) => o.isCorrect);
    const row: ReportRow = {
      index,
      id: question.id,
      difficulty: difficulty.get(question.id) ?? null,
      seconds: answer?.timeSpentSeconds ?? 0,
    };
    if (!answer?.selectedOptionId) notAttemptedRows.push(row);
    else if (answer.selectedOptionId === correctOption?.id) correctRows.push(row);
    else incorrectRows.push(row);
  });

  return {
    sectionStats,
    allQuestions,
    totalSeconds,
    avgTime,
    correctCount,
    score,
    totalMarks,
    accuracy,
    topicStats,
    weakTopics,
    recommendations,
    unattemptedCount,
    correctRows,
    incorrectRows,
    notAttemptedRows,
  };
}

export type AttemptReport = ReturnType<typeof buildAttemptReport>;

// "Compared with 12 students..." - the comparison group a percentile is
// measured against, in words. Each student counts once, at their best attempt.
export function percentileBasis(totalStudents: number) {
  return {
    provisional: totalStudents < PERCENTILE_PROVISIONAL_BELOW,
    text: `Compared with ${totalStudents} ${totalStudents === 1 ? "student" : "students"} who took this test, each counted once at their best attempt. If you retake it, your highest percentile is the one that counts.`,
  };
}
