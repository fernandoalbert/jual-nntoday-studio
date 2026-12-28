# Domain For Sale — Replika gapmedia.com + Alur Offer ala Namex

Paket lengkap untuk **menjual domain**:

- `index.html` — replika tampilan & perilaku gapmedia.com (kartu *Reserved For Strategic Use*, tombol Inquiry, overlay video, panel promo samping, pelacak kunjungan)
- `offer.html` — halaman **Offer Submission** ala Namex: form penawaran, pilihan Wire/Escrow, modal konfirmasi jumlah + syarat & ketentuan, dan verifikasi kode 4 digit
- **Bahasa Indonesia & Inggris** (`js/config.js` → `lang: "id"` atau `"en"`)
- `sub_inq.php` — memproses penawaran, menyimpan ke `inquiries.log`, notifikasi email, dan verifikasi kode (hanya untuk hosting PHP; **tidak di-upload ke GitHub Pages**)

> Video, promo, nomor telepon, akun TikTok, dan endpoint analitik milik pemilik gapmedia.com **tidak disalin** — semua diganti placeholder milik bos.

## Struktur

```
domain-for-sale/
├── index.html          # halaman utama (replika gapmedia.com)
├── offer.html          # halaman penawaran ala Namex
├── terms.html          # syarat & ketentuan (EN)
├── terms-id.html       # syarat & ketentuan (ID)
├── css/
│   ├── styles2.css     # tema utama
│   └── offer.css       # tema halaman offer & modal
├── js/
│   ├── i18n.js         # kamus EN / ID
│   ├── config.js       # SEMUA pengaturan diubah di sini
│   ├── site.js         # logika halaman utama
│   ├── offer.js        # logika form, modal, verifikasi
│   └── tracker.js      # pelacak kunjungan (default mati)
├── sub_inq.php         # backend penawaran
├── data/.htaccess      # melindungi data verifikasi
└── inquiries.log       # dibuat otomatis saat ada penawaran
```

## Cara pakai

1. **Bahasa**: di `js/config.js`, set `lang: "id"` (Indonesia) atau `"en"` (Inggris).
   Teks di `config.js` yang masih berupa default bahasa Inggris otomatis ikut bahasa aktif; kalau sudah bos ubah, teks bos yang dipakai.
2. **Identitas**: ganti `domain` dengan domain yang dijual, dan isi `videoOverlay` / `sidePromo` bila memakai overlay.
3. **Mode tombol Submit Inquiry** (`inquiry.mode` di `js/config.js`):
   - `"offer"` **(default, disarankan)** → ke `offer.html` milik sendiri, lengkap dengan modal syarat & verifikasi
   - `"namex"` → ke `https://namex.com/NamaDomainAnda.com` (sama persis seperti gapmedia.com)
   - `"local"` → buka form inquiry singkat di `index.html`
4. **Notifikasi & verifikasi** di `sub_inq.php`:
   - Isi `$notifyEmail = 'email@bos.com';` agar setiap penawaran dikirim ke email.
   - Set `$verificationEnabled = true;` kalau mau alur kode 4 digit seperti Namex (kode dikirim ke `$notifyEmail`, berlaku `$ttlMinutes` menit).
   - Tanpa email, verifikasi menampilkan kode demo di halaman untuk pengujian lokal — **jangan aktifkan di produksi tanpa email**.
5. **Analitik**: isi `analytics.endpoint` dengan URL penerima beacon milik sendiri, atau kosongkan untuk mematikan.
6. Upload ke hosting Apache + PHP, atau uji lokal:
   ```powershell
   php -S localhost:8000 -t "D:\Data_Pribadi\Documents\Default Project\domain-for-sale"
   ```
   Buka `http://localhost:8000/index.html` lalu klik **Kirim Penawaran**.

## Deploy ke GitHub Pages (aktif: `jual.nntoday.studio`)

- Repo: `https://github.com/fernandoalbert/jual-nntoday-studio` (public, branch `main` / root)
- File `CNAME` berisi `jual.nntoday.studio`; di name.com DNS ada record `CNAME jual.nntoday.studio → fernandoalbert.github.io` (TTL 300). Record A/MX/TXT `nntoday.studio` tidak diubah.
- Karena GitHub Pages **tidak menjalankan PHP**, `js/config.js` memakai `inquiry.endpoint: ""` dan `inquiry.mailto` → penawaran dikirim lewat aplikasi e-mail pembeli. `sub_inq.php` tetap disimpan lokal untuk hosting PHP mandiri.
- Sertifikat HTTPS untuk custom domain diprovision otomatis oleh GitHub setelah pengecekan DNS selesai (bisa beberapa menit sampai ±1 jam); centang **Enforce HTTPS** di Settings → Pages setelah tersedia.

## Keamanan & rekomendasi

- Aktifkan **HTTPS dengan sertifikat valid** (Let's Encrypt). gapmedia.com sendiri me-redirect HTTPS ke HTTP dengan sertifikat `default.invalid`.
- `data/.htaccess` sudah menolak akses publik ke `pending_offers.json`. Di Nginx, tambahkan rule serupa untuk `/data/`.
- Simpan `inquiries.log` di luar web root bila memungkinkan, atau pastikan tidak bisa diunduh publik.
- Teks di `terms.html` / `terms-id.html` adalah **template** — ganti dengan ketentuan hukum sendiri dan tinjau sebelum dipakai komersial.
- Untuk verifikasi production, kirim kode lewat email/SMS yang benar-benar terkontrol; jangan mengandalkan kode demo.
