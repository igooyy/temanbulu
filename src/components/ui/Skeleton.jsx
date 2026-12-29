export function PostCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[22px] bg-[var(--bg-surface)] shadow-card">
      <div className="aspect-square w-full skeleton-box" />
      <div className="p-3.5 sm:p-4 space-y-2.5">
        <div className="h-5 w-24 rounded-full skeleton-box" />
        <div className="h-4 w-3/4 rounded-md skeleton-box" />
        <div className="h-3.5 w-1/2 rounded-md skeleton-box" />
      </div>
    </div>
  );
}

export function PostGridSkeleton({ count = 8 }) {
  return (
    <div
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5"
      aria-busy="true"
      aria-label="Memuat daftar hewan"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <PostCardSkeleton key={idx} />
      ))}
    </div>
  );
}
