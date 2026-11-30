# Portofolio Mulya Jaya — v3 (Panel Admin + Tampilan & Animasi)

HTML, CSS, dan JavaScript murni. **Tanpa build, tanpa server.** Seluruh isi halaman disimpan di `content.js`
dan diatur lewat `admin.html`, jadi menambah/mengubah teks, proyek, sertifikat, atau section baru tidak perlu menyentuh kode.

```
portfolio-mulya-jaya-v3/
├── index.html      ← kerangka halaman
├── style.css       ← seluruh desain (terang + gelap)
├── script.js       ← mesin yang membangun halaman dari content.js
├── content.js      ← SELURUH ISI web (diubah lewat admin.html)
├── icons.js        ← ikon
├── admin.html / admin.css / admin.js   ← panel admin
├── assets/         ← foto, CV (PDF), gambar proyek & sertifikat
├── favicon.png     ← [GANTI] ikon tab browser
├── robots.txt, vercel.json, .nojekyll
```

## Penanda
Cari `[GANTI]` (wajib diganti) dan `[CEK]` (data prototipe, pastikan benar) di `content.js`, `index.html`, dan `script.js`.
Data contoh diberi awalan **"(Contoh)"** — proyek dan sertifikat bawaan hanya contoh, ganti dengan milik Anda.

## 1. Mulai cepat
1. Klik dua kali `admin.html` (butuh internet untuk font). Edit isi di menu kiri; **pratinjau langsung** tampil di kanan
   (tombol HP / Tablet / Desktop untuk ganti ukuran layar).
2. Draf tersimpan otomatis di browser. Agar tayang, pilih salah satu:
   - **Terbitkan** (otomatis, setelah GitHub dihubungkan — lihat langkah 3), atau
   - **Unduh content.js** lalu ganti file `content.js` di repository GitHub.

## 2. Upload ke GitHub + tayang di Vercel / GitHub Pages
1. Buat repository baru di github.com/new (mis. `portfolio`, Public).
2. **Add file → Upload files**, tarik **semua** isi folder ini (termasuk `assets/` dan `.nojekyll`) → **Commit changes**.
3. **Vercel:** vercel.com → *Continue with GitHub* → **Add New → Project** → pilih repo → *Framework Preset: Other*,
   kosongkan Build/Output → **Deploy**.
4. **GitHub Pages (opsional):** Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save.

## 3. Menghubungkan Panel Admin ke GitHub (agar tombol Terbitkan & Unggah otomatis)
1. GitHub → foto profil → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. *Repository access* → **Only select repositories** → pilih repo portofolio.
3. *Permissions → Repository permissions* → **Contents: Read and write**. Atur masa berlaku (mis. 90 hari) → **Generate** → salin token.
4. Di `admin.html` klik **GitHub**, isi username, nama repo, branch (`main`), tempel token → **Simpan**.
5. Klik **Terbitkan**. Situs (Vercel/Pages) otomatis diperbarui dalam 1–2 menit.
   Unggah foto/CV/gambar lewat tombol **Unggah** akan langsung masuk ke folder `assets/` di repo.
   Tanpa GitHub terhubung, file diunduh ke komputer — pindahkan sendiri ke folder `assets/`.

## 4. Fitur yang ditambahkan
| Permintaan | Hasil |
|---|---|
| Foto | Opsional, **nonaktif secara bawaan** (tampil monogram "MJ"). Aktifkan di *Beranda → Tampilkan foto*. |
| CV bisa diunduh | *CV → File CV (PDF)*. Kosong = tombol hanya memunculkan notifikasi. |
| Sertifikat | Section **Certificates** (nama, penerbit, tahun, gambar, tautan). |
| Media sosial | *Contact → Media sosial* (LinkedIn, Instagram, GitHub, YouTube, dll.). |
| Aksesibilitas | Tidak ada teks < 12px, kontras abu diperkuat, `:focus-visible`, tautan "Lewati ke konten", `aria-current` pada menu. |
| Tentang Saya | Paragraf di section About (*About → Paragraf "Tentang Saya"*). |
| Sembunyikan telepon & email | Tidak tampil di halaman. Kontak lewat tombol WhatsApp + formulir. |
| Mode gelap | Tombol bulan/matahari di header; ingat pilihan pengunjung; tema awal bisa diatur. |
| Proyek | Section **Projects** (judul, deskripsi, tag, gambar, tautan). |
| Panel admin | `admin.html` — atur isi, urutan, tampil/sembunyi, tambah/hapus section (Linimasa, Proyek, Sertifikat, Skill, Teks & kartu). |

