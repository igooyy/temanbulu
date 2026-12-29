-- =============================================================================
-- Temanbulu — Schema Database & Storage Supabase
-- =============================================================================
-- Jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor.
-- Prinsip keamanan:
--   1. Pengunjung anonim TIDAK PERNAH bisa membaca kolom pin_hash,
--      failed_attempts, locked_until, report_count, atau is_hidden.
--   2. Tidak ada akses INSERT / UPDATE / DELETE langsung ke tabel public.posts.
--      Semua perubahan data melewati fungsi RPC SECURITY DEFINER.
--   3. PIN di-hash dengan bcrypt (pgcrypto) dan dibatasi 5 percobaan salah
--      sebelum dikunci selama 15 menit.
-- =============================================================================

-- a) Extension
create extension if not exists pgcrypto with schema extensions;

-- Tabel utama postingan hewan
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  animal_type text not null
    check (animal_type in ('kucing', 'anjing')),
  status text not null
    check (status in ('adopt', 'foster', 'darurat', 'adopted')),
  city text not null
    check (char_length(trim(city)) between 2 and 60),
  location_detail text not null
    check (char_length(trim(location_detail)) between 3 and 200),
  gmaps_url text null
    check (
      gmaps_url is null
      or gmaps_url ~* '^https://((www\.)?google\.com/maps([/?#]|$)|maps\.google\.com([/?#]|$)|maps\.app\.goo\.gl([/?#]|$)|goo\.gl/maps([/?#]|$))'
    ),
  whatsapp text not null
    check (whatsapp ~ '^628[0-9]{7,12}$'),
  description text null
    check (description is null or char_length(description) <= 600),
  image_urls text[] not null
    check (coalesce(array_length(image_urls, 1), 0) between 1 and 3),
  pin_hash text not null,
  failed_attempts int not null default 0 check (failed_attempts >= 0),
  locked_until timestamptz null,
  report_count int not null default 0 check (report_count >= 0),
  is_hidden boolean not null default false
);

-- Index untuk performa query feed & filter
create index if not exists idx_posts_created_at_desc
  on public.posts (created_at desc);

create index if not exists idx_posts_city_lower
  on public.posts (lower(city));

create index if not exists idx_posts_animal_status
  on public.posts (animal_type, status);

-- b) Row Level Security & hak akses kolom
alter table public.posts enable row level security;

revoke all on table public.posts from public, anon, authenticated;

-- Hanya kolom publik yang boleh dibaca oleh klien anonim / authenticated.
-- Jangan pernah memakai select('*') di frontend.
grant select (
  id,
  created_at,
  animal_type,
  status,
  city,
  location_detail,
  gmaps_url,
  whatsapp,
  description,
  image_urls
) on table public.posts to anon, authenticated;

drop policy if exists "posts_select_public_visible" on public.posts;
create policy "posts_select_public_visible"
  on public.posts
  for select
  to anon, authenticated
  using (is_hidden = false);

-- Sengaja TIDAK ada policy INSERT, UPDATE, atau DELETE untuk anon/authenticated.

-- c) Fungsi RPC (SECURITY DEFINER)

