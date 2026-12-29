import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { COMMUNITY_RULES, HOW_IT_WORKS_STEPS, SAFETY_TIPS } from '../data/constants';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { CatMascot, DogMascot } from '../components/ui/Mascot';

export default function About({ isDark, onToggleTheme }) {
  return (
    <div className="min-h-dvh flex flex-col">
      <Header isDark={isDark} onToggleTheme={onToggleTheme} />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 pt-6 pb-16 space-y-10">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke beranda</span>
        </Link>

        {/* Intro */}
        <section className="rounded-[28px] bg-[var(--bg-surface)] shadow-card p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6">
          <div className="space-y-3 flex-1">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-balance text-[var(--text-primary)]">
              Tentang {SITE_CONFIG.brandName}
            </h1>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {SITE_CONFIG.brandName} adalah papan informasi publik yang dibuat agar siapa pun bisa
              membagikan info adopsi, foster, atau hewan yang butuh pertolongan darurat dalam
              hitungan detik — tanpa akun, tanpa ribet, gratis selamanya.
            </p>
          </div>
          <div className="flex items-end shrink-0" aria-hidden="true">
            <CatMascot className="w-24 h-24" mood="happy" />
            <DogMascot className="w-24 h-24 -ml-4" mood="happy" />
          </div>
        </section>

        {/* 3 steps */}
        <section className="space-y-5" aria-labelledby="how-heading">
          <h2 id="how-heading" className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Cara kerja dalam 3 langkah
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-[22px] bg-[var(--bg-surface)] shadow-card p-5 space-y-2"
              >
                <span className="font-display text-2xl font-semibold tabular-nums text-[var(--accent-primary)]">
                  {step.number}
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{step.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Rules */}
        <section className="rounded-[24px] bg-[var(--bg-surface)] shadow-card p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Aturan komunitas
          </h2>
          <ul className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {COMMUNITY_RULES.map((rule, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-1 font-bold tabular-nums text-[var(--accent-primary)]">
                  {i + 1}.
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Safety tips */}
        <section
          id="keselamatan"
          className="rounded-[24px] border border-[var(--status-adopt-border)] bg-[var(--status-adopt-bg)]/60 p-6 sm:p-8 space-y-4 scroll-mt-24"
        >
          <div className="flex items-center gap-2.5 text-[var(--status-adopt-text)]">
            <ShieldCheck className="h-6 w-6 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold">Tips keselamatan adopsi</h2>
          </div>
          <ul className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-[var(--text-primary)]">
            {SAFETY_TIPS.map((tip, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-1 font-bold tabular-nums text-[var(--status-adopt-text)]">
                  {i + 1}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/posting">
            <Button size="lg">+ Posting Hewan</Button>
          </Link>
          <Link to="/">
            <Button variant="secondary" size="lg">Lihat Papan Hewan</Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
