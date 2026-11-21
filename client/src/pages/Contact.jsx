import { useTranslation } from "react-i18next";
import { ExternalLink } from "lucide-react";
import { Container } from "../components/ui";
import { siteConfig, mapsUrl, whatsappUrl } from "../config/siteConfig";
import { hoursRows } from "../utils/hours";

export default function Contact() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";

  const rows = [
    { label: t("contact.whatsapp"), value: siteConfig.phone, href: whatsappUrl(), external: true },
    { label: t("contact.address"), value: siteConfig.address, href: mapsUrl(), external: true, action: t("contact.openMaps") },
    { label: t("contact.phone"), value: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/\s/g, "")}` },
    { label: t("contact.email"), value: siteConfig.email, href: `mailto:${siteConfig.email}` },
    { label: t("contact.instagram"), value: siteConfig.instagram, href: siteConfig.instagramUrl, external: true },
  ];

  return (
    <Container className="pb-16 pt-12 md:pb-24 md:pt-20">
      <h1 className="font-display text-step-6 md:text-step-7">{t("contact.title")}</h1>
      <p className="mt-4 max-w-prose text-step-1 text-lash-soft md:text-step-2 md:leading-snug">{t("contact.lead")}</p>

      <div className="mt-12 grid gap-14 md:grid-cols-12">
        <ul className="divide-y divide-rule border-y border-rule md:col-span-7">
          {rows.map((row) => (
            <li key={row.label}>
              <a
                href={row.href}
                {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group grid min-h-[64px] grid-cols-[7rem_1fr_auto] items-center gap-4 py-4 sm:grid-cols-[9rem_1fr_auto]"
              >
                <span className="text-step-0 text-lash-soft">{row.label}</span>
                <span className="break-words text-step-1 font-semibold group-hover:underline group-hover:underline-offset-[6px]">
                  {row.value}
                  {row.action && <span className="block text-step-0 font-normal text-lash-soft">{row.action}</span>}
                </span>
                {row.external && <ExternalLink size={16} className="text-lash-soft" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ul>

        <div className="md:col-span-5">
          <h2 className="font-display text-step-3">{t("contact.hoursTitle")}</h2>
          <table className="mt-4 w-full max-w-sm text-step-1">
            <tbody>
              {hoursRows(lang).map((row) => (
                <tr key={row.day} className="border-b border-rule">
                  <th scope="row" className="py-2.5 pr-4 text-left font-normal capitalize text-lash-soft">{row.name}</th>
                  <td className="py-2.5 text-right tabular">
                    {row.open ? `${row.open}–${row.close}` : t(row.note === "byRequest" ? "common.byRequest" : "common.closed")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Container>
  );
}
