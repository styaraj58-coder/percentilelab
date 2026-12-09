"use client";

import { OPEN_ENQUIRY_EVENT } from "@/components/enquire-now";

// "Join batch": opens the page's enquiry form with a message already filled in,
// so the team knows which batch the student is asking about.
export function JoinBatchButton({
  courseName,
  className,
  label = "Join batch",
  message,
}: {
  courseName: string;
  className?: string;
  label?: string;
  // What the enquiry form starts with. Defaults to a request to join the batch.
  message?: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent(OPEN_ENQUIRY_EVENT, { detail: { message: message ?? `I want to join the ${courseName} batch.` } })
        )
      }
      className={
        className ??
        "rounded-md bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold-light"
      }
    >
      {label}
    </button>
  );
}
