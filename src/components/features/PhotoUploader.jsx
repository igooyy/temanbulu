import { useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { SITE_CONFIG } from '../../config';
import { formatFileSizeKB, isSupportedImageFile } from '../../lib/image';

export function PhotoUploader({ photos, onAddFiles, onRemove, disabled = false, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');

  const remaining = SITE_CONFIG.maxPhotos - photos.length;

  const handleFiles = (fileList) => {
    setLocalError('');
    if (!fileList || fileList.length === 0 || disabled) return;

    const incoming = Array.from(fileList);
    const valid = [];
    const errors = [];

    for (const file of incoming) {
      const check = isSupportedImageFile(file);
      if (!check.ok) {
        errors.push(check.reason);
      } else {
        valid.push(file);
      }
    }

    if (errors.length > 0) {
      setLocalError(errors[0]);
    }

    if (valid.length > 0) {
      onAddFiles(valid.slice(0, Math.max(0, remaining)));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer?.files);
  };

  const displayError = error || localError;

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        id="post-photos"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled || remaining <= 0}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
        className="sr-only"
        aria-describedby={displayError ? 'post-photos-error' : 'post-photos-hint'}
      />

      {/* Preview Grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {photos.map((item, idx) => (
            <div
              key={item.id}
              className="relative aspect-square overflow-hidden rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]"
            >
              <img
                src={item.previewUrl}
                alt={`Preview foto ${idx + 1}`}
                width={200}
                height={200}
                className="h-full w-full object-cover"
              />

              {/* First photo badge */}
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 rounded-full bg-[#2D241E]/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                  Utama
                </span>
              )}

              {/* Remove button */}
              {!disabled && item.status !== 'compressing' && item.status !== 'uploading' && (
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Hapus foto ${idx + 1}`}
                  className="absolute top-1.5 right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#2D241E]/80 text-white hover:bg-[#9E1F1F] cursor-pointer transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}

              {/* Per-photo progress overlay */}
              {(item.status === 'compressing' || item.status === 'uploading') && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[#1D1510]/70 px-2 text-center text-white">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span className="text-[11px] font-semibold leading-tight">
                    {item.status === 'compressing' ? 'Mengompres...' : 'Mengunggah...'}
                  </span>
                </div>
              )}

              {item.status === 'uploaded' && (
                <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center gap-1 rounded-full bg-[#16653B]/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                  <span className="truncate tabular-nums">
                    {item.compressedSize ? formatFileSizeKB(item.compressedSize) : 'Siap'}
                  </span>
                </div>
              )}

              {item.status === 'error' && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#9E1F1F]/80 p-2 text-center text-[11px] font-semibold text-white">
                  Gagal unggah
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Drop / Tap zone */}
      {remaining > 0 && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`w-full min-h-[112px] rounded-[20px] border-2 border-dashed px-4 py-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
            dragging
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/60'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface-soft)]/60 hover:border-[var(--accent-primary)]'
          }`}
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-sm">
            <Camera className="h-5 w-5 sm:hidden" aria-hidden="true" />
            <UploadCloud className="hidden h-5 w-5 sm:block" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {photos.length === 0 ? 'Ketuk untuk pilih atau foto hewan' : `Tambah foto (${remaining} slot tersisa)`}
          </span>
          <span id="post-photos-hint" className="text-xs text-[var(--text-muted)]">
            JPG, PNG, atau WebP &middot; Otomatis dikompres di HP (&le; 400 KB)
          </span>
        </button>
      )}

      {displayError && (
        <p id="post-photos-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
          {displayError}
        </p>
      )}
    </div>
  );
}
