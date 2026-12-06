"use client";

import { useEffect } from "react";

import {
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_DAYS,
  classifyVisit,
  parseAttribution,
  serialiseAttribution,
} from "@/lib/attribution";

// Remembers where a visitor first came from, in a small first-party cookie
// that is read when they sign up or send an enquiry. Renders nothing. The
// first real source is kept; a visit that arrived with no source ("direct")
// is replaced if a later visit shows one.
export function AttributionCapture() {
  useEffect(() => {
    try {
      const existing = parseAttribution(
        document.cookie
          .split("; ")
          .find((c) => c.startsWith(`${ATTRIBUTION_COOKIE}=`))
          ?.slice(ATTRIBUTION_COOKIE.length + 1)
      );
      if (existing && existing.source !== "direct") return;

      const params = new URLSearchParams(window.location.search);
      let referrerHost = "";
      try {
        referrerHost = document.referrer ? new URL(document.referrer).hostname : "";
      } catch {
        referrerHost = "";
      }
      const visit = classifyVisit({
        landingPath: window.location.pathname,
        utmSource: params.get("utm_source"),
        utmMedium: params.get("utm_medium"),
        utmCampaign: params.get("utm_campaign"),
        paidClick: params.has("gclid"),
        referrerHost,
        ownHost: window.location.hostname,
      });
      // Nothing new to learn from another direct visit.
      if (existing && visit.source === "direct") return;

      document.cookie = `${ATTRIBUTION_COOKIE}=${serialiseAttribution(visit)}; max-age=${ATTRIBUTION_DAYS * 86400}; path=/; samesite=lax${
        window.location.protocol === "https:" ? "; secure" : ""
      }`;
    } catch {
      // Tracking must never get in the way of the page.
    }
  }, []);

  return null;
}
