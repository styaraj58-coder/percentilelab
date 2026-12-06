import { cookies } from "next/headers";

import { ATTRIBUTION_COOKIE, parseAttribution } from "@/lib/attribution";

// The visitor's first-touch source, from the cookie the browser set on their
// first visit; null if they have none (cookies off, or visited before tracking).
export async function getAttribution() {
  const store = await cookies();
  return parseAttribution(store.get(ATTRIBUTION_COOKIE)?.value);
}
