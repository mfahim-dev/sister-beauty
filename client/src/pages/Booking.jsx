import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  Sparkles,
  Clock,
  ShieldCheck,
  Check,
  CheckCircle2,
  FileText,
  ChevronDown,
  MailCheck,
} from "lucide-react";
import api from "../api/axios";
import ReceiptModal from "../components/ReceiptModal";
import ConfirmModal from "../components/ConfirmModal";
import { siteConfig } from "../config/siteConfig";
import { buildGoogleCalendarUrl } from "../utils/calendar";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  "w-full rounded-xl border border-rosegold-200 bg-white/90 px-4 py-3 text-ink transition focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-2";

export default function Booking() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const isIt = lang === "it";
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get("service");

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(
    preselectedServiceId || ""
  );
  const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);
  const serviceDropdownRef = useRef(null);
  const [date, setDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [emailVerificationToken, setEmailVerificationToken] = useState("");
  const [emailVerificationStatus, setEmailVerificationStatus] = useState("");
  const [emailVerificationLoading, setEmailVerificationLoading] = useState(false);
  const [phone, setPhone] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [activeTab, setActiveTab] = useState("reserve");
  const [lookupQuery, setLookupQuery] = useState("");
  const [userBookings, setUserBookings] = useState([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupStatus, setLookupStatus] = useState("");
  const [cancelStatus, setCancelStatus] = useState("");
  const [rescheduleBooking, setRescheduleBooking] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState(null);
  const [rescheduleSlots, setRescheduleSlots] = useState([]);
  const [rescheduleSlotId, setRescheduleSlotId] = useState("");
  const [rescheduleLoading, setRescheduleLoading] = useState(false);
  const [rescheduleStatus, setRescheduleStatus] = useState("");
  const [viewReceiptBooking, setViewReceiptBooking] = useState(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState(null);

  const generateGoogleCalendarUrl = (b) => {
    return buildGoogleCalendarUrl(b, siteConfig);
  };

  const formatLocalDate = (d) => {
    if (!d) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Close custom service dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        serviceDropdownRef.current &&
        !serviceDropdownRef.current.contains(event.target)
      ) {
        setServiceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    api
      .get("/services")
      .then((res) => {
        setServices(res.data);
        if (
          preselectedServiceId &&
          res.data.some((s) => s._id === preselectedServiceId)
        ) {
          setSelectedService(preselectedServiceId);
        }
      })
      .catch(() => setServices([]));
  }, [preselectedServiceId]);

  useEffect(() => {
    if (!date) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    setSelectedSlot("");
    const formatted = formatLocalDate(date);
    api
      .get(`/slots?date=${formatted}`)
      .then((res) => setSlots(res.data))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [date]);

  useEffect(() => {
    if (!rescheduleDate || !rescheduleBooking) {
      setRescheduleSlots([]);
      setRescheduleSlotId("");
      return;
    }

    let active = true;
    setRescheduleLoading(true);
    setRescheduleSlotId("");
    api
      .get(`/slots?date=${formatLocalDate(rescheduleDate)}`)
      .then((response) => {
        if (active) setRescheduleSlots(response.data);
      })
      .catch(() => {
        if (active) setRescheduleSlots([]);
      })
      .finally(() => {
        if (active) setRescheduleLoading(false);
      });

    return () => { active = false; };
  }, [rescheduleDate, rescheduleBooking]);

  const activeServiceObject = services.find((s) => s._id === selectedService);
  const activeSlotObject = slots.find((s) => s._id === selectedSlot);

  const getServiceName = (s, l = lang) => {
    if (!s) return "Beauty Treatment";
    if (typeof s.name === "string") return s.name;
    if (s.name) return s.name[l] || s.name.en || s.name.it || "Beauty Treatment";
    return "Beauty Treatment";
  };

  const validate = () => {
    const errors = {};

    if (!selectedService)
      errors.service = t("booking.errorService") || "Please select a service.";
    if (!date) errors.date = t("booking.errorDate") || "Please pick a date.";
    else if (!selectedSlot)
      errors.slot = t("booking.errorSlot") || "Please choose a time slot.";

    if (!firstName.trim())
      errors.firstName =
        t("booking.errorFirstNameRequired") || "First name is required.";
    else if (firstName.trim().length < 2)
      errors.firstName = t("booking.errorFirstNameShort") || "Name too short.";

    if (!lastName.trim())
      errors.lastName =
        t("booking.errorLastNameRequired") || "Last name is required.";
    else if (lastName.trim().length < 2)
      errors.lastName = t("booking.errorLastNameShort") || "Name too short.";

    if (!email.trim())
      errors.email = t("booking.errorEmailRequired") || "Email is required.";
    else if (!EMAIL_REGEX.test(email.trim()))
      errors.email =
        t("booking.errorEmailInvalid") || "Invalid email address.";
    else if (!emailVerificationToken)
      errors.email =
        t("booking.errorEmailUnverified") || "Verify your email address before booking.";

    if (!phone)
      errors.phone =
        t("booking.errorPhoneRequired") || "Phone number is required.";
    else if (!isValidPhoneNumber(phone))
      errors.phone =
        t("booking.errorPhoneInvalid") || "Invalid phone number length or format for the selected country.";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePhoneChange = (val) => {
    setPhone(val);
    if (val && val.length > 5 && !isValidPhoneNumber(val)) {
      setFieldErrors((prev) => ({
        ...prev,
        phone: "Invalid number length for selected country.",
      }));
    } else {
      setFieldErrors((prev) => ({
        ...prev,
        phone: undefined,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!validate()) {
      return;
    }

    try {
      const res = await api.post("/bookings", {
        customerName: `${firstName.trim()} ${lastName.trim()}`,
        customerEmail: email.trim(),
        customerPhone: phone,
        service: selectedService,
        slot: selectedSlot,
        emailVerificationToken,
      });
      setConfirmedBooking(res.data);
      setStatus("success");
      setStatusMessage(
        t("booking.successMessage") ||
          "Your appointment has been booked successfully! We look forward to welcoming you."
      );
      setFirstName("");
      setLastName("");
      setEmail("");
      setEmailCode("");
      setEmailVerificationToken("");
      setEmailVerificationStatus("");
      setPhone("");
      setSelectedSlot("");
      setDate(null);
      setFieldErrors({});
    } catch (err) {
      setStatus("error");
      setStatusMessage(
        err.response?.data?.message ||
          t("booking.genericError") ||
          "Booking failed."
      );
    }
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    setEmailCode("");
    setEmailVerificationToken("");
    setEmailVerificationStatus("");
    setFieldErrors((previous) => ({ ...previous, email: undefined }));
  };

  const requestEmailCode = async () => {
    if (!EMAIL_REGEX.test(email.trim())) {
      setFieldErrors((previous) => ({ ...previous, email: "Enter a valid email address first." }));
      return;
    }
    setEmailVerificationLoading(true);
    setEmailVerificationStatus("");
    try {
      const response = await api.post("/bookings/email-verification/request", { email: email.trim() });
      const developmentHint = response.data.developmentCode
        ? ` Development code: ${response.data.developmentCode}`
        : "";
      setEmailVerificationStatus(`${response.data.message}${developmentHint}`);
    } catch (error) {
      setEmailVerificationStatus(error.response?.data?.message || "Unable to send the verification code.");
    } finally {
      setEmailVerificationLoading(false);
    }
  };

  const verifyEmailCode = async () => {
    if (!/^\d{6}$/.test(emailCode.trim())) {
      setEmailVerificationStatus("Enter the six-digit code from your email.");
      return;
    }
    setEmailVerificationLoading(true);
    try {
      const response = await api.post("/bookings/email-verification/verify", {
        email: email.trim(),
        code: emailCode.trim(),
      });
      setEmailVerificationToken(response.data.verificationToken);
      setEmailVerificationStatus(response.data.message);
      setFieldErrors((previous) => ({ ...previous, email: undefined }));
    } catch (error) {
      setEmailVerificationStatus(error.response?.data?.message || "Unable to verify this code.");
    } finally {
      setEmailVerificationLoading(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupQuery.trim()) {
      setLookupStatus("Please enter your private Booking Reference Code (e.g. SB-A1B2C3D4).");
      return;
    }
    setLookupLoading(true);
    setLookupStatus("");
    setCancelStatus("");
    try {
      const res = await api.post("/bookings/lookup", { referenceCode: lookupQuery.trim() });
      setUserBookings(res.data);
      if (res.data.length === 0) {
        setLookupStatus("No appointments found matching this reference code or email.");
      }
    } catch (err) {
      setLookupStatus(err.response?.data?.message || "Failed to lookup bookings.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCancelBooking = async (refOrId) => {
    setCancelStatus("");
    try {
      const res = await api.post("/bookings/cancel-client", {
        referenceCode: refOrId,
      });
      setCancelStatus(res.data.message || "Appointment cancelled free of charge.");
      const updated = await api.post("/bookings/lookup", { referenceCode: lookupQuery.trim() });
      setUserBookings(updated.data);
    } catch (err) {
      setCancelStatus(err.response?.data?.message || "Failed to cancel appointment.");
    }
  };

  const startReschedule = (booking) => {
    setRescheduleBooking(booking);
    setRescheduleDate(null);
    setRescheduleSlots([]);
    setRescheduleSlotId("");
    setRescheduleStatus("");
  };

  const handleRescheduleBooking = async () => {
    if (!rescheduleBooking || !rescheduleSlotId) {
      setRescheduleStatus(
        isIt ? "Seleziona una nuova data e un nuovo orario." : "Select a new date and appointment time.",
      );
      return;
    }

    setRescheduleLoading(true);
    setRescheduleStatus("");
    try {
      const response = await api.post("/bookings/reschedule-client", {
        referenceCode: rescheduleBooking.bookingReference,
        newSlotId: rescheduleSlotId,
      });
      setRescheduleStatus(response.data.message);
      const updated = await api.post("/bookings/lookup", {
        referenceCode: lookupQuery.trim(),
      });
      setUserBookings(updated.data);
      setRescheduleBooking(null);
      setRescheduleDate(null);
      setRescheduleSlotId("");
      setCancelStatus(
        isIt ? "Appuntamento riprogrammato con successo." : "Appointment rescheduled successfully.",
      );
    } catch (error) {
      setRescheduleStatus(
        error.response?.data?.message ||
          (isIt ? "Impossibile riprogrammare l'appuntamento." : "Unable to reschedule the appointment."),
      );
    } finally {
      setRescheduleLoading(false);
    }
  };

  return (
    <div className="space-y-12 pb-20 pt-6 lg:pb-28">
      {/* Receipt Modal */}
      {viewReceiptBooking && (
        <ReceiptModal
          booking={viewReceiptBooking}
          onClose={() => setViewReceiptBooking(null)}
        />
      )}

      {/* Cancellation Confirmation Modal */}
      {confirmCancelBooking && (
        <ConfirmModal
          isOpen={!!confirmCancelBooking}
          onClose={() => setConfirmCancelBooking(null)}
          onConfirm={async () => {
            const ref = confirmCancelBooking.bookingReference || confirmCancelBooking._id;
            setConfirmCancelBooking(null);
            await handleCancelBooking(ref);
          }}
          title={isIt ? `Annullare Prenotazione ${confirmCancelBooking.bookingReference || ''}?` : `Cancel Appointment ${confirmCancelBooking.bookingReference || ''}?`}
          description={isIt ? "Sei sicura di voler annullare questo appuntamento? L'orario verrà liberato e reso disponibile per altri clienti." : "Are you sure you want to cancel this appointment? Your reserved time slot will be released back to open bookings."}
          confirmText={isIt ? "Sì, Annulla" : "Yes, Cancel Appointment"}
          cancelText={isIt ? "Mantieni Appuntamento" : "Keep Appointment"}
          type="warning"
        />
      )}

      {/* Header Banner */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="rounded-3xl border border-rosegold-200 bg-gradient-to-br from-rosegold-50 via-white to-rosegold-100/60 p-6 sm:p-8 md:p-12 xl:p-16 shadow-sm backdrop-blur">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-200 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-wine shadow-xs xl:text-xs xl:px-4 xl:py-1.5">
              <Sparkles size={13} className="text-wine" />
              {t("booking.badge") || "Online Reservation Portal"}
            </span>
            <h1 className="font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl xl:text-6xl 2xl:text-7xl leading-[1.1]">
              {t("booking.title") || "Reserve Your Studio Appointment"}
            </h1>
            <p className="text-base text-warmgrey xl:text-xl xl:max-w-2xl">
              {t("booking.description") ||
                "Select your desired treatment and date to instantly lock in your appointment."}
            </p>
          </div>

          {/* Sub-Navigation Tabs */}
          <div className="mt-8 flex flex-wrap gap-3 border-t border-rosegold-200/60 pt-6">
            <button
              onClick={() => setActiveTab("reserve")}
              className={`rounded-full px-5 py-2.5 xl:px-6 xl:py-3 text-xs xl:text-sm font-semibold tracking-wide transition ${
                activeTab === "reserve"
                  ? "bg-wine text-white shadow-sm"
                  : "bg-white/90 text-warmgrey border border-rosegold-200 hover:border-wine hover:text-wine"
              }`}
            >
              {t("booking.tabReserve") || "Reserve New Appointment"}
            </button>
            <button
              onClick={() => setActiveTab("lookup")}
              className={`rounded-full px-5 py-2.5 xl:px-6 xl:py-3 text-xs xl:text-sm font-semibold tracking-wide transition ${
                activeTab === "lookup"
                  ? "bg-wine text-white shadow-sm"
                  : "bg-white/90 text-warmgrey border border-rosegold-200 hover:border-wine hover:text-wine"
              }`}
            >
              {t("booking.tabLookup") || "Lookup / Cancel via Reference Code (Free)"}
            </button>
          </div>
        </div>
      </section>

      {/* Main Booking / Lookup Container */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        {activeTab === "lookup" ? (
          <div className="mx-auto max-w-2xl rounded-3xl border border-rosegold-200 bg-white/80 p-5 shadow-sm backdrop-blur sm:p-8">
            <h2 className="font-display text-2xl font-medium text-ink">
              {t("booking.lookupTitle") || "Manage Appointment or Cancel"}
            </h2>
            <p className="mt-2 text-sm text-warmgrey">
              {t("booking.lookupDesc") || "Enter the private booking reference from your confirmation email to view, save, or cancel your appointment."}
            </p>

            <form onSubmit={handleLookup} className="mt-6 space-y-4">
              <div>
                <label className={labelClass}>{t("booking.lookupInputLabel") || "Booking Reference Code"}</label>
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  className={inputClass}
                  placeholder={t("booking.lookupInputPlaceholder") || "e.g. SB-A1B2C3D4"}
                  required
                />
              </div>

              {lookupStatus && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  {lookupStatus}
                </div>
              )}
              {cancelStatus && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 font-medium">
                  {cancelStatus}
                </div>
              )}

              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full rounded-full bg-wine py-3.5 text-sm font-medium text-white transition hover:bg-ink shadow-sm"
              >
                {lookupLoading ? (t("booking.searching") || "Searching...") : (t("booking.lookupBtn") || "Lookup Appointment")}
              </button>
            </form>

            {userBookings.length > 0 && (
              <div className="mt-8 border-t border-rosegold-100 pt-6 space-y-4">
                <h3 className="font-display text-lg text-ink font-medium">{t("booking.yourAppointments") || "Your Appointments"}</h3>
                {userBookings.map((b) => (
                  <div key={b._id} className="rounded-2xl border border-rosegold-200 bg-white/90 p-5 shadow-xs space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="inline-block rounded-full bg-rosegold-100 px-2.5 py-0.5 text-[11px] font-bold text-wine mb-1">
                          Ref: {b.bookingReference || b._id}
                        </span>
                        <p className="font-medium text-ink">{getServiceName(b.service, lang)}</p>
                        <p className="text-xs text-warmgrey">
                          {b.slot?.date ? new Date(b.slot.date).toLocaleDateString() : ""} {b.slot?.startTime ? `at ${b.slot.startTime}` : ""}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        b.status === "cancelled" ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setViewReceiptBooking(b)}
                        className="flex-1 rounded-full border border-rosegold-200 bg-white py-2 text-xs font-semibold text-ink transition hover:border-wine hover:text-wine flex items-center justify-center gap-1.5"
                      >
                        <FileText size={14} />
                        <span>{t("booking.saveReceipt") || "Save Receipt"}</span>
                      </button>

                      {["pending", "confirmed"].includes(b.status) && (
                        <button
                          type="button"
                          onClick={() => startReschedule(b)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-rosegold-200 bg-rosegold-50/50 py-2 text-xs font-semibold text-wine transition hover:border-wine hover:bg-rosegold-100"
                        >
                          <Clock size={14} />
                          {isIt ? "Riprogramma" : "Reschedule"}
                        </button>
                      )}

                      {b.status !== "cancelled" && b.status !== "completed" && (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelBooking(b)}
                          className="flex-1 rounded-full border border-rose-200 bg-rose-50/50 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                        >
                          {t("booking.cancelFree") || "Cancel Appointment (Free)"}
                        </button>
                      )}
                    </div>

                    {rescheduleBooking?._id === b._id && (
                      <div className="space-y-4 rounded-2xl border border-rosegold-200 bg-rosegold-50/60 p-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-wine">
                            {isIt ? "Scegli un nuovo appuntamento" : "Choose a new appointment"}
                          </p>
                          <p className="mt-1 text-xs text-warmgrey">
                            {isIt
                              ? "Il nuovo orario viene riservato prima che quello precedente venga liberato."
                              : "Your new time is reserved before the previous slot is released."}
                          </p>
                        </div>

                        <div>
                          <label className={labelClass}>{isIt ? "Nuova data" : "New date"}</label>
                          <DatePicker
                            selected={rescheduleDate}
                            onChange={setRescheduleDate}
                            minDate={new Date()}
                            className={inputClass}
                            wrapperClassName="w-full"
                            placeholderText={isIt ? "Seleziona una data" : "Select a date"}
                          />
                        </div>

                        {rescheduleDate && (
                          <div>
                            <label className={labelClass}>{isIt ? "Orari disponibili" : "Available times"}</label>
                            {rescheduleLoading ? (
                              <p className="text-xs text-warmgrey">{isIt ? "Caricamento…" : "Loading…"}</p>
                            ) : rescheduleSlots.length === 0 ? (
                              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                                {isIt ? "Nessun orario disponibile per questa data." : "No appointment times are available for this date."}
                              </p>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                {rescheduleSlots.map((slot) => (
                                  <button
                                    key={slot._id}
                                    type="button"
                                    onClick={() => setRescheduleSlotId(slot._id)}
                                    className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                                      rescheduleSlotId === slot._id
                                        ? "border-wine bg-wine text-white"
                                        : "border-rosegold-200 bg-white text-ink hover:border-wine hover:text-wine"
                                    }`}
                                  >
                                    {slot.startTime}–{slot.endTime}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {rescheduleStatus && (
                          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                            {rescheduleStatus}
                          </p>
                        )}

                        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() => setRescheduleBooking(null)}
                            className="rounded-full border border-rosegold-200 bg-white px-4 py-2 text-xs font-semibold text-warmgrey"
                          >
                            {isIt ? "Chiudi" : "Close"}
                          </button>
                          <button
                            type="button"
                            onClick={handleRescheduleBooking}
                            disabled={!rescheduleSlotId || rescheduleLoading}
                            className="rounded-full bg-wine px-5 py-2 text-xs font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {rescheduleLoading
                              ? (isIt ? "Salvataggio…" : "Saving…")
                              : (isIt ? "Conferma nuovo orario" : "Confirm new time")}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : status === "success" && confirmedBooking ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white/90 p-8 shadow-xl backdrop-blur text-center space-y-6"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={36} />
            </div>

            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-rosegold-100 px-3 py-1 text-xs font-bold text-wine">
                Ref Code: {confirmedBooking.bookingReference || confirmedBooking._id}
              </span>
              <h2 className="mt-3 font-display text-3xl font-medium text-ink sm:text-4xl">
                {t("booking.confirmedTitle") || "Appointment Confirmed!"}
              </h2>
              <p className="mt-2 text-sm text-warmgrey">
                {t("booking.confirmedDesc") || "Your appointment is locked in. Save your reference code or receipt below."}
              </p>
            </div>

            <div className="rounded-2xl border border-rosegold-200 bg-rosegold-50/50 p-6 text-left space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-rosegold-200/60 pb-3">
                <span className="text-warmgrey">Client:</span>
                <span className="font-semibold text-ink">{confirmedBooking.customerName}</span>
              </div>
              <div className="flex items-center justify-between border-b border-rosegold-200/60 pb-3">
                <span className="text-warmgrey">{t("booking.selectedTreatment") || "Treatment:"}</span>
                <span className="font-semibold text-ink">{getServiceName(confirmedBooking.service, lang)}</span>
              </div>
              <div className="flex items-center justify-between border-b border-rosegold-200/60 pb-3">
                <span className="text-warmgrey">{t("booking.dateTime") || "Date & Time:"}</span>
                <span className="font-semibold text-wine">
                  {confirmedBooking.slot?.date ? new Date(confirmedBooking.slot.date).toLocaleDateString() : ""} {confirmedBooking.slot?.startTime ? `at ${confirmedBooking.slot.startTime}` : ""}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-display font-semibold text-ink">{t("booking.totalDue") || "Total Due at Studio:"}</span>
                <span className="font-display text-xl font-bold text-wine">€{confirmedBooking.service?.price || 0}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setViewReceiptBooking(confirmedBooking)}
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-wine px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-ink"
              >
                <FileText size={15} />
                <span>{t("booking.saveReceipt") || "Save Receipt"}</span>
              </button>

              <a
                href={generateGoogleCalendarUrl(confirmedBooking)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-rosegold-200 bg-white px-6 py-3 text-xs font-semibold text-ink transition hover:border-wine hover:text-wine shadow-xs"
              >
                <span>{t("booking.addToGoogleCal") || "Add to Google Calendar"}</span>
              </a>

              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(`Hi ${siteConfig.brandName}, I booked appointment ${confirmedBooking.bookingReference || ''} for ${confirmedBooking.customerName}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-semibold text-white transition hover:bg-emerald-700 shadow-xs"
              >
                <span>{t("booking.msgWhatsapp") || "Message Studio on WhatsApp"}</span>
              </a>
            </div>

            <div className="pt-4 border-t border-rosegold-100">
              <button
                onClick={() => {
                  setStatus(null);
                  setConfirmedBooking(null);
                }}
                className="text-xs font-medium text-warmgrey underline underline-offset-4 hover:text-ink"
              >
                {t("booking.bookAnother") || "Book Another Appointment"}
              </button>
            </div>
          </motion.div>
        ) : (
        <div className="grid gap-8 md:grid-cols-12 lg:items-start">
          {/* Left Column: Booking Form (7 Cols) */}
          <motion.form
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 rounded-3xl border border-rosegold-200 bg-white/80 p-6 shadow-sm backdrop-blur sm:p-8 xl:p-10 md:col-span-7"
          >
            {/* Step 1: Treatment Selection */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-wine text-xs font-bold text-white">
                  1
                </span>
                <label className="font-display text-lg text-ink font-medium">
                  {t("booking.step1") || "Select Treatment"}
                </label>
              </div>
              {/* Custom Luxury Service Dropdown */}
              <div className="relative" ref={serviceDropdownRef}>
                <button
                  type="button"
                  onClick={() => setServiceDropdownOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-xl border border-rosegold-200 bg-white/90 px-4 py-3.5 text-left text-ink transition focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20 cursor-pointer shadow-xs min-h-[48px]"
                >
                  <span
                    className={
                      activeServiceObject
                        ? "font-medium text-ink text-sm"
                        : "text-warmgrey text-sm"
                    }
                  >
                    {activeServiceObject
                      ? `${getServiceName(activeServiceObject, lang)} — €${activeServiceObject.price} (${activeServiceObject.durationMinutes} min)`
                      : t("booking.selectService") || "Choose a treatment..."}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-wine transition-transform duration-200 shrink-0 ml-2 ${
                      serviceDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {serviceDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 right-0 z-50 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-rosegold-200 bg-white/95 p-2 shadow-xl backdrop-blur-md space-y-1"
                    >
                      {services.map((s) => {
                        const isSelected = selectedService === s._id;
                        return (
                          <button
                            type="button"
                            key={s._id}
                            onClick={() => {
                              setSelectedService(s._id);
                              setServiceDropdownOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition ${
                              isSelected
                                ? "bg-rosegold-100/70 border border-rosegold-300 font-semibold text-wine"
                                : "text-ink hover:bg-rosegold-50"
                            }`}
                          >
                            <div className="space-y-0.5">
                              <p className="font-display text-sm font-medium text-ink">
                                {s.name?.[lang]}
                              </p>
                              <p className="text-[11px] text-warmgrey">
                                {s.durationMinutes} {t("services.minutes") || "Minutes"} · Hypoallergenic
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-wine/10 px-2.5 py-1 text-xs font-bold text-wine">
                                €{s.price}
                              </span>
                              {isSelected && (
                                <Check size={16} className="text-wine shrink-0" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {fieldErrors.service && (
                <p className="mt-1 text-xs text-wine">{fieldErrors.service}</p>
              )}
            </div>

            {/* Step 2: Date & Slot Selection */}
            <div className="border-t border-rosegold-100 pt-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-wine text-xs font-bold text-white">
                  2
                </span>
                <label className="font-display text-lg text-ink font-medium">
                  {t("booking.step2") || "Choose Date & Available Time"}
                </label>
              </div>
              <DatePicker
                selected={date}
                onChange={(d) => setDate(d)}
                minDate={new Date()}
                placeholderText={
                  t("booking.datePlaceholder") || "Pick appointment date"
                }
                className={inputClass}
                wrapperClassName="w-full"
              />
              {fieldErrors.date && (
                <p className="mt-1 text-xs text-wine">{fieldErrors.date}</p>
              )}

              {/* Time Slots List */}
              <AnimatePresence>
                {date && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-4"
                  >
                    <label className={labelClass}>
                      {t("booking.availableTimes") || "Available Time Slots"}
                    </label>
                    {loadingSlots && (
                      <p className="mt-2 text-xs text-warmgrey">
                        {t("booking.loadingTimes") ||
                          "Loading available slots..."}
                      </p>
                    )}
                    {!loadingSlots && slots.length === 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs text-amber-800">
                        {t("booking.noTimes") ||
                          "No slots open for this date. Please select another day."}
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {slots.map((slot) => (
                        <button
                          type="button"
                          key={slot._id}
                          onClick={() => setSelectedSlot(slot._id)}
                          className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition ${
                            selectedSlot === slot._id
                              ? "border-wine bg-wine text-white shadow-xs"
                              : "border-rosegold-200 bg-white text-ink hover:border-wine hover:text-wine"
                          }`}
                        >
                          <Clock size={12} />
                          <span>
                            {slot.startTime} - {slot.endTime}
                          </span>
                        </button>
                      ))}
                    </div>
                    {fieldErrors.slot && (
                      <p className="mt-1.5 text-xs text-wine">
                        {fieldErrors.slot}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Step 3: Client Details */}
            <div className="border-t border-rosegold-100 pt-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-wine text-xs font-bold text-white">
                  3
                </span>
                <label className="font-display text-lg text-ink font-medium">
                  {t("booking.step3") || "Your Personal Details"}
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    {t("booking.firstNameLabel") || "First Name"}
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={inputClass}
                    placeholder="Jane"
                  />
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-xs text-wine">
                      {fieldErrors.firstName}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>
                    {t("booking.lastNameLabel") || "Last Name"}
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClass}
                    placeholder="Doe"
                  />
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-xs text-wine">
                      {fieldErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label className={labelClass}>
                  {t("booking.emailLabel") || "Email Address"}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  className={inputClass}
                  placeholder="jane@example.com"
                  disabled={Boolean(emailVerificationToken)}
                />
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  {!emailVerificationToken && (
                    <button
                      type="button"
                      onClick={requestEmailCode}
                      disabled={emailVerificationLoading}
                      className="rounded-full border border-rosegold-200 bg-white px-4 py-2 text-xs font-semibold text-wine transition hover:border-wine disabled:opacity-60"
                    >
                      {emailVerificationLoading ? "Sending…" : "Send verification code"}
                    </button>
                  )}
                  {!emailVerificationToken && emailVerificationStatus && (
                    <div className="flex flex-1 gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={emailCode}
                        onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))}
                        className={inputClass}
                        placeholder="6-digit code"
                      />
                      <button
                        type="button"
                        onClick={verifyEmailCode}
                        disabled={emailVerificationLoading}
                        className="rounded-full bg-wine px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                      >
                        Verify
                      </button>
                    </div>
                  )}
                  {emailVerificationToken && (
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <MailCheck size={16} /> Email verified
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEmailChange("")}
                        className="text-xs font-medium text-warmgrey underline underline-offset-4 hover:text-wine"
                      >
                        Change email
                      </button>
                    </div>
                  )}
                </div>
                {emailVerificationStatus && !emailVerificationToken && (
                  <p className="mt-2 text-xs text-warmgrey">{emailVerificationStatus}</p>
                )}
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-wine">{fieldErrors.email}</p>
                )}
              </div>

              <div className="mt-4">
                <label className={labelClass}>
                  {t("booking.phoneLabel") || "Phone Number"}
                </label>
                <PhoneInput
                  international
                  defaultCountry="IT"
                  limitMaxLength
                  value={phone}
                  onChange={handlePhoneChange}
                  className={inputClass}
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-wine font-medium">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Response Alerts */}
            <AnimatePresence>
              {status && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-xl border p-4 text-xs font-medium ${
                    status === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {statusMessage}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              className="w-full rounded-full bg-wine py-3.5 text-sm font-medium uppercase tracking-wider text-white shadow-md transition hover:bg-ink"
            >
              {t("booking.confirmButton") || "Confirm Appointment Reservation"}
            </button>
          </motion.form>

          {/* Right Column: Live Booking Summary & Studio Guarantee (5 Cols) */}
          <div className="space-y-6 md:col-span-5">
            <div className="rounded-3xl border border-rosegold-200 bg-white/90 p-6 shadow-sm backdrop-blur sm:p-8 xl:p-10">
              <h2 className="font-display text-xl xl:text-2xl font-medium text-ink border-b border-rosegold-100 pb-4">
                {t("booking.summaryTitle") || "Reservation Summary"}
              </h2>

              <div className="mt-5 space-y-4 text-sm xl:text-base">
                <div className="flex items-start justify-between gap-2 border-b border-rosegold-100/60 pb-3">
                  <span className="text-warmgrey">{t("booking.selectedTreatment") || "Selected Treatment:"}</span>
                  <span className="font-medium text-ink text-right">
                    {activeServiceObject
                      ? getServiceName(activeServiceObject, lang)
                      : (t("booking.noneSelected") || "None Selected")}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-rosegold-100/60 pb-3">
                  <span className="text-warmgrey">{t("booking.duration") || "Duration:"}</span>
                  <span className="font-medium text-ink">
                    {activeServiceObject
                      ? `${activeServiceObject.durationMinutes} ${t("services.minutes") || "Minutes"}`
                      : "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-rosegold-100/60 pb-3">
                  <span className="text-warmgrey">{t("booking.dateTime") || "Date & Time:"}</span>
                  <span className="font-medium text-wine">
                    {date && activeSlotObject
                      ? `${date.toLocaleDateString()} (${activeSlotObject.startTime})`
                      : (t("booking.selectDateSlot") || "Select Date & Slot")}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="font-display text-lg xl:text-xl font-medium text-ink">
                    {t("booking.totalDue") || "Total Due at Studio:"}
                  </span>
                  <span className="font-display text-2xl xl:text-3xl font-bold text-wine">
                    {activeServiceObject ? `€${activeServiceObject.price}` : "€0"}
                  </span>
                </div>
              </div>
            </div>

            {/* Studio Guarantee */}
            <div className="rounded-3xl border border-rosegold-200 bg-rosegold-50/60 p-6 xl:p-8 space-y-3">
              <div className="flex items-center gap-2 text-wine font-medium text-sm xl:text-base">
                <ShieldCheck size={18} />
                <span>{t("booking.guaranteeTitle") || "Sister Beauty Studio Guarantee"}</span>
              </div>
              <ul className="space-y-2 text-xs xl:text-sm text-warmgrey">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-700 shrink-0" />
                  <span>{t("booking.guarantee1") || "No prepayment required — pay at your appointment."}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-700 shrink-0" />
                  <span>{t("booking.guarantee2") || "Free cancellation up to 24 hours prior."}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-700 shrink-0" />
                  <span>{t("booking.guarantee3") || "Private studio room with hypoallergenic lashes."}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        )}
      </section>
    </div>
  );
}
