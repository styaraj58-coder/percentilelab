import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";
import { REFUND_DAYS } from "@/lib/plans";
import { SITE_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund Policy | Percentile Lab",
  description:
    "When you can get a refund for a Percentile Lab live course (until 7 days after your batch starts) or the Test Series (within 7 days of payment), and how to ask for one.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  const email = (
    <a href={`mailto:${SITE_EMAIL}`} className="font-semibold text-brand-navy hover:text-brand-gold">
      {SITE_EMAIL}
    </a>
  );

  return (
    <LegalPage
      eyebrow="Policies"
      title="Refund policy"
      updated="1 December 2026"
      intro={
        <>
          <p>
            This policy explains when you can get your money back for a paid
            Percentile Lab course or the Test Series, and how to ask. It applies
            to purchases made through percentilelab.in, our Android app and our
            team.
          </p>
          <div className="rounded-xl border border-brand-gold/40 bg-brand-cream p-4 text-sm">
            <p className="font-semibold text-brand-navy">In short</p>
            <ul className="mt-2 space-y-1.5 [&_li]:ml-5 [&_li]:list-disc">
              <li>
                <strong>Live courses:</strong> full refund if you ask before your
                batch starts or within {REFUND_DAYS} days of the batch start date.
                No refund after that.
              </li>
              <li>
                <strong>Test Series:</strong> full refund if you ask within{" "}
                {REFUND_DAYS} days of paying and have not submitted any paid
                (&ldquo;Test series&rdquo;) test.
              </li>
              <li>Free tests and the free sample cost nothing, so there is nothing to refund.</li>
            </ul>
          </div>
        </>
      }
      sections={[
        {
          title: "How payment works",
          body: (
            <p>
              No payment is taken on the website. When you ask to enrol, our
              team contacts you to confirm your seat and shares the payment
              details. The price is the one shown on the course or test-series
              page. Keep your payment receipt or transaction reference - you
              will need it to ask for a refund.
            </p>
          ),
        },
        {
          title: "Live courses",
          body: (
            <>
              <p>
                You can cancel and get a full refund of the amount you paid if
                you ask <strong>before your batch starts</strong> or{" "}
                <strong>within {REFUND_DAYS} days of the batch start date</strong>.
                The batch start date is the date of the batch&apos;s first
                scheduled live class, as we told you when you enrolled. For
                example, if your batch starts on 1 January, you can ask for a
                refund until the end of 8 January.
              </p>
              <p>
                After those {REFUND_DAYS} days, course fees are not refundable,
                including for classes you missed or stopped attending.
              </p>
              <p>
                If you join a batch after it has started, the {REFUND_DAYS} days
                still count from the batch start date, not from the day you joined.
              </p>
            </>
          ),
        },
        {
          title: "Test Series",
          body: (
            <>
              <p>
                The Test Series has no batch. You can get a full refund if you ask{" "}
                <strong>within {REFUND_DAYS} days of your payment</strong> and you
                have <strong>not submitted any paid test</strong> - a test marked
                &ldquo;Test series&rdquo; on the test-series page.
              </p>
              <p>
                Taking the free tests does not affect your refund. Once you have
                submitted a paid test, or after {REFUND_DAYS} days from payment,
                the Test Series is not refundable.
              </p>
            </>
          ),
        },
        {
          title: "If we cancel or postpone a batch",
          body: (
            <p>
              If we cancel a batch, or move its start date, you can choose a full
              refund or a seat in another batch, whatever the date.
            </p>
          ),
        },
        {
          title: "How to ask for a refund",
          body: (
            <>
              <p>Email {email} or message us on WhatsApp at +91 80531 34016 with:</p>
              <ul>
                <li>your name and the email or phone number you registered with,</li>
                <li>the course or test series you paid for,</li>
                <li>the payment date and receipt or transaction reference.</li>
              </ul>
              <p>
                The date we receive your message is the date of your request, so
                a request sent within the window counts even if we reply later.
              </p>
            </>
          ),
        },
        {
          title: "When you get the money",
          body: (
            <p>
              We reply within 2 working days. Once a refund is approved, we send
              it to the account or payment method you paid from within 7 working
              days. Your bank may take a few more days to show it. Access to the
              course or the paid tests ends when the refund is approved.
            </p>
          ),
        },
        {
          title: "Questions",
          body: (
            <p>
              Write to {email} if anything here is unclear. You can also read our{" "}
              <Link href="/privacy-policy" className="font-semibold text-brand-navy hover:text-brand-gold">
                privacy policy
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
