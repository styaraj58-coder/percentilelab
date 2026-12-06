"use server";

import { z } from "zod";

import { auth } from "@/auth";
import { getAttribution } from "@/lib/attribution-server";
import { sendEnquiryNotification } from "@/lib/email";
import { recordEnquiry } from "@/lib/enquiries";
import { examDisplayName, exams } from "@/lib/exam-data";
import { prisma } from "@/lib/prisma";

export type LeadState = { error?: string; success?: boolean; contactKind?: "email" | "phone" } | undefined;

const schema = z.object({
  contact: z.string().trim().min(5, "Enter your WhatsApp number or email.").max(120),
  name: z.string().trim().max(80).optional(),
  exam: z.string().refine((slug) => exams.some((e) => e.slug === slug), "Choose your exam."),
  page: z.string().max(300).optional(),
});

// Someone who is not ready to enrol leaves a WhatsApp number or email to hear
// when registration opens, admit cards are out and results are announced. The
// team is emailed each one and sends the updates; nothing is sent automatically.
export async function captureDateAlertLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  // A hidden field real visitors never see: bots fill it in.
  if (String(formData.get("website") ?? "").trim() !== "") return { success: true };

  const parsed = schema.safeParse({
    contact: formData.get("contact"),
    name: formData.get("name") || undefined,
    exam: formData.get("exam"),
    page: formData.get("page") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const { contact, name, exam: examSlug, page } = parsed.data;
  const isEmail = contact.includes("@");
  const phoneDigits = contact.replace(/[\s().-]/g, "");
  if (isEmail ? !z.string().email().safeParse(contact).success : !/^\+?\d{10,15}$/.test(phoneDigits)) {
    return { error: "Enter a valid 10-digit WhatsApp number or an email address." };
  }
  const email = isEmail ? contact.toLowerCase() : null;
  const phone = isEmail ? "" : phoneDigits;

  try {
    // The same person asking twice in a day is counted once; a burst of
    // requests is refused, so the form cannot be used to flood the inbox.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = new Date(Date.now() - 10 * 60 * 1000);
    const [duplicate, burst] = await Promise.all([
      prisma.enquiry.findFirst({
        where: { kind: "ALERT", examSlug, createdAt: { gte: since }, ...(isEmail ? { email } : { phone }) },
        select: { id: true },
      }),
      prisma.enquiry.count({ where: { kind: "ALERT", createdAt: { gte: recent } } }),
    ]);
    if (duplicate) return { success: true, contactKind: isEmail ? "email" : "phone" };
    if (burst >= 40) return { error: "Too many requests right now. Please try again in a few minutes." };
  } catch {
    // If the check cannot run, carry on: losing a lead is worse than a duplicate.
  }

  const examName = examDisplayName(exams.find((e) => e.slug === examSlug)!);
  const message = `Wants ${examName} date alerts (registration, admit card, results) and new free mocks.`;
  const [session, attribution] = await Promise.all([auth(), getAttribution()]);

  await Promise.all([
    sendEnquiryNotification({
      label: "date-alert sign-up",
      name: name || "Website visitor",
      phone,
      email: email ?? undefined,
      message,
      attribution,
    }),
    recordEnquiry({
      kind: "ALERT",
      name: name || "Website visitor",
      phone,
      email,
      message,
      examSlug,
      page: page ?? null,
      userId: session?.user?.id ?? null,
      attribution,
    }),
  ]);

  return { success: true, contactKind: isEmail ? "email" : "phone" };
}
