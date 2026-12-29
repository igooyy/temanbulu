import { useRef } from 'react';

export function PinInput({
  value = '',
  onChange,
  idPrefix = 'pin',
  label = 'PIN 4 digit',
  describedBy,
  disabled = false,
  autoFocusFirst = false,
}) {
  const inputsRef = useRef([]);
  const digits = [0, 1, 2, 3].map((idx) => value[idx] || '');

  const setDigitAt = (index, char) => {
    const clean = char.replace(/\D/g, '');
    const nextArr = [...digits];
    if (!clean) {
      nextArr[index] = '';
      onChange(nextArr.join(''));
      return;
    }
    nextArr[index] = clean[clean.length - 1];
    onChange(nextArr.join(''));
    if (index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        const nextArr = [...digits];
        nextArr[index - 1] = '';
        onChange(nextArr.join(''));
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 3) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, 3);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div
      className="flex items-center gap-2.5"
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
    >
      {digits.map((digit, index) => (
        <input
          key={`${idPrefix}-${index}`}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          id={`${idPrefix}-${index}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          maxLength={1}
          disabled={disabled}
          autoFocus={autoFocusFirst && index === 0}
          aria-label={`${label} digit ${index + 1}`}
          value={digit}
          onChange={(e) => setDigitAt(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className="h-13 w-12 sm:h-14 sm:w-14 rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-center text-xl font-bold tabular-nums text-[var(--text-primary)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/25 disabled:opacity-55"
        />
      ))}
    </div>
  );
}