-- Fungsi internal untuk verifikasi PIN dengan row lock (SELECT ... FOR UPDATE).
-- Tidak pernah melempar exception saat PIN salah agar penambahan failed_attempts
-- tetap ter-commit dan tidak ter-rollback.
create or replace function public._check_pin(
  p_id uuid,
  p_pin text
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_post public.posts%rowtype;
  v_next_attempts int;
begin
  select *
    into v_post
  from public.posts
  where id = p_id
  for update;

  if not found then
    return 'not_found';
  end if;

  if v_post.locked_until is not null and v_post.locked_until > now() then
    return 'locked';
  end if;

  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    v_next_attempts := v_post.failed_attempts + 1;
    if v_next_attempts >= 5 then
      update public.posts
      set failed_attempts = 0,
          locked_until = now() + interval '15 minutes'
      where id = p_id;
      return 'locked';
    end if;

    update public.posts
    set failed_attempts = v_next_attempts
    where id = p_id;
    return 'wrong_pin';
  end if;

  if v_post.pin_hash = crypt(p_pin, v_post.pin_hash) then
    update public.posts
    set failed_attempts = 0,
        locked_until = null
    where id = p_id;
    return 'ok';
  end if;

  v_next_attempts := v_post.failed_attempts + 1;

  if v_next_attempts >= 5 then
    update public.posts
    set failed_attempts = 0,
        locked_until = now() + interval '15 minutes'
    where id = p_id;
    return 'locked';
  else
    update public.posts
    set failed_attempts = v_next_attempts
    where id = p_id;
    return 'wrong_pin';
  end if;
end;
$$;

-- Membuat postingan baru
create or replace function public.create_post(
  p_animal_type text,
  p_status text,
  p_city text,
  p_location_detail text,
  p_gmaps_url text,
  p_whatsapp text,
  p_description text,
  p_image_urls text[],
  p_pin text
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
  v_city text;
  v_location_detail text;
  v_gmaps_url text;
  v_description text;
  v_url text;
begin
  -- Validasi PIN 4 digit angka
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    raise exception 'PIN harus terdiri dari 4 digit angka.';
  end if;

  -- Status awal tidak boleh langsung 'adopted'
  if p_status is null or p_status not in ('adopt', 'foster', 'darurat') then
    raise exception 'Status awal postingan tidak valid.';
  end if;

  -- Validasi jenis hewan
  if p_animal_type is null or p_animal_type not in ('kucing', 'anjing') then
    raise exception 'Jenis hewan harus kucing atau anjing.';
  end if;

  -- Normalisasi spasi
  v_city := trim(coalesce(p_city, ''));
  v_location_detail := trim(coalesce(p_location_detail, ''));
  v_gmaps_url := nullif(trim(coalesce(p_gmaps_url, '')), '');
  v_description := nullif(trim(coalesce(p_description, '')), '');

  if char_length(v_city) not between 2 and 60 then
    raise exception 'Nama kota harus 2 sampai 60 karakter.';
  end if;

  if char_length(v_location_detail) not between 3 and 200 then
    raise exception 'Detail lokasi harus 3 sampai 200 karakter.';
  end if;

  if v_gmaps_url is not null and v_gmaps_url !~* '^https://((www\.)?google\.com/maps([/?#]|$)|maps\.google\.com([/?#]|$)|maps\.app\.goo\.gl([/?#]|$)|goo\.gl/maps([/?#]|$))' then
    raise exception 'Tautan Google Maps tidak valid.';
  end if;

  if p_whatsapp is null or p_whatsapp !~ '^628[0-9]{7,12}$' then
    raise exception 'Nomor WhatsApp harus berformat 628xxxxxxxxx.';
  end if;

  if v_description is not null and char_length(v_description) > 600 then
    raise exception 'Catatan kondisi maksimal 600 karakter.';
  end if;

  -- Validasi array gambar (1-3) dan harus berasal dari bucket pet-images
  if p_image_urls is null or coalesce(array_length(p_image_urls, 1), 0) not between 1 and 3 then
    raise exception 'Unggah minimal 1 dan maksimal 3 foto.';
  end if;

  foreach v_url in array p_image_urls loop
    if v_url is null
      or v_url !~* '^https://'
      or position('/storage/v1/object/public/pet-images/' in v_url) = 0 then
      raise exception 'URL foto tidak valid atau tidak berasal dari penyimpanan Temanbulu.';
    end if;
  end loop;

  insert into public.posts (
    animal_type,
    status,
    city,
    location_detail,
    gmaps_url,
    whatsapp,
    description,
    image_urls,
    pin_hash
  ) values (
    p_animal_type,
    p_status,
    v_city,
    v_location_detail,
    v_gmaps_url,
    p_whatsapp,
    v_description,
    p_image_urls,
    crypt(p_pin, gen_salt('bf'))
  )
  returning id into v_id;

  return v_id;
end;
$$;

-- Menandai postingan sudah teradopsi
create or replace function public.mark_adopted(
  p_id uuid,
  p_pin text
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_result text;
begin
  v_result := public._check_pin(p_id, p_pin);

  if v_result = 'ok' then
    update public.posts
    set status = 'adopted'
    where id = p_id;
  end if;

  return v_result;
end;
$$;

-- Menghapus postingan
create or replace function public.delete_post(
  p_id uuid,
  p_pin text
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_result text;
begin
  v_result := public._check_pin(p_id, p_pin);

  if v_result = 'ok' then
    delete from public.posts
    where id = p_id;
  end if;

  return v_result;
end;
$$;

-- Melaporkan postingan (otomatis disembunyikan saat report_count >= 3)
create or replace function public.report_post(
  p_id uuid
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  update public.posts
  set report_count = report_count + 1,
      is_hidden = (report_count + 1 >= 3)
  where id = p_id
    and is_hidden = false;
end;
$$;

-- Cabut semua izin eksekusi default lalu berikan hanya pada 4 RPC publik
revoke execute on function public._check_pin(uuid, text) from public, anon, authenticated;
revoke execute on function public.create_post(text, text, text, text, text, text, text, text[], text) from public, anon, authenticated;
revoke execute on function public.mark_adopted(uuid, text) from public, anon, authenticated;
revoke execute on function public.delete_post(uuid, text) from public, anon, authenticated;
revoke execute on function public.report_post(uuid) from public, anon, authenticated;

grant execute on function public.create_post(text, text, text, text, text, text, text, text[], text) to anon, authenticated;
grant execute on function public.mark_adopted(uuid, text) to anon, authenticated;
grant execute on function public.delete_post(uuid, text) to anon, authenticated;
grant execute on function public.report_post(uuid) to anon, authenticated;

-- d) Supabase Storage bucket: pet-images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pet-images',
  'pet-images',
  true,
  409600, -- 400 KB
  array['image/webp', 'image/jpeg']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Policy hanya mengizinkan INSERT ke bucket pet-images.
-- Sengaja TIDAK membuat policy SELECT (URL publik tetap bisa dibuka langsung,
-- tetapi isi bucket tidak bisa di-list oleh publik).
-- Tidak ada policy UPDATE atau DELETE.
drop policy if exists "pet_images_insert_public" on storage.objects;
create policy "pet_images_insert_public"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'pet-images');

-- CATATAN PEMELIHARAAN STORAGE:
-- File gambar yang tidak terpakai (misalnya upload ke Storage berhasil tetapi
-- pemanggilan create_post gagal, atau postingan sudah dihapus lewat delete_post)
-- TIDAK otomatis terhapus dari bucket 'pet-images'.
-- Anda dapat membersihkannya secara manual dari Supabase Dashboard -> Storage,
-- atau menjadwalkan Supabase Edge Function (cron) yang membandingkan daftar
-- objek di storage.objects dengan array image_urls pada tabel public.posts.
