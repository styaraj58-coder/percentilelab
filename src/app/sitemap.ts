import type { MetadataRoute } from "next";

import { exams } from "@/lib/exam-data";
import { practiceCategories } from "@/lib/practice-questions";
import { prisma } from "@/lib/prisma";
import { calculatorPath, SCORE_RULES } from "@/lib/score-rules";

const BASE_URL = "https://www.percentilelab.in";

// Reads published blog posts from the database, so render per request
// instead of freezing the list at build time.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = [
    "",
    "/about",
    "/blog",
    "/colleges",
    "/courses",
    ...exams.map((exam) => `/courses/${exam.slug}`),
    "/test-series",
    "/sample-report",
    "/refund-policy",
    "/privacy-policy",
    ...exams.map((exam) => `/test-series/${exam.slug}`),
    "/exams",
    ...exams.map((exam) => `/exams/${exam.slug}`),
    "/practice-questions",
    ...practiceCategories.map((category) => `/practice-questions/${category.slug}`),
    "/resources",
    "/sample-test",
    "/tests",
    "/free-mba-cet-mock-test",
    "/tools/score-calculator",
    "/tools/percentile-calculator",
    ...SCORE_RULES.map((rule) => calculatorPath(rule.slug)),
  ];

  // No lastModified for the fixed pages: claiming "just now" on every request
  // teaches crawlers to ignore the date. Articles below carry their real date.
  const pages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    changeFrequency: route === "" || route === "/tests" || route === "/blog" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });

  return [
    ...pages,
    ...posts.map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
