# iklan-apple

Skill Claude Code untuk membuat video iklan usaha bergaya promo produk Apple: latar putih, pembuka yang diketik, HP 3D yang menampilkan website, satu kalimat pendek per adegan, lalu logo dan ajakan di penutup. Hasilnya video 1080p dengan musik dan SFX yang dibuat dari kode.

![Contoh adegan dengan aset netral](docs/contoh.jpg)

## Pasang

```bash
git clone https://github.com/cisuya17-it/iklan-apple ~/.claude/skills/iklan-apple
```

Butuh Node.js, ffmpeg, dan Microsoft Edge atau Google Chrome. Pemeriksaan otomatis di `render.sh` memakai skill [motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing) dan Python; tanpa keduanya video tetap jadi, hanya pemeriksaannya yang terlewat. Skrip baru diuji di Windows dengan Git Bash.

## Pakai

```
/iklan-apple buat iklan [nama usaha], website [alamat], WA [nomor], durasi 60 detik
```

Tanpa Claude, dari folder `template/`:

```bash
export CHROME_PATH="/lokasi/ke/chrome"
W=960 N=6 node render.mjs still 1.5,44,69   # gambar uji di stills/
bash render.sh 70                           # video penuh: iklan.mp4
```

Foto, logo, dan halaman website di `template/assets/` adalah contoh buatan `contoh.mjs`. Ganti dengan milik usahamu.

## Lisensi

Apache-2.0. Three.js, Inter, dan `_cdp.mjs` memakai lisensinya masing-masing, lihat [NOTICE](NOTICE).
