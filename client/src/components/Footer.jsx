import { useTranslation } from "react-i18next";
import { siteConfig } from "../config/siteConfig";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-ink border-t border-white/10">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-6 py-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between sm:px-8 md:px-10">
        <div>
          <p className="font-medium text-white text-sm">{siteConfig.brandName}</p>
          <p className="text-[11px] text-white/50">{siteConfig.address}</p>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <a
            href={`mailto:${siteConfig.email}`}
            className="hover:text-white transition"
          >
            {siteConfig.email}
          </a>
        </div>
      </div>
    </footer>
  );
}