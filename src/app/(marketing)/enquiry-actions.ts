"use server";

import { auth } from "@/auth";
import { getAttribution } from "@/lib/attribution-server";
import { sendEnquiryNotification } from "@/lib/email";
import { examSlugForTargetExam, examSlugFromPage, recordEnquiry } from "@/lib/enquiries";
import { exams } from "@/lib/exam-data";
import { prisma } from "@/lib/prisma";
import { enquirySchema } from "@/lib/validation";

export type EnquiryState = { error?: string; success?: boolean } | undefined;

export async function submitEnquiry(
  _prevState: EnquiryState,
  formData: FormData
): Promise<EnquiryState> {
  const parsed = enquirySchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }

  // The exam comes from the page it was sent from (a course or exam page),
  // or else from a logged-in student's registered exam.
  const page = typeof formData.get("page") === "string" ? String(formData.get("page")) : null;
  // A form that asks for the exam (the sample test's call-back) sends it.
  const chosenExam = exams.find((e) => e.slug === formData.get("exam"))?.slug ?? null;
  const session = await auth();
  const attribution = await getAttribution();
  const user = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, targetExam: true } })
    : null;

  await Promise.all([
    sendEnquiryNotification({ ...parsed.data, attribution }),
    recordEnquiry({
      kind: "ENQUIRY",
      ...parsed.data,
      examSlug: chosenExam ?? examSlugFromPage(page) ?? examSlugForTargetExam(user?.targetExam),
      page,
      userId: user?.id,
      attribution,
    }),
  ]);

  return { success: true };
}
