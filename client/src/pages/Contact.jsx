import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { MapPin, AtSign, CalendarCheck } from "lucide-react";
import LashCurl from "../components/LashCurl";

export default function Contact() {
  const { t } = useTranslation();

  const items = [
    {
      icon: MapPin,
      title: t("contact.locationTitle"),
      content: <p className="mt-1 text-warmgrey">{t("contact.locationValue")}</p>,
    },
    {
      icon: AtSign,
      title: t("contact.followTitle"),
      content: (
        <div className="mt-2 flex flex-col gap-2">
          <a href="https://instagram.com/sister___beauty_" target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-2 rounded-full border border-rosegold-200 bg-white px-4 py-2 text-sm font-medium text-wine transition hover:border-wine hover:bg-rosegold-50">@sister___beauty_</a>
        </div>
      ),
    },
    {
      icon: CalendarCheck,
      title: t("contact.appointmentsTitle"),
      content: <p className="mt-1 text-warmgrey">{t("contact.appointmentsText")}</p>,
    },
  ];

  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="font-display text-4xl font-medium tracking-tight text-ink">
          {t("contact.title")}
        </h1>
        <p className="mt-4 text-warmgrey">{t("contact.description")}</p>
        <LashCurl className="mt-6 h-8 w-32" delay={0.3} />
      </motion.div>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: index * 0.12 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-rosegold-200 bg-white/70 p-6 shadow-sm backdrop-blur transition-shadow hover:shadow-md"
            >
              <Icon size={20} className="text-wine" />
              <h2 className="mt-3 font-display text-lg text-ink">{item.title}</h2>
              {item.content}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}