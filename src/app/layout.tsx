import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import { JsonLd } from "@/components/json-ld";
import { RegisterServiceWorker } from "@/components/register-service-worker";
import {
  SITE_EMAIL,
  SITE_GOOGLE_VERIFICATION,
  SITE_INSTAGRAM,
  SITE_LINKEDIN,
  SITE_NAME,
  SITE_PHONE,
  SITE_URL,
} from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.percentilelab.in"),
  ...(SITE_GOOGLE_VERIFICATION ? { verification: { google: SITE_GOOGLE_VERIFICATION } } : {}),
  title: "Percentile Lab (percentilelab.in) | MBA CET Mock Tests",
  description:
    "Percentile Lab (percentilelab.in): online MBA CET test prep. Timed mock tests with percentile and section-wise analysis, plus CAT, MAT, ATMA and UG BMS CET.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    title: "Percentile Lab (percentilelab.in) | MBA CET Mock Tests",
    description:
      "Percentile Lab (percentilelab.in) is an online MBA CET test-prep platform: timed mock tests with percentile, section-wise and time-per-question analysis.",
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Percentile Lab",
  },
};

export const viewport: Viewport = {
  themeColor: "#14224b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased bg-white text-brand-ink">
        <noscript>
          <style>{".reveal { opacity: 1 !important; transform: none !important; }"}</style>
        </noscript>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "EducationalOrganization",
                "@id": `${SITE_URL}/#organization`,
                name: SITE_NAME,
                alternateName: ["percentilelab.in", "PercentileLab"],
                description:
                  "Percentile Lab (percentilelab.in) is an online test-prep platform for MBA CET (MAH-CET), CAT, MAT, ATMA and UG BMS CET, with timed mock tests, percentile and section-wise analysis, live courses and exam guides. Founded by Satya Raj.",
                url: SITE_URL,
                logo: `${SITE_URL}/logo.png`,
                email: SITE_EMAIL,
                telephone: SITE_PHONE,
                sameAs: [SITE_INSTAGRAM, SITE_LINKEDIN],
                founder: {
                  "@type": "Person",
                  name: "Satya Raj",
                  url: `${SITE_URL}/about`,
                  jobTitle: "Founder, Product Manager and Aptitude Trainer",
                  description:
                    "Education professional with 5+ years in test preparation, specialising in Quantitative Aptitude and Logical Reasoning. 99+ percentile in MAH MBA CET; has mentored 2,000+ students.",
                  knowsAbout: [
                    "MAH MBA CET preparation",
                    "Quantitative Aptitude",
                    "Logical Reasoning",
                    "Competitive exam strategy",
                  ],
                },
              },
              {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                url: SITE_URL,
                name: SITE_NAME,
                publisher: { "@id": `${SITE_URL}/#organization` },
                inLanguage: "en-IN",
              },
            ],
          }}
        />
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
