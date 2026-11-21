import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { siteConfig, mapsUrl, whatsappUrl } from "../config/siteConfig";
import { hoursRows } from "../utils/hours";
import Logo from "./ui/Logo";
import { Container } from "./ui";

export default function Footer() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";

  return (
    <footer className="bg-lash text-surface">
      <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Link to="/" className="text-[2rem]" aria-label="Sister Beauty, home">
            <Logo descriptor />
          </Link>
          <address className="mt-6 not-italic text-step-0 leading-relaxed text-surface/75">
            <a href={mapsUrl()} target="_blank" rel="noopener noreferrer" className="hover:text-surface">
              {siteConfig.address}
            </a>
            <br />
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="hover:text-surface">
              WhatsApp {siteConfig.phone}
            </a>
            <br />
            <a href={`mailto:${siteConfig.email}`} className="hover:text-surface">
              {siteConfig.email}
            </a>
          </address>
        </div>

        <div className="md:col-span-4">
          <h2 className="text-step-0 font-semibold">{t("contact.hoursTitle")}</h2>
          <table className="mt-3 w-full max-w-xs text-step-0 text-surface/75">
            <tbody>
              {hoursRows(lang).map((row) => (
                <tr key={row.day}>
                  <th scope="row" className="py-0.5 pr-4 text-left font-normal capitalize">{row.name}</th>
                  <td className="py-0.5 text-right tabular">
                    {row.open ? `${row.open}–${row.close}` : t(row.note === "byRequest" ? "common.byRequest" : "common.closed")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2 text-step-0 md:col-span-3">
          <Link to="/services" className="text-surface/75 hover:text-surface">{t("nav.services")}</Link>
          <Link to="/about" className="text-surface/75 hover:text-surface">{t("nav.about")}</Link>
          <Link to="/contact" className="text-surface/75 hover:text-surface">{t("nav.contact")}</Link>
          <Link to="/booking/manage" className="text-surface/75 hover:text-surface">{t("booking.manageLink")}</Link>
          <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-surface/75 hover:text-surface">
            Instagram {siteConfig.instagram}
          </a>
        </nav>
      </Container>

      <Container>
        <div className="flex flex-col gap-3 border-t border-surface/15 py-6 text-step--1 text-surface/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.legalName}, {siteConfig.city}. {t("footer.rights")}</p>
          <Link to="/privacy" className="hover:text-surface">{t("footer.privacy")}</Link>
        </div>
      </Container>
    </footer>
  );
}
