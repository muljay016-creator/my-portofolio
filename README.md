# Portofolio Mulya Jaya — HTML, CSS & JavaScript murni

Tanpa React, Vite, npm, atau proses build. Cukup 3 file + favicon:

```
portfolio-mulya-jaya-html/
├── index.html     ← struktur halaman & seluruh teks
├── style.css      ← seluruh desain (warna, tipografi, layout, responsif)
├── script.js      ← interaksi (header, menu aktif, menu mobile, notifikasi CV)
├── favicon.png    ← [GANTI] ikon tab browser (96×96)
└── .nojekyll
```

Lihat langsung: klik dua kali `index.html` (butuh internet untuk font Google Fonts).

## Mengganti data
Tekan `Ctrl+F` lalu cari `[GANTI]` (wajib diganti) dan `[CEK]` (data prototipe, pastikan benar) di
`index.html`, `script.js`, dan `style.css`. Ubah hanya teks/URL/angka, jangan ubah nama class.

## Upload ke GitHub Pages
1. Buat repository baru di https://github.com/new (mis. `portfolio`, Public).
2. Klik **uploading an existing file**, tarik semua file dalam folder ini (termasuk `.nojekyll`), lalu **Commit changes**.
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Tunggu 1–2 menit; situs tayang di `https://USERNAME.github.io/portfolio/`.

## Upload ke Vercel
1. Pastikan file sudah ada di GitHub (langkah di atas).
2. Buka https://vercel.com → **Continue with GitHub**.
3. **Add New → Project** → pilih repo `portfolio` → **Import**.
4. **Framework Preset: Other**; kosongkan Build Command & Output Directory → **Deploy**.
5. Dapatkan URL `https://portfolio-xxxx.vercel.app`. Setiap perubahan yang di-push akan otomatis tayang.

(Alternatif tanpa GitHub: di vercel.com → Add New → Project → seret folder ini.)
