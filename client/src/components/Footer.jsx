import { useTranslation } from "react-i18next";
import { siteConfig } from "../config/siteConfig";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-5 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
        <p>{t("footer.text")}</p>
        <p>{siteConfig.bookingEmail}</p>
      </div>
    </footer>
  );
}