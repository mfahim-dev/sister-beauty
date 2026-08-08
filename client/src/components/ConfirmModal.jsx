import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Trash2, ShieldAlert, CheckCircle2, X } from "lucide-react";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "Please confirm that you want to proceed with this sensitive action.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger", // 'danger' | 'warning' | 'info'
  loading = false,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case "danger":
        return <Trash2 size={22} className="text-rose-600" />;
      case "warning":
        return <AlertTriangle size={22} className="text-amber-600" />;
      default:
        return <ShieldAlert size={22} className="text-wine" />;
    }
  };

  const getBadgeStyle = () => {
    switch (type) {
      case "danger":
        return "bg-rose-100/80 border-rose-200 text-rose-800";
      case "warning":
        return "bg-amber-100/80 border-amber-200 text-amber-900";
      default:
        return "bg-rosegold-100/80 border-rosegold-200 text-wine";
    }
  };

  const getConfirmBtnStyle = () => {
    switch (type) {
      case "danger":
        return "bg-rose-700 hover:bg-rose-800 text-white shadow-md";
      case "warning":
        return "bg-amber-700 hover:bg-amber-800 text-white shadow-md";
      default:
        return "bg-wine hover:bg-ink text-white shadow-md";
    }
  };

  return createPortal(
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto overscroll-contain bg-black/60 p-3 backdrop-blur-xs sm:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-3xl border border-rosegold-200 bg-white p-5 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:p-7 space-y-4 sm:space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-rosegold-50 p-2 text-warmgrey transition hover:bg-wine hover:text-white sm:right-5 sm:top-5"
            aria-label="Close"
          >
            <X size={16} />
          </button>

          {/* Header Icon & Title */}
          <div className="flex items-start gap-3 pr-8 sm:gap-4">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border sm:h-12 sm:w-12 ${getBadgeStyle()}`}>
              {getIcon()}
            </div>
            <div className="min-w-0 space-y-1">
              <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getBadgeStyle()}`}>
                Action Confirmation
              </span>
              <h3 className="break-words font-display text-lg font-bold leading-snug tracking-tight text-ink sm:text-xl">
                {title}
              </h3>
            </div>
          </div>

          {/* Description */}
          <p className="rounded-2xl border border-rosegold-100 bg-rosegold-50/50 p-4 text-sm leading-relaxed text-warmgrey sm:p-5">
            {description}
          </p>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 pt-1 sm:flex sm:items-center sm:justify-end sm:gap-3 sm:pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="order-2 min-h-[46px] w-full rounded-full border border-rosegold-200 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-warmgrey transition hover:bg-rosegold-50 hover:text-ink sm:order-1 sm:min-h-[42px] sm:w-auto"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`order-1 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-wider transition sm:order-2 sm:min-h-[42px] sm:w-auto ${getConfirmBtnStyle()}`}
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  <span>{confirmText}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body,
  );
}
