import { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin } from 'lucide-react';
import { ANIMAL_LABEL, STATUS_META } from '../../data/constants';
import { formatRelativeTime } from '../../lib/time';
import { StatusBadge } from '../ui/Badge';
import { PawPrintIcon } from '../ui/Icons';

export function PostCard({ post, onOpen, index = 0 }) {
  const [imgError, setImgError] = useState(false);
  const coverUrl = Array.isArray(post.image_urls) ? post.image_urls[0] : '';
  const isAdopted = post.status === 'adopted';
  const animalLabel = ANIMAL_LABEL[post.animal_type] ?? 'Hewan';
  const statusLabel = STATUS_META[post.status]?.label ?? post.status;
  const relativeTime = formatRelativeTime(post.created_at);

  const altText = `${animalLabel} di ${post.city}, status ${statusLabel}`;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.36,
        delay: Math.min(index * 0.04, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      className="group relative flex flex-col overflow-hidden rounded-[22px] bg-[var(--bg-surface)] shadow-card transition-shadow hover:shadow-card-hover"
    >
      <button
        type="button"
        onClick={() => onOpen(post)}
        className="flex flex-col text-left w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)] rounded-[22px]"
        aria-label={`Lihat detail ${altText}`}
      >
        {/* 1:1 Photo container with explicit dimensions to prevent CLS */}
        <div className="relative aspect-square w-full overflow-hidden bg-[var(--bg-surface-soft)]">
          {coverUrl && !imgError ? (
            <img
              src={coverUrl}
              alt={altText}
              width={400}
              height={400}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                isAdopted ? 'opacity-55 grayscale-[0.45]' : ''
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
              <PawPrintIcon className="h-10 w-10 opacity-45" />
              <span className="text-xs font-medium">{animalLabel}</span>
            </div>
          )}

          {/* Adopted tilted stamp */}
          {isAdopted && (
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#2D241E]/18"
              aria-hidden="true"
            >
              <span className="-rotate-12 rounded-[10px] border-2 border-white bg-[#2D241E]/85 px-3.5 py-1.5 font-display text-sm sm:text-base font-semibold tracking-wide text-white shadow-sm">
                Sudah Pulang
              </span>
            </div>
          )}

          {/* Photo count indicator when > 1 */}
          {Array.isArray(post.image_urls) && post.image_urls.length > 1 && (
            <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#2D241E]/70 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
              1/{post.image_urls.length}
            </span>
          )}
        </div>

        {/* Card info */}
        <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <StatusBadge status={post.status} />
          </div>

          <div className="space-y-1 mt-0.5">
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--text-primary)] truncate">
              {animalLabel}
              <span className="mx-1.5 text-[var(--text-muted)] font-normal" aria-hidden="true">
                &middot;
              </span>
              <span className="font-medium text-[var(--text-secondary)] inline-flex items-center gap-1">
                {post.city}
              </span>
            </p>

            <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{post.location_detail}</span>
              </span>
              {relativeTime && (
                <time
                  dateTime={post.created_at}
                  className="shrink-0 tabular-nums whitespace-nowrap"
                >
                  {relativeTime}
                </time>
              )}
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  );
}
