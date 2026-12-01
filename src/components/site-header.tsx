import { auth } from "@/auth";
import { SiteHeaderClient } from "@/components/site-header-client";
import { exams } from "@/lib/exam-data";
import { EXAM_TARGET_EXAM } from "@/lib/site";
import { getPublishedTests } from "@/lib/tests-data";

export async function SiteHeader() {
  const [session, tests] = await Promise.all([auth(), getPublishedTests()]);
  const sessionInfo = session?.user
    ? { name: session.user.name ?? "", role: session.user.role }
    : null;
  // "Try a Free Test" only offers exams that have a free test to take.
  const freeExamSlugs = exams
    .filter((exam) => tests.some((t) => t.isFreePreview && t.targetExam === EXAM_TARGET_EXAM[exam.slug]))
    .map((exam) => exam.slug);

  return <SiteHeaderClient session={sessionInfo} freeExamSlugs={freeExamSlugs} />;
}
