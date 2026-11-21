import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { buttonClass } from "./ui";

const confirmTone = {
  danger: "bg-error text-surface hover:bg-error/90",
  warning: "bg-lash text-surface hover:bg-lash/85",
  info: "bg-lash text-surface hover:bg-lash/85",
};

/** A small confirmation dialog. Escape and the backdrop close it; focus starts on the safe choice. */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "",
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger", // 'danger' | 'warning' | 'info'
  loading = false,
}) {
  const titleId = useId();
  const cancelRef = useRef(null);
  // Parents usually pass a new onClose each render; keep the effect from re-running.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();
    const onKey = (event) => event.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previousFocus?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center overflow-y-auto bg-lash/50 p-3 sm:items-center sm:p-4"
      onClick={() => !loading && onClose()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md rounded-panel bg-surface p-6 shadow-[0_24px_60px_rgb(0_0_0/0.25)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-control text-lash-soft hover:text-lash"
          aria-label={cancelText}
        >
          <X size={18} />
        </button>

        <h2 id={titleId} className="pr-10 text-step-2 font-semibold">{title}</h2>
        {description && <p className="mt-3 text-step-0 text-lash-soft">{description}</p>}

        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={cancelRef} type="button" onClick={onClose} disabled={loading} className={buttonClass("secondary")}>
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex min-h-[44px] items-center justify-center rounded-control px-5 text-step-0 font-semibold transition-colors disabled:opacity-60 ${confirmTone[type] || confirmTone.info}`}
          >
            {loading ? "…" : confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
