import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Container, PriceList, Notice } from "../components/ui";
import useServices, { groupByCategory } from "../hooks/useServices";
import { whatsappUrl } from "../config/siteConfig";

export default function Services() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "it" ? "it" : "en";
  const { services, loading, error } = useServices();
  const groups = groupByCategory(services);

  return (
    <>
      <Container className="pb-10 pt-12 md:pb-14 md:pt-20">
        <h1 className="font-display text-step-6 md:text-step-7">{t("services.title")}</h1>
        <p className="mt-4 max-w-prose text-step-1 text-lash-soft md:text-step-2 md:leading-snug">{t("services.lead")}</p>
        {groups.length > 1 && (
          <nav aria-label={t("services.title")} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-step-0 font-semibold">
            {groups.map(({ category }) => (
              <a key={category} href={`#${category}`} className="underline decoration-rule underline-offset-[6px] hover:decoration-lash">
                {t(`common.categories.${category}`)}
              </a>
            ))}
          </nav>
        )}
      </Container>

      <Container className="pb-16 md:pb-24">
        {loading && <div className="h-80 animate-pulse rounded-panel bg-sunken" aria-hidden="true" />}
        {error && <Notice tone="error">{t("services.error")}</Notice>}
        {!loading && !error && groups.length === 0 && (
          <p className="text-step-1">
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="underline underline-offset-[6px]">
              {t("services.empty")}
            </a>
          </p>
        )}

        <div className="space-y-16">
          {groups.map(({ category, items }) => (
            <section key={category} id={category} aria-labelledby={`${category}-title`} className="scroll-mt-28 md:grid md:grid-cols-12 md:gap-10">
              <h2 id={`${category}-title`} className="mb-4 font-display text-step-4 md:col-span-3 md:text-step-5">
                {t(`common.categories.${category}`)}
              </h2>
              <div className="md:col-span-9">
                <PriceList
                  items={items}
                  lang={lang}
                  minutesLabel={t("services.minutes")}
                  renderAction={(service) => (
                    <Link
                      to={`/booking?service=${service._id}`}
                      className="inline-flex min-h-[44px] items-center text-step-0 font-semibold underline decoration-rule underline-offset-[6px] hover:decoration-lash"
                      aria-label={`${t("services.bookThis")}: ${service.name?.[lang] || service.name?.en}`}
                    >
                      {t("services.bookThis")}
                    </Link>
                  )}
                />
              </div>
            </section>
          ))}
        </div>
      </Container>

      <section aria-labelledby="aftercare-title" className="bg-sunken py-14 md:py-20">
        <Container className="md:grid md:grid-cols-12 md:gap-10">
          <h2 id="aftercare-title" className="mb-6 font-display text-step-4 md:col-span-3 md:text-step-5">{t("services.aftercareTitle")}</h2>
          <ul className="space-y-3 text-step-1 md:col-span-9">
            {t("services.aftercare", { returnObjects: true }).map((line) => (
              <li key={line} className="max-w-prose border-b border-rule pb-3">{line}</li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
