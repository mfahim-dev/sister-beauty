import { siteConfig } from "../config/siteConfig";

const STUDIO_TIME_ZONE = "Europe/Rome";

// Monday-first rows for an opening-hours table, with localized weekday names.
export function hoursRows(lang) {
  const locale = lang === "it" ? "it-IT" : "en-GB";
  // 2024-01-01 was a Monday, so 2024-01-(1+i) gives Mon..Sun.
  const names = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i))),
  );
  const order = [1, 2, 3, 4, 5, 6, 0];
  return order.map((day, index) => {
    const entry = siteConfig.hours.find((row) => row.day === day) || {};
    return { day, name: names[index], ...entry };
  });
}

// Today's opening hours in the studio's time zone, or null when closed.
export function todaysHours(now = new Date()) {
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: STUDIO_TIME_ZONE }).format(now);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  const entry = siteConfig.hours.find((row) => row.day === day);
  return entry?.open ? entry : null;
}

// "Mo-Sa 09:30-19:30" style strings for schema.org openingHours.
export function schemaOpeningHours() {
  const codes = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  return siteConfig.hours.filter((row) => row.open).map((row) => `${codes[row.day]} ${row.open}-${row.close}`);
}
