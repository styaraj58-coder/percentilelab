export const SITE_URL = "https://www.percentilelab.in";
export const SITE_NAME = "Percentile Lab";
export const SITE_EMAIL = "percentilelab61@gmail.com";
export const SITE_PHONE = "+918053134016";
export const SITE_INSTAGRAM = "https://www.instagram.com/percentile.lab";
export const SITE_LINKEDIN = "https://www.linkedin.com/company/percentile-lab";
// IndexNow key: the same text is served at /<key>.txt (public/<key>.txt) so Bing
// and other engines can confirm the site owns it. It is meant to be public.
export const SITE_INDEXNOW_KEY = "f2759f93b6afaa848859aa5a7dff49c4";
// Google Search Console HTML-tag verification: the content value of
// <meta name="google-site-verification" content="..." />. Empty = no tag.
export const SITE_GOOGLE_VERIFICATION = "";

// Each exam's slug (see exam-data.ts) mapped to the targetExam value stored
// on Test rows (see MBA_ENTRANCE_EXAMS in validation.ts).
export const EXAM_TARGET_EXAM: Record<string, string> = {
  "mah-cet": "MH-CET (MBA)",
  cat: "CAT",
  mat: "MAT",
  atma: "ATMA",
  "ug-bms-cet": "UG BMS CET",
};
