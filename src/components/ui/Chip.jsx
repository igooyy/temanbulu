import { motion } from 'motion/react';

export function Chip({ active, onClick, children, layoutId = 'active-chip', className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`relative min-h-[44px] inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
        active
          ? 'text-[var(--accent-on-primary)]'
          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
      } ${className}`}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          className="absolute inset-0 rounded-full bg-[var(--accent-primary)] shadow-sm"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  );
}
