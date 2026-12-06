import { Resend } from "resend";

import { describeSource, type Attribution } from "@/lib/attribution";

// "Found us via: google (organic), landed on /blog/..." for the team's emails.
function sourceLines(attribution?: Attribution | null) {
  if (!attribution) return [];
  return [
    `Found us via: ${describeSource(attribution.source, attribution.medium)}${attribution.referrerHost ? ` (${attribution.referrerHost})` : ""}`,
    `First page seen: ${attribution.landingPage}`,
    ...(attribution.utmCampaign ? [`Campaign: ${attribution.utmCampaign}`] : []),
  ];
}

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendNewStudentNotification(student: {
  name: string;
  email: string;
  phone: string;
  college?: string;
  course?: string;
  targetExam: string;
  signedUpFor?: string;
  attribution?: Attribution | null;
}) {
  const notifyEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!resend || !notifyEmail) {
    // Not configured yet — registration should never fail because of this.
    console.warn(
      "Skipping new-student email: RESEND_API_KEY or ADMIN_NOTIFICATION_EMAIL not set."
    );
    return;
  }

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Percentile Lab <onboarding@resend.dev>",
      to: notifyEmail,
      subject: `New student enrolled: ${student.name}`,
      text: [
        "A new student just created an account.",
        "",
        `Name: ${student.name}`,
        `Email: ${student.email}`,
        `Phone: ${student.phone}`,
        `College: ${student.college || "not given yet"}`,
        `Course: ${student.course || "not given yet"}`,
        `Target exam: ${student.targetExam}`,
        ...(student.signedUpFor ? [`Came from: ${student.signedUpFor} page (may want to enrol)`] : []),
        ...sourceLines(student.attribution),
        `Signed up: ${new Date().toLocaleString()}`,
      ].join("\n"),
    });
  } catch (error) {
    // A failed notification email should never block a real user's signup.
    console.error("Failed to send new-student notification email:", error);
  }
}

export async function sendEnquiryNotification(enquiry: {
  // What to call it in the subject, e.g. "date-alert sign-up"; default "enquiry".
  label?: string;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  attribution?: Attribution | null;
}) {
  const notifyEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!resend || !notifyEmail) {
    console.warn(
      "Skipping enquiry notification email: RESEND_API_KEY or ADMIN_NOTIFICATION_EMAIL not set."
    );
    return;
  }

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Percentile Lab <onboarding@resend.dev>",
      to: notifyEmail,
      subject: `New ${enquiry.label ?? "enquiry"}: ${enquiry.name}`,
      text: [
        `A new ${enquiry.label ?? "enquiry"} came in from the website.`,
        "",
        `Name: ${enquiry.name}`,
        `Phone: ${enquiry.phone}`,
        enquiry.email ? `Email: ${enquiry.email}` : null,
        enquiry.message ? `Message: ${enquiry.message}` : null,
        ...sourceLines(enquiry.attribution),
        `Submitted: ${new Date().toLocaleString()}`,
      ]
        .filter(Boolean)
        .join("\n"),
    });
  } catch (error) {
    console.error("Failed to send enquiry notification email:", error);
  }
}

export async function sendPasswordResetEmail(user: {
  name: string;
  email: string;
  resetUrl: string;
}) {
  if (!resend) {
    console.warn("Skipping password reset email: RESEND_API_KEY not set.");
    return;
  }

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Percentile Lab <onboarding@resend.dev>",
      to: user.email,
      subject: "Reset your Percentile Lab password",
      text: [
        `Hi ${user.name},`,
        "",
        "We got a request to reset your Percentile Lab password. Click the link below to choose a new one — it expires in 1 hour:",
        "",
        user.resetUrl,
        "",
        "If you didn't request this, you can safely ignore this email.",
      ].join("\n"),
    });
  } catch (error) {
    // Never let a failed email surface details to the caller — the
    // forgot-password flow always shows the same generic message either
    // way, to avoid leaking which emails have accounts.
    console.error("Failed to send password reset email:", error);
  }
}

export async function sendFeedbackNotification(fb: {
  name: string;
  email: string;
  exam: string;
  rating: number;
  publishAs: string;
  quote?: string | null;
}) {
  const notifyEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!resend || !notifyEmail) {
    console.warn("Skipping feedback notification email: RESEND_API_KEY or ADMIN_NOTIFICATION_EMAIL not set.");
    return;
  }

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Percentile Lab <onboarding@resend.dev>",
      to: notifyEmail,
      subject: `New beta feedback: ${fb.rating}/5 from ${fb.name}`,
      text: [
        "A student submitted feedback.",
        "",
        `Name: ${fb.name}`,
        `Email: ${fb.email}`,
        `Exam: ${fb.exam}`,
        `Rating: ${fb.rating}/5`,
        `Publishing: ${fb.publishAs === "PRIVATE" ? "keep private" : fb.publishAs}`,
        fb.quote ? `Testimonial: ${fb.quote}` : null,
        "",
        "Review it in the admin under Feedback.",
      ]
        .filter((l) => l !== null)
        .join("\n"),
    });
  } catch (error) {
    console.error("Failed to send feedback notification email:", error);
  }
}
