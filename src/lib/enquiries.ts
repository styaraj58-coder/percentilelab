// Saving course enquiries and enrolment requests so they can be counted by
// exam. Saving is best effort: the team is emailed either way, so a database
// hiccup never loses an enquiry or shows the student an error.
import { attributionColumns, type Attribution } from "@/lib/attribution";
import { exams } from "@/lib/exam-data";
import { prisma } from "@/lib/prisma";
import { EXAM_TARGET_EXAM } from "@/lib/site";

// ENQUIRY: Enquire Now / call-back forms. ENROLMENT: the Enrol button.
// ALERT: a WhatsApp number or email left for date alerts.
export type EnquiryKind = "ENQUIRY" | "ENROLMENT" | "ALERT";

// The exam a page belongs to: /exams/cat, /courses/mah-cet,
// /test-series/atma, or any page with ?exam=<slug>.
export function examSlugFromPage(page: string | null | undefined) {
  if (!page) return null;
  const path = page.match(/^\/(?:exams|courses|test-series)\/([a-z0-9-]+)/)?.[1];
  const query = page.match(/[?&]exam=([a-z0-9-]+)/)?.[1];
  const slug = path ?? query;
  return slug && exams.some((e) => e.slug === slug) ? slug : null;
}

// A student's registered exam ("MH-CET (MBA)") as an exam slug ("mah-cet").
export function examSlugForTargetExam(targetExam: string | null | undefined) {
  if (!targetExam) return null;
  return Object.entries(EXAM_TARGET_EXAM).find(([, value]) => value === targetExam)?.[0] ?? null;
}

export async function recordEnquiry(data: {
  kind: EnquiryKind;
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  plan?: string | null;
  examSlug?: string | null;
  page?: string | null;
  userId?: string | null;
  // Where the visitor first came from, if known.
  attribution?: Attribution | null;
}) {
  try {
    await prisma.enquiry.create({
      data: {
        kind: data.kind,
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        message: data.message || null,
        plan: data.plan ?? null,
        examSlug: data.examSlug ?? null,
        page: data.page ? data.page.slice(0, 300) : null,
        userId: data.userId ?? null,
        ...attributionColumns(data.attribution ?? null),
      },
    });
  } catch (error) {
    console.error("Could not save enquiry:", error);
  }
}
