import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";
import { founder } from "@/lib/academic";
import { SITE_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy | Percentile Lab",
  description:
    "What personal data Percentile Lab collects, why, who can see it, who we share it with, how long we keep it and how to access, correct or delete it.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  const email = (
    <a href={`mailto:${SITE_EMAIL}`} className="font-semibold text-brand-navy hover:text-brand-gold">
      {SITE_EMAIL}
    </a>
  );

  return (
    <LegalPage
      eyebrow="Policies"
      title="Privacy policy"
      updated="7 December 2026"
      intro={
        <p>
          Percentile Lab (&ldquo;we&rdquo;) runs percentilelab.in and the
          Percentile Lab Android app. This policy explains what personal data we
          collect when you use them, why, and the choices you have. We collect
          only what we need to run your account, your tests and your enquiries,
          and we never sell your data.
        </p>
      }
      sections={[
        {
          title: "What we collect",
          body: (
            <ul>
              <li>
                <strong>Your account:</strong> name, email, phone number, the
                exam you are preparing for, and - if you add them - your college
                and course. Your password is stored only in scrambled (hashed)
                form; we cannot read it.
              </li>
              <li>
                <strong>Your tests:</strong> the answers you choose, the time you
                spend on each question, your scores and when you took each test.
              </li>
              <li>
                <strong>Enquiries, enrolment requests and date alerts:</strong> the
                name, phone, email and message you send, the WhatsApp number or
                email you give us to receive exam date alerts, and the page you
                sent it from. We use a number or email given for alerts only to
                send those alerts and new free mocks.
              </li>
              <li>
                <strong>Feedback:</strong> what you write in the feedback form,
                and how (or whether) you allow us to publish it.
              </li>
              <li>
                <strong>How you found us:</strong> the site or page that sent
                you to us (for example a Google search or an Instagram link) and
                the first page you saw, saved with your sign-up or enquiry so we
                know which of our channels work.
              </li>
              <li>
                <strong>Technical data:</strong> a login cookie that keeps you
                signed in, and the basic request logs (such as IP address and
                browser type) that our hosting provider records to run and
                protect the site.
              </li>
            </ul>
          ),
        },
        {
          title: "How we use it",
          body: (
            <ul>
              <li>to create and secure your account and let you take tests,</li>
              <li>to score your tests and build your analysis, percentile and rank,</li>
              <li>
                to reply to your enquiries and enrolment requests - by phone,
                WhatsApp or email,
              </li>
              <li>
                to tell our team when you sign up or send an enquiry, so we can
                help you,
              </li>
              <li>
                to improve our tests using combined figures, such as how many
                students got a question wrong,
              </li>
              <li>to send you a password-reset email when you ask for one.</li>
            </ul>
          ),
        },
        {
          title: "What other students can see",
          body: (
            <>
              <p>
                Each test has a leaderboard. Students who took the same test can
                see your name and your best score on it. Percentiles and the
                difficulty % of each question are worked out from everyone&apos;s
                results, without showing anyone else&apos;s answers.
              </p>
              <p>
                Feedback is published as a testimonial only if you chose to allow
                it, and only in the form you chose (full name, first name or
                anonymous).
              </p>
            </>
          ),
        },
        {
          title: "Who we share it with",
          body: (
            <>
              <p>
                We do not sell or rent your data, and we do not use it for
                advertising. We use these service providers to run the site, and
                they handle data only on our behalf:
              </p>
              <ul>
                <li><strong>Vercel</strong> - hosts the website.</li>
                <li>
                  <strong>Supabase</strong> - stores the database and uploaded
                  files, in its Mumbai (India) region.
                </li>
                <li><strong>Resend</strong> - sends our emails, such as password resets and team notifications.</li>
              </ul>
              <p>
                If you play an embedded YouTube video or tap the WhatsApp button,
                YouTube or WhatsApp handles that under its own privacy policy. We
                may also disclose data if the law requires it.
              </p>
            </>
          ),
        },
        {
          title: "Cookies",
          body: (
            <p>
              We use one essential cookie to keep you logged in, and one small
              cookie of our own that remembers which site or page first brought
              you here, for up to 60 days, so we can see which of our channels
              work. It holds no personal data and is not shared with anyone. We
              do not use advertising cookies or third-party trackers. The site
              may also save its own files on your device so it loads faster and
              works as an app.
            </p>
          ),
        },
        {
          title: "How long we keep it",
          body: (
            <p>
              We keep your account and test history while your account is
              active, so your progress is there when you come back. If you ask us
              to delete your account, we delete your personal data within 30
              days, except records we must keep by law, such as payment records.
              Enquiries from people without an account are kept for up to two
              years.
            </p>
          ),
        },
        {
          title: "Your rights",
          body: (
            <>
              <p>
                Under India&apos;s Digital Personal Data Protection Act, 2023,
                you can ask to see the personal data we hold about you, correct
                it, delete it, or withdraw your consent. You can change your
                name, phone, college and course yourself on your{" "}
                <Link href="/student/profile" className="font-semibold text-brand-navy hover:text-brand-gold">
                  profile page
                </Link>
                . For anything else, email {email} from your registered email
                address.
              </p>
              <p>
                Deleting your data closes your account and removes your test
                history.
              </p>
            </>
          ),
        },
        {
          title: "Students under 18",
          body: (
            <p>
              If you are under 18, please use Percentile Lab with the consent of
              a parent or guardian, who can contact us at {email} about your data.
            </p>
          ),
        },
        {
          title: "Security",
          body: (
            <p>
              The site uses HTTPS, passwords are stored hashed, and only our team
              can access student records. No system is perfectly secure, so
              please choose a password you do not use elsewhere and tell us at
              once if you think your account has been misused.
            </p>
          ),
        },
        {
          title: "Grievances and contact",
          body: (
            <p>
              For any question or complaint about your data, contact our
              grievance officer, {founder.name}, at {email}. We reply within 7
              days. If we change this policy, we update the date at the top of
              this page.
            </p>
          ),
        },
      ]}
    />
  );
}