Kartu potret di desktop juga kini selebar 470px sesuai maksud desain (di v1 ia menyusut mengikuti lebar monogram).

## 5. Formulir kontak
- **Tanpa pengaturan:** pesan membuka WhatsApp dengan teks terisi otomatis.
- **Dikirim ke email Anda:** daftar gratis di formspree.io → buat form → salin URL (`https://formspree.io/f/xxxx`) →
  tempel di *Contact → Endpoint formulir*. (Web3Forms: isi *Access key* dan endpoint `https://api.web3forms.com/submit`.)

## 6. Keamanan & privasi — baca ini
- `admin.html` **tidak bisa mengubah situs tanpa token GitHub Anda**; token disimpan hanya di browser Anda
  (sesi saja, kecuali Anda mencentang "Ingat token"). Jangan centang di komputer umum. Cabut token di GitHub bila perlu.
- Aman membiarkan `admin.html` ikut tayang. Jika ingin menyembunyikannya, jangan upload `admin.*` ke repo dan buka dari komputer Anda.
- Nomor WhatsApp **tidak muncul di HTML**, tetapi tetap ada di `content.js` (file publik) dan dipakai saat tombol diklik.
  Tidak ada cara menyembunyikan total jika ingin ada tombol WhatsApp; ini hanya menghindari bot yang membaca teks halaman.
- Isi halaman dibangun oleh JavaScript. Judul/deskripsi/pratinjau link (WhatsApp, LinkedIn) dibaca dari `index.html`,
  jadi setelah mengubah judul/deskripsi di admin, samakan juga tag `<title>` & `<meta>` di `index.html`.

## 7. Catatan
- Perubahan butuh 1–2 menit; GitHub Pages kadang menyimpan cache hingga ±10 menit (tekan `Ctrl+Shift+R`).
- Draf tersimpan per-browser. Gunakan browser yang sama, atau Unduh content.js sebagai cadangan.
- `content.js` yang diterbitkan admin menghapus komentar `[GANTI]/[CEK]` (tidak memengaruhi tampilan).

## 8. Baru di v3 — Tampilan & Animasi
Semua diatur di **admin.html → Tampilan & Animasi** (langsung terlihat di pratinjau):

| Fitur | Keterangan |
|---|---|
| Preset warna (1 klik) | **Biru** (bawaan), **Hijau Zamrud + Emas**, **Navy + Emas**, **Ungu** — masing-masing punya versi terang & gelap. |
| Pola arabesque | Pola bintang segi-8 Islami yang sangat tipis di latar hero: Mati / Halus / Sedang. Warnanya mengikuti preset. |
| Urutan masuk hero | Sapaan → nama → jabatan → perkenalan → tombol muncul berurutan, sekali saat halaman dibuka. |
| Garis timeline tergambar | Garis dan titik di Education/Experience terisi mengikuti scroll. |
| Progress bar | Garis tipis di paling atas yang menunjukkan posisi scroll. |
| Hitung naik angka | Section baru **Highlights** (statistik): angka naik saat terlihat. Isi/ubah di *Highlights* pada admin. |
| Transisi tema | Perpindahan terang ↔ gelap memudar halus. |
| Reduce motion | Semua animasi di atas otomatis mati untuk pengunjung yang mengaktifkan "reduce motion" di perangkatnya. |

Saklar utama **Aktifkan animasi** mematikan semuanya sekaligus; tiap animasi juga punya saklar sendiri.
Section **Highlights** berisi data contoh dari riwayat Anda (18 Juz, 4+ tahun, dll.) — tandai `[CEK]` di `content.js`, sesuaikan dengan capaian Anda.
Isi situs tetap disimpan di GitHub (`content.js`), tanpa database eksternal.
