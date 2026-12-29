import { Toaster } from 'sonner';

export function ToastProvider({ isDark }) {
  return (
    <Toaster
      position="bottom-center"
      theme={isDark ? 'dark' : 'light'}
      richColors
      closeButton
      toastOptions={{
        style: {
          borderRadius: '18px',
          fontFamily: 'var(--font-sans)',
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          color: 'var(--text-primary)',
        },
      }}
    />
  );
}
