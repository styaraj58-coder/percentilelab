// /llms.txt: a plain-text guide to the site for AI assistants and their
// crawlers (the emerging llms.txt convention). It is built from the same exam
// data and article list the site itself uses, so it never goes stale.
import { examDisplayName, exams, postgraduateExams, undergraduateExams } from "@/lib/exam-data";
import { prisma } from "@/lib/prisma";
import { calculatorPath } from "@/lib/score-rules";
import { SITE_EMAIL, SITE_PHONE, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const OFFICIAL: Record<string, string> = {
  "mah-cet": "cetcell.mahacet.org",
  "ug-bms-cet": "cetcell.mahacet.org",
  cat: "iimcat.ac.in",
  mat: "mat.aima.in",
  atma: "atmaaims.com",
};

export async function GET() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { updatedAt: "desc" },
    select: { slug: true, title: true, excerpt: true },
    take: 40,
  });

  const examLine = (exam: (typeof exams)[number]) => {
    const name = examDisplayName(exam);
    const dates = exam.tentativeDates
      .filter((d) => /exam day|test windows/i.test(d.label))
      .map((d) => `${d.label.replace(/ - /, ": ")}: ${d.window}`)
      .join("; ");
    return `- [${name} - ${exam.fullName}](${SITE_URL}/exams/${exam.slug}): ${exam.pattern.totalQuestions}, ${exam.pattern.duration}; ${exam.pattern.markingScheme}.${
      dates ? ` ${dates}.` : ""
    } Official source: ${OFFICIAL[exam.slug] ?? "the conducting body"}.`;
  };

  const lines = [
    "# Percentile Lab",
    "",
    "> Percentile Lab (percentilelab.in) is an online test-prep platform for MBA and undergraduate management entrance exams in India: MBA CET (MAH-CET), CAT, MAT, ATMA and UG BMS CET. It offers timed mock tests with percentile, section-wise and time-per-question analysis, free practice questions, score and percentile calculators, live courses and exam guides.",
    "",
    `Founder: Satya Raj, an aptitude trainer with 5+ years in test preparation (Quantitative Aptitude and Logical Reasoning), a 99+ percentile scorer in MAH MBA CET who has mentored 2,000+ students. A team of exam-preparation experts double-checks every question and any error is corrected manually. Contact: ${SITE_EMAIL}, ${SITE_PHONE.replace("+91", "+91 ")}. Exam facts below are checked against the conducting bodies' notices; where a date is not announced, the page says so. Always confirm dates on the official source.`,
    "",
    "## Exams (patterns, syllabus, dates)",
    "",
    ...postgraduateExams.map(examLine),
    "",
    "Undergraduate entrance exams:",
    ...undergraduateExams.map(examLine),
    "",
    "## Free tools and practice",
    "",
    `- [Free MBA CET mock tests (full-length, diagnostic and sectional, with a free account)](${SITE_URL}/free-mba-cet-mock-test)`,
    `- [10 free sample questions, no signup](${SITE_URL}/sample-test)`,
    `- [Free practice questions with answers](${SITE_URL}/practice-questions)`,
    `- [Sample mock analysis report](${SITE_URL}/sample-report)`,
    `- [Percentile calculator (rank to percentile)](${SITE_URL}/tools/percentile-calculator)`,
    ...exams.map((e) => `- [${examDisplayName(e)} score calculator](${SITE_URL}${calculatorPath(e.slug)})`),
    "",
    "## Colleges",
    "",
    `- [MBA, MMS and PGDM colleges in Maharashtra with fees](${SITE_URL}/colleges): by city, budget, degree and whether MBA CET is accepted.`,
    "",
    "## Mock tests and courses",
    "",
    `- [All mock tests](${SITE_URL}/tests)`,
    ...exams.map((e) => `- [${examDisplayName(e)} test series](${SITE_URL}/test-series/${e.slug}) and [course](${SITE_URL}/courses/${e.slug})`),
    "",
    "## Articles",
    "",
    ...posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})${p.excerpt ? `: ${p.excerpt.replace(/\s+/g, " ").trim()}` : ""}`),
    "",
    "## About and policies",
    "",
    `- [About Percentile Lab](${SITE_URL}/about)`,
    `- [Refund policy](${SITE_URL}/refund-policy)`,
    `- [Privacy policy](${SITE_URL}/privacy-policy)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
