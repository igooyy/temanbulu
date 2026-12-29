import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../../config';
import { PawPrintIcon } from '../ui/Icons';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="max-w-xl space-y-2.5">
            <div className="inline-flex items-center gap-2 text-[var(--text-primary)]">
              <PawPrintIcon className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="font-display text-lg font-semibold">{SITE_CONFIG.brandName}</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {SITE_CONFIG.brandName} hanya papan informasi. Kami tidak memverifikasi postingan.
              Waspadai penipuan dan jangan transfer uang sebelum bertemu langsung.
            </p>
          </div>

          <nav
            aria-label="Tautan footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[var(--text-secondary)]"
          >
            <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-[var(--text-primary)] transition-colors">
              Beranda
            </Link>
            <Link to="/posting" className="min-h-[44px] inline-flex items-center hover:text-[var(--text-primary)] transition-colors">
              Posting Hewan
            </Link>
            <Link to="/tentang" className="min-h-[44px] inline-flex items-center hover:text-[var(--text-primary)] transition-colors">
              Tentang &amp; Aturan
            </Link>
            <Link to="/tentang#keselamatan" className="min-h-[44px] inline-flex items-center hover:text-[var(--text-primary)] transition-colors">
              Tips Keselamatan
            </Link>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName} &middot; {SITE_CONFIG.tagline}
          </span>
          <a
            href={`mailto:${SITE_CONFIG.supportEmail}`}
            className="hover:text-[var(--text-primary)] transition-colors"
          >
            Bantuan: {SITE_CONFIG.supportEmail}
          </a>
        </div>
      </div>
    </footer>
  );
}
