import { forwardRef, useId } from "react";
import { Link } from "react-router-dom";

const buttonVariants = {
  primary:
    "rounded-control px-5 bg-lash text-surface hover:bg-lash/85 disabled:bg-lash/40",
  secondary:
    "rounded-control px-5 border border-lash/80 bg-transparent text-lash hover:bg-lash hover:text-surface disabled:border-rule disabled:text-lash-soft",
  quiet:
    "text-lash underline decoration-rule decoration-1 underline-offset-[6px] hover:decoration-lash",
};

const buttonBase =
  "inline-flex min-h-[44px] items-center justify-center gap-2 text-step-0 font-semibold transition-colors duration-150 disabled:cursor-not-allowed";

export function buttonClass(variant = "primary", className = "") {
  return `${buttonBase} ${buttonVariants[variant]} ${className}`.trim();
}

/** Renders a <Link> when `to` is given, an <a> when `href` is given, else a <button>. */
export const Button = forwardRef(function Button(
  { variant = "primary", className = "", to, href, type = "button", children, ...props },
  ref,
) {
  const classes = buttonClass(variant, className);
  if (to) {
    return <Link ref={ref} to={to} className={classes} {...props}>{children}</Link>;
  }
  if (href) {
    return <a ref={ref} href={href} className={classes} {...props}>{children}</a>;
  }
  return <button ref={ref} type={type} className={classes} {...props}>{children}</button>;
});

export function Container({ as: Tag = "div", className = "", children, ...props }) {
  return (
    <Tag className={`mx-auto w-full max-w-page px-5 md:px-10 ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}

export const inputClass =
  "block w-full min-h-[48px] rounded-control border border-rule bg-surface px-4 text-[16px] text-lash placeholder:text-lash-soft/70 transition-colors focus:border-lash focus:outline-none focus:ring-2 focus:ring-patch disabled:bg-sunken disabled:text-lash-soft";

/**
 * Label + control + hint + error. The child is a render function that receives
 * the props to spread on the control, so ids and aria wiring are always right.
 */
export function Field({ label, hint, error, className = "", children }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-step-0 font-semibold text-lash">
        {label}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && (
        <p id={hintId} className="mt-1.5 text-step--1 text-lash-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-step--1 font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

const noticeTone = {
  ok: "border-ok/40 text-ok",
  warn: "border-warn/40 text-warn",
  error: "border-error/40 text-error",
  info: "border-rule text-lash",
};

export function Notice({ tone = "info", className = "", children }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-control border-l-4 bg-surface px-4 py-3 text-step-0 ${noticeTone[tone]} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

/** A printed-menu style list: name and description on the left, duration and price on the right. */
export function PriceList({ items, lang, minutesLabel, renderAction }) {
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {items.map((service) => (
        <li key={service._id} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5">
          <div className="min-w-0">
            <p className="text-step-1 font-semibold text-lash">{service.name?.[lang] || service.name?.en}</p>
            {service.description?.[lang] && (
              <p className="mt-1 max-w-prose text-step-0 text-lash-soft">{service.description[lang]}</p>
            )}
          </div>
          <div className="text-right">
            <p className="font-display text-step-3 leading-none tabular">€{service.price}</p>
            {service.durationMinutes ? (
              <p className="mt-1.5 text-step--1 text-lash-soft tabular">
                {service.durationMinutes} {minutesLabel}
              </p>
            ) : null}
          </div>
          {renderAction && <div className="col-span-2 pt-1">{renderAction(service)}</div>}
        </li>
      ))}
    </ul>
  );
}
