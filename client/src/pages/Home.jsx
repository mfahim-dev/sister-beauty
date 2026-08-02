import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Star,
} from "lucide-react";
import api from "../api/axios";
import LashCurl from "../components/LashCurl";

const heroSlides = [
  {
    id: "lashes",
    image: "/images/hero/lash-extensions.png",
    badge: { en: "Signature Lash Artistry", it: "Arte Delle Ciglia di Lusso" },
    title: {
      en: "Effortless Elegance, Tailored to Your Eyes",
      it: "Eleganza Naturale, Creata per i Tuoi Occhi",
    },
    subtitle: {
      en: "Premium weightless lash extensions designed to enhance your natural beauty with precision care in Rome.",
      it: "Extension ciglia leggerissime di alta qualità, progettate per esaltare la tua bellezza a Roma.",
    },
    ctaText: { en: "Book Lash Session", it: "Prenota Ciglia" },
    ctaPath: "/booking",
  },
  {
    id: "brows",
    image: "/images/hero/brow-lamination.png",
    badge: { en: "Brow Lamination & Lift", it: "Laminazione & Shape Sopracciglia" },
    title: {
      en: "Fluffy, Perfectly Sculpted Brows That Last",
      it: "Sopracciglia Folte e Scolpite che Durano a Lungo",
    },
    subtitle: {
      en: "Transform sparse or unruly brows with our nourishing lamination treatment for a flawless everyday look.",
      it: "Trasforma le tue sopracciglia con il nostro trattamento nutrizionale per uno sguardo impeccabile.",
    },
    ctaText: { en: "Explore Lamination", it: "Scopri Laminazione" },
    ctaPath: "/services",
  },
  {
    id: "studio",
    image: "/images/hero/studio-sanctuary.png",
    badge: { en: "Boutique Private Studio", it: "Studio Privato di Lusso" },
    title: {
      en: "Your Private Beauty Sanctuary in Rome",
      it: "Il Tuo Rifugio Privato di Bellezza a Roma",
    },
    subtitle: {
      en: "Relax in our peaceful studio environment equipped with medical-grade hygiene and individual care.",
      it: "Rilassati nel nostro studio esclusivo con i più alti standard di igiene e cura personalizzata.",
    },
    ctaText: { en: "View Available Slots", it: "Vedi Orari Disponibili" },
    ctaPath: "/booking",
  },
];

