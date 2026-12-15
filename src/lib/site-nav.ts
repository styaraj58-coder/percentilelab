// Main navigation, shared by the header (desktop dropdowns and the mobile
// menu) so both always list the same pages.
import { examDisplayName, postgraduateExams, undergraduateExams } from "@/lib/exam-data";

export type NavLink = { href: string; label: string };
export type NavGroup = { heading?: string; links: NavLink[] };
export type NavItem = { href: string; label: string; groups?: NavGroup[] };

export const mainNav: NavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/exams",
    label: "Exams",
    groups: [
      {
        heading: "MBA / PGDM entrance exams",
        links: postgraduateExams.map((exam) => ({ href: `/exams/${exam.slug}`, label: examDisplayName(exam) })),
      },
      {
        heading: "Undergraduate entrance exams",
        links: undergraduateExams.map((exam) => ({ href: `/exams/${exam.slug}`, label: examDisplayName(exam) })),
      },
    ],
  },
  {
    href: "/courses",
    label: "Courses",
    groups: [
      {
        heading: "Live courses",
        links: [...postgraduateExams, ...undergraduateExams].map((exam) => ({
          href: `/courses/${exam.slug}`,
          label: `${examDisplayName(exam)} course`,
        })),
      },
      { links: [{ href: "/courses", label: "Compare all courses and prices" }] },
    ],
  },
  {
    href: "/tests",
    label: "Mock Tests",
    groups: [
      {
        links: [
          { href: "/free-mba-cet-mock-test", label: "Free MBA CET mock tests" },
          { href: "/tests", label: "All mock tests" },
          { href: "/test-series", label: "Test series by exam" },
          { href: "/sample-report", label: "Sample analysis report" },
        ],
      },
    ],
  },
  { href: "/colleges", label: "Colleges" },
  {
    href: "/resources",
    label: "Free Prep",
    groups: [
      {
        links: [
          { href: "/sample-test", label: "10 free questions (no signup)" },
          { href: "/practice-questions", label: "Free practice questions" },
          { href: "/tools/mba-cet-score-calculator", label: "MBA CET score calculator" },
          { href: "/tools/percentile-calculator", label: "Percentile calculator" },
          { href: "/blog", label: "Preparation articles" },
          { href: "/resources", label: "All free prep" },
        ],
      },
    ],
  },
  { href: "/about", label: "About" },
];
