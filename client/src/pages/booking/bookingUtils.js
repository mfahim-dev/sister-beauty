// Dates in the booking flow are "YYYY-MM-DD" keys for the studio's calendar day.
// Slot.date arrives as an ISO string at UTC midnight for that day, so every
// formatter below uses timeZone "UTC" to avoid shifting the day for visitors abroad.

const STUDIO_TIME_ZONE = "Europe/Rome";

export const localeFor = (lang) => (lang === "it" ? "it-IT" : "en-GB");

export const slotDayKey = (slot) => String(slot?.date || "").slice(0, 10);

export function studioTodayKey(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: STUDIO_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

const keyToUtc = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

export function addDays(key, days) {
  const date = keyToUtc(key);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function nextDayKeys(count, from = studioTodayKey()) {
  return Array.from({ length: count }, (_, index) => addDays(from, index));
}

export function formatDayKey(key, lang, options = { weekday: "long", day: "numeric", month: "long" }) {
  if (!key) return "";
  return new Intl.DateTimeFormat(localeFor(lang), { ...options, timeZone: "UTC" }).format(keyToUtc(key));
}

export function formatSlot(slot, lang) {
  if (!slot) return "";
  return `${formatDayKey(slotDayKey(slot), lang)}, ${slot.startTime}`;
}

// react-datepicker works with local Date objects.
export const keyToLocalDate = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const localDateToKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const serviceName = (service, lang) => {
  if (!service) return "";
  if (typeof service.name === "string") return service.name;
  return service.name?.[lang] || service.name?.en || service.name?.it || "";
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
