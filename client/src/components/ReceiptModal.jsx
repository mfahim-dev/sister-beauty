import { useEffect, useId, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { siteConfig } from "../config/siteConfig";
import { formatSlot, serviceName } from "../pages/booking/bookingUtils";
import Logo from "./ui/Logo";
import { buttonClass } from "./ui";

/** Printable appointment summary. Uses the print rules for .printable-receipt-container in index.css. */
export default function ReceiptModal({ booking, onClose }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const cardRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!booking) return null;

  const reference = booking.bookingReference || booking._id;

  // Renders the receipt card to a PNG. On phones it opens the share sheet
  // ("Save image", WhatsApp…); elsewhere it downloads the file.
  const saveImage = async () => {
    setSaving(true);
    setSaveFailed(false);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const fileName = `sister-beauty-${reference}.png`;
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], fileName, { type: "image/png" });
      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      if (isTouchDevice && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: fileName });
      } else {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = fileName;
        link.click();
      }
    } catch (error) {
      if (error?.name !== "AbortError") setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };
  const service = typeof booking.service === "object" ? booking.service : null;
  const slot = typeof booking.slot === "object" ? booking.slot : null;
  const status = booking.status ? t(`manage.status.${booking.status}`, { defaultValue: booking.status }) : "";

  const rows = [
    [t("receipt.name"), booking.customerName],
    [t("receipt.email"), booking.customerEmail],
    [t("receipt.phone"), booking.customerPhone],
    [t("receipt.treatment"), service ? serviceName(service, lang) : ""],
    [t("receipt.duration"), service?.durationMinutes ? `${service.durationMinutes} ${t("common.minutes")}` : ""],
    [t("booking.dateTime"), slot ? formatSlot(slot, lang) : ""],
  ].filter(([, value]) => value);

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-lash/50 p-3 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="printable-receipt-container relative my-6 w-full max-w-lg overflow-hidden rounded-panel bg-surface shadow-[0_24px_60px_rgb(0_0_0/0.25)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-control text-lash-soft hover:text-lash print:hidden"
          aria-label={t("receipt.close")}
        >
          <X size={18} />
        </button>

        <div ref={cardRef} className="bg-surface p-6 pb-2 sm:p-8 sm:pb-2">
        <Logo descriptor className="text-[1.75rem]" />
        <p className="mt-2 text-step--1 text-lash-soft">
          {siteConfig.address}
          <br />
          {siteConfig.phone}, {siteConfig.email}
        </p>

        <h2 id={titleId} className="mt-6 text-step-1 font-semibold">{t("receipt.modalTitle")}</h2>
        <div className="mt-3 flex items-end justify-between gap-4 rounded-control bg-sunken px-4 py-3">
          <div>
            <p className="text-step--1 text-lash-soft">{t("receipt.bookingRef")}</p>
            <p className="font-display text-step-3 tabular">{reference}</p>
          </div>
          {status && <p className="text-right text-step--1 font-semibold">{status}</p>}
        </div>

        <dl className="mt-4 divide-y divide-rule text-step-0">
          {rows.map(([term, value]) => (
            <div key={term} className="grid grid-cols-[minmax(6rem,38%)_1fr] gap-4 py-2.5">
              <dt className="text-lash-soft">{term}</dt>
              <dd className="text-right font-medium first-letter:uppercase">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-2 flex items-baseline justify-between border-t-2 border-lash pt-3">
          <span className="font-semibold">{t("receipt.balanceDue")}</span>
          <span className="font-display text-step-4 tabular">€{service?.price ?? 0}</span>
        </div>
        <p className="mt-3 pb-4 text-step--1 text-lash-soft">{t("receipt.policyText")}</p>
        </div>

        {booking.status !== "cancelled" && (
          <div className="px-6 pb-6 pt-2 sm:px-8 sm:pb-8 print:hidden">
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={saveImage} disabled={saving} className={buttonClass("primary", "flex-1")}>
                {saving ? t("receipt.saving") : t("receipt.saveImage")}
              </button>
              <button type="button" onClick={() => window.print()} className={buttonClass("secondary", "flex-1")}>
                {t("receipt.print")}
              </button>
            </div>
            {saveFailed && <p role="alert" className="mt-3 text-step--1 text-error">{t("receipt.saveFailed")}</p>}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
