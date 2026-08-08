import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Award,
  Heart,
  ShieldCheck,
  CheckCircle2,
  Camera,
  ArrowRight,
  Star,
  Users,
  MapPin,
} from "lucide-react";
import LashCurl from "../components/LashCurl";
import { siteConfig } from "../config/siteConfig";

export default function About() {
  const { t, i18n } = useTranslation();
  const isIt = i18n.language === "it";

  const pillars = [
    {
      icon: Sparkles,
      title: isIt ? "Mappatura su Misura" : "Bespoke Lash Mapping",
      desc: isIt
        ? "Ogni set viene personalizzato in base alla forma del tuo occhio, per un effetto naturale ed elegante."
        : "Every set is uniquely styled to complement your eye structure, natural lash line, and personal aesthetic.",
    },
    {
      icon: ShieldCheck,
      title: isIt ? "Prodotti Ipoallergenici" : "Hypoallergenic & Safe",
      desc: isIt
        ? "Utilizziamo solo adesivi certificati e sieri rigeneranti alla cheratina per proteggere le tue ciglia reali."
        : "We exclusively use medical-grade European adhesives and keratin nourishers for optimal lash health.",
    },
    {
      icon: Heart,
      title: isIt ? "Atmosfera Rilassante" : "Serene Private Sanctuary",
      desc: isIt
        ? "Un ambiente calmo ed intimo a Roma, pensato per farti rilassare durante ogni trattamento."
        : "An intimate, quiet boutique studio in Rome designed for pure relaxation and dedicated 1-on-1 care.",
    },
    {
      icon: Award,
      title: isIt ? "Massima Tenuta" : "Enduring Retention",
      desc: isIt
        ? "Tecniche avanzate di isolamento che garantiscono una tenuta impeccabile fino a 6-8 settimane."
        : "Advanced isolation techniques ensuring flawless lash retention and full brow shape for up to 6-8 weeks.",
    },
  ];

  return (
    <div className="space-y-16 pb-20 pt-6 lg:space-y-24 lg:pb-28">
      {/* 1. Hero Banner */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="relative overflow-hidden rounded-3xl border border-rosegold-200 bg-gradient-to-br from-rosegold-50 via-white to-rosegold-100/60 p-8 shadow-sm backdrop-blur sm:p-12 md:p-16 xl:p-20">
          <div className="relative z-10 max-w-4xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-200 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-wine shadow-xs xl:text-xs xl:px-4 xl:py-1.5">
              <Sparkles size={13} className="text-wine" />
              {t("about.badge") || "Rome's Premier Lash & Brow Studio"}
            </span>

            <h1 className="font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl md:text-6xl xl:text-6xl 2xl:text-7xl leading-[1.1]">
              {t("about.title") || "About Sister Beauty Studio"}
            </h1>

            <p className="text-base text-warmgrey sm:text-lg xl:text-xl xl:max-w-3xl">
              {t("about.description") ||
                "Founded by Master Stylists Nayab & Nida, Sister Beauty is a boutique studio in Rome dedicated to gentle precision, organic lash health, and personalized aesthetic perfection."}
            </p>

            <LashCurl className="h-8 w-36 xl:h-10 xl:w-44 text-wine" delay={0.2} />
          </div>
        </div>
      </section>

      {/* 2. Story & Studio Showcase (2 Columns) */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="grid gap-12 md:grid-cols-12 lg:items-center xl:gap-16">
          {/* Left Column: Narrative Story */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-6 md:col-span-7 xl:space-y-8"
          >
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-wine xl:text-sm">
                {t("about.storyBadge") || "Craftsmanship & Care"}
              </span>
              <h2 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl xl:text-5xl">
                {t("about.storyHeading") || "Elevating Your Natural Beauty in an Intimate Setting"}
              </h2>
            </div>

            <p className="text-base leading-relaxed text-warmgrey xl:text-lg">
              {t("about.story1") ||
                "Sister Beauty was created out of a shared passion by Nayab & Nida for specialized eyelash extensions and brow lamination. We believe beauty treatments should feel weightless, effortless, and customized to bring out your natural eye shape."}
            </p>

            <p className="text-base leading-relaxed text-warmgrey xl:text-lg">
              {t("about.story2") ||
                "Whether you are trying eyelash extensions for the very first time or visiting for your regular lamination refresh, every appointment is performed 1-on-1 with painstaking attention to detail and ultimate comfort."}
            </p>

            {/* Founders Quote Card */}
            <div className="rounded-2xl border border-rosegold-200 bg-rosegold-50/60 p-6 xl:p-8 shadow-xs">
              <p className="font-display italic text-ink text-base xl:text-lg">
                "{t("about.quote") || "Our goal is for you to step out of our studio feeling relaxed, refreshed, and effortlessly confident with lashes that feel as light as air."}"
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs xl:text-sm font-semibold text-wine">— Nayab & Nida, Founders</span>
                <span className="flex items-center gap-1 text-xs xl:text-sm text-warmgrey">
                  <MapPin size={14} className="text-wine" /> {siteConfig.shortAddress}
                </span>
              </div>
            </div>

            {/* Key Badges */}
            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2 rounded-full border border-rosegold-200 bg-white px-4 py-2.5 text-xs xl:text-sm font-semibold text-ink">
                <CheckCircle2 size={16} className="text-wine" />
                <span>{t("about.certifiedBadge") || "Certified Lash Specialists"}</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-rosegold-200 bg-white px-4 py-2.5 text-xs xl:text-sm font-semibold text-ink">
                <CheckCircle2 size={16} className="text-wine" />
                <span>{t("about.hypoallergenicBadge") || "100% Hypoallergenic Products"}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: High-Res Studio Sanctuary Artwork Showcase */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative md:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-rosegold-200 bg-white shadow-xl">
              <img
                src="/images/hero/studio-sanctuary.webp"
                alt="Sister Beauty Studio Sanctuary Rome"
                className="h-[280px] sm:h-[380px] lg:h-[460px] xl:h-[520px] 2xl:h-[580px] w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Floating Overlay Badge 1 */}
              <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/30 bg-white/80 p-4 xl:p-5 shadow-lg backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={15} fill="currentColor" />
                      ))}
                    </div>
                    <p className="font-display font-medium text-ink text-sm xl:text-base mt-1">
                      {t("about.ratingTitle") || "5.0 ★ Luxury Studio Rating"}
                    </p>
                  </div>
                  <span className="rounded-full bg-wine px-3 py-1 text-xs xl:text-sm font-semibold text-white">
                    Roma, Italia
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Four Pillars of Excellence */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-wine xl:text-sm">
            {t("about.pillarsTag") || "The Sister Beauty Standard"}
          </span>
          <h2 className="font-display text-3xl font-medium text-ink sm:text-4xl xl:text-5xl">
            {t("about.pillarsTitle") || "Why Clients Trust Our Studio"}
          </h2>
          <p className="text-sm text-warmgrey xl:text-base">
            {t("about.pillarsDesc") || "We prioritize gentle care, high retention, and ultimate hygiene in every session."}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-8">
          {[
            {
              icon: Sparkles,
              title: t("about.pillar1Title") || "Bespoke Lash Mapping",
              desc: t("about.pillar1Desc") || "Every set is uniquely styled to complement your eye structure, natural lash line, and personal aesthetic.",
            },
            {
              icon: ShieldCheck,
              title: t("about.pillar2Title") || "Hypoallergenic & Safe",
              desc: t("about.pillar2Desc") || "We exclusively use medical-grade European adhesives and keratin nourishers for optimal lash health.",
            },
            {
              icon: Heart,
              title: t("about.pillar3Title") || "Serene Private Sanctuary",
              desc: t("about.pillar3Desc") || "An intimate, quiet boutique studio in Rome designed for pure relaxation and dedicated 1-on-1 care.",
            },
            {
              icon: Award,
              title: t("about.pillar4Title") || "Enduring Retention",
              desc: t("about.pillar4Desc") || "Advanced isolation techniques ensuring flawless lash retention and full brow shape for up to 6-8 weeks.",
            },
          ].map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="rounded-3xl border border-rosegold-200 bg-white/80 p-8 xl:p-10 shadow-sm backdrop-blur transition hover:border-wine hover:shadow-md"
              >
                <div className="flex h-12 w-12 xl:h-14 xl:w-14 items-center justify-center rounded-2xl bg-rosegold-100 text-wine mb-6">
                  <Icon size={24} />
                </div>
                <h3 className="font-display text-lg xl:text-xl font-medium text-ink mb-2">{p.title}</h3>
                <p className="text-xs xl:text-sm text-warmgrey leading-relaxed">{p.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. Artistry Showcase (Lash Extensions & Brow Lamination) */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="grid gap-8 md:grid-cols-2 xl:gap-12">
          {/* Card 1: Lash Extensions */}
          <div className="group relative overflow-hidden rounded-3xl border border-rosegold-200 bg-white shadow-sm">
            <div className="h-64 sm:h-72 xl:h-80 2xl:h-96 overflow-hidden">
              <img
                src="/images/hero/lash-extensions.png"
                alt="Lash Extensions Artistry"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-8 xl:p-10 space-y-3">
              <span className="text-[11px] xl:text-xs font-bold uppercase tracking-wider text-wine">
                {t("about.sigTreatment") || "Signature Treatment"}
              </span>
              <h3 className="font-display text-2xl xl:text-3xl font-medium text-ink">
                {t("about.customLashesTitle") || "Custom Eyelash Extensions"}
              </h3>
              <p className="text-xs xl:text-sm text-warmgrey leading-relaxed">
                {t("about.customLashesDesc") || "From delicate natural classic sets to soft fluffy volumes, expertly mapped for light and effortless wear."}
              </p>
              <div className="pt-2">
                <Link
                  to="/booking?service=lashes"
                  className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-wine hover:text-ink transition"
                >
                  <span>{t("about.bookLashes") || "Book Lash Extensions"}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: Brow Lamination */}
          <div className="group relative overflow-hidden rounded-3xl border border-rosegold-200 bg-white shadow-sm">
            <div className="h-64 sm:h-72 xl:h-80 2xl:h-96 overflow-hidden">
              <img
                src="/images/hero/brow-lamination.png"
                alt="Brow Lamination Craft"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-8 xl:p-10 space-y-3">
              <span className="text-[11px] xl:text-xs font-bold uppercase tracking-wider text-wine">
                {t("about.nourishDef") || "Nourishment & Definition"}
              </span>
              <h3 className="font-display text-2xl xl:text-3xl font-medium text-ink">
                {t("about.laminationTitle") || "Lash & Brow Lamination"}
              </h3>
              <p className="text-xs xl:text-sm text-warmgrey leading-relaxed">
                {t("about.laminationDesc") || "Keratin-infused restructuring treatment that lifts, sets, and deeply nourishes natural lashes and brows."}
              </p>
              <div className="pt-2">
                <Link
                  to="/booking?service=brows"
                  className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-wine hover:text-ink transition"
                >
                  <span>{t("about.bookLamination") || "Book Lamination"}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Call To Action & Instagram Banner */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="rounded-3xl border border-rosegold-200 bg-gradient-to-r from-wine via-ink to-wine p-8 sm:p-12 xl:p-16 text-white shadow-xl text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1 text-xs xl:text-sm font-semibold uppercase tracking-wider text-rosegold-100 backdrop-blur">
              <Camera size={15} />
              {siteConfig.instagram}
            </span>
            <h2 className="font-display text-3xl font-medium sm:text-4xl xl:text-5xl">
              {t("about.ctaTitle") || "Ready to Reserve Your Appointment?"}
            </h2>
            <p className="text-sm xl:text-base text-rosegold-100/90 leading-relaxed">
              {t("about.ctaDesc") || "Reserve your slot online in seconds or explore our portfolio of lash and brow transformations on Instagram."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/booking"
              className="rounded-full bg-white px-8 py-3.5 xl:px-10 xl:py-4 text-xs xl:text-sm font-bold uppercase tracking-wider text-wine shadow-md transition hover:bg-rosegold-50"
            >
              {t("about.reserveSlotBtn") || "Reserve Your Slot Now"}
            </Link>

            <a
              href={`https://instagram.com/${siteConfig.instagram.replace("@", "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 xl:px-8 xl:py-4 text-xs xl:text-sm font-bold uppercase tracking-wider text-white backdrop-blur transition hover:bg-white/20"
            >
              <Camera size={16} />
              <span>{t("about.followIgBtn") || "Follow on Instagram"}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
