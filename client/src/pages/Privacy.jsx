import { useTranslation } from "react-i18next";
import { Container } from "../components/ui";
import { siteConfig } from "../config/siteConfig";

export default function Privacy() {
  const { t } = useTranslation();

  return (
    <Container className="pb-16 pt-12 md:pb-24 md:pt-20">
      <div className="max-w-prose">
        <h1 className="font-display text-step-6">{t("privacy.title")}</h1>
        <p className="mt-4 text-step-1 text-lash-soft">{t("privacy.intro")}</p>

        <div className="mt-10 space-y-8">
          {t("privacy.sections", { returnObjects: true }).map(([title, body]) => (
            <section key={title}>
              <h2 className="text-step-2 font-semibold">{title}</h2>
              <p className="mt-2 text-step-1 text-lash-soft">{body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 border-t border-rule pt-6 text-step-1">
          <h2 className="font-semibold">{t("privacy.contactTitle")}</h2>
          <a className="mt-1 inline-block underline underline-offset-[6px]" href={`mailto:${siteConfig.email}`}>
            {siteConfig.email}
          </a>
          <p className="mt-4 text-step-0 text-lash-soft">{t("privacy.updated")}</p>
        </div>
      </div>
    </Container>
  );
}
