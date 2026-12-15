import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Radio, X } from 'lucide-react';

export default function ToastContainer({ toasts = [], onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-xl ${
                isError
                  ? 'border-rose-500/40 bg-slate-900/95 text-rose-100'
                  : 'border-emerald-500/35 bg-slate-900/95 text-slate-100'
              }`}
            >
              {isError ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              )}

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold leading-snug sm:text-sm">
                  {toast.message}
                </p>
                {!isError && (
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300/90">
                    <Radio className="h-3 w-3 animate-pulse" />
                    <span>Live clients synced</span>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDismiss?.(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
