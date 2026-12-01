"use server";

import { auth } from "@/auth";
import { sendEnquiryNotification } from "@/lib/email";
import { examSlugForTargetExam, examSlugFromPage, recordEnquiry } from "@/lib/enquiries";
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
  const session = await auth();
  const user = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, targetExam: true } })
    : null;

  await Promise.all([
    sendEnquiryNotification(parsed.data),
    recordEnquiry({
      kind: "ENQUIRY",
      ...parsed.data,
      examSlug: examSlugFromPage(page) ?? examSlugForTargetExam(user?.targetExam),
      page,
      userId: user?.id,
    }),
  ]);

  return { success: true };
}
