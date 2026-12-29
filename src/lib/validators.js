import { SITE_CONFIG } from '../config';
import { isValidWhatsapp, normalizeWhatsapp } from './whatsapp';

export const PIN_REGEX = /^[0-9]{4}$/;

const ALLOWED_GMAPS_HOSTS = new Set([
  'maps.google.com',
  'maps.app.goo.gl',
]);

export function toTitleCase(input) {
  return String(input ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/(^|\s|[-/])(\p{L})/gu, (match, sep, char) => sep + char.toUpperCase());
}

/**
 * Validates optional Google Maps URL strictly against https + allowed hosts/paths.
 */
export function isValidGoogleMapsUrl(rawUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return true;

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.toLowerCase();

  if (ALLOWED_GMAPS_HOSTS.has(host)) return true;
  if ((host === 'google.com' || host === 'www.google.com') && (path === '/maps' || path.startsWith('/maps/'))) {
    return true;
  }
  if (host === 'goo.gl' && (path === '/maps' || path.startsWith('/maps/'))) {
    return true;
  }

  return false;
}

export function getSafeExternalUrl(rawUrl) {
  if (!rawUrl) return null;
  if (!isValidGoogleMapsUrl(rawUrl)) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function isValidPin(pin) {
  return PIN_REGEX.test(String(pin ?? ''));
}

export function isSafeImageUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.pathname.includes(`/storage/v1/object/public/${SITE_CONFIG.storageBucket}/`)
    );
  } catch {
    return false;
  }
}

/**
 * Sanitizes free-text city search for PostgREST ilike filter.
 */
export function sanitizeSearchQuery(input) {
  return String(input ?? '')
    .replace(/[%_,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

export function validatePostForm({
  photosCount,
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
}) {
  const errors = {};

  if (!photosCount || photosCount < 1) {
    errors.photos = 'Tambahkan minimal 1 foto hewan.';
  } else if (photosCount > SITE_CONFIG.maxPhotos) {
    errors.photos = `Maksimal ${SITE_CONFIG.maxPhotos} foto.`;
  }

  if (animalType !== 'kucing' && animalType !== 'anjing') {
    errors.animalType = 'Pilih jenis hewan (Kucing atau Anjing).';
  }

  if (!['adopt', 'foster', 'darurat', 'ditemukan'].includes(statusFormValue)) {
    errors.status = 'Pilih status postingan.';
  }

  const trimmedCity = String(city ?? '').trim();
  if (trimmedCity.length < 2) {
    errors.city = 'Nama kota minimal 2 karakter.';
  } else if (trimmedCity.length > 60) {
    errors.city = 'Nama kota maksimal 60 karakter.';
  }

  const trimmedLocation = String(locationDetail ?? '').trim();
  if (trimmedLocation.length < 3) {
    errors.locationDetail = 'Detail lokasi atau patokan minimal 3 karakter.';
  } else if (trimmedLocation.length > 200) {
    errors.locationDetail = 'Detail lokasi maksimal 200 karakter.';
  }

  if (gmapsUrl && !isValidGoogleMapsUrl(gmapsUrl)) {
    errors.gmapsUrl =
      'Gunakan tautan https:// dari Google Maps (maps.app.goo.gl, goo.gl/maps, maps.google.com, atau google.com/maps).';
  }

  if (String(description ?? '').length > SITE_CONFIG.maxDescriptionLength) {
    errors.description = `Catatan maksimal ${SITE_CONFIG.maxDescriptionLength} karakter.`;
  }

  const normalizedWa = normalizeWhatsapp(whatsappRaw);
  if (!isValidWhatsapp(normalizedWa)) {
    errors.whatsapp = 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 081234567890).';
  }

  if (!isValidPin(pin)) {
    errors.pin = 'PIN harus terdiri dari 4 digit angka.';
  }

  if (pin !== pinConfirm) {
    errors.pinConfirm = 'Konfirmasi PIN belum sama.';
  }

  if (!agreed) {
    errors.agreed = 'Centang pernyataan persetujuan sebelum mengirim.';
  }

  return errors;
}
