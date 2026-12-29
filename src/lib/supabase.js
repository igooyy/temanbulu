import { createClient } from '@supabase/supabase-js';
import { SITE_CONFIG } from '../config';
import { sanitizeSearchQuery } from './validators';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = hasSupabaseConfig
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

/**
 * WAJIB: Hak select di database dibatasi per kolom.
 * Jangan pernah memakai select('*').
 */
export const PUBLIC_COLUMNS =
  'id, created_at, animal_type, status, city, location_detail, gmaps_url, whatsapp, description, image_urls';

function assertClient() {
  if (!supabase) {
    throw new Error('Konfigurasi Supabase belum lengkap.');
  }
  return supabase;
}

export async function fetchPosts({
  search = '',
  animalType = 'all',
  status = 'all',
  page = 0,
  pageSize = SITE_CONFIG.pageSize,
} = {}) {
  const client = assertClient();
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = client
    .from('posts')
    .select(PUBLIC_COLUMNS, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  const cleanSearch = sanitizeSearchQuery(search);
  if (cleanSearch) {
    query = query.or(`city.ilike.%${cleanSearch}%,location_detail.ilike.%${cleanSearch}%`);
  }

  if (animalType === 'kucing' || animalType === 'anjing') {
    query = query.eq('animal_type', animalType);
  }

  if (['adopt', 'foster', 'darurat', 'adopted'].includes(status)) {
    query = query.eq('status', status);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  const items = data ?? [];
  const total = count ?? items.length;
  return {
    items,
    total,
    hasMore: from + items.length < total,
  };
}

export async function fetchPostById(id) {
  const client = assertClient();
  const { data, error } = await client
    .from('posts')
    .select(PUBLIC_COLUMNS)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function fetchStats() {
  const client = assertClient();

  const [waitingRes, adoptedRes] = await Promise.all([
    client
      .from('posts')
      .select('id', { count: 'exact', head: true })
      .in('status', ['adopt', 'foster', 'darurat']),
    client
      .from('posts')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'adopted'),
  ]);

  if (waitingRes.error) throw waitingRes.error;
  if (adoptedRes.error) throw adoptedRes.error;

  return {
    waitingCount: waitingRes.count ?? 0,
    adoptedCount: adoptedRes.count ?? 0,
  };
}

export async function uploadPetImage(file, fileName, contentType) {
  const client = assertClient();
  const bucket = SITE_CONFIG.storageBucket;

  const { error: uploadError } = await client.storage.from(bucket).upload(fileName, file, {
    contentType,
    cacheControl: '31536000',
    upsert: false,
  });

  if (uploadError) throw uploadError;

  const { data } = client.storage.from(bucket).getPublicUrl(fileName);
  if (!data?.publicUrl) {
    throw new Error('Gagal mendapatkan tautan publik foto.');
  }
  return data.publicUrl;
}

export async function createPostRpc(payload) {
  const client = assertClient();
  const { data, error } = await client.rpc('create_post', {
    p_animal_type: payload.animal_type,
    p_status: payload.status,
    p_city: payload.city,
    p_location_detail: payload.location_detail,
    p_gmaps_url: payload.gmaps_url || null,
    p_whatsapp: payload.whatsapp,
    p_description: payload.description || null,
    p_image_urls: payload.image_urls,
    p_pin: payload.pin,
  });

  if (error) throw error;
  return data;
}

export async function markAdoptedRpc(id, pin) {
  const client = assertClient();
  const { data, error } = await client.rpc('mark_adopted', {
    p_id: id,
    p_pin: pin,
  });

  if (error) throw error;
  return data;
}

export async function deletePostRpc(id, pin) {
  const client = assertClient();
  const { data, error } = await client.rpc('delete_post', {
    p_id: id,
    p_pin: pin,
  });

  if (error) throw error;
  return data;
}

export async function reportPostRpc(id) {
  const client = assertClient();
  const { error } = await client.rpc('report_post', {
    p_id: id,
  });

  if (error) throw error;
}
