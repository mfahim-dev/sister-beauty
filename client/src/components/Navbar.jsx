import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { navLinks } from "../config/navLinks";
import { useAuth } from "../context/AuthContext";
import Logo from "./ui/Logo";
import { Button, Container } from "./ui";

function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  const current = i18n.language === "it" ? "it" : "en";
  return (
    <div role="group" aria-label={t("nav.language")} className="flex items-center text-step-0 font-semibold">
      {["it", "en"].map((code, index) => (
        <span key={code} className="flex items-center">
          {index > 0 && <span aria-hidden="true" className="px-1 text-lash-soft/50">/</span>}
          <button
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            aria-pressed={current === code}
            lang={code}
            className={`min-h-[44px] min-w-[32px] px-1 uppercase transition-colors ${
              current === code ? "text-lash underline decoration-2 underline-offset-[6px]" : "text-lash-soft hover:text-lash"
            }`}
          >
            {code}
          </button>
        </span>
      ))}
    </div>
  );
}

export default function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin") || location.pathname === "/login";
  const onBooking = location.pathname.startsWith("/booking");

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const linkClass = ({ isActive }) =>
    `inline-flex min-h-[44px] items-center text-step-0 font-medium transition-colors ${
      isActive ? "text-lash underline decoration-2 underline-offset-[10px]" : "text-lash-soft hover:text-lash"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-porcelain/95 supports-[backdrop-filter]:bg-porcelain/90">
      <Container className="flex h-16 items-center justify-between gap-6 md:h-20">
        <Link to="/" className="shrink-0 text-[1.375rem] text-lash md:text-[1.75rem]" aria-label="Sister Beauty, home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={linkClass}>
              {t(link.labelKey)}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/admin/dashboard" className={linkClass}>
              {t("nav.admin")}
            </NavLink>
          )}
          {!isAdminRoute && <LanguageSwitch />}
          {!isAdminRoute && !onBooking && (
            <Button to="/booking">{t("nav.book")}</Button>
          )}
        </nav>

        <div className="flex items-center gap-3 md:hidden">
          {!isAdminRoute && !onBooking && (
            <Button to="/booking" className="px-4">{t("nav.book")}</Button>
          )}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("nav.closeMenu") : t("nav.menu")}
            className="flex h-11 w-11 items-center justify-center rounded-control text-lash"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </Container>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-porcelain md:hidden">
          <Container as="nav" aria-label="Main" className="flex flex-col py-6">
            {[{ path: "/", labelKey: "nav.home" }, ...navLinks].map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={({ isActive }) =>
                  `border-b border-rule py-4 font-display text-step-4 ${isActive ? "text-lash" : "text-lash-soft"}`
                }
              >
                {t(link.labelKey)}
              </NavLink>
            ))}
            {isAuthenticated && (
              <NavLink to="/admin/dashboard" className="border-b border-rule py-4 font-display text-step-4 text-lash-soft">
                {t("nav.admin")}
              </NavLink>
            )}
            {!isAdminRoute && (
              <div className="mt-6">
                <LanguageSwitch />
              </div>
            )}
          </Container>
        </div>
      )}
    </header>
  );
}
