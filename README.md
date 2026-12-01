# BHARASENA — Three Night in Tribrata

Situs informasi acara untuk BHARASENA. Pengalaman publik memakai bahasa Indonesia dan
memperlakukan scroll sebagai perjalanan Three Night in Tribrata: beludru gelap, foil emas,
kristal, dan lantai marmer cermin. Situs ini tidak mengumpulkan RSVP, profil peserta, atau
data pelacakan pihak ketiga. Panel musik memakai pemutar audio lokal. Musik dapat
tetap diputar saat panel ditutup; tekan Hentikan atau jeda pada pemutar untuk menghentikannya.

## Audio lokal

Masukkan rekaman yang telah diizinkan untuk digunakan ke folder `assets/audio/`.
Panel berisi 9 pilihan lagu yang dinyanyikan Budi Doremi, termasuk Cantik
(cover Kahitna). Nama file yang didukung, sesuai urutan panel:
`123456`, `cantik`, `tolong`, `tak-kan-hilang`, `mesin-waktu`, `friendzone`,
`ada-untukmu`, `melukis-senja`, dan `doremi`,
dengan ekstensi `.mp3`, `.m4a`, `.ogg`, atau `.wav`.
Kartu Doremi tetap bernomor 09 dan diposisikan di tengah baris terakhir panel.
Pengunjung memilih lagu di panel untuk memulai pemutaran. Panel mendeteksi file
saat dibuka; lagu yang belum memiliki file ditandai “Audio belum tersedia”.
Kesembilan file audio sudah tersedia di proyek.
Sumber rekaman tambahan dicatat di [daftar sumber audio](docs/AUDIO_SOURCES.md).

## Status pengembangan

### Publikasi Vercel

Proyek Vercel bernama `bharasena`; judul tab versi publik adalah **Bharasena**.
`vercel.json` menjalankan `node scripts/build-static.mjs` untuk halaman di `public/`.
Paket publik memuat tampilan, audio lokal, kartu undangan, dan proposal. Database lokal,
konfigurasi rahasia, dan panel admin tidak dimasukkan. Endpoint `api/messages.mjs`
menjalankan Dinding Pesan online dengan penyimpanan Upstash Redis dan notifikasi Telegram
opsional ke chat pribadi. Kiriman valid langsung tampil; minimal tiga kata dan maksimal
200 karakter. Form tetap tertutup sampai environment online lengkap dan
`MESSAGE_WALL_ENABLED=true`. Server lokal memakai SQLite dengan publikasi otomatis.
Lihat [panduan aktivasi Dinding Pesan](docs/MESSAGE_WALL.md) untuk konfigurasi dan pemeriksaan.

Untuk memeriksa paket publik sebelum deployment:

```text
node scripts/build-static.mjs
```

Repositori sudah memiliki server Node.js native, SQLite, endpoint konten/pesan, panel admin,
moderasi, audit log, dan upload galeri. Pemeriksaan produksi yang bergantung pada instalasi
paket, Docker, dan akun panitia tetap harus dijalankan sebelum rilis. Jangan memakai
`npm run start` sebagai server produksi sebelum seluruh *quality gate* selesai.

Pilihan native ini mengikuti keputusan pemilik proyek sebelumnya, “gausah Astro 6”. Karena
itu proyek tidak membawa Astro atau adapter Astro. Perbedaan dari brief awal dicatat di
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) supaya dapat ditinjau sebelum rilis.

## Prasyarat

- Node.js **24.x** (lihat `.nvmrc`) dan npm 11.
- Git.
- Docker hanya diperlukan untuk pemeriksaan deployment; Docker belum tersedia di lingkungan
  pengembangan ini.

Node 24 dipakai agar SQLite dapat memakai modul bawaan `node:sqlite`, sehingga instalasi
Windows tidak bergantung pada kompilasi modul native `better-sqlite3`.

## Menjalankan di Windows PowerShell

```powershell
nvm use 24
npm install
Copy-Item .env.example .env
npm run migrate
npm run seed
npm run dev
```

Buka `http://localhost:4321`. Jika `nvm` tidak tersedia, pasang Node 24 dari situs
resmi Node lalu jalankan perintah npm yang sama.

## Menjalankan di Linux/macOS

```sh
nvm install
nvm use
npm install
cp .env.example .env
npm run migrate
npm run seed
npm run dev
```

Perintah npm tidak bergantung pada shell tertentu. Skrip pemeliharaan ditulis dalam
JavaScript agar dapat dijalankan dari PowerShell maupun POSIX shell.

## Perintah proyek

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server dengan mode watch. |
| `npm run build` | Menyiapkan artefak produksi. |
| `npm start` | Menjalankan artefak produksi. |
| `npm run migrate` | Menerapkan migrasi SQL yang belum dijalankan. |
| `npm run seed` | Mengisi konten awal yang sudah dikonfirmasi. |
| `npm run admin:create` | Membuat akun admin secara interaktif. |
| `npm run backup` | Membuat salinan database memakai backup API SQLite. |
| `npm run lint` | Memeriksa aturan ESLint. |
| `npm run typecheck` | Memeriksa TypeScript strict tanpa menghasilkan file. |
| `npm test` | Menjalankan unit test Vitest. |
| `npm run e2e` | Menjalankan smoke test Playwright. |
| `npm run format:check` | Memastikan format Prettier konsisten. |

Status setiap fase dan batas pemeriksaan dicatat di [PROGRESS.md](PROGRESS.md) dan [QA.md](QA.md);
hasil pemeriksaan hanya disebut lulus setelah perintah benar-benar dijalankan.

## Konfigurasi dan rahasia

