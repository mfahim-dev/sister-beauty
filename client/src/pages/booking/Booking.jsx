import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../api/axios";
import { Button, Container, Notice } from "../../components/ui";
import useServices, { groupByCategory } from "../../hooks/useServices";
import useAvailability from "./useAvailability";
import Step from "./Step";
import DayTimePicker from "./DayTimePicker";
import DetailsStep, { validateDetails } from "./DetailsStep";
import Confirmation from "./Confirmation";
import { formatSlot, serviceName, slotDayKey } from "./bookingUtils";

const EMPTY_DETAILS = { firstName: "", lastName: "", email: "", verificationToken: "", phone: "" };

export default function Booking() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const [searchParams] = useSearchParams();
  const { services, loading: servicesLoading, error: servicesError } = useServices();
  const availability = useAvailability();

  const [step, setStep] = useState(1);
  const [service, setService] = useState(null);
  const [dayKey, setDayKey] = useState("");
  const [slot, setSlot] = useState(null);
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [booked, setBooked] = useState(null);

  // /booking?service=<id> (from the price list) starts at step 2.
  useEffect(() => {
    const preselected = searchParams.get("service");
    if (!preselected || service || services.length === 0) return;
    const match = services.find((item) => item._id === preselected);
    if (match) {
      setService(match);
      setStep(2);
    }
  }, [searchParams, services, service]);

  const chooseService = (item) => {
    setService(item);
    setStep(!slot ? 2 : Object.keys(validateDetails(details, t)).length === 0 ? 4 : 3);
  };

  const chooseSlot = (picked) => {
    setSlot(picked);
    setSubmitError("");
    setStep(Object.keys(validateDetails(details, t)).length === 0 ? 4 : 3);
  };

  const continueFromDetails = () => {
    const found = validateDetails(details, t);
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(4);
  };

  const submit = async () => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await api.post("/bookings", {
        customerName: `${details.firstName.trim()} ${details.lastName.trim()}`,
        customerEmail: details.email.trim(),
        customerPhone: details.phone,
        service: service._id,
        slot: slot._id,
        emailVerificationToken: details.verificationToken,
      });
      setBooked(response.data);
      window.scrollTo({ top: 0 });
    } catch (error) {
      if (error.response?.status === 409) {
        setSubmitError(t("booking.errors.slotTaken"));
        setSlot(null);
        availability.reload();
        setStep(2);
      } else if (error.response?.status === 403) {
        // The email verification expired or was used: verify again.
        setDetails((previous) => ({ ...previous, verificationToken: "" }));
        setErrors({ email: t("booking.errors.emailUnverified") });
        setStep(3);
      } else {
        setSubmitError(t("booking.errors.generic"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const startOver = () => {
    setBooked(null);
    setService(null);
    setSlot(null);
    setDayKey("");
    setDetails(EMPTY_DETAILS);
    setErrors({});
    setStep(1);
    availability.reload();
  };

  if (booked) {
    return <Confirmation booking={booked} email={details.email} onBookAnother={startOver} />;
  }

  const detailsComplete = Object.keys(validateDetails(details, t)).length === 0;

  const summaryLines = [
    service && `${serviceName(service, lang)}, €${service.price}`,
    slot && formatSlot(slot, lang),
  ].filter(Boolean);

  return (
    <Container className="pb-32 pt-10 md:pb-24 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-step-5 md:text-step-6">{t("booking.title")}</h1>
          <p className="mt-2 text-step-1 text-lash-soft">{t("booking.lead")}</p>
        </div>
        <Link to="/booking/manage" className="min-h-[44px] text-step-0 font-semibold underline decoration-rule underline-offset-[6px] hover:decoration-lash">
          {t("booking.manageLink")}
        </Link>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-8">
          <Step
            number={1}
            title={t("booking.steps.treatment")}
            open={step === 1}
            done={Boolean(service)}
            summary={service && `${serviceName(service, lang)}, ${service.durationMinutes} ${t("common.minutes")}, €${service.price}`}
            onChange={() => setStep(1)}
          >
            {servicesLoading && <p className="text-lash-soft">{t("common.loading")}</p>}
            {servicesError && <Notice tone="error">{t("services.error")}</Notice>}
            <div className="space-y-6">
              {groupByCategory(services).map(({ category, items }) => (
                <fieldset key={category}>
                  <legend className="mb-2 text-step-0 font-semibold text-lash-soft">{t(`common.categories.${category}`)}</legend>
                  <div className="space-y-2">
                    {items.map((item) => {
                      const selected = service?._id === item._id;
                      return (
                        <label
                          key={item._id}
                          className={`flex min-h-[64px] cursor-pointer items-center justify-between gap-4 rounded-control border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-patch-ink ${
                            selected ? "border-lash bg-patch" : "border-rule bg-surface hover:border-lash"
                          }`}
                        >
                          <input
                            type="radio"
                            name="service"
                            className="sr-only"
                            checked={selected}
                            onChange={() => chooseService(item)}
                          />
                          <span>
                            <span className="block text-step-1 font-semibold">{serviceName(item, lang)}</span>
                            <span className="block text-step--1 text-lash-soft tabular">{item.durationMinutes} {t("common.minutes")}</span>
                          </span>
                          <span className="font-display text-step-3 tabular">€{item.price}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          </Step>

          <Step
            number={2}
            title={t("booking.steps.time")}
            open={step === 2}
            done={Boolean(slot)}
            summary={slot && formatSlot(slot, lang)}
            onChange={() => setStep(2)}
          >
            {submitError && step === 2 && <Notice tone="error" className="mb-5">{submitError}</Notice>}
            <DayTimePicker
              availability={availability}
              dayKey={dayKey || (slot ? slotDayKey(slot) : "")}
              onDayChange={setDayKey}
              slotId={slot?._id}
              onSlotChange={chooseSlot}
            />
          </Step>

          <Step
            number={3}
            title={t("booking.steps.details")}
            open={step === 3}
            done={detailsComplete}
            summary={`${details.firstName} ${details.lastName}, ${details.email}`}
            onChange={() => setStep(3)}
          >
            <DetailsStep
              details={details}
              onChange={setDetails}
              errors={errors}
              setErrors={setErrors}
              onContinue={continueFromDetails}
            />
          </Step>

          <Step number={4} title={t("booking.steps.confirm")} open={step === 4} done={false}>
            {service && slot && (
              <dl className="divide-y divide-rule border-y border-rule text-step-1">
                {[
                  [t("booking.treatment"), serviceName(service, lang)],
                  [t("booking.dateTime"), formatSlot(slot, lang)],
                  [t("booking.name"), `${details.firstName} ${details.lastName}`],
                  [t("booking.total"), `€${service.price}`],
                ].map(([term, value]) => (
                  <div key={term} className="grid grid-cols-[minmax(7rem,40%)_1fr] gap-4 py-3">
                    <dt className="text-lash-soft">{term}</dt>
                    <dd className="font-semibold first-letter:uppercase">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-5 text-step-0 text-lash-soft">
              {t("booking.payAtStudio")} {t("booking.manageInfo")}
            </p>
            {submitError && step === 4 && <Notice tone="error" className="mt-5">{submitError}</Notice>}
            <Button className="mt-6 w-full sm:w-auto" onClick={submit} disabled={submitting}>
              {submitting ? t("booking.booking") : t("booking.confirmButton")}
            </Button>
          </Step>
        </div>

        {/* Desktop summary */}
        <aside className="hidden lg:col-span-4 lg:block" aria-label={t("booking.summaryTitle")}>
          <div className="sticky top-28 rounded-panel bg-sunken p-6">
            <h2 className="text-step-1 font-semibold">{t("booking.summaryTitle")}</h2>
            {service ? (
              <>
                <p className="mt-3 text-step-1">{serviceName(service, lang)}</p>
                <p className="text-step-0 text-lash-soft tabular">{service.durationMinutes} {t("common.minutes")}</p>
                {slot && <p className="mt-3 text-step-1 first-letter:uppercase">{formatSlot(slot, lang)}</p>}
                <div className="mt-6 flex items-baseline justify-between border-t border-rule pt-4">
                  <span className="text-step-0 text-lash-soft">{t("booking.total")}</span>
                  <span className="font-display text-step-4 tabular">€{service.price}</span>
                </div>
              </>
            ) : (
              <p className="mt-3 text-step-0 text-lash-soft">{t("booking.nothingYet")}</p>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile summary bar */}
      {summaryLines.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-surface px-5 py-3 lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 text-step-0">
              {summaryLines.map((line) => (
                <p key={line} className="truncate first-letter:uppercase">{line}</p>
              ))}
            </div>
            <span className="text-step--1 text-lash-soft">{t("booking.stepOf", { current: step, total: 4 })}</span>
          </div>
        </div>
      )}
    </Container>
  );
}
