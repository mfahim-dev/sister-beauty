import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import api from "../api/axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  "w-full rounded-xl border border-rosegold-200 bg-white/80 px-4 py-3 text-ink transition focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20";

const labelClass = "block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-2";

export default function Booking() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState("");
  const [date, setDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data))
      .catch(() => setServices([]));
  }, []);

  useEffect(() => {
    if (!date) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    setSelectedSlot("");
    const formatted = date.toISOString().split("T")[0];
    api
      .get(`/slots?date=${formatted}`)
      .then((res) => setSlots(res.data))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [date]);

  const validate = () => {
    const errors = {};

    if (!selectedService) errors.service = t("booking.errorService");
    if (!date) errors.date = t("booking.errorDate");
    else if (!selectedSlot) errors.slot = t("booking.errorSlot");

    if (!firstName.trim()) errors.firstName = t("booking.errorFirstNameRequired");
    else if (firstName.trim().length < 2) errors.firstName = t("booking.errorFirstNameShort");

    if (!lastName.trim()) errors.lastName = t("booking.errorLastNameRequired");
    else if (lastName.trim().length < 2) errors.lastName = t("booking.errorLastNameShort");

    if (!email.trim()) errors.email = t("booking.errorEmailRequired");
    else if (!EMAIL_REGEX.test(email.trim())) errors.email = t("booking.errorEmailInvalid");

    if (!phone) errors.phone = t("booking.errorPhoneRequired");
    else if (!isValidPhoneNumber(phone)) errors.phone = t("booking.errorPhoneInvalid");

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!validate()) {
      return;
    }

    try {
      await api.post("/bookings", {
        customerName: `${firstName.trim()} ${lastName.trim()}`,
        customerEmail: email.trim(),
        customerPhone: phone,
        service: selectedService,
        slot: selectedSlot,
      });
      setStatus("success");
      setStatusMessage(t("booking.successMessage"));
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setSelectedSlot("");
      setDate(null);
      setFieldErrors({});
    } catch (err) {
      setStatus("error");
      setStatusMessage(err.response?.data?.message || t("booking.genericError"));
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="font-display text-4xl font-medium tracking-tight text-ink">
          {t("booking.title")}
        </h1>
        <p className="mt-4 text-warmgrey">{t("booking.description")}</p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        noValidate
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mt-10 space-y-6 rounded-2xl border border-rosegold-200 bg-white/70 p-8 shadow-sm backdrop-blur"
      >
        {/* Service select */}
        <div>
          <label className={labelClass}>{t("booking.serviceLabel")}</label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className={`${inputClass} custom-select cursor-pointer`}
          >
            <option value="">{t("booking.selectService")}</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name[lang]} — ${s.price} ({s.durationMinutes} min)
              </option>
            ))}
          </select>
          {fieldErrors.service && (
            <p className="mt-1 text-sm text-wine">{fieldErrors.service}</p>
          )}
        </div>

        {/* Date picker */}
        <div>
          <label className={labelClass}>{t("booking.dateLabel")}</label>
          <DatePicker
            selected={date}
            onChange={(d) => setDate(d)}
            minDate={new Date()}
            placeholderText={t("booking.datePlaceholder")}
            className={inputClass}
            wrapperClassName="w-full"
          />
          {fieldErrors.date && (
            <p className="mt-1 text-sm text-wine">{fieldErrors.date}</p>
          )}
        </div>

        {/* Slots */}
        <AnimatePresence>
          {date && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <label className={labelClass}>{t("booking.availableTimes")}</label>
              {loadingSlots && (
                <p className="mt-2 text-sm text-warmgrey">{t("booking.loadingTimes")}</p>
              )}
              {!loadingSlots && slots.length === 0 && (
                <p className="mt-2 text-sm text-warmgrey">
                  {t("booking.noTimes")}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                {slots.map((slot) => (
                  <motion.button
                    type="button"
                    key={slot._id}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedSlot(slot._id)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      selectedSlot === slot._id
                        ? "border-wine bg-wine text-white"
                        : "border-rosegold-200 text-ink hover:border-wine"
                    }`}
                  >
                    {slot.startTime} - {slot.endTime}
                  </motion.button>
                ))}
              </div>
              {fieldErrors.slot && (
                <p className="mt-1 text-sm text-wine">{fieldErrors.slot}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* First / Last name */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>{t("booking.firstNameLabel")}</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className={inputClass}
            />
            {fieldErrors.firstName && (
              <p className="mt-1 text-sm text-wine">{fieldErrors.firstName}</p>
            )}
          </div>
          <div>
            <label className={labelClass}>{t("booking.lastNameLabel")}</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={inputClass}
            />
            {fieldErrors.lastName && (
              <p className="mt-1 text-sm text-wine">{fieldErrors.lastName}</p>
            )}
          </div>
        </div>

        {/* Email */}
        <div>
          <label className={labelClass}>{t("booking.emailLabel")}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-sm text-wine">{fieldErrors.email}</p>
          )}
        </div>

        {/* Phone with country code */}
        <div>
          <label className={labelClass}>{t("booking.phoneLabel")}</label>
          <PhoneInput
            international
            defaultCountry="IT"
            limitMaxLength
            value={phone}
            onChange={setPhone}
            className={inputClass}
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-sm text-wine">{fieldErrors.phone}</p>
          )}
        </div>

        <AnimatePresence>
          {status && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={status === "success" ? "text-green-700" : "text-wine"}
            >
              {statusMessage}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full rounded-full bg-wine px-6 py-3 text-white font-medium transition hover:bg-ink sm:w-auto"
        >
          {t("booking.confirmButton")}
        </motion.button>
      </motion.form>
    </section>
  );
}