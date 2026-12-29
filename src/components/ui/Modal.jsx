import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-2xl',
  fullScreenMobile = false,
  ariaLabel,
}) {
  const panelRef = useRef(null);
  const previousActiveRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousActiveRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const firstFocusable = panelRef.current?.querySelector(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus();
      } else {
        panelRef.current?.focus();
      }
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousActiveRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={`fixed inset-0 z-50 flex ${
            fullScreenMobile
              ? 'items-end sm:items-center justify-center sm:p-4'
              : 'items-end sm:items-center justify-center p-0 sm:p-4'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel || title || 'Dialog'}
        >
          {/* Single backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1B140E]/55"
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`relative z-10 w-full ${maxWidthClass} glass-sheet shadow-sheet flex flex-col overflow-hidden focus:outline-none ${
              fullScreenMobile
                ? 'h-[100dvh] sm:h-auto sm:max-h-[92dvh] rounded-none sm:rounded-[28px]'
                : 'max-h-[92dvh] rounded-t-[28px] sm:rounded-[28px]'
            }`}
          >
            {/* Mobile grab handle */}
            {!fullScreenMobile && (
              <div className="sm:hidden pt-2.5 pb-1 flex justify-center" aria-hidden="true">
                <div className="h-1.5 w-10 rounded-full bg-[var(--border-strong)]" />
              </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-6 shrink-0">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[var(--text-primary)] truncate">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup jendela"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--text-primary)] cursor-pointer transition-colors shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
