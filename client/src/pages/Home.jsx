import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LashMap from "../components/ui/LashMap";
import { Button, Container, PriceList } from "../components/ui";
import useServices, { groupByCategory } from "../hooks/useServices";
import { siteConfig, mapsUrl, whatsappUrl } from "../config/siteConfig";
import { hoursRows, todaysHours } from "../utils/hours";

const PRICES_PER_CATEGORY = 4;

export default function Home() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const { services, loading, error } = useServices();
  const groups = groupByCategory(services);
  const today = todaysHours();

  return (
    <>
      {/* Hero: the lash map is the one loud thing on the page. */}
      <section className="border-b border-rule">
        <Container className="grid gap-8 pb-14 pt-8 md:grid-cols-12 md:items-center md:gap-10 md:pb-24 md:pt-16">
          <figure className="md:order-2 md:col-span-7">
            <LashMap className="mx-auto w-full max-w-[640px] text-lash" />
            <figcaption className="mx-auto mt-2 max-w-sm text-center text-step--1 text-lash-soft">
              {t("home.mapCaption")}
            </figcaption>
          </figure>

          <div className="md:order-1 md:col-span-5">
            <h1 className="font-display text-step-5 md:text-step-6 lg:text-step-7">{t("home.heroTitle")}</h1>
            <p className="mt-5 max-w-prose text-step-1 text-lash-soft md:text-step-2 md:leading-snug">{t("home.heroLead")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button to="/booking">{t("common.bookAppointment")}</Button>
              <Button to="/services" variant="quiet">{t("common.seePrices")}</Button>
            </div>
            <p className="mt-8 text-step-0 text-lash-soft">
              <a href={mapsUrl()} target="_blank" rel="noopener noreferrer" className="text-lash hover:underline">
                {siteConfig.shortAddress}
              </a>
              <br />
              {today
                ? t("home.openToday", { open: today.open, close: today.close })
                : t("home.closedToday")}
            </p>
          </div>
        </Container>
      </section>

      {/* Prices */}
      <section aria-labelledby="prices-title" className="py-14 md:py-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="prices-title" className="font-display text-step-4 md:text-step-5">{t("home.pricesTitle")}</h2>
              <p className="mt-2 text-step-1 text-lash-soft">{t("home.pricesLead")}</p>
            </div>
            <Button to="/services" variant="quiet">{t("home.fullMenu")}</Button>
          </div>

          {loading && <div className="mt-10 h-48 animate-pulse rounded-panel bg-sunken" aria-hidden="true" />}
          {error && <p className="mt-10 text-step-1 text-lash-soft">{t("home.pricesError")}</p>}

          {!loading && !error && (
            <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-16">
              {groups.slice(0, 2).map(({ category, items }) => (
                <div key={category}>
                  <h3 className="mb-2 text-step-1 font-semibold">{t(`common.categories.${category}`)}</h3>
                  <PriceList
                    items={items.slice(0, PRICES_PER_CATEGORY)}
                    lang={lang}
                    minutesLabel={t("common.minutes")}
                  />
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Before you come: practical advice, not features. */}
      <section aria-labelledby="before-title" className="bg-sunken py-14 md:py-24">
        <Container className="grid gap-8 md:grid-cols-12">
          <h2 id="before-title" className="font-display text-step-4 md:col-span-4 md:text-step-5">{t("home.beforeTitle")}</h2>
          <ul className="space-y-6 md:col-span-8">
            {t("home.before", { returnObjects: true }).map((line) => (
              <li key={line} className="max-w-prose border-l-2 border-lash pl-5 text-step-1 md:text-step-2 md:leading-snug">
                {line}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {siteConfig.gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="py-14 md:py-24">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="gallery-title" className="font-display text-step-4 md:text-step-5">{t("home.galleryTitle")}</h2>
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-step-0 font-semibold underline decoration-rule underline-offset-[6px] hover:decoration-lash">
                {t("home.followUs")}
              </a>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-2 md:grid-cols-3">
              {siteConfig.gallery.slice(0, 6).map((photo) => (
                <img
                  key={photo.src}
                  src={photo.src}
                  alt={photo.alt?.[lang] || ""}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover"
                />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Visit */}
      <section aria-labelledby="visit-title" className="py-14 md:py-24">
        <Container className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="visit-title" className="font-display text-step-4 md:text-step-5">{t("home.visitTitle")}</h2>
          </div>
          <div className="text-step-1 md:col-span-4">
            <p>{siteConfig.address}</p>
            <p className="mt-4 flex flex-col gap-1">
              <a href={mapsUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-rule underline-offset-[6px] hover:decoration-lash">
                {t("contact.openMaps")}
              </a>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-rule underline-offset-[6px] hover:decoration-lash">
                WhatsApp
              </a>
            </p>
          </div>
          <table className="w-full max-w-xs self-start text-step-0 md:col-span-4">
            <caption className="sr-only">{t("contact.hoursTitle")}</caption>
            <tbody>
              {hoursRows(lang).map((row) => (
                <tr key={row.day} className="border-b border-rule">
                  <th scope="row" className="py-2 pr-4 text-left font-normal capitalize text-lash-soft">{row.name}</th>
                  <td className="py-2 text-right tabular">
                    {row.open ? `${row.open}–${row.close}` : t(row.note === "byRequest" ? "common.byRequest" : "common.closed")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Container>
        <Container className="mt-14">
          <Link to="/booking" className="group block border-t-2 border-lash pt-6">
            <span className="font-display text-step-5 md:text-step-7">{t("common.bookAppointment")}</span>
            <span className="mt-2 block text-step-1 text-lash-soft group-hover:text-lash">{t("booking.lead")}</span>
          </Link>
        </Container>
      </section>
    </>
  );
}
