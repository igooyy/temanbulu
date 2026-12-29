import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Plus, Search, Sun, X } from 'lucide-react';
import { SITE_CONFIG } from '../../config';
import { BrandLogoMark } from '../ui/Icons';
import { Button } from '../ui/Button';

export function Header({
  searchValue = '',
  onSearchChange,
  showSearch = false,
  isDark,
  onToggleTheme,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleOpenPost = () => {
    navigate('/posting', { state: { backgroundLocation: location } });
  };

  return (
    <header className="sticky top-0 z-30 glass-header border-b border-[var(--border-subtle)]">
      <div className="mx-auto flex max-w-7xl items-center gap-3 sm:gap-5 px-4 sm:px-6 h-16">
        {/* Brand */}
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:rounded-xl"
          aria-label={`${SITE_CONFIG.brandName} - Beranda`}
        >
          <BrandLogoMark className="w-8 h-8" />
          <span className="font-display text-[19px] sm:text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {SITE_CONFIG.brandName}
          </span>
        </Link>

        {/* Search input on desktop */}
        {showSearch ? (
          <div className="hidden md:flex flex-1 max-w-md relative items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Cari kota atau wilayah..."
              aria-label="Cari kota atau wilayah"
              className="h-11 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                aria-label="Hapus pencarian"
                className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface-soft)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="hidden md:flex flex-1" />
        )}

        {/* Right actions */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            to="/tentang"
            className="hidden sm:inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors"
          >
            Tentang
          </Link>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            title={isDark ? 'Mode terang' : 'Mode gelap'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer transition-colors shrink-0"
          >
            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <Button
            onClick={handleOpenPost}
            size="sm"
            className="hidden sm:inline-flex"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            <span>Posting Hewan</span>
          </Button>
        </div>
      </div>

      {/* Mobile compact search bar below header row when on Home */}
      {showSearch && (
        <div className="md:hidden px-4 pb-3">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Cari kota atau wilayah..."
              aria-label="Cari kota atau wilayah"
              className="h-11 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                aria-label="Hapus pencarian"
                className="absolute right-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
