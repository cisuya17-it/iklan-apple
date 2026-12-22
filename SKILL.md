---
name: iklan-apple
description: Membuat video iklan usaha bergaya Apple-style product promo (latar putih, pembuka diketik dengan SFX lembut, HP 3D menampilkan website asli, satu kalimat pendek per adegan, penutup logo dan ajakan). Pakai saat pengguna mengetik /iklan-apple, atau meminta video iklan, promo, atau motion ala Apple untuk usaha, aplikasi, atau website.
---

# Iklan Apple

Template siap ubah: iklan penginapan 70 detik, 1080p, 30 fps, dengan aset contoh netral. Balas dalam bahasa pengguna.

## Kumpulkan dulu
Nama usaha, alamat website, kontak, durasi (bawaan 60-70 detik), logo. Cari sendiri yang bisa ditemukan: website, folder proyek, internet. Tanyakan hanya yang benar-benar buntu. Fakta (harga, nomor, fasilitas) harus punya sumber; jangan mengarang. Kalau nomor di website berbeda dengan sumber lain, laporkan.

## Langkah
1. Salin `template/` ke folder kerja baru, misalnya `<usaha>-ads`, di drive yang diminta pengguna. Jangan mengubah template.
2. Ganti isi `assets/` dengan milik usaha itu. Aset bawaan hanya contoh (dibuat `contoh.mjs`): tidak boleh tersisa di video jadi. `shots.mjs` memotret website versi HP (390x808, skala 3); ganti alamatnya.
3. Ubah teks dan waktu di `film.js`: konstanta `t...` di atas, pemanggilan `cap(...)`, daftar pertanyaan pembuka, `ticks`, `crop(...)` logo, warna. `DUR` harus sama dengan `D` di `sound.mjs` dan `data-duration` di `index.html`.
4. Cek dengan gambar diam: `W=960 N=6 node render.mjs still 1,5,12` (hasil di `stills/`), lalu lihat gambarnya.
5. Buat sampel sekitar 15 detik dan minta persetujuan sebelum versi penuh, kecuali pengguna minta langsung jadi.
6. `bash render.sh 70` di latar belakang (beberapa menit). Lihat `sheet.jpg`, perbaiki, tulis `NOTE.md`, buka videonya.

`CHROME_PATH` harus menunjuk Edge atau Chrome. Butuh Node, ffmpeg, dan skill `motionmaxxing` untuk gate.

## Susunan adegan
Pertanyaan diketik di latar putih tanpa HP; HP masuk membawa website sebagai jawaban; tur tempat atau produk di layar HP mendatar; tiga kategori; judul "Fasilitas" dan daftar centang satu per satu; cara pesan; pasang ke layar utama (hanya kalau website memang PWA, cek manifest); datang langsung; HP rebah menjadi bagian logo; ajakan, website, WhatsApp. Buang adegan yang tidak cocok. Transisi HP menjadi ranjang khusus logo penginapan: cari padanannya dari bentuk logo usaha itu.

## Selera bawaan
- Minimalis: satu kalimat pendek per adegan, banyak ruang kosong, daftar centang lebih disukai daripada benda 3D.
- Pembuka putih, HP belum tampak sampai pertanyaan selesai.
- Harga tidak ditampilkan kecuali diminta, termasuk di tangkapan layar website.
- Ketikan: ketukan lembut bernada rendah, bukan klik keyboard tajam, tanpa musik di belakangnya, volume rata.
- Penutup memuat ajakan seperti "Booking kamarmu sekarang."

## Jebakan
- `loudnorm` dinamis mengeraskan ketikan awal lalu mengecilkannya. `mix.sh` memakai gain tetap di pembuka. Kalau panjang pembuka berubah, ubah 5.75 di sana. `keys.mjs` mengukur tiap ketukan; selisih harus di bawah 2-3 dB.
- Layar kosong lebih dari 3 frame setelah potongan gagal di gate G2: munculkan sesuatu sejak frame pertama.
- Gate G3 (penutup diam lebih dari 1,4 detik) sengaja dilewati supaya kontak sempat dibaca. Sebutkan itu.
- Jangan menghapus watermark pihak lain dari foto atau tur.
- Dialog dan layar utama HP adalah ilustrasi: sebutkan. Audio hanya bisa diukur, tidak didengar: minta pengguna mendengarkan.
- Link artifact menolak berkas di atas 32 MiB: buat salinan `-crf 21`.
