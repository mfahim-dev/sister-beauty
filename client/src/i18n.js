import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import it from "./locales/it.json";

const STORAGE_KEY = "sb-language";
const SUPPORTED = ["it", "en"];

// A saved choice wins; otherwise Italian browsers get Italian, everyone else English.
function initialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch (_error) {
    // Storage can be blocked (private mode); fall through to the browser language.
  }
  const browser = (navigator.languages || [navigator.language || ""]).join(",").toLowerCase();
  return browser.split(",").some((code) => code.startsWith("it")) ? "it" : "en";
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    it: { translation: it },
  },
  lng: initialLanguage(),
  fallbackLng: "en",
  returnObjects: false,
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (language) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch (_error) {
    // Not persisting is fine.
  }
});

export default i18n;
