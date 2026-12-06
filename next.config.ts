import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The standalone pricing page was folded into the Courses page.
      { source: "/pricing", destination: "/courses", permanent: true },
      // A thin copy of the exam data that competed with the full guide for the
      // same searches ("mah cet exam pattern"); its content is in the guide.
      {
        source: "/blog/mah-cet-exam-pattern-syllabus-preparation-tips-and-top-colleges",
        destination: "/blog/mba-cet-exam-pattern-and-marking-scheme-2027",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
