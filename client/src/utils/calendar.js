const STUDIO_TIME_ZONE = "Europe/Rome";

const getTimeZoneOffset = (date, timeZone) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]),
  );
  const representedAsUtc = Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    values.hour,
    values.minute,
    values.second,
  );
  return representedAsUtc - date.getTime();
};

const studioLocalTimeToUtc = ({ year, month, day, hour, minute }) => {
  const localAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let candidate = new Date(localAsUtc);
  const offset = getTimeZoneOffset(candidate, STUDIO_TIME_ZONE);
  candidate = new Date(localAsUtc - offset);
  const correctedOffset = getTimeZoneOffset(candidate, STUDIO_TIME_ZONE);
  if (correctedOffset !== offset) candidate = new Date(localAsUtc - correctedOffset);
  return candidate;
};

const formatGoogleDate = (date) => date
  .toISOString()
  .replace(/[-:]/g, "")
  .replace(/\.\d{3}Z$/, "Z");

export const buildGoogleCalendarUrl = (booking, studio) => {
  if (!booking) return "#";
  try {
    const serviceName = typeof booking.service?.name === "string"
      ? booking.service.name
      : booking.service?.name?.en || booking.service?.name?.it || "Beauty Treatment";
    const datePart = String(booking.slot?.date || "").slice(0, 10);
    const [year, month, day] = datePart.split("-").map(Number);
    const [startHour, startMinute] = String(booking.slot?.startTime || "").split(":").map(Number);
    const [endHour, endMinute] = String(booking.slot?.endTime || "").split(":").map(Number);
    if (![year, month, day, startHour, startMinute, endHour, endMinute].every(Number.isFinite)) {
      return "#";
    }

    const rollsIntoNextDay = endHour < startHour || (endHour === startHour && endMinute <= startMinute);
    const start = studioLocalTimeToUtc({ year, month, day, hour: startHour, minute: startMinute });
    const end = studioLocalTimeToUtc({
      year,
      month,
      day: day + (rollsIntoNextDay ? 1 : 0),
      hour: endHour,
      minute: endMinute,
    });
    const query = new URLSearchParams({
      action: "TEMPLATE",
      text: `${studio.brandName} — ${serviceName}`,
      dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`,
      ctz: STUDIO_TIME_ZONE,
      details: `Appointment Ref: ${booking.bookingReference || booking._id || ""}\nClient: ${booking.customerName || ""}\nStudio: ${studio.address}`,
      location: studio.address,
    });
    return `https://calendar.google.com/calendar/render?${query.toString()}`;
  } catch (_error) {
    return "#";
  }
};
