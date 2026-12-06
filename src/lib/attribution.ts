// Where a visitor first came from. The browser works it out on their first
// visit (src/components/attribution-capture.tsx) and keeps it in a small
// first-party cookie; it is saved with their sign-up or enquiry, so the admin
// dashboard can show which channels bring students. No personal data in it.

export const ATTRIBUTION_COOKIE = "pl_src";
export const ATTRIBUTION_DAYS = 60;

export type Attribution = {
  // Channel: "google", "instagram", "whatsapp", "direct", a campaign's utm_source...
  source: string;
  // "organic", "cpc", "social", "referral", "ai", "none", or a campaign's utm_medium.
  medium: string;
  // The site that sent them, e.g. "www.google.com"; empty for direct visits.
  referrerHost: string;
  // The first page they landed on, e.g. "/blog/mba-cet-exam-pattern-2027".
  landingPage: string;
  utmCampaign: string;
};

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().replace(/[\u0000-\u001f]/g, "").slice(0, max) : "";

// Source and medium labels are plain lowercase words: anything else a link or
// cookie carries is dropped.
const label = (value: unknown, max: number) =>
  clean(value, max).toLowerCase().replace(/[^a-z0-9._ -]/g, "").trim();

// Hosts that send visitors, mapped to a channel label and a medium.
const KNOWN_REFERRERS: { test: RegExp; source: string; medium: string }[] = [
  { test: /(^|\.)gemini\.google\.com$/, source: "gemini", medium: "ai" },
  { test: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/, source: "chatgpt", medium: "ai" },
  { test: /(^|\.)perplexity\.ai$/, source: "perplexity", medium: "ai" },
  { test: /(^|\.)claude\.ai$/, source: "claude", medium: "ai" },
  { test: /(^|\.)copilot\.microsoft\.com$/, source: "copilot", medium: "ai" },
  { test: /(^|\.)google\.[a-z.]+$/, source: "google", medium: "organic" },
  { test: /(^|\.)bing\.com$/, source: "bing", medium: "organic" },
  { test: /(^|\.)duckduckgo\.com$/, source: "duckduckgo", medium: "organic" },
  { test: /(^|\.)(search\.)?yahoo\.[a-z.]+$/, source: "yahoo", medium: "organic" },
  { test: /(^|\.)ecosia\.org$/, source: "ecosia", medium: "organic" },
  { test: /(^|\.)instagram\.com$/, source: "instagram", medium: "social" },
  { test: /(^|\.)(facebook\.com|fb\.com|fb\.me)$/, source: "facebook", medium: "social" },
  { test: /(^|\.)(youtube\.com|youtu\.be)$/, source: "youtube", medium: "social" },
  { test: /(^|\.)(linkedin\.com|lnkd\.in)$/, source: "linkedin", medium: "social" },
  { test: /(^|\.)(twitter\.com|t\.co|x\.com)$/, source: "twitter", medium: "social" },
  { test: /(^|\.)(whatsapp\.com|wa\.me)$/, source: "whatsapp", medium: "social" },
  { test: /(^|\.)(telegram\.org|t\.me)$/, source: "telegram", medium: "social" },
  { test: /(^|\.)(reddit\.com)$/, source: "reddit", medium: "social" },
  { test: /(^|\.)quora\.com$/, source: "quora", medium: "social" },
];

// Works out the channel from the landing URL's tags and the referring site.
// A campaign tag (?utm_source=instagram) wins over the referrer, so links you
// share yourself are labelled exactly as you tagged them.
export function classifyVisit(input: {
  landingPath: string;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  paidClick?: boolean;
  referrerHost?: string | null;
  ownHost?: string | null;
}): Attribution {
  const referrerHost = clean(input.referrerHost, 100).toLowerCase();
  const own = clean(input.ownHost, 100).toLowerCase().replace(/^www\./, "");
  const external = referrerHost && referrerHost.replace(/^www\./, "") !== own ? referrerHost : "";
  const base = {
    referrerHost: external,
    landingPage: clean(input.landingPath, 200) || "/",
    utmCampaign: clean(input.utmCampaign, 60),
  };

  const utmSource = label(input.utmSource, 40);
  if (utmSource) {
    return { ...base, source: utmSource, medium: label(input.utmMedium, 40) || "campaign" };
  }
  if (external) {
    const known = KNOWN_REFERRERS.find((r) => r.test.test(external));
    if (known) {
      // A Google click that carried an ad id is paid, not organic.
      return { ...base, source: known.source, medium: input.paidClick && known.source === "google" ? "cpc" : known.medium };
    }
    return { ...base, source: external.replace(/^www\./, ""), medium: "referral" };
  }
  if (input.paidClick) return { ...base, source: "google", medium: "cpc" };
  return { ...base, source: "direct", medium: "none" };
}

// Reads the cookie's value defensively: it comes from the visitor's browser,
// so every field is trimmed and length-limited before it is stored.
export function parseAttribution(raw: string | null | undefined): Attribution | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(decodeURIComponent(raw));
    const source = label(data?.s, 40);
    if (!source) return null;
    return {
      source,
      medium: label(data?.m, 40) || "none",
      referrerHost: clean(data?.r, 100).toLowerCase(),
      landingPage: clean(data?.l, 200) || "/",
      utmCampaign: clean(data?.c, 60),
    };
  } catch {
    return null;
  }
}

export function serialiseAttribution(a: Attribution) {
  return encodeURIComponent(JSON.stringify({ s: a.source, m: a.medium, r: a.referrerHost, l: a.landingPage, c: a.utmCampaign }));
}

// The columns saved on a User or Enquiry row.
export function attributionColumns(a: Attribution | null) {
  return {
    leadSource: a?.source ?? null,
    leadMedium: a?.medium ?? null,
    referrerHost: a?.referrerHost || null,
    landingPage: a?.landingPage ?? null,
    utmCampaign: a?.utmCampaign || null,
  };
}

// "google (organic)" for the admin tables and emails.
export function describeSource(source: string | null | undefined, medium?: string | null) {
  if (!source) return "Before tracking began";
  return medium && medium !== "none" ? `${source} (${medium})` : source;
}
