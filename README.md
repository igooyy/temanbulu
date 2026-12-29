# Temanbulu

Papan informasi publik untuk adopsi, foster, dan laporan darurat kucing serta anjing — **tanpa login** (zero friction).

> *"Setiap bulu berhak punya rumah."*

## 1. Setup Supabase

1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka **SQL Editor**, salin seluruh isi file `supabase/schema.sql`, lalu klik **Run**.
3. Pastikan bucket **pet-images** muncul di menu **Storage** (batas 400 KB, WebP/JPEG).
4. Buka **Settings → API**, salin **Project URL** dan **anon public key**.
5. Salin `.env.example` menjadi `.env`, lalu isi:
   ```env
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

## 2. Jalankan di Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

## 3. Deploy ke Vercel

1. Push repositori ke GitHub/GitLab/Bitbucket.
2. Di Vercel, pilih **Add New → Project** dan impor repositori.
3. Framework Preset: **Vite**, Output Directory: `dist`.
4. Tambahkan **Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Klik **Deploy**. File `vercel.json` sudah mengatur rewrite SPA untuk semua rute.
6. Untuk domain `.my.id`: masuk ke **Settings → Domains**, tambahkan domain Anda, lalu ikuti nilai DNS (`A` / `CNAME`) yang ditampilkan Vercel di registrar domain Anda.

## 4. Checklist Uji Manual

- Posting hewan dengan **3 foto** → pastikan sukses & link `/hewan/:id` bisa dibuka.
- Cek ukuran file di **Supabase Storage → pet-images** → setiap file `<= 400 KB`.
- Cek keamanan kolom `pin_hash` dari browser console / REST client:
  `GET /rest/v1/posts?select=pin_hash` harus gagal (permission denied).
- Masukkan PIN salah **5 kali berturut-turut** → pesan harus berubah menjadi terkunci 15 menit.
- Tandai postingan **Sudah Teradopsi** dengan PIN benar → foto memudar dengan stempel "Sudah Pulang".
- Hapus postingan dengan PIN benar → hilang dari feed.
- Klik **Laporkan postingan** 3 kali dari browser/perangkat berbeda → postingan otomatis disembunyikan (`is_hidden = true`).

## 5. Saran Pengembangan Berikutnya

1. **Cloudflare Turnstile** pada form posting untuk meredam bot spam tanpa mengganggu kenyamanan pengguna.
2. **Supabase Edge Function (scheduled cron)** untuk membersihkan foto yatim (*orphan files*) di bucket `pet-images` yang sudah tidak terpakai.
3. **Subdomain / integrasi komunitas** (misalnya peta klinik hewan darurat atau portal relawan kota) dengan domain utama yang sama.
