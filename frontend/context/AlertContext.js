'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const AlertContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  warning: AlertTriangle,
  info: Info,
};

const TONES = {
  success: 'bg-emerald-50 text-emerald-700',
  error: 'bg-red-50 text-red-600',
  warning: 'bg-amber-50 text-amber-700',
  info: 'bg-sand-100 text-ink-800',
};

export function AlertProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [toasts, setToasts] = useState([]);

  const closeDialog = useCallback((result) => {
    setDialog((current) => {
      current?.resolve?.(result);
      return null;
    });
  }, []);

  const confirm = useCallback(
    (options = {}) =>
      new Promise((resolve) => {
        setDialog({
          kind: 'confirm',
          tone: options.tone || 'warning',
          title: options.title || 'Please confirm',
          message: options.message || '',
          confirmLabel: options.confirmLabel || 'Confirm',
          cancelLabel: options.cancelLabel || 'Cancel',
          resolve,
        });
      }),
    []
  );

  const alert = useCallback(
    (options = {}) =>
      new Promise((resolve) => {
        setDialog({
          kind: 'alert',
          tone: options.tone || options.type || 'info',
          title: options.title || 'Notice',
          message: options.message || '',
          confirmLabel: options.confirmLabel || 'OK',
          resolve,
        });
      }),
    []
  );

  const notify = useCallback((options = {}) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const toast = {
      id,
      tone: options.tone || options.type || 'success',
      title: options.title || '',
      message: options.message || '',
    };
    setToasts((current) => [...current, toast]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, options.duration || 4200);
  }, []);

  useEffect(() => {
    if (!dialog) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') closeDialog(dialog.kind === 'confirm' ? false : true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, closeDialog]);

  const value = useMemo(() => ({ confirm, alert, notify }), [confirm, alert, notify]);
  const Icon = ICONS[dialog?.tone] || Info;

  return (
    <AlertContext.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-[120] flex w-[min(100%-2rem,360px)] flex-col gap-3">
        <AnimatePresence>
          {toasts.map((toast) => {
            const ToastIcon = ICONS[toast.tone] || Info;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                className="pointer-events-auto rounded-[22px] border border-sand-100 bg-white p-4 shadow-[0_18px_40px_rgba(20,14,10,0.14)]"
              >
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-full ${TONES[toast.tone] || TONES.info}`}>
                    <ToastIcon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    {toast.title && <p className="font-medium text-ink-900">{toast.title}</p>}
                    {toast.message && <p className="mt-1 text-sm leading-6 text-ink-700">{toast.message}</p>}
                  </div>
                  <button
                    type="button"
                    className="rounded-full p-1 text-ink-700 transition hover:bg-sand-50"
                    onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
                    aria-label="Close notification"
                  >
                    <X size={14} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {dialog && (
          <motion.div
            className="fixed inset-0 z-[130] flex items-center justify-center bg-ink-950/55 px-4 py-8 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => closeDialog(dialog.kind === 'confirm' ? false : true)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="site-alert-title"
              className="w-full max-w-md overflow-hidden rounded-[28px] bg-cream shadow-luxe"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="bg-ink-950 px-6 py-5 text-cream">
                <p className="text-xs uppercase tracking-[0.22em] text-gold-400">Golden Desert Travels</p>
                <h2 id="site-alert-title" className="mt-2 font-display text-3xl">
                  {dialog.title}
                </h2>
              </div>
              <div className="px-6 py-6">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${TONES[dialog.tone] || TONES.info}`}>
                    <Icon size={20} />
                  </span>
                  <p className="text-sm leading-7 text-ink-700">{dialog.message}</p>
                </div>
                <div className="mt-6 flex flex-wrap justify-end gap-2">
                  {dialog.kind === 'confirm' && (
                    <button type="button" className="admin-btn-ghost" onClick={() => closeDialog(false)}>
                      {dialog.cancelLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    className={dialog.tone === 'error' || dialog.tone === 'warning' ? 'admin-btn-danger' : 'admin-btn'}
                    onClick={() => closeDialog(true)}
                  >
                    {dialog.confirmLabel}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error('useAlert must be used within AlertProvider');
  return ctx;
}
