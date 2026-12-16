import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useApp } from '../lib/app';

export default function Toasts() {
  const { toasts, dismiss } = useApp();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 md:bottom-8" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const I = t.tone === 'ok' ? CheckCircle2 : t.tone === 'warn' ? TriangleAlert : Info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-sea px-4 py-3 text-[14.5px] text-paper shadow-xl"
            >
              <I size={18} className={t.tone === 'warn' ? 'text-sunset' : 'text-sand'} />
              <span className="flex-1">{t.text}</span>
              <button type="button" onClick={() => dismiss(t.id)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10" aria-label="dismiss">
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
