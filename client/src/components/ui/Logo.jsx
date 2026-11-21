import { useTranslation } from "react-i18next";
import { siteConfig } from "../../config/siteConfig";

/**
 * The logo is the wordmark itself (see DESIGN.md "Logo"). Pass `descriptor`
 * where there's room for the "Lash & brow studio, Roma" line underneath.
 */
export default function Logo({ descriptor = false, className = "" }) {
  const { t } = useTranslation();
  return (
    <span className={`inline-flex flex-col items-start whitespace-nowrap ${className}`}>
      <span className="font-display leading-none">{siteConfig.brandName}</span>
      {descriptor && (
        <span className="mt-1.5 font-body text-[0.4em] leading-none tracking-[0.01em]">
          {t("common.descriptor", { city: siteConfig.city })}
        </span>
      )}
    </span>
  );
}
