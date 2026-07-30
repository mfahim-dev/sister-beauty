import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { navLinks } from "../config/navLinks";
import { siteConfig } from "../config/siteConfig";
import { useAuth } from "../context/AuthContext";
import i18n from "../i18n";

export default function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === "en" ? "it" : "en");
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition md:text-base ${
      isActive ? "text-wine font-semibold" : "text-warmgrey hover:text-ink"
    }`;

  const LanguageSwitch = () => (
    <button
      type="button"
      onClick={toggleLanguage}
      className="relative flex h-8 w-16 items-center rounded-full border border-rosegold-200 bg-white px-1"
      aria-label="Toggle language"
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute h-6 w-6 rounded-full bg-wine"
        style={{ left: i18n.language === "en" ? "4px" : "calc(100% - 28px)" }}
      />
      <span className="relative z-10 flex w-full justify-between px-1 text-[11px] font-semibold">
        <span
          className={i18n.language === "en" ? "text-white" : "text-warmgrey"}
        >
          EN
        </span>
        <span
          className={i18n.language === "it" ? "text-white" : "text-warmgrey"}
        >
          IT
        </span>
      </span>
    </button>
  );

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-6 py-4 sm:px-8 md:px-10">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-xl font-medium tracking-tight text-ink md:text-2xl"
        >
          {siteConfig.brandName}
        </Link>

        <nav className="hidden items-center gap-6 md:flex lg:gap-8 xl:gap-10">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={linkClass}>
              {t(link.labelKey)}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/admin/dashboard" className={linkClass}>
              Admin
            </NavLink>
          )}
          {!isAdminRoute && <LanguageSwitch />}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="text-ink md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-3 px-6 pb-4 md:hidden"
          >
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
                Admin
              </NavLink>
            )}
            {!isAdminRoute && <LanguageSwitch />}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
