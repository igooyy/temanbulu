import { motion } from 'motion/react';

const VARIANTS = {
  primary:
    'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] shadow-sm',
  secondary:
    'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)]',
  teal:
    'bg-[var(--accent-teal)] text-white hover:opacity-95 shadow-sm',
  whatsapp:
    'bg-[#1D7F4C] text-white hover:bg-[#17683E] shadow-sm dark:bg-[#239359] dark:hover:bg-[#28A463]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)]',
  danger:
    'bg-[var(--status-darurat-bg)] text-[var(--status-darurat-text)] border border-[var(--status-darurat-border)] hover:opacity-90',
};

const SIZES = {
  sm: 'min-h-[44px] px-4 py-2 text-sm rounded-[14px]',
  md: 'min-h-[46px] px-5 py-2.5 text-sm sm:text-[15px] rounded-[16px]',
  lg: 'min-h-[52px] px-6 py-3 text-[15px] sm:text-base rounded-[18px]',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={`group inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-55 disabled:cursor-not-allowed ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
