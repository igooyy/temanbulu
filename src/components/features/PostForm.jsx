import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Info, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { SITE_CONFIG } from '../../config';
import { POST_STATUS_CHOICES, STATUS_META } from '../../data/constants';
import { INDONESIAN_CITIES } from '../../lib/cities';
import { compressPetImage } from '../../lib/image';
import { getCooldownRemainingSeconds, saveLastPostTimestamp } from '../../lib/storage';
import { createPostRpc, uploadPetImage } from '../../lib/supabase';
import { isSafeImageUrl, toTitleCase, validatePostForm } from '../../lib/validators';
import { formatWhatsappDisplay, isValidWhatsapp, normalizeWhatsapp } from '../../lib/whatsapp';
import { Button } from '../ui/Button';
import { Celebration } from '../ui/Celebration';
import { BoneIcon, FishIcon } from '../ui/Icons';
import { CatMascot } from '../ui/Mascot';
import { PinInput } from '../ui/PinInput';
import { PhotoUploader } from './PhotoUploader';

function createLocalId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function PostForm({ onSuccessViewPost, onDone }) {
  const [photos, setPhotos] = useState([]);
  const [animalType, setAnimalType] = useState('kucing');
  const [statusFormValue, setStatusFormValue] = useState('adopt');
  const [city, setCity] = useState('');
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [locationDetail, setLocationDetail] = useState('');
  const [gmapsUrl, setGmapsUrl] = useState('');
  const [description, setDescription] = useState('');
  const [whatsappRaw, setWhatsappRaw] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(() =>
    getCooldownRemainingSeconds(SITE_CONFIG.postCooldownSeconds)
  );
  const [createdPost, setCreatedPost] = useState(null);
  const [copied, setCopied] = useState(false);

  const cityWrapperRef = useRef(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  // Revoke object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
      });
    };
  }, []);

  // Tick cooldown timer if active
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown(getCooldownRemainingSeconds(SITE_CONFIG.postCooldownSeconds));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Close city combobox when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (cityWrapperRef.current && !cityWrapperRef.current.contains(e.target)) {
        setShowCitySuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCities = useMemo(() => {
    const q = city.trim().toLowerCase();
    if (!q) return INDONESIAN_CITIES.slice(0, 8);
    return INDONESIAN_CITIES.filter((c) => c.toLowerCase().includes(q)).slice(0, 8);
  }, [city]);

  const normalizedWa = normalizeWhatsapp(whatsappRaw);
  const waPreview = normalizedWa ? formatWhatsappDisplay(normalizedWa) : '';
  const waValid = isValidWhatsapp(normalizedWa);

  // Visible form progress
  const completedSteps = useMemo(() => {
    let count = 0;
    if (photos.length >= 1) count += 1;
    if (animalType && statusFormValue) count += 1;
    if (city.trim().length >= 2 && locationDetail.trim().length >= 3) count += 1;
    if (waValid) count += 1;
    if (/^[0-9]{4}$/.test(pin) && pin === pinConfirm && agreed) count += 1;
    return count;
  }, [photos.length, animalType, statusFormValue, city, locationDetail, waValid, pin, pinConfirm, agreed]);

  const handleAddFiles = (files) => {
    const next = files.map((file) => ({
      id: createLocalId(),
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'idle', // idle | compressing | uploading | uploaded | error
      compressedSize: null,
      uploadedUrl: null,
    }));

    setPhotos((prev) => [...prev, ...next].slice(0, SITE_CONFIG.maxPhotos));
    setErrors((prev) => ({ ...prev, photos: undefined }));
  };

  const handleRemovePhoto = (id) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const patchPhoto = (id, patch) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic anti-spam honeypot: reject silently
    if (honeypot.trim().length > 0) {
      toast.error('Tidak dapat mengirim saat ini.');
      return;
    }

    const remainingCooldown = getCooldownRemainingSeconds(SITE_CONFIG.postCooldownSeconds);
    if (remainingCooldown > 0) {
      setCooldown(remainingCooldown);
      toast.error(`Tunggu ${remainingCooldown} detik sebelum mengirim postingan lagi.`);
      return;
    }

    const validationErrors = validatePostForm({
      photosCount: photos.length,
      animalType,
      statusFormValue,
      city,
      locationDetail,
      gmapsUrl,
      description,
      whatsappRaw,
      pin,
      pinConfirm,
      agreed,
    });

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error('Periksa kembali beberapa isian yang belum lengkap.');
      return;
    }

    setSubmitting(true);
    try {
      const uploadedUrls = [];

      for (const item of photos) {
        if (item.uploadedUrl && isSafeImageUrl(item.uploadedUrl)) {
          uploadedUrls.push(item.uploadedUrl);
          continue;
        }

        patchPhoto(item.id, { status: 'compressing' });
        let compressed;
        try {
          compressed = await compressPetImage(item.file);
        } catch (err) {
          patchPhoto(item.id, { status: 'error' });
          throw err;
        }

        patchPhoto(item.id, {
          status: 'uploading',
          compressedSize: compressed.file.size,
        });

        let publicUrl;
        try {
          publicUrl = await uploadPetImage(
            compressed.file,
            compressed.fileName,
            compressed.contentType
          );
        } catch (err) {
          patchPhoto(item.id, { status: 'error' });
          throw new Error(err?.message || 'Gagal mengunggah foto. Silakan coba lagi.');
        }

        patchPhoto(item.id, { status: 'uploaded', uploadedUrl: publicUrl });
        uploadedUrls.push(publicUrl);
      }

      const dbStatus = statusFormValue === 'ditemukan' ? 'darurat' : statusFormValue;
      const formattedCity = toTitleCase(city);

      const newId = await createPostRpc({
        animal_type: animalType,
        status: dbStatus,
        city: formattedCity,
        location_detail: locationDetail.trim(),
        gmaps_url: gmapsUrl.trim() || null,
        whatsapp: normalizedWa,
        description: description.trim() || null,
        image_urls: uploadedUrls,
        pin,
      });

      saveLastPostTimestamp(Date.now());
      setCooldown(SITE_CONFIG.postCooldownSeconds);
      setCreatedPost({
        id: newId,
        pin,
        city: formattedCity,
        url: `${window.location.origin}/hewan/${newId}`,
      });
      toast.success('Postinganmu sudah tayang!');
    } catch (err) {
      toast.error(err?.message || 'Gagal mengirim postingan. Isianmu tetap aman, silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCreatedLink = async () => {
    if (!createdPost?.url) return;
    try {
      await navigator.clipboard.writeText(createdPost.url);
      setCopied(true);
      toast.success('Link postingan disalin!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Tidak dapat menyalin link otomatis.');
    }
  };

  // Animated Success Screen
  if (createdPost) {
    return (
      <div className="p-6 sm:p-8 text-center space-y-6">
        <Celebration active />
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          <div className="flex justify-center">
            <CatMascot className="w-24 h-24" mood="happy" />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Postinganmu tayang!
          </h2>
          <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
            Semoga teman bulu di {createdPost.city} cepat menemukan rumah hangat. Bagikan link ini agar lebih banyak yang melihat.
          </p>

          <div className="mx-auto max-w-sm rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-4 space-y-1">
            <p className="text-xs font-medium text-[var(--text-muted)]">Pengingat PIN pengelolamu</p>
            <p className="text-2xl font-bold tracking-[0.28em] tabular-nums text-[var(--text-primary)]">
              {createdPost.pin}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Simpan PIN ini untuk menandai teradopsi atau menghapus postingan nanti.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            <Button
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => onSuccessViewPost?.(createdPost.id)}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Lihat postingan</span>
            </Button>

            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
              onClick={handleCopyCreatedLink}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Link disalin' : 'Salin link'}</span>
            </Button>
          </div>

          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="min-h-[44px] text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Kembali ke beranda
            </button>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="p-4 sm:p-6 space-y-7 pb-safe">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
          <span>Tanpa login &middot; kurang dari 1 menit</span>
          <span className="tabular-nums">{completedSteps}/5 bagian siap</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-soft)]">
          <div
            className="h-full origin-left rounded-full bg-[var(--accent-primary)] transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${completedSteps / 5})` }}
          />
        </div>
      </div>

      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_url">Website</label>
        <input
          id="website_url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* 01. Foto */}
      <section className="space-y-3" aria-labelledby="sec-photos">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs font-bold tabular-nums text-[var(--accent-primary)]">01</span>
          <h3 id="sec-photos" className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Foto hewan <span className="text-sm font-sans font-normal text-[var(--text-muted)]">(wajib 1–3)</span>
          </h3>
        </div>

        <PhotoUploader
          photos={photos}
          onAddFiles={handleAddFiles}
          onRemove={handleRemovePhoto}
          disabled={submitting}
          error={errors.photos}
        />
      </section>

      {/* 02. Jenis & Status */}
      <section className="space-y-4" aria-labelledby="sec-kind">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs font-bold tabular-nums text-[var(--accent-primary)]">02</span>
          <h3 id="sec-kind" className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Jenis &amp; status
          </h3>
        </div>

        {/* Animal type big cards */}
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Jenis hewan">
          {[
            { value: 'kucing', label: 'Kucing', Icon: FishIcon },
            { value: 'anjing', label: 'Anjing', Icon: BoneIcon },
          ].map(({ value, label, Icon }) => {
            const selected = animalType === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={submitting}
                onClick={() => {
                  setAnimalType(value);
                  setErrors((prev) => ({ ...prev, animalType: undefined }));
                }}
                className={`min-h-[68px] flex items-center justify-center gap-3 rounded-[20px] border-2 px-4 py-3 text-[15px] font-semibold cursor-pointer transition-colors ${
                  selected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        {errors.animalType && (
          <p role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
            {errors.animalType}
          </p>
        )}

        {/* 4 Status choices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Status hewan">
          {POST_STATUS_CHOICES.map((opt) => {
            const selected = statusFormValue === opt.formValue;
            const toneMeta = STATUS_META[opt.tone];
            return (
              <button
                key={opt.formValue}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={submitting}
                onClick={() => {
                  setStatusFormValue(opt.formValue);
                  setErrors((prev) => ({ ...prev, status: undefined }));
                }}
                className="flex flex-col items-start gap-1 rounded-[18px] border-2 p-3.5 text-left cursor-pointer transition-colors"
                style={{
                  borderColor: selected ? toneMeta.textVar : 'var(--border-subtle)',
                  backgroundColor: selected ? toneMeta.bgVar : 'var(--bg-surface)',
                }}
              >
                <span
                  className="text-sm font-bold"
                  style={{ color: selected ? toneMeta.textVar : 'var(--text-primary)' }}
                >
                  {opt.label}
                </span>
                <span className="text-xs text-[var(--text-secondary)] leading-snug">
                  {opt.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 03. Lokasi */}
      <section className="space-y-4" aria-labelledby="sec-location">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs font-bold tabular-nums text-[var(--accent-primary)]">03</span>
          <h3 id="sec-location" className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Lokasi &amp; catatan
          </h3>
        </div>

        {/* City combobox */}
        <div ref={cityWrapperRef} className="relative space-y-1.5">
          <label htmlFor="post-city" className="block text-sm font-semibold text-[var(--text-primary)]">
            Kota / Wilayah <span className="text-[var(--status-darurat-text)]">*</span>
          </label>
          <input
            id="post-city"
            type="text"
            value={city}
            disabled={submitting}
            autoComplete="off"
            placeholder="Contoh: Bandung, Jakarta Selatan, Surabaya"
            onFocus={() => setShowCitySuggestions(true)}
            onChange={(e) => {
              setCity(e.target.value);
              setShowCitySuggestions(true);
              if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
            }}
            onBlur={() => {
              setCity((prev) => toTitleCase(prev));
            }}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'post-city-error' : undefined}
            className="h-12 w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
          />

          {showCitySuggestions && filteredCities.length > 0 && (
            <ul
              role="listbox"
              aria-label="Saran kota"
              className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-card-hover"
            >
              {filteredCities.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setCity(item);
                      setShowCitySuggestions(false);
                      if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
                    }}
                    className="flex w-full min-h-[40px] items-center rounded-[12px] px-3 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-soft)] cursor-pointer"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {errors.city && (
            <p id="post-city-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
              {errors.city}
            </p>
          )}
        </div>

        {/* Location detail */}
        <div className="space-y-1.5">
          <label htmlFor="post-location-detail" className="block text-sm font-semibold text-[var(--text-primary)]">
            Detail lokasi / patokan <span className="text-[var(--status-darurat-text)]">*</span>
          </label>
          <input
            id="post-location-detail"
            type="text"
            maxLength={200}
            value={locationDetail}
            disabled={submitting}
            placeholder="Contoh: Dekat Taman Suropati, samping pos satpam"
            onChange={(e) => {
              setLocationDetail(e.target.value);
              if (errors.locationDetail) setErrors((prev) => ({ ...prev, locationDetail: undefined }));
            }}
            aria-invalid={Boolean(errors.locationDetail)}
            aria-describedby={errors.locationDetail ? 'post-location-error' : undefined}
            className="h-12 w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
          />
          {errors.locationDetail && (
            <p id="post-location-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
              {errors.locationDetail}
            </p>
          )}
        </div>

        {/* Google Maps URL (optional) */}
        <div className="space-y-1.5">
          <label htmlFor="post-gmaps" className="block text-sm font-semibold text-[var(--text-primary)]">
            Link Google Maps <span className="font-normal text-[var(--text-muted)]">(opsional)</span>
          </label>
          <input
            id="post-gmaps"
            type="url"
            value={gmapsUrl}
            disabled={submitting}
            placeholder="https://maps.app.goo.gl/..."
            onChange={(e) => {
              setGmapsUrl(e.target.value);
              if (errors.gmapsUrl) setErrors((prev) => ({ ...prev, gmapsUrl: undefined }));
            }}
            aria-invalid={Boolean(errors.gmapsUrl)}
            aria-describedby={errors.gmapsUrl ? 'post-gmaps-error' : undefined}
            className="h-12 w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
          />
          {errors.gmapsUrl && (
            <p id="post-gmaps-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
              {errors.gmapsUrl}
            </p>
          )}
        </div>

        {/* Notes (optional) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="post-description" className="block text-sm font-semibold text-[var(--text-primary)]">
              Catatan kondisi <span className="font-normal text-[var(--text-muted)]">(opsional)</span>
            </label>
            <span className="text-xs tabular-nums text-[var(--text-muted)]">
              {description.length}/{SITE_CONFIG.maxDescriptionLength}
            </span>
          </div>
          <textarea
            id="post-description"
            rows={3}
            maxLength={SITE_CONFIG.maxDescriptionLength}
            value={description}
            disabled={submitting}
            placeholder="Contoh: Jinak, perkiraan umur 4 bulan, belum steril, butuh foster cepat."
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'post-desc-error' : undefined}
            className="w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 resize-y"
          />
          {errors.description && (
            <p id="post-desc-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
              {errors.description}
            </p>
          )}
        </div>
      </section>

      {/* 04. Kontak WhatsApp */}
      <section className="space-y-3" aria-labelledby="sec-wa">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs font-bold tabular-nums text-[var(--accent-primary)]">04</span>
          <h3 id="sec-wa" className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Kontak WhatsApp
          </h3>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="post-whatsapp" className="block text-sm font-semibold text-[var(--text-primary)]">
            Nomor WhatsApp aktif <span className="text-[var(--status-darurat-text)]">*</span>
          </label>
          <input
            id="post-whatsapp"
            type="tel"
            inputMode="tel"
            value={whatsappRaw}
            disabled={submitting}
            placeholder="0812-3456-7890"
            onChange={(e) => {
              setWhatsappRaw(e.target.value);
              if (errors.whatsapp) setErrors((prev) => ({ ...prev, whatsapp: undefined }));
            }}
            aria-invalid={Boolean(errors.whatsapp)}
            aria-describedby={errors.whatsapp ? 'post-wa-error' : 'post-wa-preview'}
            className="h-12 w-full rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
          />

          {waPreview && (
            <p
              id="post-wa-preview"
              className={`text-xs font-medium tabular-nums ${
                waValid ? 'text-[var(--status-adopt-text)]' : 'text-[var(--text-muted)]'
              }`}
            >
              Akan tampil sebagai {waPreview}
            </p>
          )}

          {errors.whatsapp && (
            <p id="post-wa-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
              {errors.whatsapp}
            </p>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-[16px] bg-[var(--bg-surface-soft)] px-3.5 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            Nomor WhatsApp ini akan <strong>tampil publik</strong> di halaman postingan agar pengadopsi atau relawan bisa menghubungimu langsung.
          </span>
        </div>
      </section>

      {/* 05. PIN & Persetujuan */}
      <section className="space-y-4" aria-labelledby="sec-pin">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs font-bold tabular-nums text-[var(--accent-primary)]">05</span>
          <h3 id="sec-pin" className="font-display text-lg font-semibold text-[var(--text-primary)]">
            PIN pengelola &amp; persetujuan
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Buat PIN 4 digit <span className="text-[var(--status-darurat-text)]">*</span>
            </p>
            <PinInput
              value={pin}
              onChange={(val) => {
                setPin(val);
                if (errors.pin) setErrors((prev) => ({ ...prev, pin: undefined }));
              }}
              idPrefix="create-pin"
              label="Buat PIN 4 digit"
              describedBy={errors.pin ? 'create-pin-error' : 'create-pin-note'}
              disabled={submitting}
            />
            {errors.pin && (
              <p id="create-pin-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
                {errors.pin}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Ulangi PIN <span className="text-[var(--status-darurat-text)]">*</span>
            </p>
            <PinInput
              value={pinConfirm}
              onChange={(val) => {
                setPinConfirm(val);
                if (errors.pinConfirm) setErrors((prev) => ({ ...prev, pinConfirm: undefined }));
              }}
              idPrefix="confirm-pin"
              label="Konfirmasi PIN 4 digit"
              describedBy={errors.pinConfirm ? 'confirm-pin-error' : undefined}
              disabled={submitting}
            />
            {errors.pinConfirm && (
              <p id="confirm-pin-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
                {errors.pinConfirm}
              </p>
            )}
          </div>
        </div>

        <p id="create-pin-note" className="text-xs text-[var(--text-secondary)]">
          <strong>Simpan PIN ini, tidak bisa dipulihkan.</strong> Dipakai untuk menandai sudah teradopsi atau menghapus postingan.
        </p>

        {/* Agreement checkbox */}
        <div className="space-y-1.5 pt-1">
          <label className="flex items-start gap-3 min-h-[44px] rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/60 p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              disabled={submitting}
              onChange={(e) => {
                setAgreed(e.target.checked);
                if (errors.agreed) setErrors((prev) => ({ ...prev, agreed: undefined }));
              }}
              aria-describedby={errors.agreed ? 'post-agreed-error' : undefined}
              className="mt-0.5 h-5 w-5 rounded accent-[var(--accent-primary)] shrink-0 cursor-pointer"
            />
            <span className="text-sm leading-snug text-[var(--text-primary)]">
              Saya tidak menjual hewan ini dan informasi yang saya isi benar.
            </span>
          </label>
          {errors.agreed && (
            <p id="post-agreed-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
              {errors.agreed}
            </p>
          )}
        </div>
      </section>

      {/* Cooldown warning */}
      {cooldown > 0 && (
        <div className="flex items-center gap-2 rounded-[16px] border border-[var(--status-darurat-border)] bg-[var(--status-darurat-bg)] px-4 py-3 text-xs font-semibold text-[var(--status-darurat-text)]">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">
            Tunggu {cooldown} detik sebelum mengirim postingan berikutnya.
          </span>
        </div>
      )}

      {/* Submit */}
      <div className="pt-1">
        <Button
          type="submit"
          size="lg"
          disabled={submitting || cooldown > 0}
          className="w-full"
        >
          {submitting ? 'Mengirim postingan...' : 'Tayangkan Postingan'}
        </Button>
      </div>
    </form>
  );
}
