import { useAppStore } from '../store/useAppStore';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Toast() {
  const { toasts, removeToast } = useAppStore();

  return (
    <div id="toast-container" className="fixed bottom-6 right-6 z-200 flex flex-col gap-3 max-w-sm w-full font-sans pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';

          return (
            <motion.div
              key={toast.id}
              id={`toast-${toast.id}`}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="pointer-events-auto bg-luxury-dark text-white rounded-none border border-neutral-800 shadow-2xl p-4 flex items-start gap-3 w-full"
            >
              {isSuccess ? (
                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              ) : isError ? (
                <AlertTriangle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
              )}
              
              <div className="flex-1 text-xs font-light leading-relaxed tracking-wider">
                {toast.text}
              </div>

              <button
                id={`toast-close-${toast.id}`}
                onClick={() => removeToast(toast.id)}
                className="text-neutral-500 hover:text-white transition-colors cursor-pointer shrink-0"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
