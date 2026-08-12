const STUDIO_TIME_ZONE = "Europe/Rome";

const getTimeZoneOffset = (date, timeZone = STUDIO_TIME_ZONE) => {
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
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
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
  const offset = getTimeZoneOffset(candidate);
  candidate = new Date(localAsUtc - offset);
  const correctedOffset = getTimeZoneOffset(candidate);
  return correctedOffset === offset ? candidate : new Date(localAsUtc - correctedOffset);
};

const slotStartUtc = (slot) => {
  const datePart = String(slot?.date || "").slice(0, 10);
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = String(slot?.startTime || "").split(":").map(Number);
  if (![year, month, day, hour, minute].every(Number.isFinite)) return null;
  return studioLocalTimeToUtc({ year, month, day, hour, minute });
};

module.exports = {
  STUDIO_TIME_ZONE,
  getTimeZoneOffset,
  studioLocalTimeToUtc,
  slotStartUtc,
};
