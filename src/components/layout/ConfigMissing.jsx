import { Moon, Sun } from 'lucide-react';
import { SITE_CONFIG } from '../../config';
import { BrandLogoMark } from '../ui/Icons';
import { CatMascot, DogMascot } from '../ui/Mascot';
import { PawPattern } from '../ui/PawPattern';

export function ConfigMissing({ isDark, onToggleTheme }) {
  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] relative">
      <PawPattern />

      <header className="px-4 sm:px-6 h-16 flex items-center justify-between max-w-4xl w-full mx-auto">
        <div className="inline-flex items-center gap-2.5">
          <BrandLogoMark className="w-8 h-8" />
          <span className="font-display text-xl font-semibold">{SITE_CONFIG.brandName}</span>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
        >
          {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <section className="w-full max-w-xl rounded-[28px] bg-[var(--bg-surface)] shadow-card p-6 sm:p-10 text-center">
          <div className="flex items-end justify-center gap-2 mb-4" aria-hidden="true">
            <CatMascot className="w-20 h-20" mood="curious" />
            <DogMascot className="w-20 h-20" mood="curious" />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-balance text-[var(--text-primary)]">
            Konfigurasi belum lengkap
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {SITE_CONFIG.brandName} membutuhkan koneksi Supabase untuk memuat dan menyimpan data hewan.
            Tambahkan dua variabel berikut pada file <code className="rounded bg-[var(--bg-surface-soft)] px-1.5 py-0.5 text-xs font-mono">.env</code> atau pengaturan hosting Anda.
          </p>

          <div className="mt-6 rounded-[18px] bg-[var(--bg-surface-soft)] p-4 text-left text-xs sm:text-sm font-mono space-y-1.5 overflow-x-auto text-[var(--text-primary)]">
            <div>VITE_SUPABASE_URL=https://xxxx.supabase.co</div>
            <div>VITE_SUPABASE_ANON_KEY=eyJhbGciOi...</div>
          </div>

          <ol className="mt-6 text-left text-sm text-[var(--text-secondary)] space-y-2.5 leading-relaxed">
            <li>
              <strong className="text-[var(--text-primary)]">1.</strong> Jalankan file{' '}
              <code className="rounded bg-[var(--bg-surface-soft)] px-1.5 py-0.5 text-xs font-mono">supabase/schema.sql</code>{' '}
              di Supabase SQL Editor.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">2.</strong> Salin Project URL dan anon public key dari menu{' '}
              <strong className="text-[var(--text-primary)]">Settings &rarr; API</strong>.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">3.</strong> Tempel ke environment variable, lalu muat ulang aplikasi.
            </li>
          </ol>
        </section>
      </main>
    </div>
  );
}
