import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isValidPhoneNumber } from "react-phone-number-input";
import PhoneField from "./PhoneField";
import { Check } from "lucide-react";
import api from "../../api/axios";
import { Button, Field, Notice, inputClass } from "../../components/ui";
import { EMAIL_PATTERN } from "./bookingUtils";

export function validateDetails(details, t) {
  const errors = {};
  if (details.firstName.trim().length < 2) errors.firstName = t("booking.errors.firstName");
  if (details.lastName.trim().length < 2) errors.lastName = t("booking.errors.lastName");
  if (!details.email.trim()) errors.email = t("booking.errors.emailRequired");
  else if (!EMAIL_PATTERN.test(details.email.trim())) errors.email = t("booking.errors.emailInvalid");
  else if (!details.verificationToken) errors.email = t("booking.errors.emailUnverified");
  if (!details.phone) errors.phone = t("booking.errors.phoneRequired");
  else if (!isValidPhoneNumber(details.phone)) errors.phone = t("booking.errors.phoneInvalid");
  return errors;
}

/** Name, verified email and phone. `details` is owned by the parent so it survives step changes. */
export default function DetailsStep({ details, onChange, errors, setErrors, onContinue }) {
  const { t } = useTranslation();
  const [codeState, setCodeState] = useState({ sent: false, sending: false, checking: false, message: "", tone: "info" });
  const [code, setCode] = useState("");

  const update = (patch) => onChange({ ...details, ...patch });

  const changeEmail = (email) => {
    update({ email, verificationToken: "" });
    setCode("");
    setCodeState({ sent: false, sending: false, checking: false, message: "", tone: "info" });
    setErrors((previous) => ({ ...previous, email: undefined }));
  };

  const sendCode = async () => {
    const email = details.email.trim();
    if (!EMAIL_PATTERN.test(email)) {
      setErrors((previous) => ({ ...previous, email: t("booking.errors.emailInvalid") }));
      return;
    }
    setCodeState((previous) => ({ ...previous, sending: true, message: "" }));
    try {
      const response = await api.post("/bookings/email-verification/request", { email });
      const devCode = response.data.developmentCode ? ` (dev code: ${response.data.developmentCode})` : "";
      setCodeState({ sent: true, sending: false, checking: false, message: `${t("booking.codeSent", { email })}${devCode}`, tone: "info" });
    } catch (_error) {
      setCodeState({ sent: false, sending: false, checking: false, message: t("booking.errors.codeSendFailed"), tone: "error" });
    }
  };

  const checkCode = async () => {
    if (!/^\d{6}$/.test(code)) {
      setCodeState((previous) => ({ ...previous, message: t("booking.errors.codeFormat"), tone: "error" }));
      return;
    }
    setCodeState((previous) => ({ ...previous, checking: true }));
    try {
      const response = await api.post("/bookings/email-verification/verify", { email: details.email.trim(), code });
      update({ verificationToken: response.data.verificationToken });
      setErrors((previous) => ({ ...previous, email: undefined }));
      setCodeState({ sent: true, sending: false, checking: false, message: "", tone: "info" });
    } catch (_error) {
      setCodeState((previous) => ({ ...previous, checking: false, message: t("booking.errors.codeCheckFailed"), tone: "error" }));
    }
  };

  const verified = Boolean(details.verificationToken);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onContinue();
      }}
      className="space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("booking.firstName")} error={errors.firstName}>
          {(props) => (
            <input {...props} autoComplete="given-name" className={inputClass} value={details.firstName} onChange={(event) => update({ firstName: event.target.value })} />
          )}
        </Field>
        <Field label={t("booking.lastName")} error={errors.lastName}>
          {(props) => (
            <input {...props} autoComplete="family-name" className={inputClass} value={details.lastName} onChange={(event) => update({ lastName: event.target.value })} />
          )}
        </Field>
      </div>

      <Field label={t("booking.email")} hint={verified ? undefined : t("booking.emailHint")} error={errors.email}>
        {(props) => (
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              {...props}
              type="email"
              autoComplete="email"
              inputMode="email"
              className={inputClass}
              value={details.email}
              disabled={verified}
              onChange={(event) => changeEmail(event.target.value)}
            />
            {!verified && (
              <Button variant="secondary" className="shrink-0" onClick={sendCode} disabled={codeState.sending}>
                {codeState.sending ? t("booking.sending") : codeState.sent ? t("booking.resendCode") : t("booking.sendCode")}
              </Button>
            )}
          </div>
        )}
      </Field>

      {verified ? (
        <p className="-mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-step-0">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ok">
            <Check size={16} aria-hidden="true" /> {t("booking.emailVerified")}
          </span>
          <button type="button" onClick={() => changeEmail("")} className="min-h-[44px] underline decoration-rule underline-offset-[6px] hover:decoration-lash">
            {t("booking.changeEmail")}
          </button>
        </p>
      ) : (
        <>
          {codeState.message && <Notice tone={codeState.tone}>{codeState.message}</Notice>}
          {codeState.sent && (
            <Field label={t("booking.code")}>
              {(props) => (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    {...props}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    className={`${inputClass} tabular tracking-[0.3em] sm:max-w-[12rem]`}
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                  />
                  <Button variant="secondary" onClick={checkCode} disabled={codeState.checking}>
                    {codeState.checking ? t("booking.verifying") : t("booking.verify")}
                  </Button>
                </div>
              )}
            </Field>
          )}
        </>
      )}

      <Field label={t("booking.phone")} hint={t("booking.phoneHint")} error={errors.phone}>
        {(props) => (
          <PhoneField
            {...props}
            value={details.phone}
            onChange={(phone) => {
              update({ phone: phone || "" });
              setErrors((previous) => ({ ...previous, phone: undefined }));
            }}
          />
        )}
      </Field>

      <Button type="submit" className="w-full sm:w-auto">{t("booking.continue")}</Button>
    </form>
  );
}
