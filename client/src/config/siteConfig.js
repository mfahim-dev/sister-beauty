// Everything the site says about the studio lives here. This is the object a
// multi-tenant setup would load per studio instead of importing it.
//
// PLACEHOLDERS: the address, phone, WhatsApp number and email below are not real.
// Replace them before launch (see CLAUDE.md).
export const siteConfig = {
  brandName: "Sister Beauty",
  legalName: "Sister Beauty Studio",
  city: "Roma",
  address: "Via del Corso 123, 00186 Roma RM, Italy",
  shortAddress: "Via del Corso 123, Roma",
  phone: "+39 06 1234 5678",
  whatsappNumber: "390612345678", // digits only, for wa.me links
  email: "bookings@sisterbeauty.com",
  instagram: "@sister___beauty_",
  instagramUrl: "https://instagram.com/sister___beauty_",
  tiktok: "@sister___beauty_",
  tiktokUrl: "https://www.tiktok.com/@sister___beauty_",
  founders: "Nayab & Nida",

  // Weekday index follows JS Date: 0 = Sunday. `null` means closed.
  hours: [
    { day: 1, open: "09:30", close: "19:30" },
    { day: 2, open: "09:30", close: "19:30" },
    { day: 3, open: "09:30", close: "19:30" },
    { day: 4, open: "09:30", close: "19:30" },
    { day: 5, open: "09:30", close: "19:30" },
    { day: 6, open: "09:30", close: "19:30" },
    { day: 0, open: null, close: null, note: "byRequest" },
  ],

  // Real photos only (see DESIGN.md). The gallery section stays hidden while empty.
  // Shape: { src: "/images/work/classic-set.webp", alt: { en: "...", it: "..." } }
  gallery: [],
};

export const whatsappUrl = (text = "") =>
  `https://wa.me/${siteConfig.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const mapsUrl = () =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.address)}`;
