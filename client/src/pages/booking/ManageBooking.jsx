import { useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../api/axios";
import ConfirmModal from "../../components/ConfirmModal";
import ReceiptModal from "../../components/ReceiptModal";
import { Button, Container, Field, Notice, inputClass } from "../../components/ui";
import useAvailability from "./useAvailability";
import DayTimePicker from "./DayTimePicker";
import { formatSlot, serviceName, slotDayKey } from "./bookingUtils";

const ACTIVE = ["pending", "confirmed"];

function Reschedule({ booking, onDone, onClose }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const availability = useAvailability();
  const [dayKey, setDayKey] = useState("");
  const [slot, setSlot] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api.post("/bookings/reschedule-client", {
        referenceCode: booking.bookingReference,
        newSlotId: slot._id,
      });
      onDone(t("manage.moved", { when: formatSlot(slot, lang) }));
    } catch (_error) {
      setError(t("manage.moveFailed"));
      setSlot(null);
      availability.reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-6 rounded-panel border border-lash bg-surface p-5 md:p-6">
      <h3 className="text-step-2 font-semibold">{t("manage.newTimeTitle")}</h3>
      <p className="mt-1 text-step-0 text-lash-soft">{t("manage.newTimeHint")}</p>
      <div className="mt-5">
        <DayTimePicker
          availability={availability}
          dayKey={dayKey || (slot ? slotDayKey(slot) : "")}
          onDayChange={setDayKey}
          slotId={slot?._id}
          onSlotChange={setSlot}
          excludeSlotId={booking.slot?._id}
        />
      </div>
      {error && <Notice tone="error" className="mt-5">{error}</Notice>}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button onClick={save} disabled={!slot || saving}>{saving ? t("manage.saving") : t("manage.save")}</Button>
        <Button variant="secondary" onClick={onClose}>{t("manage.keep")}</Button>
      </div>
    </div>
  );
}

export default function ManageBooking() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const [reference, setReference] = useState("");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ tone: "info", text: "" });
  const [rescheduling, setRescheduling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const lookup = async (code = reference) => {
    const trimmed = code.trim();
    if (!trimmed) return;
    setLoading(true);
    try {
      const response = await api.post("/bookings/lookup", { referenceCode: trimmed });
      const found = response.data[0] || null;
      setBooking(found);
      if (!found) setMessage({ tone: "warn", text: t("manage.notFound") });
      return found;
    } catch (_error) {
      setBooking(null);
      setMessage({ tone: "error", text: t("manage.lookupFailed") });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const cancel = async () => {
    const ref = booking.bookingReference;
    setConfirmCancel(false);
    try {
      await api.post("/bookings/cancel-client", { referenceCode: ref });
      await lookup(ref);
      setMessage({ tone: "ok", text: t("manage.cancelled", { ref }) });
    } catch (_error) {
      setMessage({ tone: "error", text: t("manage.cancelFailed") });
    }
  };

  const statusLabel = (status) => t(`manage.status.${status}`, { defaultValue: status });

  return (
    <Container className="pb-24 pt-10 md:pt-16">
      {showReceipt && booking && <ReceiptModal booking={booking} onClose={() => setShowReceipt(false)} />}
      {booking && (
        <ConfirmModal
          isOpen={confirmCancel}
          onClose={() => setConfirmCancel(false)}
          onConfirm={cancel}
          title={t("manage.cancelTitle", { ref: booking.bookingReference })}
          description={t("manage.cancelBody")}
          confirmText={t("manage.cancelYes")}
          cancelText={t("manage.cancelNo")}
          type="danger"
        />
      )}

      <div className="max-w-2xl">
        <h1 className="font-display text-step-5 md:text-step-6">{t("manage.title")}</h1>
        <p className="mt-2 text-step-1 text-lash-soft">{t("manage.lead")}</p>

        <form
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            setMessage({ tone: "info", text: "" });
            setRescheduling(false);
            lookup();
          }}
        >
          <Field label={t("manage.reference")} className="flex-1">
            {(props) => (
              <input
                {...props}
                className={`${inputClass} uppercase tabular tracking-wide placeholder:normal-case`}
                placeholder="SB-A1B2C3D4"
                autoCapitalize="characters"
                autoComplete="off"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                required
              />
            )}
          </Field>
          <Button type="submit" disabled={loading}>{loading ? t("manage.finding") : t("manage.find")}</Button>
        </form>

        {message.text && <Notice tone={message.tone} className="mt-6">{message.text}</Notice>}

        {booking && (
          <article className="mt-8 rounded-panel bg-surface p-5 md:p-6" aria-live="polite">
            <p className="text-step-0 text-lash-soft">{statusLabel(booking.status)}</p>
            <h2 className="mt-1 font-display text-step-4">{serviceName(booking.service, lang)}</h2>
            <p className="mt-1 text-step-1 first-letter:uppercase">{formatSlot(booking.slot, lang)}</p>
            <p className="mt-1 text-step-0 text-lash-soft tabular">
              {booking.bookingReference}, €{booking.service?.price}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {ACTIVE.includes(booking.status) && !rescheduling && (
                <Button onClick={() => setRescheduling(true)}>{t("manage.changeTime")}</Button>
              )}
              <Button variant="secondary" onClick={() => setShowReceipt(true)}>{t("manage.printReceipt")}</Button>
              {ACTIVE.includes(booking.status) && (
                <Button variant="quiet" className="!text-error" onClick={() => setConfirmCancel(true)}>
                  {t("manage.cancel")}
                </Button>
              )}
            </div>

            {rescheduling && (
              <Reschedule
                booking={booking}
                onClose={() => setRescheduling(false)}
                onDone={async (text) => {
                  setRescheduling(false);
                  await lookup(booking.bookingReference);
                  setMessage({ tone: "ok", text });
                }}
              />
            )}
          </article>
        )}

        {booking && !ACTIVE.includes(booking.status) && (
          <Button to="/booking" variant="quiet" className="mt-6">{t("manage.newBooking")}</Button>
        )}
      </div>
    </Container>
  );
}
