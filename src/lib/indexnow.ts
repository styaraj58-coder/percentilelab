// IndexNow: tells Bing (and other engines that support it) the moment a page is
// added or changed, instead of waiting for the next crawl. Best effort: a
// failure here must never stop an admin saving an article.
import { SITE_INDEXNOW_KEY, SITE_URL } from "@/lib/site";

const ENDPOINT = "https://api.indexnow.org/indexnow";

export async function pingIndexNow(paths: string[]) {
  // Only the live site pings; local development and previews stay quiet.
  if (process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview") return { sent: 0 };
  const urlList = paths.map((p) => (p.startsWith("http") ? p : `${SITE_URL}${p}`));
  if (urlList.length === 0) return { sent: 0 };
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: SITE_INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${SITE_INDEXNOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(4000),
    });
    return { sent: urlList.length, status: res.status };
  } catch (error) {
    console.error("IndexNow ping failed:", error);
    return { sent: 0 };
  }
}
