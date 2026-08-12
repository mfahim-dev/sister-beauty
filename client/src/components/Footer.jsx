import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Sparkles, MapPin, Phone, Mail, Camera, Clock } from "lucide-react";
import { siteConfig } from "../config/siteConfig";

export default function Footer() {
  const { i18n } = useTranslation();
  const isIt = i18n.language === "it";

  return (
    <footer className="border-t border-white/10 bg-ink text-white/80">
      <div className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16 py-12 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Column 1: Brand & Tagline */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rosegold-100 text-wine">
                <Sparkles size={14} />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                {siteConfig.brandName}
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-white/60 max-w-sm">
              {isIt
                ? "Studio boutique a Roma specializzato in extension ciglia e laminazione. Trattamenti personalizzati ed ipoallergenici per un look impeccabile."
                : "Boutique studio in Rome specializing in eyelash extensions and brow lamination. Tailored, hypoallergenic treatments for an effortless look."}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-rosegold-200">
              {isIt ? "Navigazione" : "Explore Studio"}
            </h4>
            <ul className="space-y-2 text-xs text-white/70">
              <li>
                <Link to="/" className="hover:text-white transition">
                  {isIt ? "Home Studio" : "Home"}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition">
                  {isIt ? "Menu Trattamenti & Prezzi" : "Menu & Pricing"}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  {isIt ? "Chi Siamo & Filosofia" : "About & Philosophy"}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  {isIt ? "Dove Siamo & Contatti" : "Location & Contact"}
                </Link>
              </li>
              <li>
                <Link to="/booking" className="hover:text-white transition font-semibold text-rosegold-200">
                  {isIt ? "Prenota Appuntamento" : "Book Online"}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition">
                  {isIt ? "Informativa Privacy" : "Privacy Policy"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Studio Info */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-rosegold-200">
              {isIt ? "Contatti Studio" : "Contact & Studio"}
            </h4>
            <div className="space-y-2.5 text-xs text-white/70">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-rosegold-300 shrink-0 mt-0.5" />
                <span>{siteConfig.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-rosegold-300 shrink-0" />
                <span>{siteConfig.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-rosegold-300 shrink-0" />
                <a href={`mailto:${siteConfig.email}`} className="hover:text-white transition">
                  {siteConfig.email}
                </a>
              </div>
            </div>
          </div>

          {/* Column 4: Hours & Social */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-rosegold-200">
              {isIt ? "Orari & Social" : "Hours & Social"}
            </h4>
            <div className="flex items-start gap-2 text-xs text-white/70">
              <Clock size={14} className="text-rosegold-300 shrink-0 mt-0.5" />
              <div>
                <p>{isIt ? "Lun – Sab: 09:30 – 19:30" : "Mon – Sat: 09:30 – 19:30"}</p>
                <p className="text-[11px] text-white/50">{isIt ? "Domenica: Su Riserva" : "Sunday: By Private Request"}</p>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs text-white transition hover:bg-white/10 hover:border-rosegold-300"
              >
                <Camera size={14} className="text-rosegold-300" />
                <span>{siteConfig.instagram}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-white/40 gap-4">
          <p>© {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="transition hover:text-white">
              {isIt ? "Privacy" : "Privacy"}
            </Link>
            <p>Roma, Italia · Lash & Brow Sanctuary</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
