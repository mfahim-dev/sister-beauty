import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { siteConfig } from "../config/siteConfig";
import { schemaOpeningHours } from "../utils/hours";

const PAGE_METADATA = {
  "/": {
    en: ["Sister Beauty Studio | Lash & Brow Studio in Rome", "Boutique lash extensions and brow lamination studio in Rome with verified online appointment booking."],
    it: ["Sister Beauty Studio | Studio Ciglia e Sopracciglia a Roma", "Studio boutique a Roma per extension ciglia e laminazione sopracciglia con prenotazione online verificata."],
  },
  "/services": {
    en: ["Lash & Brow Treatments in Rome | Sister Beauty", "Explore eyelash extensions, lash lifts and brow lamination treatments, durations and prices."],
    it: ["Trattamenti Ciglia e Sopracciglia a Roma | Sister Beauty", "Scopri extension ciglia, lash lift e laminazione sopracciglia con durata e prezzi."],
  },
  "/booking": {
    en: ["Book or Manage an Appointment | Sister Beauty", "Reserve, view, reschedule or cancel your private Sister Beauty studio appointment online."],
    it: ["Prenota o Gestisci un Appuntamento | Sister Beauty", "Prenota, visualizza, riprogramma o annulla online il tuo appuntamento Sister Beauty."],
  },
  "/booking/manage": {
    en: ["Change or Cancel a Booking | Sister Beauty", "Change the time of, or cancel, your Sister Beauty appointment with your booking reference."],
    it: ["Sposta o Annulla una Prenotazione | Sister Beauty", "Sposta o annulla il tuo appuntamento Sister Beauty con il codice di prenotazione."],
  },
  "/about": {
    en: ["About Sister Beauty Studio in Rome", "Meet Sister Beauty Studio and discover its approach to tailored lash and brow treatments."],
    it: ["Chi Siamo | Sister Beauty Studio Roma", "Scopri Sister Beauty Studio e il nostro approccio personalizzato ai trattamenti ciglia e sopracciglia."],
  },
  "/contact": {
    en: ["Contact Sister Beauty Studio | Rome", "Find Sister Beauty Studio contact details, opening hours and directions in Rome."],
    it: ["Contatta Sister Beauty Studio | Roma", "Trova i contatti, gli orari e le indicazioni per Sister Beauty Studio a Roma."],
  },
  "/privacy": {
    en: ["Privacy Policy | Sister Beauty Studio", "Learn how Sister Beauty Studio handles booking and contact information."],
    it: ["Informativa sulla Privacy | Sister Beauty Studio", "Scopri come Sister Beauty Studio gestisce i dati di prenotazione e contatto."],
  },
};

const setMeta = (name, content, attribute = "name") => {
  let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
};

export default function SiteMetadata() {
  const location = useLocation();
  const { i18n } = useTranslation();
  const language = i18n.language === "it" ? "it" : "en";

  useEffect(() => {
    const isAdminRoute = location.pathname === "/login" || location.pathname.startsWith("/admin");
    const isPrivateRoute = isAdminRoute || location.pathname === "/booking/manage";
    const [title, description] = isAdminRoute
      ? ["Sister Beauty Studio Administration", "Secure administration access for Sister Beauty Studio."]
      : (PAGE_METADATA[location.pathname]?.[language] || PAGE_METADATA["/"][language]);
    const siteUrl = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, "");
    const canonicalUrl = `${siteUrl}${location.pathname === "/" ? "" : location.pathname}`;

    document.title = title;
    document.documentElement.lang = language;
    setMeta("description", description);
    setMeta("robots", isPrivateRoute ? "noindex, nofollow" : "index, follow");
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:url", canonicalUrl, "property");
    setMeta("twitter:card", "summary_large_image");

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let structuredData = document.getElementById("local-business-structured-data");
    if (!structuredData) {
      structuredData = document.createElement("script");
      structuredData.id = "local-business-structured-data";
      structuredData.type = "application/ld+json";
      document.head.appendChild(structuredData);
    }
    structuredData.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BeautySalon",
      name: siteConfig.legalName,
      description,
      url: siteUrl,
      telephone: siteConfig.phone,
      email: siteConfig.email,
      address: siteConfig.address,
      sameAs: [siteConfig.instagramUrl, siteConfig.tiktokUrl],
      openingHours: schemaOpeningHours(),
    });
  }, [language, location.pathname]);

  return null;
}