export default function Home() {
  const { t, i18n } = useTranslation();
  const [services, setServices] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const lang = i18n.language === "it" ? "it" : "en";

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data.slice(0, 3)))
      .catch(() => setServices([]));
  }, []);

  // Auto-slide every 5.5 seconds unless user hovers or interacts
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const activeSlide = heroSlides[currentSlide];

  return (
    <div className="space-y-16 pb-16 lg:space-y-24 lg:pb-24">
      {/* Dynamic Hero Banner Slider */}
      <section
        className="relative mx-auto w-full max-w-[1920px] px-4 pt-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="relative min-h-[580px] overflow-hidden rounded-3xl border border-rosegold-200 bg-gradient-to-br from-rosegold-50 via-white to-rosegold-100/60 shadow-xl sm:min-h-[620px] lg:min-h-[660px] xl:min-h-[700px] 2xl:min-h-[740px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              className="grid min-h-[580px] grid-cols-1 gap-8 p-6 sm:min-h-[620px] sm:p-10 lg:min-h-[660px] xl:min-h-[700px] 2xl:min-h-[740px] lg:grid-cols-12 lg:items-center lg:p-12 xl:p-16"
            >
              {/* Left Column: Copy & Actions */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="z-10 flex flex-col justify-center space-y-6 lg:col-span-7 xl:space-y-8"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-200 bg-white/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-wine shadow-xs backdrop-blur xl:text-xs xl:px-4 xl:py-1.5">
                    <Sparkles size={13} className="text-wine" />
                    {activeSlide.badge[lang]}
                  </span>
                </div>

                <h1 className="font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl lg:text-6xl xl:text-6xl 2xl:text-7xl leading-[1.1]">
                  {activeSlide.title[lang]}
                </h1>

                <LashCurl className="h-8 w-36 xl:h-10 xl:w-44 text-wine" delay={0.2} />

                <p className="max-w-xl text-base leading-relaxed text-warmgrey sm:text-lg xl:text-xl xl:max-w-2xl">
                  {activeSlide.subtitle[lang]}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link to={activeSlide.ctaPath}>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex items-center gap-2 rounded-full bg-wine px-7 py-3.5 xl:px-8 xl:py-4 text-sm xl:text-base font-medium text-white shadow-md transition hover:bg-ink"
                    >
                      <span>{activeSlide.ctaText[lang]}</span>
                      <ArrowRight size={16} />
                    </motion.button>
                  </Link>

                  <Link to="/services">
                    <button className="rounded-full border border-rosegold-200 bg-white/80 px-6 py-3.5 xl:px-7 xl:py-4 text-sm xl:text-base font-medium text-ink transition hover:border-wine hover:text-wine">
                      {t("home.viewAll") || "View Menu"}
                    </button>
                  </Link>
                </div>

                {/* Trust Badges */}
                <div className="flex flex-wrap items-center gap-6 pt-4 text-xs xl:text-sm text-warmgrey">
                  <div className="flex items-center gap-1.5">
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill="currentColor" />
                      ))}
                    </div>
                    <span className="font-medium text-ink">{t("home.starRating") || "5.0 Star Rating"}</span>
                  </div>
                  <span className="hidden sm:inline">•</span>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-emerald-700" />
                    <span>{t("home.certifiedSpecialist") || "Certified Lash & Brow Specialist"}</span>
                  </div>
                </div>
              </motion.div>

              {/* Right Column: Hero Visual Artwork */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="relative flex items-center justify-center lg:col-span-5"
              >
                <div className="relative w-full max-w-md xl:max-w-lg 2xl:max-w-xl overflow-hidden rounded-2xl border-2 border-white/80 shadow-2xl transition-transform duration-500 hover:scale-[1.01]">
                  <img
                    src={activeSlide.image}
                    alt={activeSlide.title[lang]}
                    className="h-80 w-full object-cover sm:h-96 lg:h-[440px] xl:h-[480px] 2xl:h-[540px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls: Arrows & Dots */}
          <div className="absolute bottom-5 right-6 z-20 flex items-center gap-3 sm:bottom-8 sm:right-10 xl:bottom-10 xl:right-14">
            <button
              onClick={handlePrev}
              className="flex h-10 w-10 xl:h-12 xl:w-12 items-center justify-center rounded-full border border-rosegold-200 bg-white/90 text-ink shadow-sm transition hover:bg-wine hover:text-white"
              aria-label="Previous slide"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Dots */}
            <div className="flex items-center gap-2 px-2">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2.5 transition-all duration-300 ${
                    idx === currentSlide
                      ? "w-8 rounded-full bg-wine"
                      : "w-2.5 rounded-full bg-rosegold-200 hover:bg-warmgrey"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className="flex h-10 w-10 xl:h-12 xl:w-12 items-center justify-center rounded-full border border-rosegold-200 bg-white/90 text-ink shadow-sm transition hover:bg-wine hover:text-white"
              aria-label="Next slide"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Services Section */}
      <section className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="grid gap-8 md:gap-10 lg:grid-cols-12 lg:items-start xl:gap-12">
          <div className="space-y-4 lg:col-span-4 xl:col-span-4">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-warmgrey">
              {t("home.popularTreatments") || "Popular Treatments"}
            </span>
            <h2 className="font-display text-3xl font-medium text-ink sm:text-4xl xl:text-5xl">
              {t("home.featuredTitle") || "Featured Studio Services"}
            </h2>
            <p className="text-warmgrey xl:text-lg">
              {t("home.featuredDesc") || "Explore our most requested beauty treatments in Rome, crafted with premium hypoallergenic materials."}
            </p>
            <Link to="/services" className="inline-flex items-center gap-2 font-medium text-wine underline underline-offset-4 xl:text-lg">
              <span>{t("home.exploreAll") || "Explore All Treatments"}</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8 2xl:grid-cols-3 xl:gap-6">
            {services.map((service) => (
              <motion.div
                key={service._id}
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-2xl border border-rosegold-200 bg-white/80 p-6 xl:p-8 shadow-sm backdrop-blur"
              >
                <div>
                  <h3 className="font-display text-xl xl:text-2xl text-ink">
                    {service.name?.[lang]}
                  </h3>
                  <p className="mt-2 text-sm xl:text-base text-warmgrey line-clamp-3">
                    {service.description?.[lang]}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-rosegold-100 pt-4">
                  <span className="font-display text-lg xl:text-xl font-medium text-wine">
                    €{service.price}
                  </span>
                  <span className="text-xs xl:text-sm text-warmgrey">
                    {service.durationMinutes} {t("home.min") || "min"}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}