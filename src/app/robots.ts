import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // "/exam/" with the slash: the live test screen is /exam/<attempt>. Without
        // it the rule is a prefix match and also blocks every /exams/... page.
        disallow: ["/admin", "/student", "/exam/", "/post-login"],
      },
    ],
    sitemap: "https://www.percentilelab.in/sitemap.xml",
  };
}
