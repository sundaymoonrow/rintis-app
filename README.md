# Rintis

Student finance SPA — bagi uang saku, amankan tabungan, dan tumbuhkan kebiasaan finansial lewat Savings Path yang gamified.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://127.0.0.1:5173`.

```bash
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
```

## Fitur

- **Onboarding / Payday Splitter** — uang saku default Rp 1.200.000 dengan 25% tabungan. Tiga baris contoh (makan sekolah, bensin, kuota & iCloud) tampil dengan nama dan nominal kosong sebagai placeholder, jadi kamu mengisi sendiri kebutuhanmu sebelum mengaktifkan rencana. Kamu juga mengisi **sisa uang saat ini** di wallet BCA, BRI, dan Cash; uang saku yang masuk otomatis ditambahkan ke wallet tujuan (setelah bagian tabungan dipindah ke Path).
- **Wallet riil** — kelola sampai 8 wallet (bank/cash/e-wallet), koreksi saldo kapan saja, dan pilih wallet tujuan uang saku. Setiap pengeluaran memotong saldo wallet yang dipilih, riwayat mencatat nama wallet, dan tombol **Uang saku masuk** mencatat uang saku bulan baru ke wallet sekaligus mereset siklus tagihan. Total "Uang riil" = saldo awal + uang saku yang sudah masuk − pengeluaran.
- **Transfer antar wallet** — tombol **Transfer** di kartu wallet memindahkan saldo dari satu wallet ke wallet lain secara presisi: wallet asal berkurang, wallet tujuan bertambah, total uang tetap sama. Transfer ditolak bila saldo asal tidak cukup, dicatat di riwayat dengan rute asal → tujuan, dan **tidak** dihitung sebagai pengeluaran atau mengurangi jatah bebas.
- **Atur Uang Saku sepenuhnya bisa dikustom** — geser persentase tabungan (0–60%), ubah nama & nominal tiap pengeluaran pasti, hapus/tambah pos (maks. 12), tambah **pos tambahan** di luar 3 kategori utama (maks. 6, mis. dana darurat/investasi), dan pilih bagi 4 atau 5 minggu. Tiap pos juga bisa ditandai **Hari 1** (langsung dipotong di awal bulan) atau **Mingguan** (dibagi otomatis ke jatah tiap minggu). Alokasi berlebih diblokir dengan peringatan nominal.
- **Kalender hari efektif** — aktifkan **Bagi per hari** pada pos seperti makan sekolah. Pilih pola hari (default Senin–Jumat), lalu tandai tanggal libur di kalender bulan berjalan. Jumlah hari aktif dihitung otomatis dari awal sampai akhir bulan, dan nominal pos dibagi rata menjadi jatah harian (`nominal ÷ hari aktif`) yang tampil di dashboard, quick log, dan riwayat.
- **Dashboard** — safe-to-spend tracker (hijau → kuning → merah) dengan info jatah mingguan vs pos mingguan, ringkasan "Keluar hari 1", kartu wallet + total uang riil, quick log yang memotong saldo pos kategori **dan** saldo wallet, checklist tagihan beserta sisa saldo & jatah hariannya, grafik pengeluaran bebas, dan bonus ke Path.
- **Savings Path** — 5 level dengan target, hadiah, state terkunci/aktif/tercapai, serta modal perayaan LEVEL UP.
- **Riwayat & Fixed Bills** — centang tagihan dengan label Hari 1/Mingguan, sisa saldo, dan jatah harian, filter/cari transaksi dengan badge sumber pos + wallet, progres tagihan berbasis pemakaian, dan ringkasan kategori (terbuka di Level 2).
- **Wishlist & Investasi** — cooldown 48 jam (dengan tombol simulasi), indikator keterjangkauan, tab investasi terkunci sampai Rp 1.000.000, simulator compound interest di Level 4, dan mode indeks/saham di Level 5. Pembelian wishlist memotong wallet tujuan uang saku.
- **Penyimpanan lokal** — seluruh state tersimpan di `localStorage` (`rintis-app-v1`), tanpa akun atau cloud.

## Cara perhitungan

- **Hari 1** — tabungan dan semua pos bertanda Hari 1 dipotong dari uang saku di awal bulan.
- **Mingguan** — pos bertanda Mingguan dibagi rata ke jumlah minggu (4/5) dan dipotong otomatis dari jatah mingguan.
- **Jatah bebas/minggu** = (uang saku − tabungan − pos Hari 1) ÷ jumlah minggu − pos mingguan per minggu.
- **Saldo kategori (envelope)** — nominal setiap pos adalah saldo kategori tersebut. Transaksi yang masuk ke kategori pos (mis. "Makan sekolah") memotong saldo pos itu sendiri; saldo bisa minus dengan peringatan bila melewati nominal. Transaksi ini **tidak** mengurangi jatah bebas mingguan.
- **Jatah harian** = nominal pos ÷ jumlah hari aktif di kalender bulan berjalan. Klik tanggal di kalender untuk menandai libur; pola hari (mis. Senin–Jumat) menentukan hari aktif. Jatah harian adalah panduan belanja, sedangkan saldo pos tetap memakai nominal bulanan.
- **Wallet** — saat onboarding, saldo wallet diisi sisa uang saat ini lalu ditambah (uang saku − tabungan) ke wallet tujuan. Pengeluaran dan pembelian wishlist memotong saldo wallet. Tombol **Uang saku masuk** menambah (uang saku − tabungan) ke wallet dan tabungan ke Path untuk siklus baru.
- **Transfer wallet** — saldo asal − nominal dan saldo tujuan + nominal dalam satu transaksi. Total wallet tidak berubah, tidak menyentuh tabungan/envelope/jatah bebas, dan tidak muncul sebagai pengeluaran di ringkasan.
- **Jatah bebas** hanya berkurang oleh pengeluaran yang tidak punya pos kategori (mis. "Jajan" generik). Jadi jatah bebas adalah uang yang masih tersedia untuk kebutuhan lain.
- Karena pos mingguan sudah dipotong otomatis, jangan mencatat ulang pembayarannya di quick log. Centang saja di daftar Fixed Bills.
- Transaksi lama tetap dihitung: bila tidak punya `envelopeId`, kategori dicocokkan berdasarkan nama pos secara otomatis. Transaksi lama tanpa wallet tetap tampil tanpa badge wallet.

## Tema

Latar `#0B0F19`, kartu `#131B2E`, emerald `#10B981`, indigo `#6366F1`, coral `#F43F5E`. Semua nominal Rupiah memakai angka tabular.
