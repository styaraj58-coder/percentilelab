"use server";

import { auth } from "@/auth";
import { sendEnquiryNotification } from "@/lib/email";
import { recordEnquiry } from "@/lib/enquiries";
import { examDisplayName, exams } from "@/lib/exam-data";
import { isPlanKind, planName } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export type EnrolState = { error?: string; success?: boolean } | undefined;

// A logged-in student asking to join a course or test series. There is no
// online payment, so this tells the team, who confirm the seat and payment
// with the student directly.
export async function requestEnrolment(
  _prevState: EnrolState,
  formData: FormData
): Promise<EnrolState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "Please log in first." };

  const plan = formData.get("plan");
  const exam = exams.find((e) => e.slug === formData.get("exam"));
  if (!isPlanKind(plan) || !exam) return { error: "Something went wrong. Please reload and try again." };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, phone: true, targetExam: true },
  });
  if (!user) return { error: "Please log in again." };

  const message = `Enrolment request: ${planName(plan, examDisplayName(exam))}. Registered exam: ${user.targetExam ?? "not set"}.`;
  await Promise.all([
    sendEnquiryNotification({ name: user.name, phone: user.phone ?? "", email: user.email, message }),
    recordEnquiry({
      kind: "ENROLMENT",
      name: user.name,
      phone: user.phone ?? "",
      email: user.email,
      message,
      plan,
      examSlug: exam.slug,
      page: `/${plan === "course" ? "courses" : "test-series"}/${exam.slug}`,
      userId: session.user.id,
    }),
  ]);

  return { success: true };
}
