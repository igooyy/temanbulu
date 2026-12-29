import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  X,
  ZoomIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { SITE_CONFIG } from '../../config';
import { ANIMAL_LABEL, STATUS_META } from '../../data/constants';
import { hasReportedPost, markPostReported } from '../../lib/storage';
import { reportPostRpc } from '../../lib/supabase';
import { formatFullDate, formatRelativeTime } from '../../lib/time';
import { getSafeExternalUrl } from '../../lib/validators';
import { buildWhatsappUrl, formatWhatsappDisplay } from '../../lib/whatsapp';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Celebration } from '../ui/Celebration';
import { PawPrintIcon } from '../ui/Icons';
import { ManagePanel } from './ManagePanel';

export function PostDetail({ post, onMarkedAdopted, onDeleted, onCloseAfterDelete }) {
  const photos = Array.isArray(post?.image_urls) ? post.image_urls.filter(Boolean) : [];
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [reported, setReported] = useState(() => (post?.id ? hasReportedPost(post.id) : false));
  const [reporting, setReporting] = useState(false);
  const [confirmReport, setConfirmReport] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const isAdopted = post.status === 'adopted';
  const animalLabel = ANIMAL_LABEL[post.animal_type] ?? 'Hewan';
  const statusLabel = STATUS_META[post.status]?.label ?? post.status;
  const relativeTime = formatRelativeTime(post.created_at);
  const fullDate = formatFullDate(post.created_at);
  const whatsappUrl = buildWhatsappUrl(post);
  const safeMapsUrl = getSafeExternalUrl(post.gmaps_url);
  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : SITE_CONFIG.domain}/hewan/${post.id}`;

  useEffect(() => {
    setReported(post?.id ? hasReportedPost(post.id) : false);
    setActiveIndex(0);
    setFailedImages({});
    setConfirmReport(false);
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }
  }, [post?.id]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const handleGalleryScroll = () => {
    const el = scrollRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex(Math.min(Math.max(idx, 0), Math.max(photos.length - 1, 0)));
  };

  const goToPhoto = (idx) => {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = Math.min(Math.max(idx, 0), photos.length - 1);
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  const handleShare = async () => {
    const shareData = {
      title: `${animalLabel} (${statusLabel}) di ${post.city} — ${SITE_CONFIG.brandName}`,
      text: `Bantu sebarkan info ${animalLabel.toLowerCase()} di ${post.city} (${statusLabel}).`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link postingan disalin!');
    } catch {
      toast.error('Tidak dapat menyalin link secara otomatis.');
    }
  };

  const handleReport = async () => {
    if (reported || reporting) return;
    setReporting(true);
    try {
      await reportPostRpc(post.id);
      markPostReported(post.id);
      setReported(true);
      setConfirmReport(false);
      toast.success('Terima kasih. Laporanmu sudah kami terima.');
    } catch (err) {
      toast.error(err?.message || 'Gagal mengirim laporan.');
    } finally {
      setReporting(false);
    }
  };

  const handleAdoptedSuccess = (id) => {
    setCelebrating(true);
    onMarkedAdopted?.(id);
    setTimeout(() => setCelebrating(false), 1600);
  };

  const handleDeleteSuccess = (id) => {
    onDeleted?.(id);
    onCloseAfterDelete?.();
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <Celebration active={celebrating} />

      {/* Photo gallery with scroll-snap */}
      <div className="relative overflow-hidden rounded-[22px] bg-[var(--bg-surface-soft)]">
        {photos.length > 0 ? (
          <div
            ref={scrollRef}
            onScroll={handleGalleryScroll}
            className="flex snap-x snap-mandatory overflow-x-auto no-scrollbar scroll-smooth"
          >
            {photos.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="relative aspect-[4/3] sm:aspect-[16/11] w-full shrink-0 snap-center"
              >
                {!failedImages[idx] ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="group relative h-full w-full cursor-zoom-in block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
                    aria-label={`Perbesar foto ${idx + 1} dari ${photos.length}`}
                  >
                    <img
                      src={url}
                      alt={`${animalLabel} di ${post.city}, status ${statusLabel} (foto ${idx + 1})`}
                      width={800}
                      height={600}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [idx]: true }))}
                      className={`h-full w-full object-cover ${
                        isAdopted ? 'opacity-65 grayscale-[0.4]' : ''
                      }`}
                    />
                    <span
                      className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2D241E]/65 text-white opacity-90 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </button>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
                    <PawPrintIcon className="h-12 w-12 opacity-40" />
                    <span className="text-sm">Foto tidak dapat dimuat</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center text-[var(--text-muted)]">
            <PawPrintIcon className="h-12 w-12 opacity-40" />
          </div>
        )}

        {/* Adopted overlay stamp */}
        {isAdopted && (
          <div
            className="pointer-events-none absolute top-4 left-4 -rotate-6 rounded-[10px] border-2 border-white bg-[#2D241E]/85 px-3 py-1 font-display text-sm font-semibold text-white shadow-sm"
            aria-hidden="true"
          >
            Sudah Pulang
          </div>
        )}

        {/* Prev / Next arrows */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToPhoto(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Foto sebelumnya"
              className="hidden sm:inline-flex absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-[#2D241E]/65 text-white hover:bg-[#2D241E]/85 disabled:opacity-30 cursor-pointer transition-opacity"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goToPhoto(activeIndex + 1)}
              disabled={activeIndex === photos.length - 1}
              aria-label="Foto berikutnya"
              className="hidden sm:inline-flex absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-[#2D241E]/65 text-white hover:bg-[#2D241E]/85 disabled:opacity-30 cursor-pointer transition-opacity"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-[#2D241E]/45 px-2.5 py-1.5">
              {photos.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goToPhoto(idx)}
                  aria-label={`Lihat foto ${idx + 1}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex ? 'w-5 bg-white' : 'w-2 bg-white/55 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Status + Info line */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={post.status} />
          <span className="text-sm text-[var(--text-secondary)]">
            {animalLabel}
            <span className="mx-1.5 text-[var(--text-muted)]" aria-hidden="true">&middot;</span>
            {post.city}
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
          {animalLabel} di {post.city}
        </h1>

        <p
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--text-muted)]"
          title={fullDate}
        >
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Diposting {relativeTime || fullDate}</span>
        </p>
      </div>

      {/* Description */}
      {post.description && (
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Catatan kondisi</h3>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
            {post.description}
          </p>
        </div>
      )}

      {/* Location card */}
      <div className="rounded-[20px] bg-[var(--bg-surface-soft)] p-4 flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-sm">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-0.5 min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)]">{post.city}</p>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed break-words">
            {post.location_detail}
          </p>
        </div>
      </div>

      {/* Primary action block */}
      <div className="space-y-2.5">
        {isAdopted ? (
          <div className="rounded-[20px] border border-[var(--status-adopt-border)] bg-[var(--status-adopt-bg)] px-5 py-4 flex items-center gap-3 text-[var(--status-adopt-text)]">
            <Heart className="h-5 w-5 shrink-0 fill-current" aria-hidden="true" />
            <p className="text-sm sm:text-[15px] font-semibold">
              Hewan ini sudah menemukan rumah. Terima kasih atas kepedulianmu!
            </p>
          </div>
        ) : (
          whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 rounded-[18px] bg-[#1D7F4C] hover:bg-[#17683E] dark:bg-[#239359] dark:hover:bg-[#28A463] px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition-colors"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Hubungi via WhatsApp ({formatWhatsappDisplay(post.whatsapp)})</span>
            </a>
          )
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {safeMapsUrl && (
            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)] transition-colors"
            >
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Buka di Google Maps</span>
            </a>
          )}

          <Button
            variant="secondary"
            size="md"
            onClick={handleShare}
            className={safeMapsUrl ? 'w-full' : 'w-full sm:col-span-2'}
          >
            <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Bagikan</span>
          </Button>
        </div>
      </div>

      {/* Manage Panel (collapsed by default) */}
      <ManagePanel
        post={post}
        onMarkedAdopted={handleAdoptedSuccess}
        onDeleted={handleDeleteSuccess}
      />

      {/* Report Post */}
      <div className="pt-1 flex flex-col items-start gap-2">
        {!reported ? (
          !confirmReport ? (
            <button
              type="button"
              onClick={() => setConfirmReport(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--status-darurat-text)] cursor-pointer transition-colors"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Laporkan postingan</span>
            </button>
          ) : (
            <div className="w-full rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <p className="text-xs text-[var(--text-secondary)]">
                Laporkan jika berisi jual-beli, spam, atau penipuan?
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  disabled={reporting}
                  onClick={handleReport}
                >
                  {reporting ? 'Mengirim...' : 'Laporkan'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={reporting}
                  onClick={() => setConfirmReport(false)}
                >
                  Batal
                </Button>
              </div>
            </div>
          )
        ) : (
          <p className="text-xs text-[var(--text-muted)]">
            Kamu sudah melaporkan postingan ini dari perangkat ini.
          </p>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && photos[activeIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto ukuran penuh"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Tutup pratinjau foto"
              className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={photos[activeIndex]}
              alt={`${animalLabel} di ${post.city} diperbesar`}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88dvh] max-w-full rounded-[16px] object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
