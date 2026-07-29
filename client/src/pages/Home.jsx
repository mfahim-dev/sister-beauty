import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import LashCurl from "../components/LashCurl";
import api from "../api/axios";

export default function Home() {
  const { t, i18n } = useTranslation();
  const [services, setServices] = useState([]);
  const lang = i18n.language === "it" ? "it" : "en";

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data.slice(0, 2)))
      .catch(() => setServices([]));
  }, []);

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-20 lg:flex-row lg:items-center lg:py-28">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl space-y-6"
      >
        <p className="text-sm uppercase tracking-[0.3em] text-warmgrey">
          Sister Beauty — Roma
        </p>

        <h1 className="font-display text-5xl font-medium tracking-tight text-ink sm:text-6xl">
          {t("home.title")}
        </h1>

        <LashCurl className="h-10 w-40" delay={0.4} />

        <p className="max-w-lg text-lg leading-8 text-warmgrey">
          {t("home.subtitle")}
        </p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <Link to="/booking">
            <button className="rounded-full bg-wine px-8 py-3 text-white font-medium transition hover:bg-ink hover:scale-[1.03]">
              {t("home.cta")}
            </button>
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="lg:max-w-md w-full"
      >
        <div className="rounded-2xl border border-rosegold-200 bg-white/70 p-8 shadow-sm backdrop-blur">
          <h2 className="mb-3 font-display text-xl text-ink">{t("home.featuredTitle")}</h2>
          <div className="mt-5 space-y-4">
            {services.map((service) => (
              <div
                key={service._id}
                className="border-b border-rosegold-100 pb-3 last:border-0"
              >
                <p className="font-medium text-ink">{service.name[lang]}</p>
                <p className="text-sm text-warmgrey">
                  ${service.price} — {service.durationMinutes} min
                </p>
              </div>
            ))}
          </div>
          <Link
            to="/services"
            className="mt-5 inline-block text-sm font-medium text-wine underline underline-offset-4"
          >
            {t("home.viewAll")}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}