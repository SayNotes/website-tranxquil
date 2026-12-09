# Website Catering Tranxquill

Landing page catering Tranxquill (Viet-Thai Street Food, Tebet). Dibuat dengan HTML dan Tailwind CSS v4, tanpa framework dan tanpa server.

## Struktur

```
index.html            halaman utama
src/input.css         sumber CSS: token warna/font (@theme) dan komponen
assets/css/style.css  hasil build Tailwind (jangan diedit manual)
assets/js/app.js      keranjang, form checkout, pesan WhatsApp
assets/js/lokasi.js   pemilih lokasi di peta (checkout)
assets/vendor/        Leaflet (peta), disalin dengan `npm run vendor`
assets/img/           logo TxQ, ikon, logo halal
scripts/vendor.mjs    skrip penyalin Leaflet dari node_modules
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

## Pilih lokasi di peta

Di checkout (mode **Diantar**), pemesan bisa menandai lokasi lewat tombol "Tandai lokasi di peta". Pin tetap di tengah dan peta digeser. Pemesan juga bisa mencari alamat atau memakai "Lokasiku". Hasilnya masuk ke pesan WhatsApp sebagai link Google Maps:

```
Alamat: Jl. Casablanca No. 12, Tebet
Lokasi: https://www.google.com/maps?q=-6.240600,106.858900
```

- Peta memakai Leaflet dan tile OpenStreetMap, jadi **tidak butuh API key atau kartu kredit**. Leaflet dimuat hanya saat peta dibuka.
- Pencarian alamat memakai Nominatim (OpenStreetMap) dan hanya berjalan saat tombol Cari ditekan. Cukup untuk trafik toko kecil. Kalau pesanan sudah ramai, pindah ke penyedia tile atau geocoder berbayar (atau Google Maps API).
- Titik awal peta ada di `START` pada `assets/js/lokasi.js`.
- Lokasi opsional. Kalau tidak dipilih, pesan WhatsApp tetap terkirim dengan alamat teks saja.
- Mengubah versi Leaflet: `npm install leaflet@versi` lalu `npm run vendor`, dan commit hasilnya.

## Unggah ke Cloudflare Pages (gratis)

1. Push repo ini ke GitHub.
2. Di Cloudflare Pages, buat proyek baru dari repo tersebut.
3. Build command: kosongkan (CSS sudah di-commit) atau `npm run build`, output directory: `/`.
4. Hubungkan domain (misalnya `tranxquill.my.id`) di menu Custom domains.

## Catatan sebelum tayang

- Foto menu masih ditautkan dari CDN GoFood. Ganti dengan foto asli dari klien.
- Isi placeholder bertanda `[...]`: nomor sertifikat halal, area antar, batas hari pemesanan, ulasan Google.
- Logo Halal Indonesia hanya boleh dipasang jika sudah bersertifikat BPJPH.
- Hapus label "Contoh tampilan oleh Webkuni" saat situs resmi tayang.
