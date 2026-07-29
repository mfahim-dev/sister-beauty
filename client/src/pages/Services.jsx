import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import api from "../api/axios";

export default function Services() {
  const { t, i18n } = useTranslation();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const lang = i18n.language === "it" ? "it" : "en";

  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="max-w-2xl space-y-4">
        <h1 className="font-display text-4xl font-medium tracking-tight text-ink">
          {t("services.title")}
        </h1>
        <p className="text-warmgrey">{t("services.description")}</p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {loading && <p className="text-warmgrey">Loading...</p>}
        {error && <p className="text-red-600">Error: {error}</p>}

        {!loading &&
          !error &&
          services.map((service, index) => (
            <motion.div
              key={service._id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: index * 0.12 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-rosegold-200 bg-white/70 p-7 shadow-sm backdrop-blur transition-shadow hover:shadow-md"
            >
              <h3 className="font-display text-xl text-ink">
                {service.name[lang]}
              </h3>
              <p className="mt-2 text-warmgrey">{service.description[lang]}</p>
              <div className="mt-5 flex items-center justify-between border-t border-rosegold-100 pt-4">
                <span className="font-medium text-wine">${service.price}</span>
                <span className="text-sm text-warmgrey">
                  {service.durationMinutes} min
                </span>
              </div>
            </motion.div>
          ))}
      </div>
    </section>
  );
}