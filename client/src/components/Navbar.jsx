import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Sparkles } from "lucide-react";
import { navLinks } from "../config/navLinks";
import { siteConfig } from "../config/siteConfig";
import { useAuth } from "../context/AuthContext";
import i18n from "../i18n";

export default function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === "en" ? "it" : "en");
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-1.5 xl:px-4 xl:py-2 text-xs xl:text-xs 3xl:text-sm font-semibold tracking-wider uppercase transition rounded-full whitespace-nowrap ${
      isActive
        ? "bg-wine text-white shadow-2xs font-bold"
        : "text-warmgrey hover:text-wine hover:bg-rosegold-50/50"
    }`;

  const LanguageSwitch = () => (
    <button
      type="button"
      onClick={toggleLanguage}
      className="relative grid h-8 w-16 shrink-0 grid-cols-2 items-center overflow-hidden rounded-full border border-rosegold-200 bg-white/90 p-[3px] shadow-2xs transition hover:border-wine"
      aria-label="Toggle language"
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute inset-y-[3px] w-[calc(50%_-_3px)] rounded-full bg-wine shadow-xs"
        style={{ left: i18n.language === "en" ? "3px" : "50%" }}
      />
      <span
        className={`relative z-10 flex h-full items-center justify-center text-[11px] font-bold leading-none tracking-normal ${
          i18n.language === "en" ? "text-white" : "text-warmgrey"
        }`}
      >
        EN
      </span>
      <span
        className={`relative z-10 flex h-full items-center justify-center text-[11px] font-bold leading-none tracking-normal ${
          i18n.language === "it" ? "text-white" : "text-warmgrey"
        }`}
      >
        IT
      </span>
    </button>
  );

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 border-b border-rosegold-200/80 shadow-sm backdrop-blur-md py-3 xl:py-3.5"
          : "bg-white/80 border-b border-rosegold-100/60 backdrop-blur-sm py-4 xl:py-5"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1920px] items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        {/* Brand Logo - Clean Single Line */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group whitespace-nowrap shrink-0"
        >
          <span className="flex h-7 w-7 xl:h-8 xl:w-8 items-center justify-center rounded-full bg-rosegold-100 text-wine transition group-hover:scale-105">
            <Sparkles size={15} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink md:text-xl xl:text-2xl whitespace-nowrap">
            Sister Beauty
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-1 lg:flex lg:gap-1.5 xl:gap-2">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={linkClass}>
              {t(link.labelKey)}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/admin/dashboard" className={linkClass}>
              {t("nav.admin") || "Admin"}
            </NavLink>
          )}

          {!isAdminRoute && <LanguageSwitch />}
        </nav>

        {/* Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          {!isAdminRoute && <LanguageSwitch />}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-rosegold-200 bg-white text-ink transition hover:border-wine"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-2 border-t border-rosegold-100 bg-white/95 px-6 py-4 backdrop-blur-md lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  {t(link.labelKey)}
                </NavLink>
              ))}
              {isAuthenticated && (
                <NavLink
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  {t("nav.admin") || "Admin"}
                </NavLink>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
