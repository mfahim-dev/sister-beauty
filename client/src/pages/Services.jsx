import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Sparkles, Clock, ArrowRight, ShieldCheck, Heart } from "lucide-react";
import api from "../api/axios";

export default function Services() {
  const { t, i18n } = useTranslation();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const lang = i18n.language === "it" ? "it" : "en";

  const filteredServices = services.filter((s) => {
    if (activeCategory === "all") return true;
    const name = (s.name?.[lang] || "").toLowerCase();
    if (activeCategory === "lashes")
      return name.includes("lash") || name.includes("ciglia");
    if (activeCategory === "brows")
      return (
        name.includes("brow") ||
        name.includes("lamination") ||
        name.includes("sopracciglia")
      );
    return true;
  });

  return (
    <div className="space-y-16 pb-20 pt-6 lg:space-y-24 lg:pb-28">
      {/* Header Banner */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="rounded-3xl border border-rosegold-200 bg-gradient-to-br from-rosegold-50 via-white to-rosegold-100/60 p-8 shadow-sm backdrop-blur sm:p-12 xl:p-16">
          <div className="max-w-4xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-200 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-wine shadow-xs xl:text-xs xl:px-4 xl:py-1.5">
              <Sparkles size={13} className="text-wine" />
              {t("services.menuBadge") || "Menu & Pricing"}
            </span>
            <h1 className="font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl lg:text-6xl xl:text-6xl 2xl:text-7xl leading-[1.1]">
              {t("services.title") || "Our Luxury Treatments"}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-warmgrey sm:text-lg xl:text-xl xl:max-w-3xl">
              {t("services.description") ||
                "Every treatment is personalized to complement your face shape and natural lash health using premium, hypoallergenic products in Rome."}
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="mt-8 flex flex-wrap gap-3 border-t border-rosegold-200/60 pt-6">
            {[
              { id: "all", label: t("services.allTreatments") || "All Treatments" },
              { id: "lashes", label: t("services.lashCategory") || "Lash Extensions & Lift" },
              { id: "brows", label: t("services.browCategory") || "Brow Lamination & Shaping" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full px-5 py-2.5 xl:px-6 xl:py-3 text-xs xl:text-sm font-semibold tracking-wide transition ${
                  activeCategory === cat.id
                    ? "bg-wine text-white shadow-sm"
                    : "bg-white/90 text-warmgrey border border-rosegold-200 hover:border-wine hover:text-wine"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl border border-rosegold-100 bg-rosegold-50/50"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            Unable to load services: {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 xl:gap-8">
            {filteredServices.map((service, index) => (
              <motion.div
                key={service._id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -5 }}
                className="flex flex-col justify-between rounded-2xl border border-rosegold-200 bg-white/80 p-7 xl:p-8 shadow-sm backdrop-blur transition-all hover:border-rosegold-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-2xl font-medium text-ink xl:text-2xl">
                      {service.name?.[lang]}
                    </h3>
                    <span className="rounded-full bg-rosegold-50 px-3 py-1 text-xs font-semibold text-wine shrink-0 xl:text-sm xl:px-3.5">
                      €{service.price}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-warmgrey xl:text-base">
                    {service.description?.[lang]}
                  </p>
                </div>

                <div className="mt-6 space-y-4 border-t border-rosegold-100 pt-5">
                  <div className="flex items-center justify-between text-xs xl:text-sm text-warmgrey">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock size={14} className="text-wine" />
                      {service.durationMinutes} {t("services.minutes") || "Minutes"}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-700 font-medium">
                      <ShieldCheck size={14} /> {t("services.patchTest") || "Patch Test Safe"}
                    </span>
                  </div>

                  <Link to="/booking" className="block">
                    <button className="flex w-full items-center justify-center gap-2 rounded-full bg-wine py-3 xl:py-3.5 text-xs xl:text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-ink shadow-xs">
                      <span>{t("services.bookAppointment") || "Book Appointment"}</span>
                      <ArrowRight size={14} />
                    </button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Studio Quality Guarantee Banner */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="grid gap-6 rounded-3xl border border-rosegold-200 bg-white/70 p-8 xl:p-12 shadow-sm backdrop-blur sm:grid-cols-2 md:grid-cols-3 xl:gap-10">
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-rosegold-100 p-3 text-wine shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <h4 className="font-display text-lg xl:text-xl font-medium text-ink">
                {t("services.premiumMaterialsTitle") || "Premium Materials"}
              </h4>
              <p className="mt-1 text-xs xl:text-sm text-warmgrey">
                {t("services.premiumMaterialsDesc") || "Soft, weightless synthetic mink lashes and gentle, nourishing lamination formulas."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="rounded-full bg-rosegold-100 p-3 text-wine shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="font-display text-lg xl:text-xl font-medium text-ink">
                {t("services.medicalHygieneTitle") || "Medical-Grade Hygiene"}
              </h4>
              <p className="mt-1 text-xs xl:text-sm text-warmgrey">
                {t("services.medicalHygieneDesc") || "Sanitized equipment and disposable tools for every client in a private room."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="rounded-full bg-rosegold-100 p-3 text-wine shrink-0">
              <Heart size={20} />
            </div>
            <div>
              <h4 className="font-display text-lg xl:text-xl font-medium text-ink">
                {t("services.lashMappingTitle") || "Tailored Lash Mapping"}
              </h4>
              <p className="mt-1 text-xs xl:text-sm text-warmgrey">
                {t("services.lashMappingDesc") || "Custom mapping designed around your eye shape and lifestyle preferences."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}