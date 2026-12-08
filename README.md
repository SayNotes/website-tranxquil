# Website Catering Tranxquill

Landing page catering Tranxquill (Viet-Thai Street Food, Tebet). Dibuat dengan HTML dan Tailwind CSS v4, tanpa framework dan tanpa server.

## Struktur

```
index.html            halaman utama
src/input.css         sumber CSS: token warna/font (@theme) dan komponen
assets/css/style.css  hasil build Tailwind (jangan diedit manual)
assets/js/app.js      keranjang, form checkout, pesan WhatsApp
assets/img/           logo TxQ, ikon, logo halal
```

## Menjalankan di komputer

Butuh Node.js 18 ke atas.

```bash
npm install
npm run dev     # pantau perubahan dan build ulang CSS otomatis
```

Buka `index.html` di browser. Setiap kali kelas Tailwind di `index.html` atau `assets/js/app.js` berubah, `style.css` dibuat ulang selama `npm run dev` berjalan.

Sebelum commit atau unggah, jalankan build versi ringkas:

```bash
npm run build
```

`assets/css/style.css` ikut di-commit, jadi situs bisa langsung dibuka atau diunggah tanpa langkah build.

## Mengubah konten

- **Menu dan harga:** cari `data-menu-card` di `index.html`. Nama ada di `data-name`, harga di `data-price`. Keranjang membaca nilai ini otomatis.
- **Nomor WhatsApp dan minimal porsi:** di baris awal `assets/js/app.js` (`WA` dan `MIN`).
- **Warna dan font:** di blok `@theme` dalam `src/input.css`.

## Unggah ke Cloudflare Pages (gratis)

1. Push repo ini ke GitHub.
2. Di Cloudflare Pages, buat proyek baru dari repo tersebut.
3. Build command: `npm run build`, output directory: `/`.
4. Hubungkan domain (misalnya `tranxquill.my.id`) di menu Custom domains.

## Catatan sebelum tayang

- Foto menu masih ditautkan dari CDN GoFood. Ganti dengan foto asli dari klien.
- Isi placeholder bertanda `[...]`: nomor sertifikat halal, area antar, batas hari pemesanan, ulasan Google.
- Logo Halal Indonesia hanya boleh dipasang jika sudah bersertifikat BPJPH.
- Hapus label "Contoh tampilan oleh Webkuni" saat situs resmi tayang.
