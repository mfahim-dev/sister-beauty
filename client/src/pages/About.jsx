import { useTranslation } from "react-i18next";
import LashMap from "../components/ui/LashMap";
import { Button, Container } from "../components/ui";

export default function About() {
  const { t } = useTranslation();

  return (
    <>
      <Container className="grid gap-10 pb-14 pt-12 md:grid-cols-12 md:pb-24 md:pt-20">
        <div className="md:col-span-7">
          <h1 className="font-display text-step-6 md:text-step-7">{t("about.title")}</h1>
          <p className="mt-6 max-w-prose font-display text-step-3 leading-snug md:text-step-4">{t("about.lead")}</p>
          <div className="mt-8 space-y-5 text-step-1 text-lash-soft">
            {t("about.story", { returnObjects: true }).map((paragraph) => (
              <p key={paragraph} className="max-w-prose">{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="hidden md:col-span-5 md:block">
          <LashMap animate={false} lengths={[9, 10, 11, 12, 12]} className="w-full text-lash" />
        </div>
      </Container>

      <section aria-labelledby="facts-title" className="bg-sunken py-14 md:py-20">
        <Container className="md:grid md:grid-cols-12 md:gap-10">
          <h2 id="facts-title" className="mb-6 font-display text-step-4 md:col-span-4 md:text-step-5">{t("about.factsTitle")}</h2>
          <div className="md:col-span-8">
            <ul className="divide-y divide-rule border-y border-rule text-step-1">
              {t("about.facts", { returnObjects: true }).map((fact) => (
                <li key={fact} className="py-4">{fact}</li>
              ))}
            </ul>
            <Button to="/booking" className="mt-8">{t("common.bookAppointment")}</Button>
          </div>
        </Container>
      </section>
    </>
  );
}
