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

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md rounded-3xl border border-rosegold-200 bg-white p-7 shadow-2xl space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 rounded-full bg-rosegold-50 p-2 text-warmgrey hover:bg-wine hover:text-white transition"
            aria-label="Close"
          >
            <X size={16} />
          </button>

          {/* Header Icon & Title */}
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${getBadgeStyle()}`}>
              {getIcon()}
            </div>
            <div className="space-y-1 pr-6">
              <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getBadgeStyle()}`}>
                Action Confirmation
              </span>
              <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                {title}
              </h3>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-warmgrey bg-rosegold-50/50 rounded-2xl border border-rosegold-100 p-4">
            {description}
          </p>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-full border border-rosegold-200 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-warmgrey transition hover:bg-rosegold-50 hover:text-ink min-h-[42px]"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-wider transition min-h-[42px] flex items-center justify-center gap-2 ${getConfirmBtnStyle()}`}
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
    </AnimatePresence>
  );
}
