import { ANIMAL_LABEL, STATUS_META } from '../data/constants';

export const WHATSAPP_REGEX = /^628[0-9]{7,12}$/;

/**
 * Normalizes Indonesian phone inputs to 628xxxxxxxxx format.
 * Examples:
 *  - "0812-3456-7890" -> "6281234567890"
 *  - "+62 812 3456 7890" -> "6281234567890"
 *  - "81234567890" -> "6281234567890"
 */
export function normalizeWhatsapp(input) {
  const digits = String(input ?? '').replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('08')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('6208')) {
    return `62${digits.slice(3)}`;
  }
  if (digits.startsWith('628')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidWhatsapp(normalized) {
  return WHATSAPP_REGEX.test(String(normalized ?? ''));
}

/**
 * Formats 6281234567890 -> "+62 812-3456-7890"
 */
export function formatWhatsappDisplay(input) {
  const normalized = normalizeWhatsapp(input);
  if (!normalized.startsWith('628')) return normalized ? `+${normalized}` : '';

  const local = normalized.slice(2); // e.g. 81234567890
  const part1 = local.slice(0, 3);
  const part2 = local.slice(3, 7);
  const part3 = local.slice(7, 11);
  const part4 = local.slice(11);

  return ['+62', [part1, part2, part3, part4].filter(Boolean).join('-')].join(' ');
}

export function buildWhatsappUrl(post) {
  const phone = normalizeWhatsapp(post?.whatsapp);
  if (!isValidWhatsapp(phone)) return null;

  const statusNoun = STATUS_META[post?.status]?.whatsappNoun ?? 'adopsi';
  const animalName = ANIMAL_LABEL[post?.animal_type] ?? 'Hewan';
  const city = post?.city || 'sekitar';

  const message = `Halo, saya lihat info ${statusNoun} ${animalName} di Temanbulu area ${city}. Apakah masih tersedia?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
