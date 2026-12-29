export const ANIMAL_TYPES = [
  { value: 'all', label: 'Semua' },
  { value: 'kucing', label: 'Kucing' },
  { value: 'anjing', label: 'Anjing' },
];

export const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'adopt', label: 'Open Adopt' },
  { value: 'foster', label: 'Butuh Foster' },
  { value: 'darurat', label: 'Darurat / Ditemukan' },
  { value: 'adopted', label: 'Sudah Teradopsi' },
];

export const POST_STATUS_CHOICES = [
  {
    value: 'adopt',
    formValue: 'adopt',
    label: 'Open Adopt',
    description: 'Siap mencari keluarga tetap selamanya.',
    tone: 'adopt',
  },
  {
    value: 'foster',
    formValue: 'foster',
    label: 'Butuh Foster',
    description: 'Perlu rumah sementara sebelum diadopsi.',
    tone: 'foster',
  },
  {
    value: 'darurat',
    formValue: 'darurat',
    label: 'Darurat',
    description: 'Sakit, terluka, atau butuh pertolongan segera.',
    tone: 'darurat',
  },
  {
    value: 'darurat',
    formValue: 'ditemukan',
    label: 'Ditemukan di Jalan',
    description: 'Menemukan hewan tersesat atau butuh tempat aman.',
    tone: 'darurat',
  },
];

export const STATUS_META = {
  adopt: {
    label: 'Open Adopt',
    shortLabel: 'Open Adopt',
    bgVar: 'var(--status-adopt-bg)',
    textVar: 'var(--status-adopt-text)',
    borderVar: 'var(--status-adopt-border)',
    whatsappNoun: 'adopsi',
  },
  foster: {
    label: 'Butuh Foster',
    shortLabel: 'Butuh Foster',
    bgVar: 'var(--status-foster-bg)',
    textVar: 'var(--status-foster-text)',
    borderVar: 'var(--status-foster-border)',
    whatsappNoun: 'foster',
  },
  darurat: {
    label: 'Darurat / Ditemukan',
    shortLabel: 'Darurat / Ditemukan',
    bgVar: 'var(--status-darurat-bg)',
    textVar: 'var(--status-darurat-text)',
    borderVar: 'var(--status-darurat-border)',
    whatsappNoun: 'hewan ditemukan',
  },
  adopted: {
    label: 'Sudah Teradopsi',
    shortLabel: 'Sudah Teradopsi',
    bgVar: 'var(--status-adopted-bg)',
    textVar: 'var(--status-adopted-text)',
    borderVar: 'var(--status-adopted-border)',
    whatsappNoun: 'adopsi',
  },
};

export const ANIMAL_LABEL = {
  kucing: 'Kucing',
  anjing: 'Anjing',
};

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Foto & kirim dalam 1 menit',
    body: 'Tanpa akun atau kata sandi. Unggah 1–3 foto, isi kota, patokan lokasi, nomor WhatsApp, dan buat PIN 4 digit.',
  },
  {
    number: '02',
    title: 'Terhubung langsung via WhatsApp',
    body: 'Calon pengadopsi atau relawan di kotamu bisa langsung menghubungi lewat tombol WhatsApp dengan pesan siap kirim.',
  },
  {
    number: '03',
    title: 'Perbarui saat sudah pulang',
    body: 'Gunakan PIN 4 digit untuk menandai hewan sudah teradopsi atau menghapus postingan kapan saja.',
  },
];

export const COMMUNITY_RULES = [
  'Dilarang keras memperjualbelikan hewan dalam bentuk apa pun. Temanbulu hanya untuk adopsi, foster, dan penyelamatan.',
  'Sertakan foto asli hewan dan lokasi yang akurat agar relawan atau calon pengadopsi tidak kebingungan.',
  'Hormati privasi dan kesopanan saat berkomunikasi lewat WhatsApp.',
  'Laporkan postingan mencurigakan atau terindikasi penipuan agar otomatis disembunyikan setelah 3 laporan.',
];

export const SAFETY_TIPS = [
  'Jangan pernah mentransfer uang (ongkir, biaya kandang, atau DP) sebelum bertemu langsung dan melihat kondisi hewan.',
  'Ajak bertemu di tempat umum yang terang atau klinik hewan terdekat saat serah terima.',
  'Untuk adopsi, pastikan calon pengadopsi siap berkomitmen terhadap pakan, vaksin, steril, dan tempat tinggal yang aman.',
  'Jika menemukan hewan terluka parah, prioritaskan pertolongan pertama ke dokter hewan terdekat sebelum menunggu respons daring.',
];
