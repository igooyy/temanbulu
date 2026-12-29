/**
 * Subtle background paw-print SVG pattern + static soft blobs (no animated blur).
 */
export function PawPattern() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Static warm radial blobs */}
      <div
        className="absolute -top-28 -left-24 h-80 w-80 rounded-full opacity-90"
        style={{
          background: 'radial-gradient(circle, var(--blob-warm) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute top-36 -right-28 h-96 w-96 rounded-full opacity-80"
        style={{
          background: 'radial-gradient(circle, var(--blob-teal) 0%, transparent 70%)',
        }}
      />

      {/* Light repeating paw-print pattern */}
      <svg className="h-full w-full opacity-100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="temanbulu-paw-grid"
            x="0"
            y="0"
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            <g transform="translate(26 26) rotate(-22) scale(0.72)" fill="var(--paw-color)">
              <ellipse cx="16" cy="21" rx="6.6" ry="5.5" />
              <ellipse cx="9.2" cy="13.8" rx="2.6" ry="3.5" transform="rotate(-18 9.2 13.8)" />
              <ellipse cx="14" cy="9.5" rx="2.4" ry="3.3" transform="rotate(-6 14 9.5)" />
              <ellipse cx="19.6" cy="10" rx="2.4" ry="3.2" transform="rotate(10 19.6 10)" />
              <ellipse cx="23.6" cy="14.8" rx="2.5" ry="3.3" transform="rotate(24 23.6 14.8)" />
            </g>
            <g transform="translate(106 96) rotate(18) scale(0.6)" fill="var(--paw-color)">
              <ellipse cx="16" cy="21" rx="6.6" ry="5.5" />
              <ellipse cx="9.2" cy="13.8" rx="2.6" ry="3.5" transform="rotate(-18 9.2 13.8)" />
              <ellipse cx="14" cy="9.5" rx="2.4" ry="3.3" transform="rotate(-6 14 9.5)" />
              <ellipse cx="19.6" cy="10" rx="2.4" ry="3.2" transform="rotate(10 19.6 10)" />
              <ellipse cx="23.6" cy="14.8" rx="2.5" ry="3.3" transform="rotate(24 23.6 14.8)" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#temanbulu-paw-grid)" />
      </svg>
    </div>
  );
}
