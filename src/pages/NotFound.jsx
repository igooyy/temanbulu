import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { CatMascot, DogMascot } from '../components/ui/Mascot';

export default function NotFound({ isDark, onToggleTheme }) {
  return (
    <div className="min-h-dvh flex flex-col">
      <Header isDark={isDark} onToggleTheme={onToggleTheme} />

      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full rounded-[28px] bg-[var(--bg-surface)] shadow-card p-8 text-center space-y-4">
          <div className="flex items-end justify-center gap-1" aria-hidden="true">
            <CatMascot className="w-24 h-24" mood="curious" />
            <DogMascot className="w-20 h-20" mood="curious" />
          </div>
          <p className="text-sm font-bold tracking-wider tabular-nums text-[var(--accent-primary)]">
            404
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-balance text-[var(--text-primary)]">
            Waduh, halaman ini ikut kabur
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Tautan yang kamu buka mungkin sudah berubah atau postingannya telah dihapus.
          </p>
          <div className="pt-2">
            <Link to="/">
              <Button size="lg">Kembali ke beranda</Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
