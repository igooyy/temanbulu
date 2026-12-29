import { AnimatePresence } from 'motion/react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { CatMascot, DogMascot } from '../ui/Mascot';
import { PostGridSkeleton } from '../ui/Skeleton';
import { PostCard } from './PostCard';

export function PostGrid({
  posts,
  loading,
  loadingMore,
  error,
  hasMore,
  onLoadMore,
  onRetry,
  onOpenPost,
  hasFilters,
  onClearFilters,
  onCreatePost,
}) {
  if (loading) {
    return <PostGridSkeleton count={8} />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-md rounded-[26px] bg-[var(--bg-surface)] shadow-card px-6 py-10 text-center"
      >
        <div className="flex justify-center mb-3">
          <DogMascot className="w-24 h-24" mood="curious" />
        </div>
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
          Oops, papan sedang sulit dimuat
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {error}
        </p>
        <Button onClick={onRetry} className="mt-5" size="md">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Coba lagi</span>
        </Button>
      </div>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-[26px] bg-[var(--bg-surface)] shadow-card px-6 py-12 text-center">
        <div className="flex justify-center items-end gap-1 mb-3">
          <CatMascot className="w-24 h-24" mood={hasFilters ? 'curious' : 'sleepy'} />
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-balance text-[var(--text-primary)]">
          {hasFilters ? 'Belum ada yang cocok. Coba kota lain?' : 'Papan masih sepi nih'}
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          {hasFilters
            ? 'Ganti filter status atau hapus pencarian kota untuk melihat teman bulu lain yang menunggu rumah.'
            : 'Jadilah yang pertama membagikan info adopsi, foster, atau hewan yang butuh pertolongan.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {hasFilters && (
            <Button variant="secondary" onClick={onClearFilters}>
              Reset filter
            </Button>
          )}
          <Button onClick={onCreatePost}>+ Posting Hewan</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5"
        aria-live="polite"
      >
        <AnimatePresence mode="popLayout">
          {posts.map((post, idx) => (
            <PostCard key={post.id} post={post} index={idx} onOpen={onOpenPost} />
          ))}
        </AnimatePresence>
      </div>

      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="secondary"
            size="lg"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="min-w-[200px]"
          >
            {loadingMore ? 'Memuat...' : 'Muat lebih banyak'}
          </Button>
        </div>
      )}
    </div>
  );
}
