/**
 * Charming inline SVG cat & dog mascots with gentle blink and tail-wag CSS animations.
 * Uses strictly transform/opacity animations and respects prefers-reduced-motion.
 */
export function CatMascot({ className = 'w-24 h-24', mood = 'happy', peeking = false }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Wagging tail */}
      {!peeking && (
        <path
          d="M84 86 C100 84, 108 68, 98 56"
          stroke="#E8A26A"
          strokeWidth="10"
          strokeLinecap="round"
          className="animate-tail"
        />
      )}

      {/* Body */}
      {!peeking && (
        <ellipse cx="60" cy="86" rx="28" ry="22" fill="#F4BC86" />
      )}
      {!peeking && (
        <ellipse cx="60" cy="88" rx="16" ry="15" fill="#FFF3E6" />
      )}

      {/* Ears */}
      <path d="M30 48 L26 20 L48 34 Z" fill="#F4BC86" stroke="#D99155" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 43 L30 27 L43 35 Z" fill="#F7C7BE" />
      <path d="M90 48 L94 20 L72 34 Z" fill="#F4BC86" stroke="#D99155" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M88 43 L90 27 L77 35 Z" fill="#F7C7BE" />

      {/* Head */}
      <ellipse cx="60" cy="56" rx="34" ry="28" fill="#F4BC86" />
      <ellipse cx="60" cy="64" rx="22" ry="15" fill="#FFF3E6" />

      {/* Forehead stripes */}
      <path d="M52 32 C54 37, 54 40, 52 43" stroke="#D99155" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M60 30 C60 36, 60 39, 60 44" stroke="#D99155" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M68 32 C66 37, 66 40, 68 43" stroke="#D99155" strokeWidth="3.2" strokeLinecap="round" />

      {/* Cheek blush */}
      <ellipse cx="38" cy="62" rx="6" ry="3.5" fill="#F29E95" fillOpacity="0.65" />
      <ellipse cx="82" cy="62" rx="6" ry="3.5" fill="#F29E95" fillOpacity="0.65" />

      {/* Eyes */}
      {mood === 'sleepy' ? (
        <>
          <path d="M40 54 Q45 59 50 54" stroke="#3B2A20" strokeWidth="3" strokeLinecap="round" />
          <path d="M70 54 Q75 59 80 54" stroke="#3B2A20" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <g className="animate-blink">
          <circle cx="45" cy="54" r="4.8" fill="#3B2A20" />
          <circle cx="46.5" cy="52.3" r="1.7" fill="#FFFFFF" />
          <circle cx="75" cy="54" r="4.8" fill="#3B2A20" />
          <circle cx="76.5" cy="52.3" r="1.7" fill="#FFFFFF" />
        </g>
      )}

      {/* Nose & smile */}
      <path d="M56 61 Q60 58 64 61 Q60 65 56 61 Z" fill="#D97B73" />
      {mood === 'curious' ? (
        <circle cx="60" cy="68" r="2.6" fill="#3B2A20" />
      ) : (
        <path
          d="M53 66 Q56.5 70 60 66 Q63.5 70 67 66"
          stroke="#3B2A20"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Whiskers */}
      <path d="M31 58 L20 56 M31 63 L20 65" stroke="#8C6244" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M89 58 L100 56 M89 63 L100 65" stroke="#8C6244" strokeWidth="1.8" strokeLinecap="round" />

      {/* Peeking paws */}
      {peeking && (
        <>
          <ellipse cx="42" cy="85" rx="10" ry="7" fill="#FFF3E6" stroke="#D99155" strokeWidth="2" />
          <ellipse cx="78" cy="85" rx="10" ry="7" fill="#FFF3E6" stroke="#D99155" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export function DogMascot({ className = 'w-24 h-24', mood = 'happy', peeking = false }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Wagging tail */}
      {!peeking && (
        <path
          d="M36 86 C20 82, 16 66, 26 56"
          stroke="#C9A27E"
          strokeWidth="10"
          strokeLinecap="round"
          className="animate-tail"
        />
      )}

      {/* Body */}
      {!peeking && (
        <ellipse cx="60" cy="88" rx="28" ry="21" fill="#E3C3A3" />
      )}
      {!peeking && (
        <path d="M44 74 C44 92, 76 92, 76 74 Z" fill="#1D7874" />
      )}

      {/* Floppy ears */}
      <ellipse cx="26" cy="56" rx="11" ry="20" transform="rotate(16 26 56)" fill="#9E7352" />
      <ellipse cx="94" cy="56" rx="11" ry="20" transform="rotate(-16 94 56)" fill="#9E7352" />

      {/* Head */}
      <ellipse cx="60" cy="54" rx="31" ry="28" fill="#E3C3A3" />

      {/* Cute spot */}
      <ellipse cx="74" cy="46" rx="13" ry="12" fill="#B68A65" fillOpacity="0.65" />

      {/* Snout */}
      <ellipse cx="60" cy="65" rx="16" ry="12" fill="#FFF6EC" />

      {/* Cheek blush */}
      <ellipse cx="38" cy="61" rx="5.5" ry="3.2" fill="#F29E95" fillOpacity="0.55" />
      <ellipse cx="82" cy="61" rx="5.5" ry="3.2" fill="#F29E95" fillOpacity="0.55" />

      {/* Eyes */}
      <g className="animate-blink-delay">
        <circle cx="46" cy="50" r="4.6" fill="#2E2118" />
        <circle cx="47.5" cy="48.4" r="1.6" fill="#FFFFFF" />
        <circle cx="74" cy="50" r="4.6" fill="#2E2118" />
        <circle cx="75.5" cy="48.4" r="1.6" fill="#FFFFFF" />
      </g>

      {/* Nose */}
      <ellipse cx="60" cy="60.5" rx="6.2" ry="4.4" fill="#3B2A20" />
      <ellipse cx="58.2" cy="59.3" rx="2" ry="1.1" fill="#8C7462" />

      {/* Smile & tiny tongue */}
      {mood === 'happy' ? (
        <>
          <path
            d="M52 67 Q56 71 60 66 Q64 71 68 67"
            stroke="#3B2A20"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M57 69 Q60 76 63 69 Z" fill="#EF8580" />
        </>
      ) : (
        <path
          d="M54 68 Q60 71 66 68"
          stroke="#3B2A20"
          strokeWidth="2.3"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Peeking paws */}
      {peeking && (
        <>
          <ellipse cx="42" cy="84" rx="10" ry="7" fill="#FFF6EC" stroke="#B68A65" strokeWidth="2" />
          <ellipse cx="78" cy="84" rx="10" ry="7" fill="#FFF6EC" stroke="#B68A65" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}