Salin `.env.example` ke `.env` dan isi `APP_SECRET` dengan nilai acak minimal 32 karakter.
File `.env` dan folder `data/` tidak boleh dikomit. `PUBLIC_ORIGIN` harus sama dengan alamat
yang dipakai pengguna agar pemeriksaan Origin dan URL kanonis berfungsi. Aktifkan
`NODE_ENV=production` hanya ketika HTTPS sudah terminasi di reverse proxy. `TRUST_PROXY=1`
hanya boleh dipakai jika reverse proxy tepercaya mengendalikan header forwarded.

## Data acara

### Mengelola dinding pesan dari Telegram

Gunakan bot dan grup admin yang sudah tersambung. Tidak ada environment variable atau webhook baru.

- `/menu`: petunjuk admin, termasuk pengelolaan foto.
- `/messages`: seluruh arsip pesan, termasuk pesan lama yang disetujui atau ditolak.
- `/approved`: pesan yang sedang ditampilkan di web.
- `/pending`: pesan yang menunggu persetujuan.
- `/stats`: jumlah pesan yang menunggu dan yang tampil.

Daftar berisi maksimal lima pesan per halaman. Tekan **Berikutnya** untuk melanjutkan,
atau **Buka pesan** untuk mengelolanya. Untuk menghapus, tekan **Hapus pesan**, lalu
**Ya, hapus**. **Batal** mengembalikan tampilan pesan tanpa mengubah data.
Penghapusan menghapus record dan indeks publik secara atomik. Pesan tidak lagi
dikembalikan API setelah cache CDN diperbarui (15 detik); tab web yang terbuka
memuat ulang daftar tiap 30 detik. Penghapusan tidak menghentikan upload foto yang
sedang diisi admin. Tombol halaman kedaluwarsa setelah satu jam; ketik perintah lagi
untuk membuka daftar baru.

### Mengelola foto dan tiga frame galeri beranda

Ketik `/photos` (atau `/foto`) di grup admin, atau buka **Kelola foto & beranda**
melalui `/menu`. Daftar mencakup foto terbit dan draft, lima foto per halaman.
Tekan **Buka foto** untuk melihat judul, keterangan, status, dan posisi beranda.

- **Frame 1 / Frame 2 / Frame 3** memasang foto pada bingkai yang dipilih di
  bagian galeri landing page. Foto draft otomatis diterbitkan. Memilih frame
  baru memindahkan foto dari frame sebelumnya; foto yang tergantikan tetap ada
  di halaman galeri.
- **Lepas dari beranda** mengosongkan posisi foto di beranda tanpa menghapusnya
  dari galeri.
- **Hapus foto**, lalu **Ya, hapus dari web**, menghapus metadata foto, indeks
  terbit/draft, dan seluruh referensi frame dalam satu transaksi Redis. Foto
  tidak lagi tersedia melalui API publik; file asal di Blob tetap disimpan.
- Foto yang masuk trash dapat dilihat dengan `/trash`, lalu dipulihkan atau
  dihapus permanen. Penghapusan permanen mencoba menghapus file Blob; jika
  Blob sedang gagal, metadata tetap dihapus dan bot memberi tahu hasilnya.
- Setelah upload baru selesai, tombol frame dan hapus juga langsung tersedia.

Beranda mengambil tiga pilihan lewat `/api/gallery?home=1`; slot kosong tetap
menampilkan bingkai awal. Beranda dan halaman galeri memperbarui foto tiap
30 detik saat tab terlihat. Cache API berlaku 30 detik, sehingga perubahan
biasanya terlihat dalam sekitar satu menit. Gunakan bot, Redis, Blob, dan
webhook yang sudah tersambung; tidak perlu environment variable tambahan.

### Operasional cepat

- `/health`: cek koneksi Redis, Blob, dan Telegram.
  Pemeriksaan Blob memakai API list resmi dengan `limit=1`; tidak mengunggah
  atau menghapus file. `OK` berarti token bisa membaca store, bukan verifikasi
  upload/hapus. Token ditolak (401/403), rate limit, dan gangguan jaringan
  ditampilkan terpisah.
- `/log`: lihat 20 aktivitas admin terakhir.
- `/backup`: kirim snapshot metadata galeri ke chat admin.
- `/search kata`: cari foto berdasarkan judul, hari, keterangan, atau kredit.

Backup berisi metadata, bukan salinan file foto. File tetap berada di Blob dan
perlu dicadangkan melalui storage provider bila ingin salinan binernya.

Pengaturan pencarian Google untuk domain `www.bharasena.com` dan langkah verifikasi
Search Console ada di [docs/GOOGLE_SEARCH.md](docs/GOOGLE_SEARCH.md).

Tanggal yang sudah diberikan panitia adalah 11–13 Desember 2026. Lokasi, jam, kontak,
ketentuan masuk, dan jadwal penampil yang belum dikonfirmasi tetap berupa bidang tertutup
di UI; jangan menggantinya dengan nama atau angka rekaan. Daftar handoff ada di
[CONTENT_CHECKLIST.md](CONTENT_CHECKLIST.md).

## Quality gate sebelum rilis

Jalankan seluruh pemeriksaan berikut dari lingkungan bersih dan simpan hasilnya di laporan
rilis:

```text
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run e2e
npm audit --omit=dev
```

Pemeriksaan Docker, Lighthouse, dan uji keamanan manual dijalankan terpisah. Jangan
menyatakan situs siap produksi jika salah satu pemeriksaan belum memiliki bukti.

## Lisensi aset

Foto dan logo Budi Doremi menggunakan press kit resmi manajemen yang diberikan panitia.
Sumber aset, perubahan ukuran, serta ketentuan approval materi promosi dicatat di
[docs/OFFICIAL_ASSETS.md](docs/OFFICIAL_ASSETS.md). Hak atas materi resmi mengikuti
ketentuan manajemen dan tidak termasuk lisensi terbuka proyek.
