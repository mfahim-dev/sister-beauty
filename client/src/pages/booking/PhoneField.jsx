import { useTranslation } from "react-i18next";
import PhoneInput, { getCountryCallingCode } from "react-phone-number-input";
import enLabels from "react-phone-number-input/locale/en.json";
import itLabels from "react-phone-number-input/locale/it.json";
import "react-phone-number-input/style.css";
import { ChevronDown } from "lucide-react";
import { inputClass } from "../../components/ui";

const NO_COUNTRY = "ZZ";

/**
 * Country shown as text ("IT +39") instead of a flag. A transparent native
 * <select> sits on top, so it's still the phone's own picker on mobile.
 */
function CountrySelect({ value, onChange, options, disabled, readOnly, "aria-label": ariaLabel }) {
  const callingCode = value ? `+${getCountryCallingCode(value)}` : "+";
  return (
    <div className="relative mr-3 flex h-6 shrink-0 items-center gap-1 border-r border-rule pr-3 text-step-1 tabular">
      <span aria-hidden="true">
        {value || ""} {callingCode}
      </span>
      <ChevronDown size={16} aria-hidden="true" className="text-lash-soft" />
      <select
        aria-label={ariaLabel}
        value={value || NO_COUNTRY}
        disabled={disabled || readOnly}
        onChange={(event) => onChange(event.target.value === NO_COUNTRY ? undefined : event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        {options.map((option, index) =>
          option.divider ? (
            <option key={`divider-${index}`} disabled>──────────</option>
          ) : (
            <option key={option.value || NO_COUNTRY} value={option.value || NO_COUNTRY}>
              {option.value ? `${option.label} +${getCountryCallingCode(option.value)}` : option.label}
            </option>
          ),
        )}
      </select>
    </div>
  );
}

export default function PhoneField({ value, onChange, ...fieldProps }) {
  const { i18n } = useTranslation();
  return (
    <PhoneInput
      {...fieldProps}
      defaultCountry="IT"
      countryOptionsOrder={["IT", "|", "..."]}
      addInternationalOption={false}
      labels={i18n.language === "it" ? itLabels : enLabels}
      countrySelectComponent={CountrySelect}
      autoComplete="tel"
      value={value}
      onChange={onChange}
      className={`${inputClass} flex items-center focus-within:border-lash focus-within:ring-2 focus-within:ring-patch`}
    />
  );
}
