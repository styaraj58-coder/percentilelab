import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { attributionColumns } from "@/lib/attribution";
import { getAttribution } from "@/lib/attribution-server";
import { examDisplayName, exams } from "@/lib/exam-data";
import { isPlanKind, planName } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { sendNewStudentNotification } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, email, password, phone, college, course, targetExam } =
    parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const attribution = await getAttribution();

  // Public registration always creates a STUDENT account — admin accounts are
  // seeded separately (`npm run db:seed`) and never created via this endpoint.
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "STUDENT",
      phone,
      college: college || null,
      course: course || null,
      targetExam,
      ...attributionColumns(attribution),
    },
  });

  // The course or test series the student picked before signing up, if any.
  const interest = body?.interest;
  const interestExam = exams.find((e) => e.slug === interest?.exam);
  const signedUpFor =
    interestExam && isPlanKind(interest?.plan) ? planName(interest.plan, examDisplayName(interestExam)) : undefined;

  await sendNewStudentNotification({ name, email, phone, college, course, targetExam, signedUpFor, attribution });

  return NextResponse.json({ ok: true });
}
