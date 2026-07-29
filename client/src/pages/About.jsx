import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import LashCurl from "../components/LashCurl";

export default function About() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="font-display text-4xl font-medium tracking-tight text-ink">
          {t("about.title")}
        </h1>
        <p className="mt-4 text-warmgrey">{t("about.description")}</p>
        <LashCurl className="mt-6 h-8 w-32" delay={0.3} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-10 space-y-6 rounded-2xl border border-rosegold-200 bg-white/70 p-8 text-ink shadow-sm backdrop-blur"
      >
        <p>{t("about.story1")}</p>
        <p>{t("about.story2")}</p>
        <p>{t("about.followIntro")}</p>
        <a href="https://instagram.com/sister___beauty_" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-rosegold-200 bg-white px-4 py-2 text-sm font-medium text-wine transition hover:border-wine hover:bg-rosegold-50">@sister___beauty_</a>
      </motion.div>
    </section>
  );
}