import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PostForm } from '../components/features/PostForm';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

export default function Post({ isDark, onToggleTheme }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh flex flex-col">
      <Header isDark={isDark} onToggleTheme={onToggleTheme} />

      <main className="flex-1 mx-auto w-full max-w-2xl px-4 sm:px-6 pt-5 pb-16 space-y-4">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke beranda</span>
        </Link>

        <section className="rounded-[26px] bg-[var(--bg-surface)] shadow-card overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
            <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Posting Hewan
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Bantu mereka menemukan rumah hangat atau pertolongan lebih cepat.
            </p>
          </div>
          <PostForm
            onSuccessViewPost={(newId) => navigate(`/hewan/${newId}`, { replace: true })}
            onDone={() => navigate('/', { replace: true })}
          />
        </section>
      </main>

      <Footer />
    </div>
  );
}
