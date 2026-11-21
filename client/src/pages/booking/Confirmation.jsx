import { useState } from "react";
import { useTranslation } from "react-i18next";
import ReceiptModal from "../../components/ReceiptModal";
import { Button, Container } from "../../components/ui";
import { siteConfig, whatsappUrl } from "../../config/siteConfig";
import { buildGoogleCalendarUrl } from "../../utils/calendar";
import { formatSlot, serviceName } from "./bookingUtils";

export default function Confirmation({ booking, email, onBookAnother }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const [showReceipt, setShowReceipt] = useState(false);
  const reference = booking.bookingReference || booking._id;

  return (
    <Container className="pb-24 pt-12 md:pt-20">
      {showReceipt && <ReceiptModal booking={booking} onClose={() => setShowReceipt(false)} />}

      <div className="max-w-2xl">
        <h1 className="font-display text-step-6 md:text-step-7">{t("booking.confirmedTitle")}</h1>
        <p className="mt-4 text-step-1 text-lash-soft">{t("booking.confirmedLead", { email })}</p>

        <div className="mt-10 rounded-panel bg-patch px-6 py-5">
          <p className="text-step-0">{t("booking.reference")}</p>
          <p className="mt-1 font-display text-step-5 tabular tracking-wide">{reference}</p>
        </div>

        <dl className="mt-8 divide-y divide-rule border-y border-rule text-step-1">
          {[
            [t("booking.treatment"), serviceName(booking.service, lang)],
            [t("booking.dateTime"), formatSlot(booking.slot, lang)],
            [t("booking.total"), `€${booking.service?.price ?? ""}`],
            [t("contact.address"), siteConfig.address],
          ].map(([term, value]) => (
            <div key={term} className="grid grid-cols-[minmax(7rem,40%)_1fr] gap-4 py-3">
              <dt className="text-lash-soft">{term}</dt>
              <dd className="font-semibold first-letter:uppercase">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button href={buildGoogleCalendarUrl(booking, siteConfig)} target="_blank" rel="noopener noreferrer">
            {t("booking.addCalendar")}
          </Button>
          <Button
            variant="secondary"
            href={whatsappUrl(t("booking.whatsappText", { ref: reference, name: booking.customerName }))}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("booking.whatsapp")}
          </Button>
          <Button variant="secondary" onClick={() => setShowReceipt(true)}>{t("booking.printReceipt")}</Button>
        </div>

        <Button variant="quiet" className="mt-10" onClick={onBookAnother}>{t("booking.bookAnother")}</Button>
      </div>
    </Container>
  );
}
