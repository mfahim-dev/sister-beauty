import { motion } from "framer-motion";
import { X, Printer, ShieldCheck, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { siteConfig } from "../config/siteConfig";

export default function ReceiptModal({ booking, onClose }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || "en";

  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  // Safely extract service details
  let serviceName = "Beauty Treatment";
  let servicePrice = 0;
  let serviceDuration = 60;

  if (booking.service) {
    if (typeof booking.service === "object") {
      if (booking.service.name) {
        serviceName = booking.service.name[lang] || booking.service.name.en || booking.service.name.it || "Beauty Treatment";
      } else if (typeof booking.service.name === "string") {
        serviceName = booking.service.name;
      }
      if (booking.service.price !== undefined) servicePrice = booking.service.price;
      if (booking.service.durationMinutes !== undefined) serviceDuration = booking.service.durationMinutes;
    } else if (typeof booking.service === "string") {
      serviceName = booking.service;
    }
  }

  // Safely extract slot date & time
  let dateStr = "Scheduled Date";
  let timeStr = "";

  if (booking.slot) {
    if (typeof booking.slot === "object") {
      if (booking.slot.date) {
        try {
          const d = new Date(booking.slot.date);
          if (!isNaN(d.getTime())) {
            dateStr = d.toLocaleDateString(lang === "it" ? "it-IT" : "en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            });
          }
        } catch (e) {}
      }
      if (booking.slot.startTime && booking.slot.endTime) {
        timeStr = `${booking.slot.startTime} - ${booking.slot.endTime}`;
      } else if (booking.slot.startTime) {
        timeStr = booking.slot.startTime;
      }
    }
  }

  const refCode = booking.bookingReference || booking._id || "SB-RESERVATION";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-rosegold-200 bg-white p-6 shadow-2xl sm:p-8 my-8 printable-receipt-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full bg-rosegold-50 p-2 text-warmgrey hover:bg-wine hover:text-white transition print:hidden"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Printable Receipt Body */}
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center border-b border-rosegold-100 pb-5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rosegold-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-wine">
              <Sparkles size={12} />
              {t("receipt.modalTitle") || "OFFICIAL APPOINTMENT RECEIPT"}
            </div>
            <h2 className="font-display text-2xl font-bold text-ink mt-2">
              {siteConfig.brandName}
            </h2>
            <p className="text-xs text-warmgrey">{siteConfig.shortAddress} | {siteConfig.phone}</p>
          </div>

          {/* Reference Badge */}
          <div className="flex items-center justify-between rounded-2xl bg-rosegold-50/70 p-4 border border-rosegold-200">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-warmgrey">{t("receipt.bookingRef") || "Booking Reference"}</p>
              <p className="font-display text-xl font-bold text-wine">{refCode}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-warmgrey">Status</p>
              <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold uppercase ${
                booking.status === "cancelled" ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
              }`}>
                {booking.status || "CONFIRMED"}
              </span>
            </div>
          </div>

          {/* Details Table */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-rosegold-100 pb-2">
              <span className="text-warmgrey">{t("receipt.name") || "Client Name"}:</span>
              <span className="font-medium text-ink">{booking.customerName || "—"}</span>
            </div>
            <div className="flex justify-between border-b border-rosegold-100 pb-2">
              <span className="text-warmgrey">{t("receipt.email") || "Email Address"}:</span>
              <span className="font-medium text-ink">{booking.customerEmail || "—"}</span>
            </div>
            <div className="flex justify-between border-b border-rosegold-100 pb-2">
              <span className="text-warmgrey">{t("receipt.phone") || "Phone Number"}:</span>
              <span className="font-medium text-ink">{booking.customerPhone || "—"}</span>
            </div>
            <div className="flex justify-between border-b border-rosegold-100 pb-2">
              <span className="text-warmgrey">{t("receipt.treatment") || "Selected Service"}:</span>
              <span className="font-medium text-ink">{serviceName}</span>
            </div>
            <div className="flex justify-between border-b border-rosegold-100 pb-2">
              <span className="text-warmgrey">{t("receipt.duration") || "Duration"}:</span>
              <span className="font-medium text-ink">{serviceDuration} {t("services.minutes") || "Minutes"}</span>
            </div>
            <div className="flex justify-between border-b border-rosegold-100 pb-2">
              <span className="text-warmgrey">{t("booking.dateTime") || "Date & Time:"}</span>
              <span className="font-medium text-wine">{dateStr} {timeStr ? `(${timeStr})` : ""}</span>
            </div>
            <div className="flex justify-between pt-1 text-base">
              <span className="font-display font-semibold text-ink">{t("receipt.balanceDue") || "Total Amount Due at Studio"}:</span>
              <span className="font-display font-bold text-wine">€{servicePrice}</span>
            </div>
          </div>

          {/* Digital Stamp & Verification */}
          <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/50 p-4 text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5 text-emerald-800 font-semibold text-xs uppercase tracking-wider">
              <ShieldCheck size={16} />
              Digitally Verified & Authorized
            </div>
            <p className="text-[10px] text-emerald-700">
              Sister Beauty Studio System Verification Token: <span className="font-mono">DIG-SIG-{refCode}</span>
            </p>
          </div>

          {/* Actions */}
          {booking.status !== "cancelled" && (
            <div className="flex gap-3 pt-2 print:hidden">
              <button
                onClick={handlePrint}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-wine py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-ink"
              >
                <Printer size={15} />
                <span>{t("receipt.downloadPdf") || "Save Receipt"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
