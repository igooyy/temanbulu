import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { getSavedTheme, saveTheme } from '../lib/storage';

function getInitialTheme() {
  const saved = getSavedTheme();
  if (saved) return saved;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function applyThemeClass(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);
  const fallbackTimerRef = useRef(null);

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;

    const handleChange = (event) => {
      if (!getSavedTheme()) {
        setTheme(event.matches ? 'dark' : 'light');
      }
    };

    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  const toggleTheme = useCallback((event) => {
    const root = document.documentElement;
    const isCurrentlyDark = root.classList.contains('dark');
    const next = isCurrentlyDark ? 'light' : 'dark';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const supportsViewTransition =
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function';

    // Respect prefers-reduced-motion: instant switch without animation
    if (prefersReducedMotion) {
      applyThemeClass(next);
      saveTheme(next);
      setTheme(next);
      return;
    }

    // Fallback smooth CSS transition for browsers without View Transitions API
    if (!supportsViewTransition) {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
      }
      root.classList.add('theme-transition-fallback');
      applyThemeClass(next);
      saveTheme(next);
      setTheme(next);
      fallbackTimerRef.current = setTimeout(() => {
        root.classList.remove('theme-transition-fallback');
      }, 420);
      return;
    }

    // Compute exact center of clicked toggle button
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    if (event?.currentTarget?.getBoundingClientRect) {
      const rect = event.currentTarget.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    } else if (typeof event?.clientX === 'number' && typeof event?.clientY === 'number') {
      x = event.clientX;
      y = event.clientY;
    }

    // Distance from origin to the farthest corner of the viewport
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Ensure synchronous DOM update before browser snapshots the new view
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        applyThemeClass(next);
        saveTheme(next);
        setTheme(next);
      });
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
            fill: 'forwards',
          }
        );
      })
      .catch(() => {
        // Ignore aborted/skipped view transitions (e.g. rapid clicks)
      });
  }, []);

  return { theme, isDark: theme === 'dark', toggleTheme };
}
