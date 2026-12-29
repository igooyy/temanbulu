import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { useDebounce } from '../hooks/useDebounce';
import { usePosts } from '../hooks/usePosts';
import { useStats } from '../hooks/useStats';
import { FilterBar } from '../components/features/FilterBar';
import { PostGrid } from '../components/features/PostGrid';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { CatMascot, DogMascot } from '../components/ui/Mascot';

const VALID_ANIMALS = new Set(['all', 'kucing', 'anjing']);
const VALID_STATUSES = new Set(['all', 'adopt', 'foster', 'darurat', 'adopted']);

export default function Home({ isDark, onToggleTheme, feedSignal }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const urlCity = searchParams.get('kota') || '';
  const urlAnimal = VALID_ANIMALS.has(searchParams.get('jenis'))
    ? searchParams.get('jenis')
    : 'all';
  const urlStatus = VALID_STATUSES.has(searchParams.get('status'))
    ? searchParams.get('status')
    : 'all';

  const [searchInput, setSearchInput] = useState(urlCity);
  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync URL query params when debounced search changes
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlCity) return;

    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set('kota', trimmed);
    } else {
      next.delete('kota');
    }
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlCity, searchParams, setSearchParams]);

  // Keep input synced if user navigates back/forward
  useEffect(() => {
    if (urlCity !== searchInput && urlCity !== debouncedSearch.trim()) {
      setSearchInput(urlCity);
    }
  }, [urlCity]); // eslint-disable-line react-hooks/exhaustive-deps

  const {
    posts,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    retry,
    updatePostLocal,
    removePostLocal,
  } = usePosts({
    search: debouncedSearch,
    animalType: urlAnimal,
    status: urlStatus,
  });

  const { waitingCount, adoptedCount, refreshStats } = useStats();

  // Respond to mutations made inside modal routes (adopted / deleted / created)
  useEffect(() => {
    if (!feedSignal) return;
    if (feedSignal.type === 'adopted') {
      updatePostLocal(feedSignal.id, (p) => ({ ...p, status: 'adopted' }));
      refreshStats();
    } else if (feedSignal.type === 'deleted') {
      removePostLocal(feedSignal.id);
      refreshStats();
    } else if (feedSignal.type === 'created') {
      retry();
      refreshStats();
    }
  }, [feedSignal, updatePostLocal, removePostLocal, refreshStats, retry]);

  const handleAnimalChange = useCallback(
    (nextAnimal) => {
      const next = new URLSearchParams(searchParams);
      if (nextAnimal === 'all') next.delete('jenis');
      else next.set('jenis', nextAnimal);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const handleStatusChange = useCallback(
    (nextStatus) => {
      const next = new URLSearchParams(searchParams);
      if (nextStatus === 'all') next.delete('status');
      else next.set('status', nextStatus);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const handleClearAll = useCallback(() => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const handleOpenPost = useCallback(
    (post) => {
      navigate(`/hewan/${post.id}`, {
        state: { backgroundLocation: location, post },
      });
    },
    [navigate, location]
  );

  const handleOpenCreate = useCallback(() => {
    navigate('/posting', { state: { backgroundLocation: location } });
  }, [navigate, location]);

  const hasFilters =
    urlAnimal !== 'all' || urlStatus !== 'all' || Boolean(debouncedSearch.trim());

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        showSearch
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-5 sm:pt-7 pb-24 sm:pb-12 space-y-6 sm:space-y-8">
        {/* Compact warm hero with peeking mascots & live stats */}
        <section
          aria-label="Ringkasan Temanbulu"
          className="relative overflow-hidden rounded-[26px] bg-[var(--bg-surface)] shadow-card px-5 py-6 sm:px-8 sm:py-7"
        >
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-xl space-y-2">
              <h1 className="font-display text-[clamp(1.65rem,3.6vw,2.55rem)] font-semibold leading-[1.12] tracking-tight text-[var(--text-primary)] text-balance">
                {SITE_CONFIG.tagline}
              </h1>
              <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                Cari kota, temukan teman bulu baru — atau bantu kirim info darurat tanpa perlu login.
              </p>

              {/* Live stats */}
              <p
                className="pt-1 text-xs sm:text-sm font-medium text-[var(--text-muted)]"
                aria-live="polite"
              >
                <span className="font-semibold text-[var(--accent-primary-text)]">
                  <AnimatedCounter value={waitingCount} />
                </span>{' '}
                hewan menunggu rumah
                <span className="mx-2" aria-hidden="true">&middot;</span>
                <span className="font-semibold text-[var(--accent-teal-text)]">
                  <AnimatedCounter value={adoptedCount} />
                </span>{' '}
                sudah pulang
              </p>
            </div>

            {/* Peeking SVG mascots */}
            <div
              className="hidden sm:flex items-end -mb-9 gap-1 shrink-0 select-none pointer-events-none"
              aria-hidden="true"
            >
              <CatMascot className="w-24 h-24 md:w-28 md:h-28" mood="happy" peeking />
              <DogMascot className="w-24 h-24 md:w-28 md:h-28" mood="happy" peeking />
            </div>
          </div>
        </section>

        {/* Filter Chips */}
        <FilterBar
          animalType={urlAnimal}
          status={urlStatus}
          onAnimalTypeChange={handleAnimalChange}
          onStatusChange={handleStatusChange}
          searchQuery={debouncedSearch.trim()}
          onClearAll={handleClearAll}
        />

        {/* Feed Grid */}
        <PostGrid
          posts={posts}
          loading={loading}
          loadingMore={loadingMore}
          error={error}
          hasMore={hasMore}
          onLoadMore={loadMore}
          onRetry={retry}
          onOpenPost={handleOpenPost}
          hasFilters={hasFilters}
          onClearFilters={handleClearAll}
          onCreatePost={handleOpenCreate}
        />
      </main>

      <Footer />

      {/* Mobile Floating Action Button (subtle wiggle) */}
      <button
        type="button"
        onClick={handleOpenCreate}
        aria-label="Posting hewan baru"
        className="sm:hidden fixed right-4 bottom-5 z-20 inline-flex min-h-[54px] items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-[var(--accent-on-primary)] shadow-card-hover animate-fab-wiggle active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
        <span>Posting</span>
      </button>
    </div>
  );
}
