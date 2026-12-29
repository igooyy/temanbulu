import imageCompression from 'browser-image-compression';
import { SITE_CONFIG } from '../config';

const SUPPORTED_INPUT_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const HEIC_TYPES = new Set(['image/heic', 'image/heif']);

function hasHeicExtension(name = '') {
  return /\.(heic|heif)$/i.test(name);
}

export function isSupportedImageFile(file) {
  if (!file) return { ok: false, reason: 'File tidak ditemukan.' };
  const mime = (file.type || '').toLowerCase();

  if (HEIC_TYPES.has(mime) || hasHeicExtension(file.name)) {
    return {
      ok: false,
      reason:
        'Format foto HEIC/HEIF belum didukung browser. Silakan pilih foto JPG, PNG, atau WebP (atau ubah pengaturan kamera ke Paling Kompatibel).',
    };
  }

  if (mime && !SUPPORTED_INPUT_TYPES.has(mime)) {
    return {
      ok: false,
      reason: 'Format foto tidak didukung. Pilih file JPG, PNG, atau WebP.',
    };
  }

  if (!mime && !/\.(jpe?g|png|webp)$/i.test(file.name || '')) {
    return {
      ok: false,
      reason: 'Format foto tidak didukung. Pilih file JPG, PNG, atau WebP.',
    };
  }

  // Soft raw size guard before compression (15 MB)
  if (file.size > 15 * 1024 * 1024) {
    return {
      ok: false,
      reason: 'Ukuran foto asli terlalu besar (maksimal 15 MB sebelum kompresi).',
    };
  }

  return { ok: true };
}

function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Compresses image in browser to WebP (fallback JPEG), max 0.3 MB & 1280px.
 */
export async function compressPetImage(file) {
  const check = isSupportedImageFile(file);
  if (!check.ok) {
    throw new Error(check.reason);
  }

  const baseOptions = {
    maxSizeMB: SITE_CONFIG.maxCompressedMB,
    maxWidthOrHeight: SITE_CONFIG.maxImageDimension,
    useWebWorker: true,
    initialQuality: 0.82,
  };

  let compressed;
  let ext = 'webp';
  let contentType = 'image/webp';

  try {
    compressed = await imageCompression(file, {
      ...baseOptions,
      fileType: 'image/webp',
    });
    if (compressed.type && compressed.type !== 'image/webp') {
      ext = 'jpg';
      contentType = 'image/jpeg';
    }
  } catch {
    compressed = await imageCompression(file, {
      ...baseOptions,
      fileType: 'image/jpeg',
    });
    ext = 'jpg';
    contentType = 'image/jpeg';
  }

  // Extra safety pass if browser encoder returned slightly above 390 KB
  if (compressed.size > 395 * 1024) {
    compressed = await imageCompression(compressed, {
      maxSizeMB: 0.24,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
      fileType: contentType,
      initialQuality: 0.72,
    });
  }

  const fileName = `${generateUuid()}.${ext}`;
  const finalFile = new File([compressed], fileName, {
    type: contentType,
    lastModified: Date.now(),
  });

  return { file: finalFile, fileName, contentType };
}

export function formatFileSizeKB(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
