import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ExternalLink,
  Sparkles,
  Camera,
  Calendar,
} from "lucide-react";
import LashCurl from "../components/LashCurl";
import { siteConfig } from "../config/siteConfig";

export default function Contact() {
  const { t, i18n } = useTranslation();
  const isIt = i18n.language === "it";

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteConfig.address
  )}`;

  return (
    <div className="space-y-16 pb-20 pt-6 lg:pb-28">
      {/* 1. Header Banner */}
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-rosegold-200 bg-gradient-to-br from-rosegold-50 via-white to-rosegold-100/60 p-8 shadow-sm backdrop-blur sm:p-12 md:p-16">
          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-200 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-wine shadow-xs">
              <Sparkles size={13} className="text-wine" />
              {isIt ? "Studio Incontri & Contatti" : "Get In Touch With Our Studio"}
            </span>

            <h1 className="font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl md:text-6xl">
              {isIt ? "Contatta Sister Beauty" : "Contact Sister Beauty Studio"}
            </h1>

            <p className="text-base text-warmgrey sm:text-lg">
              {isIt
                ? "Siamo qui per darti il benvenuto nel nostro studio a Roma. Prenota il tuo appuntamento o contattaci sui nostri canali ufficiali."
                : "We look forward to welcoming you to our Rome sanctuary. Reserve your session online or connect with us on social media."}
            </p>

            <LashCurl className="h-8 w-36 text-wine" delay={0.2} />
          </div>
        </div>
      </section>

      {/* 2. Main Contact Grid (2 Columns) */}
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6 md:px-10">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Left Column: Direct Contact Info (7 cols) */}
          <div className="space-y-6 md:col-span-7">
            <div className="rounded-3xl border border-rosegold-200 bg-white/90 p-8 shadow-sm backdrop-blur space-y-6">
              <h2 className="font-display text-2xl font-medium text-ink border-b border-rosegold-100 pb-4">
                {isIt ? "Dettagli dello Studio" : "Studio Details & Location"}
              </h2>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Location */}
                <div className="space-y-2 rounded-2xl border border-rosegold-100 bg-rosegold-50/40 p-5">
                  <div className="flex items-center gap-2 text-wine font-semibold text-xs uppercase tracking-wider">
                    <MapPin size={16} />
                    <span>{isIt ? "Indirizzo Studio" : "Studio Address"}</span>
                  </div>
                  <p className="text-sm font-medium text-ink">{siteConfig.address}</p>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-wine hover:underline pt-1"
                  >
                    <span>{isIt ? "Apri su Google Maps" : "Open in Google Maps"}</span>
                    <ExternalLink size={13} />
                  </a>
                </div>

                {/* Phone & WhatsApp */}
                <div className="space-y-2 rounded-2xl border border-rosegold-100 bg-rosegold-50/40 p-5">
                  <div className="flex items-center gap-2 text-wine font-semibold text-xs uppercase tracking-wider">
                    <Phone size={16} />
                    <span>{isIt ? "Telefono & WhatsApp" : "Phone & WhatsApp"}</span>
                  </div>
                  <p className="text-sm font-medium text-ink">{siteConfig.phone}</p>
                  <a
                    href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
                      `Hi ${siteConfig.brandName}, I have a question about booking an appointment.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline pt-1"
                  >
                    <MessageCircle size={13} />
                    <span>{isIt ? "Chatta su WhatsApp" : "Chat on WhatsApp"}</span>
                  </a>
                </div>

                {/* Email */}
                <div className="space-y-2 rounded-2xl border border-rosegold-100 bg-rosegold-50/40 p-5">
                  <div className="flex items-center gap-2 text-wine font-semibold text-xs uppercase tracking-wider">
                    <Mail size={16} />
                    <span>{isIt ? "Email di Contatto" : "Email Address"}</span>
                  </div>
                  <p className="text-sm font-medium text-ink break-all">{siteConfig.email}</p>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-wine hover:underline pt-1"
                  >
                    <span>{isIt ? "Invia un'email" : "Send an Email"}</span>
                  </a>
                </div>

                {/* Hours */}
                <div className="space-y-2 rounded-2xl border border-rosegold-100 bg-rosegold-50/40 p-5">
                  <div className="flex items-center gap-2 text-wine font-semibold text-xs uppercase tracking-wider">
                    <Clock size={16} />
                    <span>{isIt ? "Orari di Apertura" : "Opening Hours"}</span>
                  </div>
                  <p className="text-sm font-medium text-ink">
                    {isIt ? "Lun – Sab: 09:30 – 19:30" : "Mon – Sat: 09:30 – 19:30"}
                  </p>
                  <p className="text-xs text-warmgrey">
                    {isIt ? "Domenica: Chiuso / Su Riserva" : "Sunday: Closed / By Private Request"}
                  </p>
                </div>
              </div>

              {/* Direct Booking CTA */}
              <div className="pt-4 border-t border-rosegold-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-medium text-ink text-base">
                    {isIt ? "Vuoi riservare il tuo orario?" : "Ready to reserve your appointment?"}
                  </h3>
                  <p className="text-xs text-warmgrey">
                    {isIt
                      ? "Seleziona il trattamento e la data desiderata nel nostro portale online."
                      : "Pick your treatment and time slot instantly in our online portal."}
                  </p>
                </div>

                <Link
                  to="/booking"
                  className="w-full sm:w-auto rounded-full bg-wine px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-ink flex items-center justify-center gap-2"
                >
                  <Calendar size={15} />
                  <span>{isIt ? "Prenota Ora" : "Reserve Slot"}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Social Portfolio Channels (5 cols) */}
          <div className="space-y-6 md:col-span-5">
            {/* Instagram Portfolio Card */}
            <div className="rounded-3xl border border-rosegold-200 bg-white/90 p-8 shadow-sm backdrop-blur space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-200">
                  <Camera size={22} />
                </div>
                <div>
                  <h3 className="font-display text-xl font-medium text-ink">Instagram</h3>
                  <p className="text-xs text-warmgrey">{siteConfig.instagram}</p>
                </div>
              </div>

              <p className="text-xs text-warmgrey leading-relaxed">
                {isIt
                  ? "Esplora la nostra galleria di extension ciglia, laminazioni e trasformazioni dello sguardo ogni giorno su Instagram."
                  : "Explore our daily feed of eyelash extensions, lash lifts, and brow lamination transformations on Instagram."}
              </p>

              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-rosegold-200 bg-white py-3 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-wine hover:text-wine shadow-xs"
              >
                <span>{isIt ? "Seguici su Instagram" : "Visit Instagram Profile"}</span>
                <ExternalLink size={14} />
              </a>
            </div>

            {/* TikTok Portfolio Card */}
            <div className="rounded-3xl border border-rosegold-200 bg-white/90 p-8 shadow-sm backdrop-blur space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white shadow-sm">
                  <span className="font-bold text-lg font-mono">TT</span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-medium text-ink">TikTok</h3>
                  <p className="text-xs text-warmgrey">{siteConfig.tiktok}</p>
                </div>
              </div>

              <p className="text-xs text-warmgrey leading-relaxed">
                {isIt
                  ? "Guarda i nostri video prima-e-dopo, tutorial di cura delle ciglia e il dietro le quinte del nostro studio a Roma."
                  : "Watch our before & after transformation videos, lash care tips, and behind-the-scenes clips from our Rome studio."}
              </p>

              <a
                href={siteConfig.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-wine"
              >
                <span>{isIt ? "Seguici su TikTok" : "Watch on TikTok"}</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}