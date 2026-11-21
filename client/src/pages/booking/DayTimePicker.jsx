import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import DatePicker, { registerLocale } from "react-datepicker";
import { enGB, it as itLocale } from "date-fns/locale";
import "react-datepicker/dist/react-datepicker.css";
import { Button, Notice } from "../../components/ui";
import { whatsappUrl } from "../../config/siteConfig";
import {
  formatDayKey,
  keyToLocalDate,
  localDateToKey,
  localeFor,
  nextDayKeys,
  studioTodayKey,
} from "./bookingUtils";

const STRIP_DAYS = 14;
registerLocale("en-GB", enGB);
registerLocale("it-IT", itLocale);

/** Day strip (next 14 days) + calendar for later dates + time grid. */
export default function DayTimePicker({ availability, dayKey, onDayChange, slotId, onSlotChange, excludeSlotId }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const [showCalendar, setShowCalendar] = useState(false);
  const { byDay, loading, error, reload } = availability;

  const freeSlots = (key) => (byDay.get(key) || []).filter((slot) => slot._id !== excludeSlotId);
  const strip = useMemo(() => nextDayKeys(STRIP_DAYS), []);
  const laterDates = useMemo(
    () => [...byDay.keys()].filter((key) => key >= studioTodayKey()).map(keyToLocalDate),
    [byDay],
  );

  if (loading) {
    return <p className="text-step-0 text-lash-soft" role="status">{t("booking.loadingTimes")}</p>;
  }
  if (error) {
    return (
      <div className="space-y-3">
        <Notice tone="error">{t("booking.slotsError")}</Notice>
        <Button variant="secondary" onClick={reload}>{t("booking.retry")}</Button>
      </div>
    );
  }
  if (byDay.size === 0) {
    return (
      <Notice tone="info">
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
          {t("booking.noSlotsAtAll")}
        </a>
      </Notice>
    );
  }

  const slots = dayKey ? freeSlots(dayKey) : [];

  return (
    <div className="space-y-6">
      <div className="-mx-5 overflow-x-auto px-5 md:-mx-6 md:px-6">
        <ul className="flex gap-2 pb-1" aria-label={t("booking.pickDate")}>
          {strip.map((key) => {
            const count = freeSlots(key).length;
            const selected = key === dayKey;
            return (
              <li key={key}>
                <button
                  type="button"
                  disabled={count === 0}
                  aria-pressed={selected}
                  onClick={() => onDayChange(key)}
                  className={`flex h-[88px] w-[68px] flex-col items-center justify-center rounded-control border text-center transition-colors ${
                    selected
                      ? "border-lash bg-lash text-surface"
                      : count === 0
                        ? "cursor-not-allowed border-transparent bg-sunken text-lash-soft/60"
                        : "border-rule bg-surface hover:border-lash"
                  }`}
                >
                  <span className="text-step--1 capitalize">{formatDayKey(key, lang, { weekday: "short" })}</span>
                  <span className="font-display text-step-3 leading-tight tabular">{formatDayKey(key, lang, { day: "numeric" })}</span>
                  <span className={`text-[0.75rem] ${selected ? "text-surface/80" : ""}`}>
                    {count === 0 ? t("booking.noneFree") : t("booking.freeCount", { count })}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowCalendar((value) => !value)}
          aria-expanded={showCalendar}
          className="min-h-[44px] text-step-0 font-semibold underline decoration-rule underline-offset-[6px] hover:decoration-lash"
        >
          {t("booking.laterDates")}
        </button>
        {showCalendar && (
          <div className="mt-3">
            <DatePicker
              inline
              locale={localeFor(lang)}
              includeDates={laterDates}
              selected={dayKey ? keyToLocalDate(dayKey) : null}
              onChange={(date) => {
                if (!date) return;
                onDayChange(localDateToKey(date));
                setShowCalendar(false);
              }}
            />
          </div>
        )}
      </div>

      {dayKey && (
        <div>
          <h3 className="mb-3 text-step-1 font-semibold first-letter:uppercase">{formatDayKey(dayKey, lang)}</h3>
          {slots.length === 0 ? (
            <p className="text-step-0 text-lash-soft">{t("booking.noSlotsDay")}</p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((slot) => {
                const selected = slot._id === slotId;
                return (
                  <li key={slot._id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onSlotChange(slot)}
                      className={`min-h-[48px] w-full rounded-control border text-step-1 font-semibold tabular transition-colors ${
                        selected ? "border-lash bg-patch" : "border-rule bg-surface hover:border-lash"
                      }`}
                    >
                      {slot.startTime}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
