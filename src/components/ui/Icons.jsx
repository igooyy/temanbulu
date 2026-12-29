export function PawPrintIcon({ className = 'w-5 h-5', ...props }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <ellipse cx="16" cy="21" rx="6.6" ry="5.5" />
      <ellipse cx="9.2" cy="13.8" rx="2.6" ry="3.5" transform="rotate(-18 9.2 13.8)" />
      <ellipse cx="14" cy="9.5" rx="2.4" ry="3.3" transform="rotate(-6 14 9.5)" />
      <ellipse cx="19.6" cy="10" rx="2.4" ry="3.2" transform="rotate(10 19.6 10)" />
      <ellipse cx="23.6" cy="14.8" rx="2.5" ry="3.3" transform="rotate(24 23.6 14.8)" />
    </svg>
  );
}

export function BoneIcon({ className = 'w-5 h-5', ...props }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M8.5 11.2a3.3 3.3 0 1 1 2.2 5.4v.1h10.6v-.1a3.3 3.3 0 1 1 2.2-5.4 3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1-.8-.1 3.3 3.3 0 1 1-1.4 5.5 3.3 3.3 0 0 1-2.2-1.8H12.9a3.3 3.3 0 1 1-4.4-4.8 3.3 3.3 0 0 1 0-5.4Z" />
    </svg>
  );
}

export function FishIcon({ className = 'w-5 h-5', ...props }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M27 16c-3.4-5.2-8.4-7-13.5-6.2C9.7 10.4 7.5 12.6 6 14L2 10.8v10.4L6 18c1.5 1.4 3.7 3.6 7.5 4.2C18.6 23 23.6 21.2 27 16Zm-7.6-1.2a1.4 1.4 0 1 1 2.8 0 1.4 1.4 0 0 1-2.8 0Z" />
    </svg>
  );
}

export function BrandLogoMark({ className = 'w-8 h-8' }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[11px] bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shrink-0 shadow-sm ${className}`}
      aria-hidden="true"
    >
      <PawPrintIcon className="w-[62%] h-[62%] paw-wiggle" />
    </span>
  );
}
