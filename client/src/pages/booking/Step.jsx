import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

/**
 * One numbered step of the booking flow. Open steps show their content; finished
 * steps collapse to a one-line summary with "Change"; later steps stay muted.
 */
export default function Step({ number, title, open, done, summary, onChange, children }) {
  const { t } = useTranslation();
  const headingRef = useRef(null);
  const wasOpen = useRef(open);

  // Move focus to a step when it opens (not on first render), so keyboard and
  // screen-reader users follow the flow.
  useEffect(() => {
    if (open && !wasOpen.current) headingRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const headingId = `step-${number}-title`;

  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-panel border transition-colors ${
        open ? "border-lash bg-surface" : "border-rule bg-surface/60"
      }`}
    >
      <div className="flex items-start justify-between gap-4 px-5 py-4 md:px-6 md:py-5">
        <div className="min-w-0">
          <h2
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className={`flex items-baseline gap-3 text-step-2 font-semibold outline-none ${open || done ? "text-lash" : "text-lash-soft"}`}
          >
            <span className="font-display text-step-2 tabular text-lash-soft">{number}</span>
            {title}
          </h2>
          {!open && done && summary && <p className="mt-1 pl-7 text-step-0 text-lash-soft">{summary}</p>}
        </div>
        {!open && done && onChange && (
          <button
            type="button"
            onClick={onChange}
            className="min-h-[44px] shrink-0 text-step-0 font-semibold underline decoration-rule underline-offset-[6px] hover:decoration-lash"
          >
            {t("booking.change")}
            <span className="sr-only">: {title}</span>
          </button>
        )}
      </div>
      {open && <div className="px-5 pb-6 md:px-6">{children}</div>}
    </section>
  );
}
